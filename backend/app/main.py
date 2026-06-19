import os
from datetime import datetime
from typing import List, Optional

from fastapi import Depends, FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from sqlmodel import Session, select

from .db import init_db, get_session
from .models import Task, TaskCreate, TaskOut, TaskUpdate, ToggleHabitIn

app = FastAPI(title="Momentum Task API", version="1.0.0")

origins = os.getenv("CORS_ORIGINS", "*").split(",")
app.add_middleware(
    CORSMiddleware,
    allow_origins=[o.strip() for o in origins],
    allow_credentials=False,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.on_event("startup")
def on_startup() -> None:
    init_db()


@app.get("/health")
def health():
    return {"status": "ok"}


# ---------- Tasks ----------

@app.get("/tasks", response_model=List[TaskOut])
def list_tasks(
    category: Optional[str] = None,
    year: Optional[int] = None,
    month: Optional[int] = None,
    status: Optional[str] = None,
    session: Session = Depends(get_session),
):
    q = select(Task)
    if category:
        q = q.where(Task.category == category)
    if year is not None:
        q = q.where(Task.year == year)
    if month is not None:
        q = q.where(Task.month == month)
    if status:
        q = q.where(Task.status == status)
    rows = session.exec(q).all()
    return [TaskOut.from_db(t) for t in rows]


@app.get("/tasks/{task_id}", response_model=TaskOut)
def get_task(task_id: str, session: Session = Depends(get_session)):
    t = session.get(Task, task_id)
    if not t:
        raise HTTPException(status_code=404, detail="Task not found")
    return TaskOut.from_db(t)


@app.post("/tasks", response_model=TaskOut, status_code=201)
def create_task(payload: TaskCreate, session: Session = Depends(get_session)):
    t = Task(
        title=payload.title,
        description=payload.description,
        category=payload.category,
        status=payload.status or "PENDING",
        priority=payload.priority,
        year=payload.year,
        month=payload.month,
        week_start=payload.weekStart,
        parent_id=payload.parentId,
        due_date=payload.dueDate,
        completions=payload.completions or [],
    )
    session.add(t)
    session.commit()
    session.refresh(t)
    return TaskOut.from_db(t)


@app.patch("/tasks/{task_id}", response_model=TaskOut)
def update_task(task_id: str, payload: TaskUpdate, session: Session = Depends(get_session)):
    t = session.get(Task, task_id)
    if not t:
        raise HTTPException(status_code=404, detail="Task not found")

    data = payload.model_dump(exclude_unset=True)
    if "weekStart" in data:
        t.week_start = data.pop("weekStart")
    if "parentId" in data:
        t.parent_id = data.pop("parentId")
    if "dueDate" in data:
        t.due_date = data.pop("dueDate")

    for k, v in data.items():
        setattr(t, k, v)

    if "status" in data:
        t.completed_at = datetime.utcnow() if data["status"] == "COMPLETED" else None

    session.add(t)
    session.commit()
    session.refresh(t)
    return TaskOut.from_db(t)


@app.delete("/tasks/{task_id}", status_code=204)
def delete_task(task_id: str, session: Session = Depends(get_session)):
    t = session.get(Task, task_id)
    if not t:
        raise HTTPException(status_code=404, detail="Task not found")
    session.delete(t)
    session.commit()
    return None


@app.post("/tasks/{task_id}/toggle", response_model=TaskOut)
def toggle_complete(task_id: str, session: Session = Depends(get_session)):
    t = session.get(Task, task_id)
    if not t:
        raise HTTPException(status_code=404, detail="Task not found")
    if t.status == "COMPLETED":
        t.status = "PENDING"
        t.completed_at = None
    else:
        t.status = "COMPLETED"
        t.completed_at = datetime.utcnow()
    session.add(t)
    session.commit()
    session.refresh(t)
    return TaskOut.from_db(t)


@app.post("/tasks/{task_id}/habit-toggle", response_model=TaskOut)
def toggle_habit(task_id: str, payload: ToggleHabitIn, session: Session = Depends(get_session)):
    t = session.get(Task, task_id)
    if not t:
        raise HTTPException(status_code=404, detail="Task not found")
    completions = set(t.completions or [])
    if payload.date in completions:
        completions.remove(payload.date)
    else:
        completions.add(payload.date)
    t.completions = sorted(completions)
    today = datetime.utcnow().date().isoformat()
    t.status = "COMPLETED" if today in completions else "PENDING"
    session.add(t)
    session.commit()
    session.refresh(t)
    return TaskOut.from_db(t)
