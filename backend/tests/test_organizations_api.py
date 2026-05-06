import pytest
from httpx import AsyncClient


async def _register_and_get_token(client: AsyncClient) -> str:
    r = await client.post(
        "/api/v1/auth/register",
        json={
            "email": "orguser@example.com",
            "password": "SecurePass123!",
            "first_name": "Org",
            "last_name": "User",
        },
    )
    assert r.status_code == 200
    return r.json()["access_token"]


@pytest.mark.asyncio
async def test_create_and_list_organizations(client: AsyncClient):
    token = await _register_and_get_token(client)
    headers = {"Authorization": f"Bearer {token}"}

    r = await client.post(
        "/api/v1/organizations",
        json={"name": "My Org", "slug": "my-org", "description": "Test org"},
        headers=headers,
    )
    assert r.status_code == 201
    data = r.json()
    assert data["name"] == "My Org"
    assert data["slug"] == "my-org"

    r2 = await client.get("/api/v1/organizations", headers=headers)
    assert r2.status_code == 200
    orgs = r2.json()
    assert len(orgs) == 1
    assert orgs[0]["slug"] == "my-org"


@pytest.mark.asyncio
async def test_get_organization_by_slug(client: AsyncClient):
    token = await _register_and_get_token(client)
    headers = {"Authorization": f"Bearer {token}"}
    await client.post(
        "/api/v1/organizations",
        json={"name": "Acme", "slug": "acme"},
        headers=headers,
    )
    r = await client.get("/api/v1/organizations/acme", headers=headers)
    assert r.status_code == 200
    assert r.json()["slug"] == "acme"
