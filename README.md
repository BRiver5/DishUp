# DishUp

> Cook like a pro, eat like a king.

A small, offline-friendly recipe manager. Add your recipes (photo, category,
cook time, servings, difficulty, ingredients, steps), browse and filter them,
cook them with a step-by-step mode, rate them, and see a personal "Kitchen"
dashboard with stats and charts.

**No accounts.** Identity is a locally generated device UUID sent as an
`X-Device-Id` header on every request. No email, password, or login anywhere.

## Layout

| Folder | What | Stack |
|---|---|---|
| [`backend/`](backend/) | REST API + SQLite/Postgres + media storage | FastAPI, SQLAlchemy 2.x, Alembic |
| [`frontend/`](frontend/) | Mobile app | Expo SDK 54, Expo Router, React Query, Reanimated |

## Quick start

1. **Backend** (see [backend/README.md](backend/README.md)):
   ```bash
   cd backend
   python -m venv .venv && .venv\Scripts\activate   # Windows
   pip install -r requirements.txt
   alembic upgrade head
   uvicorn app.main:app --reload --host 0.0.0.0 --port 8000
   ```
   Docs at http://localhost:8000/docs

2. **Frontend** (see [frontend/README.md](frontend/README.md)) — requires Node.js 20+:
   ```bash
   cd frontend
   npm install
   npx expo install --fix
   npx expo start
   ```
   Set `expo.extra.apiBaseUrl` in `frontend/app.json` to your machine's LAN IP
   when running on a physical device.

## Status

- Backend: complete, with Alembic migrations and a passing pytest suite
  (`cd backend && pytest`), including device-isolation, cook/rate, kitchen
  aggregates, and an end-to-end photo-upload path.
- Frontend: all screens implemented (Home, Search, Add Recipe, Recipe Detail,
  Start Cooking, Your Kitchen) with Reanimated animations, real image upload,
  loading/error/empty states, on-brand icon/splash, and a Privacy Policy screen.

## Google Play notes

- Replace the placeholder app id `com.dishup.app` in `frontend/app.json` with a
  real reverse-domain id before a release build.
- Camera / photo-library permission strings and a Privacy Policy screen are in
  place. Build a release AAB with `eas build -p android --profile production`.
