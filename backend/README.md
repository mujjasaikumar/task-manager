# Momentum FastAPI Backend

A standalone FastAPI service that backs the Momentum task manager frontend.

## Endpoints

- `GET  /health`
- `GET  /tasks?category=&year=&month=&status=`
- `GET  /tasks/{id}`
- `POST /tasks`
- `PATCH /tasks/{id}`
- `DELETE /tasks/{id}`
- `POST /tasks/{id}/toggle`            — toggle PENDING ⇄ COMPLETED
- `POST /tasks/{id}/habit-toggle`      — body `{ "date": "YYYY-MM-DD" }`

Interactive docs: `GET /docs` (Swagger), `GET /redoc`.

## Run locally

```bash
cd backend
python -m venv .venv && source .venv/bin/activate
pip install -r requirements.txt
uvicorn app.main:app --reload --port 8000
```

Defaults to SQLite at `./tasks.db`. Override with `DATABASE_URL` (e.g. Postgres).

## Environment variables

| Var            | Default                | Description                                |
| -------------- | ---------------------- | ------------------------------------------ |
| `DATABASE_URL` | `sqlite:///./tasks.db` | SQLAlchemy URL. Use Postgres in production. |
| `CORS_ORIGINS` | `*`                    | Comma-separated origins for the frontend.  |

## Docker

```bash
docker build -t momentum-api ./backend
docker run -p 8000:8000 -e CORS_ORIGINS="https://your-frontend" momentum-api
```

## Deploy

- **Fly.io** — `fly launch` inside `backend/`, then `fly deploy`.
- **Railway / Render** — point to the `backend/` directory, build with the Dockerfile.
- For production set `DATABASE_URL` to a managed Postgres and a real `CORS_ORIGINS`.

## Connect the frontend

Set the Vite env var before running / building the frontend:

```
VITE_API_URL=https://your-api.example.com
```

When unset the frontend keeps using the in-browser mock store.
