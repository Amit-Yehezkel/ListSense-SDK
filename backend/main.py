from fastapi import FastAPI, HTTPException, status
from fastapi.middleware.cors import CORSMiddleware

from app.core.config import (
    ALLOWED_ORIGINS,
    APP_DESCRIPTION,
    APP_NAME,
    APP_VERSION,
)
from app.core.supabase_client import supabase
from app.routes.analytics_routes import router as analytics_router
from app.routes.config_routes import router as config_router
from app.routes.events_routes import router as events_router
from app.routes.portal_routes import router as portal_router


app = FastAPI(
    title=APP_NAME,
    description=APP_DESCRIPTION,
    version=APP_VERSION,
)


app.add_middleware(
    CORSMiddleware,
    allow_origins=ALLOWED_ORIGINS,
    allow_credentials=False,
    allow_methods=["GET", "POST", "PUT", "DELETE", "OPTIONS"],
    allow_headers=["*"],
)


@app.get("/")
def root():
    return {
        "status": "running",
        "service": APP_NAME,
        "version": APP_VERSION,
        "docs": "/docs",
        "health": "/health",
        "databaseHealth": "/health/db",
    }


@app.get("/health")
def health_check():
    return {
        "status": "ok",
        "service": APP_NAME,
        "version": APP_VERSION,
    }


@app.get("/health/db")
def database_health_check():
    try:
        supabase.table("apps").select("id").limit(1).execute()

        return {
            "status": "ok",
            "database": "connected",
            "service": APP_NAME,
            "version": APP_VERSION,
        }

    except Exception as exception:
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail={
                "status": "error",
                "database": "not_connected",
                "message": str(exception),
            },
        )


app.include_router(events_router)
app.include_router(config_router)
app.include_router(analytics_router)
app.include_router(portal_router)