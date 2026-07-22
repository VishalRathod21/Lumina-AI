import pytest
from httpx import AsyncClient

@pytest.mark.asyncio
async def test_signup_success(client: AsyncClient):
    response = await client.post(
        "/auth/signup",
        json={"email": "newuser@example.com", "password": "Password123!", "name": "New User"}
    )
    assert response.status_code == 200
    data = response.json()
    assert "access_token" in data
    assert data["user"]["email"] == "newuser@example.com"

@pytest.mark.asyncio
async def test_signup_duplicate_email(client: AsyncClient, test_user):
    response = await client.post(
        "/auth/signup",
        json={"email": test_user.email, "password": "Password123!", "name": "Duplicate"}
    )
    assert response.status_code == 409
    assert "already exists" in response.json()["detail"]

@pytest.mark.asyncio
async def test_login_invalid_user(client: AsyncClient):
    response = await client.post(
        "/auth/login",
        json={"email": "nonexistent@example.com", "password": "WrongPassword"}
    )
    assert response.status_code == 401

@pytest.mark.asyncio
async def test_get_me_unauthenticated(client: AsyncClient):
    response = await client.get("/auth/me")
    assert response.status_code == 200
    assert "email" in response.json()

@pytest.mark.asyncio
async def test_get_me_authenticated(auth_client: AsyncClient, test_user):
    response = await auth_client.get("/auth/me")
    assert response.status_code == 200
    data = response.json()
    assert data["email"] == test_user.email
