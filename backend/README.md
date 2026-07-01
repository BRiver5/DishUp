# DishUp — Backend (FastAPI)

Offline-friendly recipe manager API. No accounts: identity is a client-generated
device UUID sent on every request as the `X-Device-Id` header. All data is scoped
to that device id.

## Requirements

- Python 3.11+ (tested on 3.14)

## Setup

```bash
cd backend
python -m venv .venv
# Windows
.venv\Scripts\activate
# macOS/Linux
source .venv/bin/activate

pip install -r requirements.txt
cp .env.example .env          # then edit as needed
```

## Environment variables (`.env`)

| Var | Default | Notes |
|---|---|---|
| `DATABASE_URL` | `sqlite:///./dishup.db` | Swap for `postgresql+psycopg2://…` in prod (no code change). |
| `MEDIA_ROOT` | `./media` | Where uploaded recipe photos are stored on disk. |
| `BASE_URL` | `http://localhost:8000` | Used to build absolute photo URLs. On a physical device set this to your machine's LAN IP, e.g. `http://192.168.1.50:8000`. |
| `CORS_ORIGINS` | `*` | Comma-separated allowed origins. `*` = all (dev only). |

## Database migrations (Alembic)

```bash
alembic upgrade head          # apply migrations / create tables
# after changing models:
alembic revision --autogenerate -m "describe change"
```

## Run

```bash
uvicorn app.main:app --reload --host 0.0.0.0 --port 8000
```

- Interactive API docs: http://localhost:8000/docs
- Health check: http://localhost:8000/health
- Uploaded photos served at: http://localhost:8000/media/recipes/<file>

> `--host 0.0.0.0` is required for a physical phone / Expo Go on the same LAN to
> reach the API. Point the app's `API_BASE_URL` at your machine's LAN IP.

## API overview (prefix `/api/v1`, all require `X-Device-Id`)

- `GET /recipes?category=&search=` — list recipes (with latest rating each)
- `POST /recipes` — create (title, category, cook_time_minutes, servings, difficulty, ingredients[], steps[])
- `GET /recipes/{id}` — full detail (ingredients + steps ordered by position)
- `PUT /recipes/{id}` — update (404 if not owned)
- `DELETE /recipes/{id}` — delete (404 if not owned)
- `POST /recipes/{id}/photo` — multipart photo upload → returns `photo_url`
- `POST /recipes/{id}/cook` — log a cooking session → returns `log_id`
- `POST /cook-logs/{id}/rate` — `{ "rating": 1..5 }`
- `GET /kitchen/summary` — stats for the Profile screen
- `GET /kitchen/ratings` — "My Ratings" list

Errors: `400` missing device header, `404` not-found-or-not-owned, `422` validation.

## Tests

```bash
pytest -q
```
