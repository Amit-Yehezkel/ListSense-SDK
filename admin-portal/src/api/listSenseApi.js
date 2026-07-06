const API_BASE_URL = (
  import.meta.env.VITE_API_BASE_URL || "http://127.0.0.1:8000"
).replace(/\/$/, "");

const DEFAULT_TIMEZONE = "Asia/Jerusalem";

// Sends HTTP requests and normalizes backend/network errors.
async function requestJson(url, options = {}) {
  let response;

  try {
    response = await fetch(url, {
      headers: {
        "Content-Type": "application/json",
        ...(options.headers || {}),
      },
      ...options,
    });
  } catch {
    throw new Error(
      "Failed to connect to the backend. Make sure the FastAPI server is running."
    );
  }

  const responseText = await response.text();
  const responseBody = parseJsonSafely(responseText);

  if (!response.ok) {
    const message =
      responseBody?.detail ||
      responseBody?.message ||
      `Request failed with status ${response.status}`;

    throw new Error(message);
  }

  return responseBody;
}

// Builds a backend URL with query parameters in one safe place.
function buildUrl(path, queryParams = {}) {
  const normalizedPath = path.startsWith("/") ? path : `/${path}`;
  const url = new URL(`${API_BASE_URL}${normalizedPath}`);

  Object.entries(queryParams).forEach(([key, value]) => {
    if (value !== undefined && value !== null && value !== "") {
      url.searchParams.set(key, value);
    }
  });

  return url.toString();
}

function buildApiKeyUrl(path, apiKey, queryParams = {}) {
  return buildUrl(path, {
    ...queryParams,
    apiKey,
  });
}

function parseJsonSafely(text) {
  if (!text) {
    return null;
  }

  try {
    return JSON.parse(text);
  } catch {
    return text;
  }
}

export function connectApplication(apiKey) {
  return requestJson(buildApiKeyUrl("/portal/app", apiKey));
}

// Main dashboard endpoint: all analytics are loaded from one backend route.
export function fetchDashboardAnalytics(
  apiKey,
  selectedRange = "today",
  selectedAction = "all"
) {
  return requestJson(
    buildApiKeyUrl("/analytics/dashboard", apiKey, {
      range: selectedRange,
      action: selectedAction,
      timezone: DEFAULT_TIMEZONE,
    })
  );
}

export function fetchPortalSettings(apiKey) {
  return requestJson(buildApiKeyUrl("/portal/settings", apiKey));
}

export function updatePortalSettings(apiKey, settings) {
  return requestJson(buildUrl("/portal/settings"), {
    method: "PUT",
    body: JSON.stringify({
      apiKey,
      ...settings,
    }),
  });
}

export function fetchPortalContentRules(apiKey) {
  return requestJson(buildApiKeyUrl("/portal/content-rules", apiKey));
}

export function createPortalContentRule(apiKey, rule) {
  return requestJson(buildUrl("/portal/content-rules"), {
    method: "POST",
    body: JSON.stringify({
      apiKey,
      ...rule,
    }),
  });
}

export function updatePortalContentRule(apiKey, ruleId, rule) {
  return requestJson(buildUrl(`/portal/content-rules/${ruleId}`), {
    method: "PUT",
    body: JSON.stringify({
      apiKey,
      ...rule,
    }),
  });
}

export function deletePortalContentRule(apiKey, ruleId) {
  return requestJson(
    buildApiKeyUrl(`/portal/content-rules/${ruleId}`, apiKey),
    {
      method: "DELETE",
    }
  );
}