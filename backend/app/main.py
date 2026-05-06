from contextlib import asynccontextmanager

from fastapi import FastAPI, HTTPException, Request
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse

from app.config import get_settings
from app.database import engine
from app.api.v1.router import api_router


@asynccontextmanager
async def lifespan(app: FastAPI):
    yield
    await engine.dispose()


def create_app() -> FastAPI:
    settings = get_settings()
    origins_from_config = [o.strip() for o in settings.cors_origins.split(",") if o.strip()]
    dev_origins = [
        "http://localhost:4200",
        "http://127.0.0.1:4200",
    ]
    origins = list(dict.fromkeys(origins_from_config + dev_origins)) if origins_from_config else dev_origins

    app = FastAPI(
        title=settings.app_name,
        description="API TaskFlow Pro - Gestion de projet",
        version="0.1.0",
        lifespan=lifespan,
    )

    app.add_middleware(
        CORSMiddleware,
        allow_origins=origins,
        allow_credentials=True,
        allow_methods=["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
        allow_headers=["*"],
        expose_headers=["*"],
        max_age=600,
    )

    def _cors_headers(origin: str | None) -> dict:
        """En-têtes CORS à ajouter aux réponses d'erreur (évite blocage navigateur si 500)."""
        if not origin:
            return {}
        if origin in origins:
            return {
                "Access-Control-Allow-Origin": origin,
                "Access-Control-Allow-Credentials": "true",
            }
        return {}

    @app.exception_handler(Exception)
    async def global_exception_handler(request: Request, exc: Exception) -> JSONResponse:
        """Réponse JSON sur toute exception + en-têtes CORS explicites sur la réponse."""
        origin = request.headers.get("origin")
        cors_headers = _cors_headers(origin)
        if isinstance(exc, HTTPException):
            resp = JSONResponse(
                status_code=exc.status_code,
                content={"detail": exc.detail, "code": getattr(exc, "code", None)},
                headers=cors_headers,
            )
        else:
            content = {"detail": "Internal server error", "type": type(exc).__name__}
            if get_settings().debug:
                content["detail_debug"] = str(exc)
            resp = JSONResponse(status_code=500, content=content, headers=cors_headers)
        return resp

    app.include_router(api_router, prefix="/api/v1")
    return app


app = create_app()


@app.get("/")
async def root():
    """Point d’entrée de l’API (évite 404 sur GET /)."""
    return {
        "app": get_settings().app_name,
        "docs": "/docs",
        "health": "/health",
        "api": "/api/v1",
    }


@app.get("/health")
async def health():
    return {"status": "ok"}
