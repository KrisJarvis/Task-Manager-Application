import pytest
from httpx import AsyncClient

pytestmark = pytest.mark.asyncio


async def get_token_for_user(client: AsyncClient, email: str, name: str) -> str:
    response = await client.post(
        "/api/auth/signup",
        json={"email": email, "password": "password123", "full_name": name},
    )
    if response.status_code == 201 or response.status_code == 211:
        return response.json()["access_token"]
    login_res = await client.post(
        "/api/auth/login",
        json={"email": email, "password": "password123"},
    )
    return login_res.json()["access_token"]


async def test_user_isolation(client: AsyncClient):
    # User One registers and creates a task
    token_one = await get_token_for_user(client, "alice@example.com", "Alice")
    headers_one = {"Authorization": f"Bearer {token_one}"}

    create_res = await client.post(
        "/api/tasks",
        json={"title": "Alice Private Task"},
        headers=headers_one,
    )
    task_id = create_res.json()["id"]

    # User Two registers
    token_two = await get_token_for_user(client, "bob@example.com", "Bob")
    headers_two = {"Authorization": f"Bearer {token_two}"}

    # User Two tries to get Alice's task -> should return 404 (Not Found) for safety
    get_res = await client.get(f"/api/tasks/{task_id}", headers=headers_two)
    assert get_res.status_code == 404

    # User Two tries to update Alice's task -> should return 404
    update_res = await client.patch(
        f"/api/tasks/{task_id}",
        json={"title": "Hacked Title"},
        headers=headers_two,
    )
    assert update_res.status_code == 404

    # User Two tries to delete Alice's task -> should return 404
    delete_res = await client.delete(f"/api/tasks/{task_id}", headers=headers_two)
    assert delete_res.status_code == 404

    # User One can still access the task
    check_res = await client.get(f"/api/tasks/{task_id}", headers=headers_one)
    assert check_res.status_code == 200
    assert check_res.json()["title"] == "Alice Private Task"
