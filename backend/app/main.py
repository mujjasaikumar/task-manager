import os
from datetime import date, datetime, timezone
from typing import List, Optional

from fastapi import Depends, FastAPI, HTTPException, Query
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy import select
from sqlalchemy.orm import Session

from .db import get_session
from .enums import TaskCategory, TaskPriority, TaskStatus
from .models import Task
from .schemas import TaskCreate, TaskOut, TaskUpdate, ToggleHabitIn

app = FastAPI(
    title="Saikumar Task API",
    version="1.0.0",
    description="Task management API backing the Saikumar dashboard.",
)

origins = [o.strip() for o in os.getenv("CORS_ORIGINS", "*").split(",") if o.strip()]
app.add_middleware(
    CORSMiddleware,
    allow_origins=origins or ["*"],
    allow_credentials=False,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.get("/health", tags=["meta"])
def health():
    return {"status": "ok"}


# ---------- Tasks ----------

@app.get("/tasks", response_model=List[TaskOut], tags=["tasks"])
def list_tasks(
    category: Optional[TaskCategory] = Query(default=None, description="Filter by category"),
    status: Optional[TaskStatus] = Query(default=None, description="Filter by status"),
    priority: Optional[TaskPriority] = Query(default=None, description="Filter by priority"),
    year: Optional[int] = Query(default=None, ge=2000, le=2100),
    month: Optional[int] = Query(default=None, ge=1, le=12),
    parent_id: Optional[str] = Query(default=None, description="Children of a given parent task"),
    session: Session = Depends(get_session),
):
    stmt = select(Task)
    if category:
        stmt = stmt.where(Task.category == category)
    if status:
        stmt = stmt.where(Task.status == status)
    if priority:
        stmt = stmt.where(Task.priority == priority)
    if year is not None:
        stmt = stmt.where(Task.year == year)
    if month is not None:
        stmt = stmt.where(Task.month == month)
    if parent_id:
        stmt = stmt.where(Task.parent_id == parent_id)
    rows = session.execute(stmt.order_by(Task.created_at.desc())).scalars().all()
    return [TaskOut.from_db(t) for t in rows]


@app.get("/tasks/{task_id}", response_model=TaskOut, tags=["tasks"])
def get_task(task_id: str, session: Session = Depends(get_session)):
    t = session.get(Task, task_id)
    if not t:
        raise HTTPException(status_code=404, detail="Task not found")
    return TaskOut.from_db(t)


@app.get("/tasks/{task_id}/children", response_model=List[TaskOut], tags=["tasks"])
def list_children(task_id: str, session: Session = Depends(get_session)):
    rows = session.execute(select(Task).where(Task.parent_id == task_id)).scalars().all()
    return [TaskOut.from_db(t) for t in rows]


@app.post("/tasks", response_model=TaskOut, status_code=201, tags=["tasks"])
def create_task(payload: TaskCreate, session: Session = Depends(get_session)):
    t = Task(
        title=payload.title,
        description=payload.description,
        category=payload.category,
        status=payload.status or TaskStatus.PENDING,
        priority=payload.priority,
        year=payload.year,
        month=payload.month,
        week_start=payload.weekStart,
        parent_id=payload.parentId,
        due_date=payload.dueDate,
        completions=list(payload.completions or []),
    )
    if t.status == TaskStatus.COMPLETED:
        t.completed_at = datetime.now(timezone.utc)
    session.add(t)
    session.commit()
    session.refresh(t)
    return TaskOut.from_db(t)


@app.patch("/tasks/{task_id}", response_model=TaskOut, tags=["tasks"])
def update_task(task_id: str, payload: TaskUpdate, session: Session = Depends(get_session)):
    t = session.get(Task, task_id)
    if not t:
        raise HTTPException(status_code=404, detail="Task not found")

    data = payload.model_dump(exclude_unset=True)

    field_map = {"weekStart": "week_start", "parentId": "parent_id", "dueDate": "due_date"}
    for src, dst in field_map.items():
        if src in data:
            setattr(t, dst, data.pop(src))

    for k, v in data.items():
        setattr(t, k, v)

    if "status" in data:
        t.completed_at = datetime.now(timezone.utc) if data["status"] == TaskStatus.COMPLETED else None

    session.commit()
    session.refresh(t)
    return TaskOut.from_db(t)


@app.delete("/tasks/{task_id}", status_code=204, tags=["tasks"])
def delete_task(task_id: str, session: Session = Depends(get_session)):
    t = session.get(Task, task_id)
    if not t:
        raise HTTPException(status_code=404, detail="Task not found")
    session.delete(t)
    session.commit()
    return None


@app.post("/tasks/{task_id}/toggle", response_model=TaskOut, tags=["tasks"])
def toggle_complete(task_id: str, session: Session = Depends(get_session)):
    t = session.get(Task, task_id)
    if not t:
        raise HTTPException(status_code=404, detail="Task not found")
    if t.status == TaskStatus.COMPLETED:
        t.status = TaskStatus.PENDING
        t.completed_at = None
    else:
        t.status = TaskStatus.COMPLETED
        t.completed_at = datetime.now(timezone.utc)
    session.commit()
    session.refresh(t)
    return TaskOut.from_db(t)


@app.post("/tasks/{task_id}/habit-toggle", response_model=TaskOut, tags=["tasks"])
def toggle_habit(task_id: str, payload: ToggleHabitIn, session: Session = Depends(get_session)):
    t = session.get(Task, task_id)
    if not t:
        raise HTTPException(status_code=404, detail="Task not found")
    completions = set(t.completions or [])
    d: date = payload.habit_date
    if d in completions:
        completions.remove(d)
    else:
        completions.add(d)
    t.completions = sorted(completions)
    today = date.today()
    t.status = TaskStatus.COMPLETED if today in completions else TaskStatus.PENDING
    if t.status == TaskStatus.COMPLETED and t.completed_at is None:
        t.completed_at = datetime.now(timezone.utc)
    if t.status == TaskStatus.PENDING:
        t.completed_at = None
    session.commit()
    session.refresh(t)
    return TaskOut.from_db(t)
