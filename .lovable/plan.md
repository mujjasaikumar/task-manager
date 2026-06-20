## Goals
1. Backend on **PostgreSQL** with **Alembic** migrations, typed enums (dropdowns in Swagger).
2. Frontend reads/writes **only** through the API — no mock data, no `sampleTasks`, no localStorage fallback.
3. Fix dashboard chart "width(-1) height(-1)" error.
4. Clean repo layout, deployment-ready (Docker + env templates).

---

## 1. Repo layout

Lovable requires the frontend (`src/`, `package.json`, `vite.config.ts`, …) to live at the project root — it cannot be moved into a `frontend/` subfolder without breaking the build/preview pipeline. The current layout is already logically separated:

```text
/  (frontend — Lovable-managed, must stay at root)
├── src/
├── package.json
└── backend/   ← sibling, fully self-contained Python project
```

I'll treat this as the "separated" structure and tighten `backend/` so it's a standalone deployable project (own README, Dockerfile, alembic, .env.example, compose file). If you'd rather move the frontend under `frontend/` we'd have to drop Lovable preview/deploy — flag this if that trade-off is acceptable.

---

## 2. Backend — Postgres + Alembic + enums

### Dependencies (`backend/requirements.txt`)
Add: `sqlalchemy>=2.0`, `psycopg[binary]>=3.2`, `alembic>=1.13`, `python-dotenv`. Drop `sqlmodel` — switch to plain SQLAlchemy 2.0 ORM (cleaner Alembic autogenerate, native Enum support).

### Models (`backend/app/models.py`)
Convert to SQLAlchemy `DeclarativeBase`. Use **Python `enum.Enum`** classes mapped to Postgres `ENUM` types so FastAPI/Swagger renders them as dropdowns automatically:

- `TaskCategory` = YEARLY | MONTHLY | WEEKLY | DAILY | MUST_DO_DAILY
- `TaskStatus` = PENDING | COMPLETED
- `TaskPriority` = HIGH | MEDIUM | LOW

`Task` columns: `id` (uuid PK), `title`, `description`, `category`, `status`, `priority`, `year`, `month`, `week_start` (date), `parent_id` (FK→tasks.id, nullable, ON DELETE SET NULL), `due_date` (date), `created_at`, `completed_at`, `completions` (`ARRAY(Date)` in Postgres).

### Pydantic schemas (`backend/app/schemas.py`)
Split out of models. Use the enum classes as field types → Swagger gets dropdowns for `category`, `status`, `priority` on `POST /tasks`, `PATCH /tasks/{id}`, and the `GET /tasks` query params. Add good `examples=` and `description=` to every field for a polished `/docs` page.

### DB layer (`backend/app/db.py`)
- Read `DATABASE_URL` (e.g. `postgresql+psycopg://user:pass@host:5432/momentum`).
- Drop SQLite, drop `init_db()` (Alembic owns schema now).
- Expose `engine`, `SessionLocal`, `get_session` dependency.

### Alembic
- `backend/alembic.ini`, `backend/migrations/env.py` wired to `app.db.Base.metadata` and `DATABASE_URL` from env.
- Initial migration creating the three Postgres ENUM types + `tasks` table + FK + indexes (`category`, `year`, `month`, `parent_id`).

### Routes (`backend/app/main.py`)
Same endpoints as today, but:
- Query params for `GET /tasks` typed with the enums (Swagger dropdowns).
- Validation errors surface as 422 with field info.
- Add `GET /tasks/{id}/children` for parent→child lookups (used by Monthly/Weekly dropdowns).

### Deployment artefacts
- `backend/Dockerfile` — install deps, run `alembic upgrade head && uvicorn app.main:app`.
- `backend/docker-compose.yml` — `db` (postgres:16) + `api` services, volume for pgdata, healthcheck-gated startup.
- `backend/.env.example` — `DATABASE_URL`, `CORS_ORIGINS`.
- `backend/README.md` — local dev (compose up), creating migrations (`alembic revision --autogenerate -m "..."`), deploying to Fly/Render/Railway.

---

## 3. Frontend — API only, no mock data

- **Delete** `src/data/sampleTasks.ts`.
- **`src/store/taskStore.ts`**: remove `sampleTasks` import; initial `tasks: []`; remove `tasks` from `persist.partialize` (only UI state persists: `selectedYear`, `selectedMonth`, `sidebarCollapsed`). Store becomes a cache of server state.
- **`src/services/taskService.ts`**: remove `mockService` and the `API_URL ? api : mock` fallback. Always call the API. Throw if `VITE_API_URL` is unset (with a clear console error). Add a `.env.example` at root: `VITE_API_URL=http://localhost:8000`.
- **Loading/error**: introduce `useTasksQuery` hook backed by TanStack Query (already in the stack) — `queryKey: ['tasks']`, fetches via `taskService.getTasks()`. Mutations (`create`, `update`, `delete`, `toggle`, `habit-toggle`) invalidate the query. Components consume the hook and show real loading skeletons / empty states instead of silently rendering stale local state.
- Route components (`daily.tsx`, `weekly.tsx`, `monthly.tsx`, `yearly.tsx`, `must-do.tsx`, `index.tsx`) switch from `useTaskStore((s) => s.tasks)` to the new hook. No `.tsx` ships sample data.

---

## 4. Dashboard chart error fix

Recharts' `ResponsiveContainer` measures its parent; when the parent has `height: 0` (e.g. inside a CSS grid cell during first paint, or inside a collapsed/zero-width flex item) it reports `-1 / -1`. Fixes applied in `src/components/dashboard/Charts.tsx` and `src/routes/index.tsx`:

- Give each chart `CardContent` an explicit pixel height (`h-[260px]`) **and** `w-full min-w-0`, and ensure the surrounding grid cell uses `min-w-0` so flex/grid children can shrink properly.
- Wrap each `ResponsiveContainer` with a `<div className="h-full w-full min-h-[240px] min-w-0">` so it always has a positive box even mid-layout.
- Defer rendering until tasks have loaded (the `useTasksQuery` `isLoading` gate) so charts don't mount inside a 0-height skeleton placeholder.

---

## 5. Deployment readiness checklist

- `.env.example` files at root and in `backend/`.
- `backend/docker-compose.yml` for one-command local stack.
- Backend image runs migrations on boot.
- Root `README.md` updated with: "run `docker compose up` in `backend/`, then set `VITE_API_URL` and run the frontend".
- CORS configurable via `CORS_ORIGINS`.

---

## Technical notes

- Switching SQLModel → SQLAlchemy 2.0 is intentional: SQLModel's Alembic story is rough and its enum support is awkward. Pydantic v2 schemas stay; only the ORM layer changes.
- Postgres native `ENUM` + Python `Enum` is what makes the Swagger dropdowns "just work" — no extra config needed.
- The frontend store keeps Zustand for UI state (filters, selected year, sidebar) but server state moves to TanStack Query. This is the standard split and avoids stale-cache bugs after the mock removal.
- No changes to auth (none exists yet); if you want auth before deploy, call it out and I'll add a follow-up plan.
