from __future__ import annotations

from datetime import date, datetime
from typing import List, Optional

from pydantic import BaseModel, ConfigDict, Field

from .enums import TaskCategory, TaskPriority, TaskStatus
from .models import Task


class TaskOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: str
    title: str
    description: Optional[str] = None
    category: TaskCategory
    status: TaskStatus
    priority: TaskPriority
    year: int
    month: Optional[int] = None
    weekStart: Optional[date] = Field(default=None, alias="weekStart")
    parentId: Optional[str] = Field(default=None, alias="parentId")
    dueDate: Optional[date] = Field(default=None, alias="dueDate")
    createdAt: datetime
    completedAt: Optional[datetime] = None
    completions: List[date] = Field(default_factory=list)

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
            createdAt=t.created_at,
            completedAt=t.completed_at,
            completions=list(t.completions or []),
        )


class TaskCreate(BaseModel):
    title: str = Field(..., min_length=1, max_length=200, examples=["Ship landing page"])
    description: Optional[str] = Field(default=None, examples=["Hero, features, pricing"])
    category: TaskCategory = Field(..., description="Task category — rendered as dropdown in Swagger")
    status: TaskStatus = Field(default=TaskStatus.PENDING)
    priority: TaskPriority = Field(default=TaskPriority.MEDIUM)
    year: int = Field(..., ge=2000, le=2100, examples=[2026])
    month: Optional[int] = Field(default=None, ge=1, le=12)
    weekStart: Optional[date] = Field(default=None, description="Monday of the target week")
    parentId: Optional[str] = Field(default=None, description="Yearly→Monthly or Monthly→Weekly link")
    dueDate: Optional[date] = None
    completions: Optional[List[date]] = None


class TaskUpdate(BaseModel):
    title: Optional[str] = Field(default=None, min_length=1, max_length=200)
    description: Optional[str] = None
    category: Optional[TaskCategory] = None
    status: Optional[TaskStatus] = None
    priority: Optional[TaskPriority] = None
    year: Optional[int] = Field(default=None, ge=2000, le=2100)
    month: Optional[int] = Field(default=None, ge=1, le=12)
    weekStart: Optional[date] = None
    parentId: Optional[str] = None
    dueDate: Optional[date] = None
    completions: Optional[List[date]] = None


class ToggleHabitIn(BaseModel):
    habit_date: date = Field(..., description="ISO date (YYYY-MM-DD) to toggle for this habit")
