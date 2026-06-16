import uuid
from typing import Annotated, Optional
from fastapi import APIRouter, Depends, Query, status
from sqlalchemy import select, func, case
from sqlalchemy.ext.asyncio import AsyncSession

from app.database import get_db
from app.models.task import Task
from app.models.user import User
from app.schemas.task import TaskResponse, TaskListResponse
from app.schemas.user import UserResponse
from app.dependencies import require_admin

router = APIRouter(prefix="/admin", tags=["admin"])


@router.get("/tasks", response_model=TaskListResponse)
async def admin_list_tasks(
    current_admin: Annotated[User, Depends(require_admin)],
    db: Annotated[AsyncSession, Depends(get_db)],
    status: Optional[str] = Query(None, description="Filter by status (todo, in_progress, done)"),
    priority: Optional[str] = Query(None, description="Filter by priority (low, medium, high, urgent)"),
    search: Optional[str] = Query(None, description="Search by title"),
    sort_by: str = Query("created_at", description="Sort field (created_at, due_date, priority, title)"),
    sort_order: str = Query("desc", description="Sort order (asc, desc)"),
    page: int = Query(1, ge=1, description="Page number"),
    page_size: int = Query(10, ge=1, le=50, description="Items per page"),
):
    # Base query for all tasks
    query = select(Task)

    # Apply filters
    if status:
        query = query.where(Task.status == status)
    if priority:
        query = query.where(Task.priority == priority)
    if search:
        query = query.where(Task.title.ilike(f"%{search}%"))

    # Count total items matching filter
    count_query = select(func.count()).select_from(query.subquery())
    count_result = await db.execute(count_query)
    total_items = count_result.scalar() or 0

    # Apply sorting
    if sort_by == "priority":
        priority_case = case(
            (Task.priority == "urgent", 4),
            (Task.priority == "high", 3),
            (Task.priority == "medium", 2),
            (Task.priority == "low", 1),
            else_=0
        )
        order_expr = priority_case.desc() if sort_order == "desc" else priority_case.asc()
    else:
        sort_col = getattr(Task, sort_by, Task.created_at)
        order_expr = sort_col.desc() if sort_order == "desc" else sort_col.asc()

    query = query.order_by(order_expr)

    # Apply pagination
    offset = (page - 1) * page_size
    query = query.offset(offset).limit(page_size)

    result = await db.execute(query)
    tasks = result.scalars().all()

    total_pages = (total_items + page_size - 1) // page_size if total_items > 0 else 0

    return TaskListResponse(
        items=[TaskResponse.model_validate(t) for t in tasks],
        total=total_items,
        page=page,
        page_size=page_size,
        total_pages=total_pages,
    )


@router.get("/stats")
async def admin_get_stats(
    current_admin: Annotated[User, Depends(require_admin)],
    db: Annotated[AsyncSession, Depends(get_db)],
):
    total_query = select(func.count(Task.id))
    total_result = await db.execute(total_query)
    total_tasks = total_result.scalar() or 0

    completed_query = select(func.count(Task.id)).where(Task.status == "done")
    completed_result = await db.execute(completed_query)
    completed_tasks = completed_result.scalar() or 0

    pending_tasks = total_tasks - completed_tasks

    return {
        "totalTasks": total_tasks,
        "completedTasks": completed_tasks,
        "pendingTasks": pending_tasks,
    }


@router.get("/users", response_model=list[UserResponse])
async def admin_list_users(
    current_admin: Annotated[User, Depends(require_admin)],
    db: Annotated[AsyncSession, Depends(get_db)],
):
    result = await db.execute(select(User).order_by(User.created_at.desc()))
    users = result.scalars().all()
    return [UserResponse.model_validate(u) for u in users]
