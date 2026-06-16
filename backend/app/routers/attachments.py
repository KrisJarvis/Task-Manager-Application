import os
import uuid
import aiofiles
from typing import Annotated
from fastapi import APIRouter, Depends, HTTPException, UploadFile, File, status
from fastapi.responses import FileResponse
from sqlalchemy import select, and_
from sqlalchemy.ext.asyncio import AsyncSession

from app.config import settings
from app.database import get_db
from app.models.task import Task
from app.models.attachment import Attachment
from app.models.activity_log import ActivityLog
from app.models.user import User
from app.schemas.attachment import AttachmentResponse
from app.dependencies import get_current_user

router = APIRouter(tags=["attachments"])

ALLOWED_EXTENSIONS = {".jpg", ".jpeg", ".png", ".gif", ".webp", ".pdf", ".doc", ".docx", ".txt"}


@router.post("/tasks/{task_id}/attachments", response_model=AttachmentResponse, status_code=status.HTTP_201_CREATED)
async def upload_attachment(
    task_id: uuid.UUID,
    current_user: Annotated[User, Depends(get_current_user)],
    db: Annotated[AsyncSession, Depends(get_db)],
    file: UploadFile = File(...),
):
    # Check if task exists and belongs to user
    result = await db.execute(select(Task).where(and_(Task.id == task_id, Task.user_id == current_user.id)))
    task = result.scalar_one_or_none()
    if not task:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Task not found",
        )

    # Validate file extension
    filename = file.filename or "unnamed_file"
    _, ext = os.path.splitext(filename.lower())
    if ext not in ALLOWED_EXTENSIONS:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"File extension not allowed. Supported: {', '.join(ALLOWED_EXTENSIONS)}",
        )

    # Generate safe filename and path
    os.makedirs(settings.UPLOAD_DIR, exist_ok=True)
    safe_filename = f"{uuid.uuid4()}{ext}"
    file_path = os.path.join(settings.UPLOAD_DIR, safe_filename)

    # Stream file to disk and check file size
    file_size = 0
    async with aiofiles.open(file_path, "wb") as out_file:
        while chunk := await file.read(1024 * 1024):  # 1MB chunks
            file_size += len(chunk)
            if file_size > settings.MAX_FILE_SIZE:
                # Clean up partially uploaded file
                out_file.close()
                if os.path.exists(file_path):
                    os.remove(file_path)
                raise HTTPException(
                    status_code=status.HTTP_413_REQUEST_ENTITY_TOO_LARGE,
                    detail=f"File size exceeds limit of {settings.MAX_FILE_SIZE // (1024 * 1024)}MB",
                )
            await out_file.write(chunk)

    # Create attachment in database
    attachment = Attachment(
        task_id=task_id,
        filename=filename,
        file_path=file_path,
        file_size=file_size,
        content_type=file.content_type or "application/octet-stream",
    )
    db.add(attachment)
    await db.commit()
    await db.refresh(attachment)

    # Create activity log
    log = ActivityLog(
        task_id=task_id,
        user_id=current_user.id,
        action="attachment_added",
        changes={"filename": filename},
    )
    db.add(log)
    await db.commit()

    return attachment


@router.get("/tasks/{task_id}/attachments", response_model=list[AttachmentResponse])
async def list_attachments(
    task_id: uuid.UUID,
    current_user: Annotated[User, Depends(get_current_user)],
    db: Annotated[AsyncSession, Depends(get_db)],
):
    # Verify task exists and belongs to user
    result = await db.execute(select(Task).where(and_(Task.id == task_id, Task.user_id == current_user.id)))
    task = result.scalar_one_or_none()
    if not task:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Task not found",
        )

    result = await db.execute(select(Attachment).where(Attachment.task_id == task_id))
    return result.scalars().all()


@router.delete("/attachments/{id}", status_code=status.HTTP_204_NO_CONTENT)
async def delete_attachment(
    id: uuid.UUID,
    current_user: Annotated[User, Depends(get_current_user)],
    db: Annotated[AsyncSession, Depends(get_db)],
):
    # Fetch attachment
    result = await db.execute(select(Attachment).where(Attachment.id == id))
    attachment = result.scalar_one_or_none()
    if not attachment:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Attachment not found",
        )

    # Check task ownership
    task_result = await db.execute(select(Task).where(and_(Task.id == attachment.task_id, Task.user_id == current_user.id)))
    task = task_result.scalar_one_or_none()
    if not task:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="You do not have permission to delete this attachment",
        )

    # Delete file from disk
    if os.path.exists(attachment.file_path):
        try:
            os.remove(attachment.file_path)
        except Exception:
            pass

    # Create activity log
    log = ActivityLog(
        task_id=attachment.task_id,
        user_id=current_user.id,
        action="attachment_removed",
        changes={"filename": attachment.filename},
    )

    db.add(log)
    await db.delete(attachment)
    await db.commit()

    return None


@router.get("/attachments/{id}/download")
async def download_attachment(
    id: uuid.UUID,
    current_user: Annotated[User, Depends(get_current_user)],
    db: Annotated[AsyncSession, Depends(get_db)],
):
    # Fetch attachment
    result = await db.execute(select(Attachment).where(Attachment.id == id))
    attachment = result.scalar_one_or_none()
    if not attachment:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Attachment not found",
        )

    # Check task ownership
    task_result = await db.execute(select(Task).where(and_(Task.id == attachment.task_id, Task.user_id == current_user.id)))
    task = task_result.scalar_one_or_none()
    if not task:
        # If user is admin, they should also be able to download (optional feature)
        if current_user.role != "admin":
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="You do not have permission to access this file",
            )

    if not os.path.exists(attachment.file_path):
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="File on disk not found",
        )

    return FileResponse(
        path=attachment.file_path,
        filename=attachment.filename,
        media_type=attachment.content_type,
    )
