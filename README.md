<h1 align="center">ListSense SDK</h1>

<p align="center">
  Android SDK for scrollable list analytics, item attention tracking, user actions, and remote content filtering.
</p>

<p align="center">
  <img src="https://img.shields.io/badge/Android%20SDK-Kotlin-blue" alt="Android SDK Kotlin" />
  <img src="https://img.shields.io/badge/Backend-FastAPI-green" alt="FastAPI Backend" />
  <img src="https://img.shields.io/badge/Database-Supabase%20PostgreSQL-darkgreen" alt="Supabase PostgreSQL" />
  <img src="https://img.shields.io/badge/Admin%20Portal-React%20%2B%20Vite-purple" alt="React Admin Portal" />
  <img src="https://img.shields.io/badge/Deployment-Render-orange" alt="Render Deployment" />
  <img src="https://img.shields.io/badge/Publishing-JitPack-brightgreen" alt="JitPack Publishing" />
</p>

---

## Overview

**ListSense SDK** is an Android SDK for tracking user interaction with scrollable lists such as feeds, posts, products, articles, videos, messages, comments, and courses.

The SDK measures item visibility, dwell time, skipped items, high-attention items, and user actions. It also supports remote content filtering rules and dynamic measurement settings that can be managed from a web admin portal without updating the Android application code.

The system demonstrates a complete SDK-based architecture:

<table>
  <tr>
    <td><strong>Android SDK</strong></td>
    <td>Reusable Kotlin library that tracks RecyclerView item visibility, dwell time, skipped items, high-attention items, user actions, and remote content rules.</td>
  </tr>
  <tr>
    <td><strong>Android Demo App</strong></td>
    <td>Example app that integrates the SDK and displays a scrollable feed.</td>
  </tr>
  <tr>
    <td><strong>FastAPI Backend</strong></td>
    <td>Receives SDK events, validates API keys, returns remote settings and rules, and exposes analytics APIs.</td>
  </tr>
  <tr>
    <td><strong>Supabase PostgreSQL</strong></td>
    <td>Stores apps, settings, rules, raw events, and aggregated analytics tables.</td>
  </tr>
  <tr>
    <td><strong>React Admin Portal</strong></td>
    <td>Allows app owners to manage SDK settings, content rules, and view analytics dashboards.</td>
  </tr>
</table>

---

## Main Features

| Area | Features |
|---|---|
| Scroll Analytics | Item visibility tracking, dwell-time measurement, skipped item detection, high-attention item detection |
| User Actions | Tracks custom actions such as like, view, click, save, share, or any action name supplied by the host app |
| Remote Configuration | SDK settings are loaded from the backend and can be changed from the admin portal |
| Content Filtering | Remote rules support `HIDE`, `WARNING`, and `MARK_ONLY` actions |
| Event Sending | Events are stored in a persistent local queue and sent in batches to reduce network calls and prevent data loss |
| Privacy | Uses anonymous local user ID without storing real personal user information |
| Backend | API key validation, event ingestion, analytics aggregation, portal endpoints |
| Portal | Dashboard analytics, settings management, content rules management |

---

## Implementation

The project is implemented as a full SDK-based system with five main parts:

| Part | Implementation |
|---|---|
| Android SDK | Kotlin library module named `listsense-sdk`. It exposes a small public API and keeps tracking, persistent event queueing, networking, settings, and rule logic internal. |
| Android Demo App | Kotlin app module named `app`. It demonstrates how a host application integrates the SDK with a RecyclerView feed. |
| Backend Server | FastAPI server located in `backend`. It validates API keys, returns SDK configuration, receives event batches, exposes health endpoints, and exposes portal APIs. |
| Database | Supabase PostgreSQL stores registered apps, SDK settings, content rules, raw events, and analytics summary tables. |
| Admin Portal | React and Vite app located in `admin-portal`. It allows managing settings, content rules, and viewing analytics dashboards. |

The SDK is designed so the host app does not communicate directly with the database. The host app integrates the SDK, the SDK communicates with the backend, and the backend communicates with Supabase.

```text
Host Android App
→ ListSense SDK
→ FastAPI Backend
→ Supabase PostgreSQL
```

This separation keeps the Supabase service role key only on the backend and prevents the Android app from accessing the database directly.

---

## Cloud Backend

The FastAPI backend is deployed on Render:

```text
https://listsense-sdk.onrender.com
```

Useful backend endpoints:

```text
https://listsense-sdk.onrender.com/
https://listsense-sdk.onrender.com/health
https://listsense-sdk.onrender.com/health/db
https://listsense-sdk.onrender.com/docs
```

The cloud backend connects to Supabase and allows the Android demo app and the React admin portal to work without running the backend locally.

For local development, the backend can still be run at:

```text
http://127.0.0.1:8000
```

For Android emulator testing with a local backend, use:

```text
http://10.0.2.2:8000/
```

For Android testing with the cloud backend, use:

```text
https://listsense-sdk.onrender.com/
```

---

## Demo Screenshots

The images should be placed in:

```text
docs/images/
```

Required image files:

```text
docs/images/android-demo-feed.png
docs/images/portal-connect.png
docs/images/portal-dashboard.png
docs/images/portal-settings.png
docs/images/portal-rules.png
```

<table>
  <tr>
    <td align="center" width="35%">
      <strong>Android Demo App</strong><br />
      <img src="docs/images/android-demo-feed.png" width="240" alt="ListSense Android demo feed" />
    </td>
    <td align="center" width="65%">
      <strong>Admin Portal Dashboard</strong><br />
      <img src="docs/images/portal-dashboard.png" width="540" alt="ListSense analytics dashboard" />
    </td>
  </tr>
</table>

<table>
  <tr>
    <td align="center">
      <strong>Connect Page</strong><br />
      <img src="docs/images/portal-connect.png" width="360" alt="ListSense portal connect page" />
    </td>
    <td align="center">
      <strong>SDK Settings</strong><br />
      <img src="docs/images/portal-settings.png" width="360" alt="ListSense SDK settings page" />
    </td>
  </tr>
  <tr>
    <td align="center" colspan="2">
      <strong>Content Rules</strong><br />
      <img src="docs/images/portal-rules.png" width="540" alt="ListSense content rules page" />
    </td>
  </tr>
</table>

---

## Demo Video

[Watch the demo video](docs/videos/listsense-sdk.mp4)

The video presents the main idea of ListSense SDK, the problem it solves, the SDK architecture, the Android demo app, the backend, the database, and the admin portal.

Recommended demo flow:

1. Open the admin portal.
2. Connect using `demo-api-key`.
3. Show the SDK settings page.
4. Show the content rules page.
5. Run the Android demo app.
6. Scroll through the feed.
7. Like or view items.
8. Return to the portal and refresh the dashboard.
9. Show updated analytics.

---

## Project Structure

```text
ListSense/
├── app/                         # Android demo application
├── listsense-sdk/                # Android SDK library module
├── backend/                      # FastAPI backend service
├── admin-portal/                 # React admin portal
├── database/
│   └── supabase_schema.sql       # Supabase tables, indexes, RPC functions, and demo data
├── docs/
│   ├── index.html                # SDK documentation page for GitHub Pages
│   ├── images/                   # README and documentation screenshots
│   └── videos/                   # Demo video
├── gradle/                       # Gradle version catalog and wrapper files
├── LICENSE                       # MIT license
├── jitpack.yml                   # JitPack build configuration
├── build.gradle.kts
├── settings.gradle.kts
└── README.md
```

---

## Technologies

| Layer | Technology |
|---|---|
| Android SDK | Kotlin |
| Android Demo App | Kotlin, RecyclerView |
| SDK Networking | Retrofit, OkHttp, Gson |
| Backend | Python, FastAPI |
| Database | Supabase PostgreSQL |
| Admin Portal | React, Vite, JavaScript |
| Charts | Recharts |
| API Testing | FastAPI Swagger, Postman |
| Backend Deployment | Render |
| SDK Publishing | JitPack / Maven publishing |
| Documentation | Markdown, GitHub Pages-ready `docs/index.html` |
| Version Control | Git, GitHub |

---

## Get Started

### 0. Prepare Supabase Database

Before running the backend, create a Supabase project and run the database schema file:

```text
database/supabase_schema.sql
```

This file creates the required tables, indexes, RPC functions, and demo data used by the SDK, backend, and admin portal.

It creates the demo application with the following API key:

```text
demo-api-key
```

The schema includes:

```text
apps
sdk_settings
content_rules
item_events
analytics_event_totals
analytics_event_timeseries
analytics_item_stats
analytics_rule_stats
process_events_batch RPC
get_dashboard_analytics RPC
```

---

### 1. Run the Backend Locally

Create a local environment file based on the example file:

```text
backend/.env.example
```

Create a real local file named:

```text
backend/.env
```

and fill it with your Supabase credentials:

```env
SUPABASE_URL=your_supabase_project_url
SUPABASE_SERVICE_ROLE_KEY=your_supabase_service_role_key
ALLOWED_ORIGINS=http://localhost:5173,http://127.0.0.1:5173
```

Then install the backend dependencies and run the server:

```bash
cd backend
pip install -r requirements.txt
uvicorn main:app --reload --host 0.0.0.0 --port 8000
```

Backend local URL:

```text
http://127.0.0.1:8000
```

Swagger API documentation:

```text
http://127.0.0.1:8000/docs
```

Health check:

```text
http://127.0.0.1:8000/health
```

Database health check:

```text
http://127.0.0.1:8000/health/db
```

---

### 2. Use the Cloud Backend

The backend is also deployed on Render:

```text
https://listsense-sdk.onrender.com
```

Cloud Swagger API documentation:

```text
https://listsense-sdk.onrender.com/docs
```

Cloud health check:

```text
https://listsense-sdk.onrender.com/health
```

Cloud database health check:

```text
https://listsense-sdk.onrender.com/health/db
```

---

### 3. Run the Admin Portal

Create a local environment file based on:

```text
admin-portal/.env.example
```

For local backend development, use:

```env
VITE_API_BASE_URL=http://127.0.0.1:8000
```

For cloud backend usage, use:

```env
VITE_API_BASE_URL=https://listsense-sdk.onrender.com
```

Then run the portal:

```bash
cd admin-portal
npm install
npm run dev
```

Portal local URL:

```text
http://localhost:5173
```

Use the demo API key:

```text
demo-api-key
```

---

### 4. Run the Android Demo App

Open the project in Android Studio and run the `app` module on an Android emulator.

For local backend testing on an Android emulator, use this backend URL:

```text
http://10.0.2.2:8000/
```

For cloud backend testing, use this backend URL:

```text
https://listsense-sdk.onrender.com/
```

The demo app uses the API key:

```text
demo-api-key
```

The backend URL is configured in the Android Manifest using:

```xml
<meta-data
    android:name="com.amit.listsense.BASE_URL"
    android:value="https://listsense-sdk.onrender.com/" />
```

The API key is configured using:

```xml
<meta-data
    android:name="com.amit.listsense.API_KEY"
    android:value="demo-api-key" />
```

---

## SDK Installation with JitPack

ListSense SDK is available through JitPack.

### Step 1: Add JitPack Repository

In the root `settings.gradle.kts` file of the host Android project:

```kotlin
dependencyResolutionManagement {
    repositoriesMode.set(RepositoriesMode.FAIL_ON_PROJECT_REPOS)

    repositories {
        google()
        mavenCentral()
        maven { url = uri("https://jitpack.io") }
    }
}
```

### Step 2: Add the SDK Dependency

In the app module `build.gradle.kts` file:

```kotlin
dependencies {
    implementation("com.github.Amit-Yehezkel:ListSense-SDK:v1.0.0")
}
```

### Step 3: Configure the SDK

In the host app `AndroidManifest.xml`:

```xml
<meta-data
    android:name="com.amit.listsense.API_KEY"
    android:value="demo-api-key" />

<meta-data
    android:name="com.amit.listsense.BASE_URL"
    android:value="https://listsense-sdk.onrender.com/" />
```

The base URL must end with `/`.

For local development inside this repository, the demo app can still use the SDK module directly:

```kotlin
dependencies {
    implementation(project(":listsense-sdk"))
}
```

---

## Diagrams

This README includes three main diagrams:

1. System architecture diagram.
2. SDK initialization and remote configuration sequence diagram.
3. Database ERD.

These diagrams show the main structure of the system without overloading the documentation.

---

## System Architecture

```mermaid
flowchart LR
    A[Android Demo App] --> B[ListSense Android SDK]
    B --> C[FastAPI Backend]
    C --> D[Supabase PostgreSQL]
    E[React Admin Portal] --> C

    B -->|POST events batch| C
    B -->|GET SDK settings| C
    B -->|GET content rules| C

    E -->|Manage settings| C
    E -->|Manage content rules| C
    E -->|View analytics dashboard| C
```

### Architecture Explanation

| Component | Responsibility |
|---|---|
| Android Demo App | Demonstrates how a host app integrates the SDK |
| ListSense SDK | Measures list item visibility, tracks actions, checks content rules, and sends events |
| FastAPI Backend | Validates API keys, returns configuration, receives events, and exposes analytics |
| Supabase PostgreSQL | Stores raw events and pre-aggregated analytics tables |
| React Admin Portal | Allows app owners to manage rules, settings, and view analytics |

---

## SDK Initialization and Remote Configuration Sequence

The SDK supports automatic initialization using a `ContentProvider` declared in the SDK Manifest. The host application provides the API key and backend URL using `meta-data` in its own Android Manifest.

This sequence diagram is similar to a remote configuration flow: the SDK starts automatically, fetches remote settings and rules, caches them internally, and only then notifies the host app that it is ready.

```mermaid
sequenceDiagram
    participant App as Host Android App
    participant Provider as ListSenseInitProvider
    participant SDK as ListSense SDK
    participant Backend as FastAPI Backend
    participant Cache as SDK Local Memory

    App->>Provider: Application starts
    Provider->>Provider: Read API_KEY and BASE_URL from Manifest meta-data
    Provider->>SDK: ListSense.init(context, apiKey, baseUrl)

    SDK->>Backend: GET /settings?apiKey=...
    Backend-->>SDK: Return SDK measurement settings
    SDK->>Cache: Cache settings in SettingsManager

    SDK->>Backend: GET /rules?apiKey=...
    Backend-->>SDK: Return active content rules
    SDK->>Cache: Cache rules in ContentRuleEngine

    SDK-->>App: ListSense.onReady callback
    App->>SDK: attachToRecyclerView(...)
```

---

## Persistent Event Queue Sequence

```mermaid
sequenceDiagram
    participant SDK as ListSense SDK
    participant Queue as EventQueue
    participant Local as SharedPreferences
    participant Backend as FastAPI Backend

    SDK->>Queue: enqueue(event)
    Queue->>Local: persist pending events
    SDK->>Queue: getPendingEvents(limit)
    SDK->>Backend: POST /events/batch

    alt Send succeeds
        Backend-->>SDK: success
        SDK->>Queue: remove sent events
        Queue->>Local: persist updated queue
    else Send fails
        Backend-->>SDK: error / unavailable
        SDK->>Queue: keep events for retry
    end
```

---

## Database ERD

```mermaid
erDiagram
    apps {
        uuid id PK
        text app_name
        text package_name
        text api_key
        boolean is_active
        timestamp created_at
    }

    sdk_settings {
        uuid id PK
        uuid app_id FK
        int high_attention_threshold_ms
        int skip_threshold_ms
        int min_visible_percentage
        int visibility_check_delay_ms
        timestamp updated_at
    }

    content_rules {
        uuid id PK
        uuid app_id FK
        text word
        text action
        boolean is_active
        text reason
        timestamp created_at
        timestamp updated_at
    }

    item_events {
        uuid id PK
        uuid app_id FK
        text event_id
        text app_package_name
        text anonymous_user_id
        text session_id
        text list_id
        text item_id
        text item_type
        int position
        text event_type
        bigint visible_time_ms
        text action
        boolean has_text
        text matched_word
        text rule_action
        text reason
        timestamp created_at
        timestamp received_at
    }

    analytics_event_totals {
        uuid app_id FK
        text event_type
        bigint total_count
        timestamp updated_at
    }

    analytics_event_timeseries {
        uuid app_id FK
        text event_type
        timestamp bucket_start
        bigint total_count
        timestamp updated_at
    }

    analytics_item_stats {
        uuid app_id FK
        text list_id
        text item_id
        text item_type
        int position
        bigint view_count
        bigint skipped_count
        bigint high_attention_count
        bigint action_count
        bigint total_visible_time_ms
        bigint max_visible_time_ms
        timestamp last_event_at
        timestamp updated_at
    }

    analytics_rule_stats {
        uuid app_id FK
        text matched_word
        text rule_action
        bigint match_count
        timestamp updated_at
    }

    apps ||--o{ sdk_settings : has
    apps ||--o{ content_rules : has
    apps ||--o{ item_events : receives
    apps ||--o{ analytics_event_totals : aggregates
    apps ||--o{ analytics_event_timeseries : aggregates
    apps ||--o{ analytics_item_stats : aggregates
    apps ||--o{ analytics_rule_stats : aggregates
```

---

## Backend Responsibilities

The backend is responsible for:

- Validating API keys.
- Returning SDK settings for a registered app.
- Returning active content rules for a registered app.
- Receiving SDK analytics events in batches.
- Storing raw events in Supabase.
- Updating analytics summary tables.
- Returning dashboard analytics to the admin portal.
- Exposing health endpoints for deployment checks.
- Separating data per application using `app_id`.

---

## API Endpoints

| Method | Endpoint | Used By | Description |
|---|---|---|
| GET | `/` | Developer | Returns basic API information |
| GET | `/health` | Developer | Checks that the backend is running |
| GET | `/health/db` | Developer | Checks backend connection to Supabase |
| GET | `/settings` | SDK | Returns remote SDK measurement settings |
| GET | `/rules` | SDK | Returns active content filtering rules |
| POST | `/events/batch` | SDK | Receives analytics events from the SDK |
| GET | `/events` | Developer / Debug | Returns recent stored events |
| GET | `/analytics/dashboard` | Portal | Returns dashboard analytics |
| GET | `/portal/app` | Portal | Connects portal to app using API key |
| GET | `/portal/settings` | Portal | Gets current SDK settings |
| PUT | `/portal/settings` | Portal | Updates SDK settings |
| GET | `/portal/content-rules` | Portal | Gets all content rules |
| POST | `/portal/content-rules` | Portal | Creates a new content rule |
| PUT | `/portal/content-rules/{rule_id}` | Portal | Updates a content rule |
| DELETE | `/portal/content-rules/{rule_id}` | Portal | Deletes a content rule |

Cloud API documentation is available at:

```text
https://listsense-sdk.onrender.com/docs
```

---

## How to Use the SDK

These are the main public functions exposed to developers who integrate the SDK.

### 1. Automatic Initialization Using Manifest

The SDK contains a provider inside the SDK Manifest:

```xml
<provider
    android:name="com.amit.listsense.sdk.init.ListSenseInitProvider"
    android:authorities="${applicationId}.ListSenseInitProvider"
    android:enabled="true"
    android:exported="false" />
```

The host application provides the SDK connection values using `meta-data`:

```xml
<meta-data
    android:name="com.amit.listsense.API_KEY"
    android:value="demo-api-key" />

<meta-data
    android:name="com.amit.listsense.BASE_URL"
    android:value="https://listsense-sdk.onrender.com/" />
```

For local emulator testing, the backend URL can be changed to:

```xml
<meta-data
    android:name="com.amit.listsense.BASE_URL"
    android:value="http://10.0.2.2:8000/" />
```

### 2. Wait Until SDK Is Ready

```kotlin
ListSense.onReady {
    // Attach SDK to RecyclerView after settings and rules are loaded
}
```

### 3. Attach SDK to RecyclerView

```kotlin
ListSense.attachToRecyclerView(
    recyclerView = recyclerView,
    listId = "home_feed",
    itemProvider = { position ->
        ListSenseItem(
            itemId = posts[position].id,
            itemType = posts[position].type,
            contentText = posts[position].text,
            position = position
        )
    }
)
```

### 4. Track User Action

```kotlin
ListSense.trackItemAction(
    itemId = "post_12",
    action = "like",
    listId = "home_feed"
)
```

### 5. Check Content Rules

```kotlin
val result = ListSense.checkItemContent(
    itemId = "post_12",
    contentText = "example content",
    listId = "home_feed",
    itemType = "post",
    position = 3
)

if (!result.allowed) {
    // Hide the item
}
```

### 6. Flush Events

```kotlin
ListSense.flushEvents()
```

---

## SDK Usage Examples

### Example 1: Attach ListSense to a RecyclerView

```kotlin
ListSense.onReady {
    ListSense.attachToRecyclerView(
        recyclerView = recyclerView,
        listId = "home_feed",
        itemProvider = { position ->
            val post = posts.getOrNull(position)

            post?.let {
                ListSenseItem(
                    itemId = it.id,
                    itemType = it.type,
                    contentText = it.text,
                    position = position
                )
            }
        }
    )
}
```

### Example 2: Track a User Action

```kotlin
likeButton.setOnClickListener {
    ListSense.trackItemAction(
        itemId = post.id,
        action = "like",
        listId = "home_feed"
    )
}
```

### Example 3: Check Remote Content Rules

```kotlin
val result = ListSense.checkItemContent(
    itemId = post.id,
    contentText = post.contentText,
    listId = "home_feed",
    itemType = post.type,
    position = position
)

when (result.action) {
    ContentRuleAction.HIDE -> {
        // Do not show this item
    }

    ContentRuleAction.WARNING -> {
        // Show the item with a warning message
    }

    ContentRuleAction.MARK_ONLY -> {
        // Show the item with a visual mark
    }

    null -> {
        // Show the item normally
    }
}
```

### Example 4: Flush Events Manually

```kotlin
override fun onStop() {
    super.onStop()

    ListSense.flushEvents()
}
```

---

## Persistent Local Event Queue

The SDK includes a persistent local event queue.

When an event is created, it is added to the SDK queue and stored locally using `SharedPreferences`.

This helps prevent event loss in cases such as:

```text
No internet connection
Backend server is temporarily unavailable
The app is closed before events are sent
The device is offline for a long time
```

When the SDK starts again, it loads the saved pending events and tries to send them to the backend.

To avoid unlimited local storage growth, the SDK keeps a maximum number of pending events locally.

```text
Maximum pending events: 200
```

The queue is internal to the SDK, so the host application does not need to manage it manually.

---

## Public and Internal Components

| Component | Visibility | Purpose |
|---|---|---|
| `ListSense` | Public object | Main SDK entry point |
| `ListSenseItem` | Public model | Item model supplied by the host app |
| `ContentCheckResult` | Public model | Result returned after content rule check |
| `ContentRuleAction` | Public enum | Action returned to the host app |
| `ListSenseEvent` | Internal | Analytics event created by the SDK |
| `ListSenseEventType` | Internal | Internal analytics event type |
| `VisibilityTracker` | Internal | Measures item visibility and dwell time |
| `EventQueue` | Internal | Stores pending events in memory and SharedPreferences before sending them |
| `EventSender` | Internal | Sends events to the backend |
| `RemoteConfigFetcher` | Internal | Fetches settings and rules |
| `ContentRuleEngine` | Internal | Checks text against active content rules |
| `SettingsManager` | Internal | Stores and normalizes SDK settings |
| `AnonymousUserManager` | Internal | Creates anonymous local user ID |

---

## Example Event Batch Request

```json
{
  "apiKey": "demo-api-key",
  "events": [
    {
      "eventId": "7f5e1c3d-1b12-4f4a-9870-123456789abc",
      "appPackageName": "com.amit.listsense",
      "anonymousUserId": "anon_123",
      "sessionId": "session_123",
      "listId": "travel_demo_feed",
      "itemId": "post_12",
      "itemType": "travel",
      "position": 4,
      "eventType": "HIGH_ATTENTION",
      "visibleTimeMs": 6200,
      "action": null,
      "hasText": true,
      "matchedWord": null,
      "ruleAction": null,
      "reason": null,
      "createdAtMs": 1720000000000
    }
  ]
}
```

---

## Supabase Tables

| Table | Purpose |
|---|---|
| `apps` | Registered applications and API keys |
| `sdk_settings` | Remote SDK measurement settings per app |
| `content_rules` | Remote content filtering rules per app |
| `item_events` | Raw analytics events received from the SDK |
| `analytics_event_totals` | Aggregated totals by event type |
| `analytics_event_timeseries` | Aggregated event counts by time bucket |
| `analytics_item_stats` | Aggregated item-level analytics |
| `analytics_rule_stats` | Aggregated content rule match analytics |

The full database setup is available in:

```text
database/supabase_schema.sql
```

---

## Database Efficiency

The database is designed to avoid calculating all dashboard analytics directly from raw events on every request.

Raw events are stored in:

```text
item_events
```

Aggregated data is stored in summary tables:

```text
analytics_event_totals
analytics_event_timeseries
analytics_item_stats
analytics_rule_stats
```

This improves dashboard performance because the portal can read pre-aggregated data instead of scanning all raw events every time.

### Indexes

The Supabase schema includes indexes for:

```text
apps.api_key
item_events.app_id + received_at
item_events.app_id + created_at
item_events.app_id + event_type
item_events.app_id + session_id
content_rules.app_id + is_active
content_rules.app_id + lower(word)
analytics_item_stats high-attention sorting
analytics_item_stats action sorting
```

### Complexity Notes

| Operation | Main Table | Expected Complexity | Explanation |
|---|---|---|---|
| Validate API key | `apps` | O(log n) with index | API key lookup uses an indexed column |
| Load SDK settings | `sdk_settings` | O(log n) with index | One settings row per app |
| Load active rules | `content_rules` | O(log n + k) | Finds active rules for one app |
| Insert event batch | `item_events` | O(b) | b is the number of events in the batch |
| Avoid duplicate events | `item_events` | O(log n) per event | Uses unique `(app_id, event_id)` constraint |
| Update analytics summaries | Analytics tables | O(b) | Each inserted event updates a small number of summary rows |
| Dashboard analytics | `item_events` / summary data | O(k) for filtered dashboard data | Reads data scoped by app and time range |
| Top items | `analytics_item_stats` / filtered events | O(k log k) or indexed order | Uses aggregated item statistics and sorting |

This structure is more efficient than scanning all raw events for every dashboard request.

---

## Documentation

The project includes a GitHub Pages-ready documentation page:

```text
docs/index.html
```

After the project is uploaded to GitHub, GitHub Pages can be enabled from the repository settings.

Expected documentation URL format:

```text
https://USERNAME.github.io/REPOSITORY_NAME/
```

The documentation page includes:

```text
Overview
Use cases
Main features
Product screenshots
Demo video
Implementation overview
Local and cloud setup
SDK usage
Persistent event queue
Dashboard guide
Backend API
Database structure
System diagrams
Security notes
```

---

## Security Notes

- The SDK uses an API key to identify the registered application.
- Supabase service role key is stored only in the backend `.env` file or as a Render environment variable.
- The Android app and React portal never access Supabase directly.
- The SDK stores only an anonymous local user ID, not personal user information.
- The SDK stores pending analytics events locally only for retry and delivery reliability.
- Content rules, settings, and analytics data are scoped by `app_id`.
- The demo portal uses the app API key for simplicity.
- In a production version, the portal should use separate admin authentication and the SDK API key should not allow administrative actions.

---

## Current Demo API Key

```text
demo-api-key
```

---

## License

This project is licensed under the MIT License.

See the `LICENSE` file for details.

---

## Future Improvements

- Deploy the admin portal to Vercel, Netlify, or another static hosting service.
- Add full authentication for portal users.
- Improve persistent queue storage using Room or DataStore for larger production-scale queues.
- Add more advanced analytics filters.
- Add more flexible rule matching, such as regex or whole-word matching.
- Add automated tests for SDK tracking, rule matching, and backend endpoints.
- Add production-level API key management.
- Separate SDK API keys from portal admin permissions.
- Add support for more list frameworks beyond RecyclerView.