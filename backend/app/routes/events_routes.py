import json

from fastapi import APIRouter, HTTPException, Query, status

from app.core.auth import validate_api_key
from app.models.events import EventsBatchRequest, EventsBatchResponse
from app.repositories.events_repository import (
    get_recent_events_by_app_id,
    get_total_events_by_app_id,
    process_events_batch,
)


router = APIRouter(tags=["Events"])

MAX_BATCH_SIZE = 500


def pydantic_model_to_dict(model) -> dict:
    if hasattr(model, "model_dump"):
        return model.model_dump(mode="json")

    return json.loads(model.json())


@router.post("/events/batch", response_model=EventsBatchResponse)
def receive_events_batch(request: EventsBatchRequest):
    app = validate_api_key(request.apiKey)
    app_id = app["id"]

    if len(request.events) == 0:
        return EventsBatchResponse(
            acceptedEvents=0,
            totalStoredEvents=get_total_events_by_app_id(app_id),
            message="No events received"
        )

    if len(request.events) > MAX_BATCH_SIZE:
        raise HTTPException(
            status_code=status.HTTP_413_REQUEST_ENTITY_TOO_LARGE,
            detail=f"Batch size cannot exceed {MAX_BATCH_SIZE} events"
        )

    validate_event_package_names(
        expected_package_name=app.get("package_name"),
        events=request.events
    )

    events_payload = [
        pydantic_model_to_dict(event)
        for event in request.events
    ]

    accepted_events = process_events_batch(
        app_id=app_id,
        events=events_payload
    )

    total_events = get_total_events_by_app_id(app_id)

    return EventsBatchResponse(
        acceptedEvents=accepted_events,
        totalStoredEvents=total_events,
        message="Events received successfully"
    )


@router.get("/events")
def get_events(
    api_key: str = Query(..., alias="apiKey", min_length=1),
    limit: int = Query(100, ge=1, le=500)
):
    app = validate_api_key(api_key)
    app_id = app["id"]

    return {
        "totalEvents": get_total_events_by_app_id(app_id),
        "events": get_recent_events_by_app_id(
            app_id=app_id,
            limit=limit
        )
    }


def validate_event_package_names(expected_package_name, events) -> None:
    if not expected_package_name:
        return

    has_mismatch = any(
        event.appPackageName != expected_package_name
        for event in events
    )

    if has_mismatch:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Event package name does not match the registered app"
        )