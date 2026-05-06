import pytest
from httpx import AsyncClient


@pytest.mark.asyncio
async def test_register_and_me(client: AsyncClient):
    # Register
    r = await client.post(
        "/api/v1/auth/register",
        json={
            "email": "user@example.com",
            "password": "SecurePass123!",
            "first_name": "John",
            "last_name": "Doe",
        },
    )
    assert r.status_code == 200
    data = r.json()
    assert "access_token" in data
    assert "refresh_token" in data
    token = data["access_token"]

    # Me
    r2 = await client.get(
        "/api/v1/auth/me",
        headers={"Authorization": f"Bearer {token}"},
    )
    assert r2.status_code == 200
    me = r2.json()
    assert me["email"] == "user@example.com"
    assert me["first_name"] == "John"
    assert me["last_name"] == "Doe"


@pytest.mark.asyncio
async def test_login(client: AsyncClient):
    await client.post(
        "/api/v1/auth/register",
        json={
            "email": "login@example.com",
            "password": "SecurePass123!",
            "first_name": "Jane",
            "last_name": "Doe",
        },
    )
    r = await client.post(
        "/api/v1/auth/login",
        json={"email": "login@example.com", "password": "SecurePass123!"},
    )
    assert r.status_code == 200
    assert "access_token" in r.json()


@pytest.mark.asyncio
async def test_login_invalid_password(client: AsyncClient):
    await client.post(
        "/api/v1/auth/register",
        json={
            "email": "bad@example.com",
            "password": "SecurePass123!",
            "first_name": "Bad",
            "last_name": "User",
        },
    )
    r = await client.post(
        "/api/v1/auth/login",
        json={"email": "bad@example.com", "password": "WrongPassword"},
    )
    assert r.status_code == 401
