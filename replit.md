# StudyShare - Student Knowledge Hub

## Overview

StudyShare is a collaborative platform where students share notes, discover resources, and support each other academically while earning rewards.

## Stack

- **Monorepo tool**: pnpm workspaces
- **Node.js version**: 24
- **Package manager**: pnpm
- **TypeScript version**: 5.9
- **Frontend**: React + Vite (artifacts/studyshare)
- **API framework**: Express 5 (artifacts/api-server)
- **Database**: PostgreSQL + Drizzle ORM
- **Validation**: Zod (`zod/v4`), `drizzle-zod`
- **API codegen**: Orval (from OpenAPI spec)
- **Auth**: Replit Auth (via x-replit-user-id headers)
- **Frontend libs**: React Query, framer-motion, react-hook-form, date-fns

## Structure

```text
artifacts-monorepo/
├── artifacts/
│   ├── studyshare/         # React + Vite frontend (served at /)
│   └── api-server/         # Express API server (served at /api)
├── lib/
│   ├── api-spec/           # OpenAPI spec + Orval codegen config
│   ├── api-client-react/   # Generated React Query hooks
│   ├── api-zod/            # Generated Zod schemas
│   └── db/                 # Drizzle ORM schema + DB connection
└── scripts/                # Utility scripts
```

## Features

### Core
1. **Resource Library** — Browse/search study materials (notes, flashcards, essays, past papers, YouTube, study guides) by subject and level
2. **Coins & XP Economy** — Students earn coins for uploading and contributing; redeem for rewards
3. **Download Quota** — 5 free downloads; more by uploading resources
4. **Upload System** — Upload resources with metadata; awaits mentor approval
5. **Badges & Achievements** — 10 achievement badges for milestones
6. **Leaderboard** — Anonymous/named ranking by uploads, XP, or coins
7. **Subject Channels** — Discussion spaces per subject with chat
8. **Mentor Profiles** — Subject experts who moderate and advise
9. **Calendar** — Upcoming exams and study reminders
10. **Profile Page** — Stats, coin history, badge gallery

## Database Schema

- `users` — User accounts with coins, XP, level, download quota
- `resources` — Study materials with approval workflow
- `resource_ratings` — Per-user ratings for resources
- `resource_favorites` — User favorites
- `resource_downloads` — Download tracking
- `coin_transactions` — Coin earn/spend history
- `channels` — Subject discussion channels
- `messages` — Channel messages
- `badges` — Achievement badge definitions
- `user_badges` — Which badges users have earned
- `calendar_events` — Exam dates and study reminders
- `mentors` — Mentor profiles linked to users

## API Routes

All at `/api`:
- `GET /healthz` — Health check
- `GET /auth/me` — Current user (creates on first login)
- `GET /resources` — List approved resources (filterable)
- `POST /resources` — Upload a resource
- `GET /resources/pending` — Pending for mentor review
- `GET /resources/favorites` — User favorites
- `GET /resources/:id` — Single resource
- `POST /resources/:id/rate` — Rate a resource
- `POST /resources/:id/favorite` — Toggle favorite
- `POST /resources/:id/approve` — Approve (mentor only)
- `GET /users/:id` — User profile
- `POST /users/me/downloads` — Download a resource
- `GET /coins/balance` — Coin/XP balance
- `GET /coins/transactions` — Transaction history
- `POST /coins/redeem` — Redeem coins for reward
- `GET /leaderboard` — Rankings
- `GET /channels` — Subject channels
- `GET /channels/:id/messages` — Channel messages
- `POST /channels/:id/messages` — Post message
- `GET /badges` — User's earned badges
- `GET /badges/all` — All available badges
- `GET /calendar/events` — Upcoming events
- `POST /calendar/events` — Create study reminder
- `GET /mentors` — Mentor profiles

## Seeded Data

- 10 subject channels (IGCSE Biology, A Level Maths, etc. + Chat Lounge)
- 12 sample approved resources across various subjects and levels
- 10 achievement badges
- 7 upcoming calendar events (exams and mock exams)
- 3 mentor profiles (Dr. Smith, Ms. Johnson, Mr. Chen)
- Coin rewards catalog: Joma voucher, BVIS merch, profile decorations, study room items
