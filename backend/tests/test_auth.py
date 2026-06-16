import pytest
from httpx import AsyncClient

pytestmark = pytest.mark.asyncio


async def test_signup_success(client: AsyncClient):
    response = await client.post(
        "/api/auth/signup",
        json={
            "email": "test@example.com",
            "password": "securepassword123",
            "full_name": "Test User",
        },
    )
    assert response.status_code == 201
    data = response.json()
    assert "access_token" in data
    assert data["user"]["email"] == "test@example.com"
    assert data["user"]["role"] == "admin"  # First user gets admin role


async def test_signup_duplicate(client: AsyncClient):
    # First sign up
    await client.post(
        "/api/auth/signup",
        json={
            "email": "duplicate@example.com",
            "password": "securepassword123",
            "full_name": "Duplicate User",
        },
    )
    # Registering duplicate user should fail
    response = await client.post(
        "/api/auth/signup",
        json={
            "email": "duplicate@example.com",
            "password": "anotherpassword",
            "full_name": "Another Name",
        },
    )
    assert response.status_code == 409
    assert response.json()["detail"] == "Email already registered"


async def test_login_success(client: AsyncClient):
    # First sign up the user
    await client.post(
        "/api/auth/signup",
        json={
            "email": "login@example.com",
            "password": "securepassword123",
            "full_name": "Login User",
        },
    )
    # Login
    response = await client.post(
        "/api/auth/login",
        json={
            "email": "login@example.com",
            "password": "securepassword123",
        },
    )
    assert response.status_code == 200
    data = response.json()
    assert "access_token" in data
    assert data["user"]["email"] == "login@example.com"


async def test_login_failure(client: AsyncClient):
    response = await client.post(
        "/api/auth/login",
        json={
            "email": "nonexistent@example.com",
            "password": "wrongpassword",
        },
    )
    assert response.status_code == 401
    assert response.json()["detail"] == "Incorrect email or password"


async def test_get_me_unauthorized(client: AsyncClient):
    response = await client.get("/api/auth/me")
    assert response.status_code == 401


async def test_get_me_authorized(client: AsyncClient):
    # Sign up
    await client.post(
        "/api/auth/signup",
        json={
            "email": "me@example.com",
            "password": "securepassword123",
            "full_name": "Me User",
        },
    )
    # Login to get token
    login_response = await client.post(
        "/api/auth/login",
        json={
            "email": "me@example.com",
            "password": "securepassword123",
        },
    )
    token = login_response.json()["access_token"]

    # Call get me with token
    headers = {"Authorization": f"Bearer {token}"}
    response = await client.get("/api/auth/me", headers=headers)
    assert response.status_code == 200
    data = response.json()
    assert data["email"] == "me@example.com"
