# ListSense Admin Portal

React + Vite web portal for managing and monitoring the ListSense SDK.

The portal allows an app owner or developer to connect to a registered ListSense application using an API key, view analytics, manage remote SDK settings, and create or edit content filtering rules.

---

## Main Features

- Connect to a ListSense app using an API key.
- View dashboard analytics from SDK events.
- Filter analytics by time range and action type.
- Manage remote SDK measurement settings.
- Create, edit, enable, disable, and delete content rules.
- Display top high-attention items and top interacted items.

---

## Technology Stack

| Area | Technology |
|---|---|
| Frontend | React |
| Build Tool | Vite |
| Styling | CSS |
| Charts | Recharts |
| Backend Communication | Fetch API |
| Backend | FastAPI |

---

## Environment Variables

Create a local `.env` file inside the `admin-portal` folder.

Use `.env.example` as a template:

```env
VITE_API_BASE_URL=http://127.0.0.1:8000
```

`VITE_API_BASE_URL` should point to the FastAPI backend.

For local development:

```text
http://127.0.0.1:8000
```

---

## Run Locally

Install dependencies:

```bash
npm install
```

Run the development server:

```bash
npm run dev
```

The portal will usually run at:

```text
http://localhost:5173
```

---

## Demo Usage

1. Start the FastAPI backend.
2. Start the admin portal.
3. Open the portal in the browser.
4. Connect using the demo API key:

```text
demo-api-key
```

5. Open the dashboard, settings, and content rules pages.
6. Run the Android demo app and generate SDK events.
7. Return to the dashboard to see analytics updates.

---

## Pages

| Page | Purpose |
|---|---|
| Connect | Connects the portal to a registered app using an API key |
| Dashboard | Shows analytics, event counts, top items, and user action metrics |
| Settings | Updates remote SDK thresholds and visibility settings |
| Content Rules | Manages remote content filtering rules used by the SDK |

---

## Backend Endpoints Used by the Portal

| Method | Endpoint | Purpose |
|---|---|---|
| GET | `/portal/app` | Connect to an app using an API key |
| GET | `/analytics/dashboard` | Load dashboard analytics |
| GET | `/portal/settings` | Load current SDK settings |
| PUT | `/portal/settings` | Update SDK settings |
| GET | `/portal/content-rules` | Load content rules |
| POST | `/portal/content-rules` | Create a content rule |
| PUT | `/portal/content-rules/{rule_id}` | Update a content rule |
| DELETE | `/portal/content-rules/{rule_id}` | Delete a content rule |

---

## Notes

This portal is part of the ListSense SDK seminar project. It demonstrates how a developer can manage SDK behavior remotely without changing the Android app code.

For production use, the portal should use a separate authentication system instead of relying only on the SDK app API key.