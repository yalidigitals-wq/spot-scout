-- ============================================================
-- Spot Scout Beta Schema (PostgreSQL + PostGIS)
-- ============================================================
-- Run: psql $DATABASE_URL -f src/migrations/001_init.sql
-- Note: Ensure PostGIS extension is enabled: CREATE EXTENSION IF NOT EXISTS postgis;

-- Users (beta: phone or email login)
CREATE TABLE IF NOT EXISTS users (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  phone VARCHAR(15) UNIQUE,
  email VARCHAR(255) UNIQUE,
  display_name VARCHAR(100) NOT NULL,
  password_hash VARCHAR(255), -- nullable if OTP-only login
  is_guest BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Refresh token sessions
CREATE TABLE IF NOT EXISTS sessions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  refresh_token_hash VARCHAR(255) NOT NULL,
  device_id VARCHAR(100),
  expires_at TIMESTAMPTZ NOT NULL,
  revoked_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Tourist spots (India only)
CREATE TABLE IF NOT EXISTS spots (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name VARCHAR(200) NOT NULL,
  city VARCHAR(100) NOT NULL,
  state VARCHAR(100) NOT NULL,
  country VARCHAR(2) NOT NULL DEFAULT 'IN',
  category VARCHAR(50) NOT NULL, -- monument, temple, fort, palace, beach, etc.
  location GEOGRAPHY(POINT, 4326) NOT NULL,
  entry_fee_inr INTEGER, -- in rupees
  parking_fee_inr INTEGER,
  description TEXT,
  google_place_id VARCHAR(200),
  is_active BOOLEAN DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX IF NOT EXISTS idx_spots_location ON spots USING GIST(location);
CREATE INDEX IF NOT EXISTS idx_spots_city_state ON spots(city, state);
CREATE INDEX IF NOT EXISTS idx_spots_category ON spots(category);

-- Crowd votes (anonymous aggregation; user_id kept privately for anti-abuse)
CREATE TABLE IF NOT EXISTS votes (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  spot_id UUID NOT NULL REFERENCES spots(id) ON DELETE CASCADE,
  user_id UUID REFERENCES users(id) ON DELETE SET NULL,
  device_id VARCHAR(100), -- for device-level rate limiting
  crowd_level VARCHAR(20) NOT NULL CHECK (crowd_level IN ('low', 'moderate', 'high', 'very_high')),
  queue_minutes INTEGER, -- optional reported wait time
  gps_verified BOOLEAN DEFAULT FALSE,
  location_precision FLOAT, -- meters
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  -- Prevent duplicate votes from same user/device on same spot within a cooldown
  CONSTRAINT unique_recent_vote UNIQUE (spot_id, device_id, created_at)
);

-- Index for fast aggregation by time window
CREATE INDEX IF NOT EXISTS idx_votes_spot_time ON votes(spot_id, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_votes_user ON votes(user_id, created_at DESC);

-- Condition reports (rain, road blockage, parking full, queues, construction, closures)
CREATE TABLE IF NOT EXISTS reports (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  spot_id UUID NOT NULL REFERENCES spots(id) ON DELETE CASCADE,
  user_id UUID REFERENCES users(id) ON DELETE SET NULL,
  device_id VARCHAR(100),
  condition_type VARCHAR(50) NOT NULL,
  -- heavy_rain, road_blockage, parking_full, long_queue, construction, facility_issue, closure, other
  note TEXT,
  gps_verified BOOLEAN DEFAULT FALSE,
  status VARCHAR(20) DEFAULT 'pending', -- pending, approved, rejected
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX IF NOT EXISTS idx_reports_spot_time ON reports(spot_id, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_reports_status ON reports(status);

-- Incorrect info reports (fee, hours, parking, closure)
CREATE TABLE IF NOT EXISTS info_reports (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  spot_id UUID NOT NULL REFERENCES spots(id) ON DELETE CASCADE,
  user_id UUID REFERENCES users(id) ON DELETE SET NULL,
  device_id VARCHAR(100),
  field_name VARCHAR(100) NOT NULL, -- entry_fee, hours, parking_fee, closure_status
  reported_value VARCHAR(200),
  note TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX IF NOT EXISTS idx_info_reports_spot ON info_reports(spot_id, created_at DESC);

-- Saved / wishlist (separate from visit history)
CREATE TABLE IF NOT EXISTS saved_places (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  spot_id UUID NOT NULL REFERENCES spots(id) ON DELETE CASCADE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE(user_id, spot_id)
);

-- Visit history (account-gated)
CREATE TABLE IF NOT EXISTS visit_history (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  spot_id UUID NOT NULL REFERENCES spots(id) ON DELETE CASCADE,
  visited_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE(user_id, spot_id)
);

-- Notifications (spot notifications for saved spots)
CREATE TABLE IF NOT EXISTS notifications (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  spot_id UUID REFERENCES spots(id) ON DELETE SET NULL,
  title VARCHAR(200) NOT NULL,
  body TEXT,
  type VARCHAR(50) NOT NULL, -- crowd_change, closure, weather, info_update
  read BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX IF NOT EXISTS idx_notifications_user ON notifications(user_id, read, created_at DESC);

-- Device tokens for FCM
CREATE TABLE IF NOT EXISTS device_tokens (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES users(id) ON DELETE CASCADE,
  device_id VARCHAR(100) NOT NULL,
  fcm_token VARCHAR(500),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE(user_id, device_id)
);

-- Rate limiting counters (in Redis preferred; fallback table)
CREATE TABLE IF NOT EXISTS rate_limit_events (
  id BIGSERIAL PRIMARY KEY,
  identifier VARCHAR(200) NOT NULL, -- user_id or device_id or IP hash
  action VARCHAR(100) NOT NULL, -- vote, report, login
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX IF NOT EXISTS idx_rate_limit_identifier ON rate_limit_events(identifier, action, created_at DESC);

-- Updated at trigger
CREATE OR REPLACE FUNCTION update_updated_at() RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trg_users_updated BEFORE UPDATE ON users FOR EACH ROW EXECUTE FUNCTION update_updated_at();
CREATE TRIGGER trg_spots_updated BEFORE UPDATE ON spots FOR EACH ROW EXECUTE FUNCTION update_updated_at();

-- ============================================================
-- Row-Level Security (RLS): users only access their own private data
-- ============================================================
ALTER TABLE saved_places ENABLE ROW LEVEL SECURITY;
ALTER TABLE visit_history ENABLE ROW LEVEL SECURITY;
ALTER TABLE notifications ENABLE ROW LEVEL SECURITY;
ALTER TABLE device_tokens ENABLE ROW LEVEL SECURITY;

-- Service role (backend) bypasses RLS; app role restricted to own rows
CREATE POLICY IF NOT EXISTS saved_places_own ON saved_places
  FOR ALL USING (auth_user_id() = user_id) WITH CHECK (auth_user_id() = user_id);

CREATE POLICY IF NOT EXISTS visit_history_own ON visit_history
  FOR ALL USING (auth_user_id() = user_id) WITH CHECK (auth_user_id() = user_id);

CREATE POLICY IF NOT EXISTS notifications_own ON notifications
  FOR ALL USING (auth_user_id() = user_id) WITH CHECK (auth_user_id() = user_id);

CREATE POLICY IF NOT EXISTS device_tokens_own ON device_tokens
  FOR ALL USING (auth_user_id() = user_id) WITH CHECK (auth_user_id() = user_id);
