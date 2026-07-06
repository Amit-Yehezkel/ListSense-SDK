from fastapi import HTTPException, status

from app.repositories.apps_repository import get_active_app_by_api_key


def validate_api_key(api_key: str) -> dict:
    cleaned_api_key = (api_key or "").strip()

    if not cleaned_api_key:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="API key is required"
        )

    # Each SDK or portal request must belong to one active registered app.
    app = get_active_app_by_api_key(cleaned_api_key)

    if app is None:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid API key"
        )

    return app