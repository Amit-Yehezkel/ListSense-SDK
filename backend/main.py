from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.core.config import APP_DESCRIPTION, APP_NAME, APP_VERSION
from app.routes.analytics_routes import router as analytics_router
from app.routes.config_routes import router as config_router
from app.routes.events_routes import router as events_router
from app.routes.portal_routes import router as portal_router


ALLOWED_ORIGINS = [
    "http://localhost:5173",
    "http://127.0.0.1:5173",
]


app = FastAPI(
    title=APP_NAME,
    description=APP_DESCRIPTION,
    version=APP_VERSION
)


app.add_middleware(
    CORSMiddleware,
    allow_origins=ALLOWED_ORIGINS,
    allow_credentials=False,
    allow_methods=["GET", "POST", "PUT", "DELETE", "OPTIONS"],
    allow_headers=["*"],
)


@app.get("/health")
def health_check():
    return {
        "status": "ok",
        "service": APP_NAME,
        "version": APP_VERSION
    }


app.include_router(events_router)
app.include_router(config_router)
app.include_router(analytics_router)
app.include_router(portal_router)