from fastapi import APIRouter
from app.api.v1 import auth, dashboard, leads, organizations, invitations, projects, teams, tickets, sprints, epics

api_router = APIRouter()
api_router.include_router(auth.router)
api_router.include_router(dashboard.router)
api_router.include_router(leads.router)
api_router.include_router(organizations.router)
api_router.include_router(invitations.router)
api_router.include_router(projects.router)
api_router.include_router(teams.router)
api_router.include_router(tickets.router)
api_router.include_router(sprints.router)
api_router.include_router(epics.router)


@api_router.get("/")
async def api_root():
    return {"message": "TaskFlow Pro API v1"}
