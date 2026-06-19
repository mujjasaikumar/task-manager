from __future__ import annotations

import uuid
from datetime import datetime
from typing import List, Optional

from pydantic import BaseModel, Field as PydField
from sqlmodel import Field, SQLModel, Column, JSON


# ---------- DB model ----------

class Task(SQLModel, table=True):
    id: str = Field(default_factory=lambda: f"t_{uuid.uuid4().hex[:12]}", primary_key=True)
    title: str
    description: Optional[str] = None
    category: str  # YEARLY | MONTHLY | WEEKLY | DAILY | MUST_DO_DAILY
    status: str = "PENDING"  # PENDING | COMPLETED
    priority: str = "MEDIUM"  # HIGH | MEDIUM | LOW
    year: int
    month: Optional[int] = None
    week_start: Optional[str] = None
    parent_id: Optional[str] = None
    due_date: Optional[str] = None
    created_at: datetime = Field(default_factory=datetime.utcnow)
    completed_at: Optional[datetime] = None
    completions: List[str] = Field(default_factory=list, sa_column=Column(JSON))


# ---------- Wire schemas (camelCase to match the frontend Task type) ----------

class TaskOut(BaseModel):
    id: str
    title: str
    description: Optional[str] = None
    category: str
    status: str
    priority: str
    year: int
    month: Optional[int] = None
    weekStart: Optional[str] = None
    parentId: Optional[str] = None
    dueDate: Optional[str] = None
    createdAt: str
    completedAt: Optional[str] = None
    completions: List[str] = PydField(default_factory=list)

    @classmethod
    def from_db(cls, t: Task) -> "TaskOut":
        return cls(
            id=t.id,
            title=t.title,
            description=t.description,
            category=t.category,
            status=t.status,
            priority=t.priority,
            year=t.year,
            month=t.month,
            weekStart=t.week_start,
            parentId=t.parent_id,
            dueDate=t.due_date,
            createdAt=t.created_at.isoformat(),
            completedAt=t.completed_at.isoformat() if t.completed_at else None,
            completions=t.completions or [],
        )


class TaskCreate(BaseModel):
    title: str = PydField(min_length=1, max_length=200)
    description: Optional[str] = None
    category: str
    status: Optional[str] = "PENDING"
    priority: str = "MEDIUM"
    year: int
    month: Optional[int] = None
    weekStart: Optional[str] = None
    parentId: Optional[str] = None
    dueDate: Optional[str] = None
    completions: Optional[List[str]] = None


class TaskUpdate(BaseModel):
    title: Optional[str] = None
    description: Optional[str] = None
    category: Optional[str] = None
    status: Optional[str] = None
    priority: Optional[str] = None
    year: Optional[int] = None
    month: Optional[int] = None
    weekStart: Optional[str] = None
    parentId: Optional[str] = None
    dueDate: Optional[str] = None
    completions: Optional[List[str]] = None


class ToggleHabitIn(BaseModel):
    date: str  # YYYY-MM-DD
