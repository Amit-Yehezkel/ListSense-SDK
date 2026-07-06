#!/usr/bin/env python3
"""
Generate demo ListSense events for local dashboard testing.

Run while the backend is active:
    python docs/scripts/generate_demo_events.py

Default backend:
    http://127.0.0.1:8000

This script uses only Python standard library modules.
"""

from __future__ import annotations

import json
import random
import time
import urllib.request
import uuid
from datetime import datetime, timedelta, timezone


API_KEY = "demo-api-key"
BACKEND_URL = "http://127.0.0.1:8000"
EVENTS_ENDPOINT = f"{BACKEND_URL}/events/batch"

LIST_ID = "travel_demo_feed"
APP_PACKAGE_NAME = "com.amit.listsense"
ANONYMOUS_USER_ID = f"anon_{uuid.uuid4()}"
SESSION_ID = str(uuid.uuid4())

ITEMS = [
    ("post_1", "travel"),
    ("post_2", "travel"),
    ("post_3", "food"),
    ("post_4", "event"),
    ("post_6", "lifestyle"),
    ("post_7", "pet"),
    ("post_8", "pet"),
    ("post_9", "study"),
    ("post_10", "travel"),
    ("post_12", "food"),
]

EVENT_TYPES = ["ITEM_VIEW", "SKIPPED", "HIGH_ATTENTION"]


def build_event(event_type: str, item_id: str, item_type: str, position: int, created_at_ms: int) -> dict:
    visible_time_ms = {
        "SKIPPED": random.randint(200, 900),
        "ITEM_VIEW": random.randint(1200, 4200),
        "HIGH_ATTENTION": random.randint(5200, 11000),
    }[event_type]

    return {
        "eventId": str(uuid.uuid4()),
        "appPackageName": APP_PACKAGE_NAME,
        "anonymousUserId": ANONYMOUS_USER_ID,
        "sessionId": SESSION_ID,
        "listId": LIST_ID,
        "itemId": item_id,
        "itemType": item_type,
        "position": position,
        "eventType": event_type,
        "visibleTimeMs": visible_time_ms,
        "action": None,
        "hasText": True,
        "matchedWord": None,
        "ruleAction": None,
        "reason": None,
        "createdAtMs": created_at_ms,
    }


def build_action_event(item_id: str, item_type: str, position: int, created_at_ms: int) -> dict:
    return {
        "eventId": str(uuid.uuid4()),
        "appPackageName": APP_PACKAGE_NAME,
        "anonymousUserId": ANONYMOUS_USER_ID,
        "sessionId": SESSION_ID,
        "listId": LIST_ID,
        "itemId": item_id,
        "itemType": item_type,
        "position": position,
        "eventType": "ITEM_ACTION",
        "visibleTimeMs": None,
        "action": random.choice(["like", "view", "save"]),
        "hasText": True,
        "matchedWord": None,
        "ruleAction": None,
        "reason": None,
        "createdAtMs": created_at_ms,
    }


def build_rule_event(created_at_ms: int) -> dict:
    matched_word, rule_action, event_type = random.choice(
        [
            ("fake", "WARNING", "CONTENT_WARNING"),
            ("scam", "MARK_ONLY", "CONTENT_MARKED"),
            ("spam", "HIDE", "CONTENT_BLOCKED"),
        ]
    )

    item_id, item_type = random.choice(ITEMS)

    return {
        "eventId": str(uuid.uuid4()),
        "appPackageName": APP_PACKAGE_NAME,
        "anonymousUserId": ANONYMOUS_USER_ID,
        "sessionId": SESSION_ID,
        "listId": LIST_ID,
        "itemId": item_id,
        "itemType": item_type,
        "position": random.randint(0, 19),
        "eventType": event_type,
        "visibleTimeMs": None,
        "action": rule_action,
        "hasText": True,
        "matchedWord": matched_word,
        "ruleAction": rule_action,
        "reason": f"{rule_action}_WORD",
        "createdAtMs": created_at_ms,
    }


def send_events(events: list[dict]) -> None:
    payload = json.dumps({"apiKey": API_KEY, "events": events}).encode("utf-8")

    request = urllib.request.Request(
        EVENTS_ENDPOINT,
        data=payload,
        headers={"Content-Type": "application/json"},
        method="POST",
    )

    with urllib.request.urlopen(request, timeout=10) as response:
        response_body = response.read().decode("utf-8")
        print(response_body)


def main() -> None:
    print(f"Sending demo events to {EVENTS_ENDPOINT}")

    events: list[dict] = []

    now = datetime.now(timezone.utc)

    for day_offset in range(5):
        current_day = now - timedelta(days=day_offset)

        for event_index in range(12):
            item_id, item_type = random.choice(ITEMS)
            created_at = current_day.replace(
                hour=random.randint(8, 22),
                minute=random.randint(0, 59),
                second=random.randint(0, 59),
                microsecond=0,
            )
            created_at_ms = int(created_at.timestamp() * 1000)

            event_type = random.choices(
                EVENT_TYPES,
                weights=[0.55, 0.25, 0.20],
                k=1,
            )[0]

            events.append(
                build_event(
                    event_type=event_type,
                    item_id=item_id,
                    item_type=item_type,
                    position=random.randint(0, 19),
                    created_at_ms=created_at_ms,
                )
            )

            if event_index % 3 == 0:
                events.append(
                    build_action_event(
                        item_id=item_id,
                        item_type=item_type,
                        position=random.randint(0, 19),
                        created_at_ms=created_at_ms,
                    )
                )

            if event_index % 5 == 0:
                events.append(build_rule_event(created_at_ms=created_at_ms))

    batch_size = 25

    for index in range(0, len(events), batch_size):
        batch = events[index:index + batch_size]
        print(f"Sending batch with {len(batch)} events")
        send_events(batch)
        time.sleep(0.2)

    print("Done. Refresh the ListSense dashboard.")


if __name__ == "__main__":
    main()
