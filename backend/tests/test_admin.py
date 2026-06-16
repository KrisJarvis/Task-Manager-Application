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


async def test_admin_stats(client: AsyncClient):
    # The first user to signup becomes an admin
    admin_token = await get_token_for_user(client, "admin@example.com", "Admin User")
    admin_headers = {"Authorization": f"Bearer {admin_token}"}

    # The second user to signup becomes a regular user
    user_token = await get_token_for_user(client, "user@example.com", "Regular User")
    user_headers = {"Authorization": f"Bearer {user_token}"}

    # Create tasks as the regular user
    res1 = await client.post(
        "/api/tasks",
        json={"title": "Task 1", "status": "done", "priority": "medium"},
        headers=user_headers,
    )
    assert res1.status_code == 201

    res2 = await client.post(
        "/api/tasks",
        json={"title": "Task 2", "status": "todo", "priority": "high"},
        headers=user_headers,
    )
    assert res2.status_code == 201

    # Fetch stats as admin
    stats_res = await client.get("/api/admin/stats", headers=admin_headers)
    assert stats_res.status_code == 200
    stats_data = stats_res.json()
    assert stats_data["totalTasks"] == 2
    assert stats_data["completedTasks"] == 1
    assert stats_data["pendingTasks"] == 1

    # Fetch stats as regular user (should be forbidden)
    stats_user_res = await client.get("/api/admin/stats", headers=user_headers)
    assert stats_user_res.status_code == 403
