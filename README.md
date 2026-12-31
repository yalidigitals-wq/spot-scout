# Spot Scout — Tourist Crowd App (Beta)

India-only crowd-intelligence app for travellers and tourists. Users select and vote on places so other tourists can see how crowded a spot is, what traffic is like, and whether to reconsider visiting. The app never shows who is visiting, only how many.

## Status
Beta version — family & friends testing (≤50 users). Production deploy planned after review collection.

## Features (Beta)
- Crowd voting with red/yellow/green indicator
- Freshness and confidence on every status
- Queue/wait-time reporting
- Best time to visit with trend graphs
- Indian travel calendar (holidays, festivals, school holidays)
- On-ground condition updates
- Report incorrect info (fee, hours, parking, closure)
- Nearby less-crowded alternatives
- Guest browsing (no account needed to browse)
- Search by spot name, city, state, category, nearby location
- Save/Wishlist (account required)
- Spot notifications for saved spots
- Travel-time-aware crowd info

## Tech Stack
- **Frontend:** React Native + TypeScript
- **Backend:** Node.js + TypeScript (Express or NestJS)
- **Database:** PostgreSQL + PostGIS
- **Caching:** Redis
- **Auth:** Phone OTP / Google Sign-in
- **Maps:** Google Maps API
- **Notifications:** Firebase Cloud Messaging
- **Analytics:** GA4

## Getting Started
```bash
# Install dependencies
npm install

# Set up environment variables
cp .env.example .env
# Fill in your keys

# Start backend
cd apps/backend && npm run dev

# Start mobile
cd apps/mobile && npm start
```

## Project Structure
```
spot-scout/
├── apps/
│   ├── mobile/          # React Native app
│   └── backend/         # Node.js API
├── docs/
│   ├── plans/           # Feature plans
│   ├── design/          # Design specs
│   └── security/        # Security docs
├── RULES.md             # Development & security rules
├── .env.example         # Environment template
└── .gitignore
```

## Security
Security is a fundamental requirement. See `RULES.md` for the full security and development rules.

## License
Private — Probots (Kushal). Company work belongs to Probots.
