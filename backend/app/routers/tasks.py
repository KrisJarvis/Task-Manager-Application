import uuid
from typing import Annotated, Optional
from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy import select, func, case, and_
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.orm import selectinload

from app.database import get_db
from app.models.task import Task
from app.models.user import User
from app.models.activity_log import ActivityLog
from app.schemas.task import TaskCreate, TaskUpdate, TaskResponse, TaskDetailResponse, TaskListResponse
from app.dependencies import get_current_user
from app.services.websocket import manager

router = APIRouter(prefix="/tasks", tags=["tasks"])


@router.post("", response_model=TaskResponse, status_code=status.HTTP_201_CREATED)
async def create_task(
    task_in: TaskCreate,
    current_user: Annotated[User, Depends(get_current_user)],
    db: Annotated[AsyncSession, Depends(get_db)],
):
    new_task = Task(
        title=task_in.title,
        description=task_in.description,
        status=task_in.status,
        priority=task_in.priority,
        due_date=task_in.due_date,
        user_id=current_user.id,
    )
    db.add(new_task)
    await db.commit()
    await db.refresh(new_task)

    # Create activity log
    log = ActivityLog(
        task_id=new_task.id,
        user_id=current_user.id,
        action="created",
    )
    db.add(log)
    await db.commit()

    # Broadcast task creation
    task_data = TaskResponse.model_validate(new_task)
    await manager.broadcast({
        "type": "task_created",
        "data": task_data.model_dump(mode="json")
    })

    return new_task


@router.get("", response_model=TaskListResponse)
async def list_tasks(
    current_user: Annotated[User, Depends(get_current_user)],
    db: Annotated[AsyncSession, Depends(get_db)],
    status: Optional[str] = Query(None, description="Filter by status (todo, in_progress, done)"),
    priority: Optional[str] = Query(None, description="Filter by priority (low, medium, high, urgent)"),
    search: Optional[str] = Query(None, description="Search by title"),
    sort_by: str = Query("created_at", description="Sort field (created_at, due_date, priority, title)"),
    sort_order: str = Query("desc", description="Sort order (asc, desc)"),
    page: int = Query(1, ge=1, description="Page number"),
    page_size: int = Query(10, ge=1, le=50, description="Items per page"),
):
    # Base query filters for this user's tasks
    query = select(Task).where(Task.user_id == current_user.id)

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


@router.get("/{id}", response_model=TaskDetailResponse)
async def get_task(
    id: uuid.UUID,
    current_user: Annotated[User, Depends(get_current_user)],
    db: Annotated[AsyncSession, Depends(get_db)],
):
    # Fetch task with attachments and activity logs eagerly loaded
    result = await db.execute(
        select(Task)
        .where(and_(Task.id == id, Task.user_id == current_user.id))
        .options(
            selectinload(Task.attachments),
            selectinload(Task.activity_logs)
        )
    )
    task = result.scalar_one_or_none()
    if not task:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Task not found",
        )
    return task


@router.patch("/{id}", response_model=TaskResponse)
async def update_task(
    id: uuid.UUID,
    task_in: TaskUpdate,
    current_user: Annotated[User, Depends(get_current_user)],
    db: Annotated[AsyncSession, Depends(get_db)],
):
    result = await db.execute(select(Task).where(and_(Task.id == id, Task.user_id == current_user.id)))
    task = result.scalar_one_or_none()
    if not task:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Task not found",
        )

    # Compare changes to log them
    changes = {}
    update_data = task_in.model_dump(exclude_unset=True)

    for field, new_value in update_data.items():
        old_value = getattr(task, field)
        if old_value != new_value:
            # Serialize for JSON
            old_str = old_value.isoformat() if hasattr(old_value, "isoformat") and old_value else old_value
            new_str = new_value.isoformat() if hasattr(new_value, "isoformat") and new_value else new_value
            changes[field] = {"old": old_str, "new": new_str}
            setattr(task, field, new_value)

    if changes:
        action = "status_changed" if "status" in changes else "updated"
        log = ActivityLog(
            task_id=task.id,
            user_id=current_user.id,
            action=action,
            changes=changes,
        )
        db.add(log)
        await db.commit()
        await db.refresh(task)

        # Broadcast update
        task_data = TaskResponse.model_validate(task)
        await manager.broadcast({
            "type": "task_updated",
            "data": task_data.model_dump(mode="json")
        })
    else:
        # Commit if there were no changes but session was dirty
        await db.commit()

    return task


@router.delete("/{id}", status_code=status.HTTP_204_NO_CONTENT)
async def delete_task(
    id: uuid.UUID,
    current_user: Annotated[User, Depends(get_current_user)],
    db: Annotated[AsyncSession, Depends(get_db)],
):
    result = await db.execute(select(Task).where(and_(Task.id == id, Task.user_id == current_user.id)))
    task = result.scalar_one_or_none()
    if not task:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Task not found",
        )

    # Save details for broadcasting
    task_data = TaskResponse.model_validate(task)

    await db.delete(task)
    await db.commit()

    # Broadcast deletion
    await manager.broadcast({
        "type": "task_deleted",
        "data": task_data.model_dump(mode="json")
    })

    return None
