# Saikumar Backend — FastAPI + Postgres

Standalone Python service backing the Saikumar frontend.

Stack: **FastAPI · SQLAlchemy 2.0 · Alembic · PostgreSQL**.

## Quick start (Docker)

One command brings up Postgres + the API with migrations applied:

```bash
cd backend
docker compose up --build
```

- API:    http://localhost:8000
- Swagger: http://localhost:8000/docs  (dropdowns for `category`/`status`/`priority`)
- Health: http://localhost:8000/health

## Local development (without Docker)

```bash
cd backend
python -m venv .venv && source .venv/bin/activate
pip install -r requirements.txt
cp .env.example .env   # edit DATABASE_URL if needed
alembic upgrade head
uvicorn app.main:app --reload
```

Requires a running Postgres 14+.

## Migrations (Alembic)

```bash
# After editing app/models.py:
alembic revision --autogenerate -m "add my column"
alembic upgrade head

# Rollback one step:
alembic downgrade -1
```

## Environment variables

| Var | Description |
|-----|-------------|
| `DATABASE_URL` | `postgresql+psycopg://user:pass@host:5432/dbname` |
| `CORS_ORIGINS` | Comma-separated allowed origins (`*` for all) |

## Deploying

- **Fly.io / Railway / Render**: deploy the `backend/` folder using the included `Dockerfile`. Provision a managed Postgres and set `DATABASE_URL` + `CORS_ORIGINS`. The container runs `alembic upgrade head` on boot.

## Connecting the frontend

Set in the project root `.env`:

```
VITE_API_URL=http://localhost:8000
```
