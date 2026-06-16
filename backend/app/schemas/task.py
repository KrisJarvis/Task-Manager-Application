import uuid
from datetime import datetime
from typing import Optional

from pydantic import BaseModel, Field, ConfigDict, field_validator


class TaskCreate(BaseModel):
    title: str = Field(..., min_length=1, max_length=200)
    description: Optional[str] = None
    status: Optional[str] = Field(default='todo')
    priority: Optional[str] = Field(default='medium')
    due_date: Optional[datetime] = None

    @field_validator('status')
    @classmethod
    def validate_status(cls, v: Optional[str]) -> Optional[str]:
        if v is not None and v not in ('todo', 'in_progress', 'done'):
            raise ValueError('Status must be one of: todo, in_progress, done')
        return v

    @field_validator('priority')
    @classmethod
    def validate_priority(cls, v: Optional[str]) -> Optional[str]:
        if v is not None and v not in ('low', 'medium', 'high', 'urgent'):
            raise ValueError('Priority must be one of: low, medium, high, urgent')
        return v


class TaskUpdate(BaseModel):
    title: Optional[str] = Field(default=None, min_length=1, max_length=200)
    description: Optional[str] = None
    status: Optional[str] = None
    priority: Optional[str] = None
    due_date: Optional[datetime] = None

    @field_validator('status')
    @classmethod
    def validate_status(cls, v: Optional[str]) -> Optional[str]:
        if v is not None and v not in ('todo', 'in_progress', 'done'):
            raise ValueError('Status must be one of: todo, in_progress, done')
        return v

    @field_validator('priority')
    @classmethod
    def validate_priority(cls, v: Optional[str]) -> Optional[str]:
        if v is not None and v not in ('low', 'medium', 'high', 'urgent'):
            raise ValueError('Priority must be one of: low, medium, high, urgent')
        return v


from app.schemas.attachment import AttachmentResponse
from app.schemas.activity_log import ActivityLogResponse


class TaskResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: uuid.UUID
    title: str
    description: Optional[str] = None
    status: str
    priority: str
    due_date: Optional[datetime] = None
    user_id: uuid.UUID
    created_at: datetime
    updated_at: Optional[datetime] = None


class TaskDetailResponse(TaskResponse):
    attachments: list[AttachmentResponse] = []
    activity_logs: list[ActivityLogResponse] = []


class TaskListResponse(BaseModel):
    items: list[TaskResponse]
    total: int
    page: int
    page_size: int
    total_pages: int

