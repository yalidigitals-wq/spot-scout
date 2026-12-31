-- Set the authenticated user ID for RLS policies
-- Backend calls: SELECT set_config('app.current_user_id', $1, true);
CREATE OR REPLACE FUNCTION auth_user_id() RETURNS UUID AS $$
DECLARE
  val TEXT := current_setting('app.current_user_id', true);
BEGIN
  IF val IS NULL OR val = '' THEN
    RETURN NULL;
  END IF;
  RETURN val::UUID;
END;
$$ LANGUAGE plpgsql IMMUTABLE;
