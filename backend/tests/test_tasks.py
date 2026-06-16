import pytest
from httpx import AsyncClient

pytestmark = pytest.mark.asyncio


async def get_token_for_user(client: AsyncClient, email: str, name: str) -> str:
    response = await client.post(
        "/api/auth/signup",
        json={"email": email, "password": "password123", "full_name": name},
    )
    if response.status_code == 201:
        return response.json()["access_token"]
    
    login_res = await client.post(
        "/api/auth/login",
        json={"email": email, "password": "password123"},
    )
    return login_res.json()["access_token"]


async def test_create_task(client: AsyncClient):
    token = await get_token_for_user(client, "user1@example.com", "User One")
    headers = {"Authorization": f"Bearer {token}"}

    response = await client.post(
        "/api/tasks",
        json={
            "title": "Complete fullstack app",
            "description": "Ensure backend and frontend are connected",
            "status": "todo",
            "priority": "high",
        },
        headers=headers,
    )
    assert response.status_code == 201
    data = response.json()
    assert data["title"] == "Complete fullstack app"
    assert data["status"] == "todo"
    assert data["priority"] == "high"
    assert "id" in data


async def test_list_tasks(client: AsyncClient):
    token = await get_token_for_user(client, "user1@example.com", "User One")
    headers = {"Authorization": f"Bearer {token}"}

    # Add first task
    await client.post(
        "/api/tasks",
        json={"title": "First Task", "status": "todo", "priority": "medium"},
        headers=headers,
    )

    # Add second task
    await client.post(
        "/api/tasks",
        json={"title": "Second Task", "status": "in_progress", "priority": "low"},
        headers=headers,
    )

    response = await client.get("/api/tasks?page=1&page_size=10", headers=headers)
    assert response.status_code == 200
    data = response.json()
    assert "items" in data
    assert data["total"] == 2
    assert len(data["items"]) == 2
    assert "total_pages" in data


async def test_update_task(client: AsyncClient):
    token = await get_token_for_user(client, "user1@example.com", "User One")
    headers = {"Authorization": f"Bearer {token}"}

    # Create task
    create_res = await client.post(
        "/api/tasks",
        json={"title": "Task to update", "status": "todo"},
        headers=headers,
    )
    task_id = create_res.json()["id"]

    # Update task
    update_res = await client.patch(
        f"/api/tasks/{task_id}",
        json={"status": "in_progress", "title": "Updated title"},
        headers=headers,
    )
    assert update_res.status_code == 200
    data = update_res.json()
    assert data["status"] == "in_progress"
    assert data["title"] == "Updated title"


async def test_delete_task(client: AsyncClient):
    token = await get_token_for_user(client, "user1@example.com", "User One")
    headers = {"Authorization": f"Bearer {token}"}

    # Create task
    create_res = await client.post(
        "/api/tasks",
        json={"title": "Task to delete"},
        headers=headers,
    )
    task_id = create_res.json()["id"]

    # Delete task
    delete_res = await client.delete(f"/api/tasks/{task_id}", headers=headers)
    assert delete_res.status_code == 204

    # Verify not found
    get_res = await client.get(f"/api/tasks/{task_id}", headers=headers)
    assert get_res.status_code == 404
