import { useEffect, useState } from "react";

import Sidebar from "./components/Sidebar";
import TopHeader from "./components/TopHeader";
import ConnectPage from "./pages/ConnectPage";
import DashboardPage from "./pages/DashboardPage";
import RulesPage from "./pages/RulesPage";
import SettingsPage from "./pages/SettingsPage";

import {
  connectApplication,
  createPortalContentRule,
  deletePortalContentRule,
  fetchDashboardAnalytics,
  fetchPortalContentRules,
  fetchPortalSettings,
  updatePortalContentRule,
  updatePortalSettings,
} from "./api/listSenseApi";

import "./App.css";

const STORAGE_API_KEY = "listsense_api_key";
const REFRESH_INTERVAL_MS = 5000;

const DEFAULT_SETTINGS_FORM = {
  highAttentionThresholdMs: 5000,
  skipThresholdMs: 1000,
  minVisiblePercentage: 50,
  visibilityCheckDelayMs: 150,
};

const EMPTY_RULE_FORM = {
  word: "",
  action: "WARNING",
  isActive: true,
  reason: "WARNING_WORD",
};

const PAGE_DETAILS = {
  dashboard: {
    kicker: "Analytics Dashboard",
    title: "Dashboard",
    description:
      "Time-based analytics, item attention metrics, user actions, and content insights.",
  },
  settings: {
    kicker: "Remote SDK Configuration",
    title: "SDK Settings",
    description:
      "Control visibility thresholds and SDK behavior without updating the Android app.",
  },
  rules: {
    kicker: "Content Filtering Management",
    title: "Content Rules",
    description:
      "Create, edit, enable, disable, and delete rules that are loaded remotely by the SDK.",
  },
};

function App() {
  const savedApiKey = localStorage.getItem(STORAGE_API_KEY) || "";

  const [apiKeyInput, setApiKeyInput] = useState(savedApiKey);
  const [apiKey, setApiKey] = useState("");

  const [connectedApp, setConnectedApp] = useState(null);
  const [activePage, setActivePage] = useState("dashboard");
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  const [selectedRange, setSelectedRange] = useState("today");
  const [selectedAction, setSelectedAction] = useState("all");
  const [dashboardAnalytics, setDashboardAnalytics] = useState(
    createEmptyDashboardState()
  );

  const [settingsForm, setSettingsForm] = useState(DEFAULT_SETTINGS_FORM);
  const [contentRules, setContentRules] = useState([]);
  const [ruleForm, setRuleForm] = useState(EMPTY_RULE_FORM);

  const [isConnecting, setIsConnecting] = useState(false);
  const [isLoadingDashboard, setIsLoadingDashboard] = useState(false);
  const [isSavingSettings, setIsSavingSettings] = useState(false);
  const [isSavingRule, setIsSavingRule] = useState(false);

  const [lastUpdated, setLastUpdated] = useState(null);
  const [statusMessage, setStatusMessage] = useState("");
  const [errorMessage, setErrorMessage] = useState("");

  const pageDetails = PAGE_DETAILS[activePage] || PAGE_DETAILS.dashboard;

  useEffect(() => {
    if (savedApiKey) {
      connectAndLoadSavedApp(savedApiKey);
    }
  }, []);

  useEffect(() => {
    if (!apiKey || !connectedApp) {
      return;
    }

    loadDashboardData(apiKey, false);

    const intervalId = setInterval(() => {
      loadDashboardData(apiKey, false);
    }, REFRESH_INTERVAL_MS);

    return () => clearInterval(intervalId);
  }, [apiKey, connectedApp, selectedRange, selectedAction]);

  async function connectAndLoadSavedApp(savedKey) {
    try {
      const app = await connectApplication(savedKey);

      setConnectedApp(app);
      setApiKey(savedKey);
      setApiKeyInput(savedKey);

      await loadInitialPortalData(savedKey);
    } catch {
      resetConnectionState();
      localStorage.removeItem(STORAGE_API_KEY);
    }
  }

  async function handleConnect(event) {
    event.preventDefault();

    const trimmedApiKey = apiKeyInput.trim();

    if (!trimmedApiKey) {
      setErrorMessage("API key is required.");
      return;
    }

    setIsConnecting(true);
    setErrorMessage("");
    setStatusMessage("");

    try {
      const app = await connectApplication(trimmedApiKey);

      setConnectedApp(app);
      setApiKey(trimmedApiKey);
      setApiKeyInput(trimmedApiKey);
      localStorage.setItem(STORAGE_API_KEY, trimmedApiKey);

      await loadInitialPortalData(trimmedApiKey);

      setStatusMessage("Application connected successfully.");
    } catch (error) {
      resetConnectionState();
      localStorage.removeItem(STORAGE_API_KEY);
      setErrorMessage(error.message || "Failed to connect application.");
    } finally {
      setIsConnecting(false);
    }
  }

  function handleDisconnect() {
    resetConnectionState();
    localStorage.removeItem(STORAGE_API_KEY);
  }

  function resetConnectionState() {
    setApiKey("");
    setConnectedApp(null);
    setDashboardAnalytics(createEmptyDashboardState());
    setContentRules([]);
    setLastUpdated(null);
    setStatusMessage("");
    setErrorMessage("");
    setIsSidebarOpen(false);
    setSelectedRange("today");
    setSelectedAction("all");
  }

  function handlePageChange(pageName) {
    setActivePage(pageName);
    setStatusMessage("");
    setErrorMessage("");
  }

  function handleRangeChange(nextRange) {
    setSelectedRange(nextRange);
  }

  function handleActionChange(nextAction) {
    setSelectedAction(nextAction || "all");
  }

  async function loadInitialPortalData(resolvedApiKey) {
    await Promise.all([
      loadSettingsData(resolvedApiKey),
      loadContentRulesData(resolvedApiKey),
    ]);
  }

  async function loadDashboardData(
    resolvedApiKey = apiKey,
    showLoader = true,
    rangeValue = selectedRange,
    actionValue = selectedAction
  ) {
    if (!resolvedApiKey) {
      return;
    }

    if (showLoader) {
      setIsLoadingDashboard(true);
    }

    try {
      const dashboardResponse = await fetchDashboardAnalytics(
        resolvedApiKey,
        rangeValue,
        actionValue
      );

      setDashboardAnalytics(normalizeDashboardResponse(dashboardResponse));
      setLastUpdated(new Date().toLocaleTimeString());
      setErrorMessage("");
    } catch (error) {
      setErrorMessage(error.message || "Failed to load dashboard analytics.");
    } finally {
      setIsLoadingDashboard(false);
    }
  }

  async function loadSettingsData(resolvedApiKey = apiKey) {
    if (!resolvedApiKey) {
      return;
    }

    try {
      const settings = await fetchPortalSettings(resolvedApiKey);
      setSettingsForm(settings);
    } catch (error) {
      setErrorMessage(error.message || "Failed to load SDK settings.");
    }
  }

  async function loadContentRulesData(resolvedApiKey = apiKey) {
    if (!resolvedApiKey) {
      return;
    }

    try {
      const rules = await fetchPortalContentRules(resolvedApiKey);
      setContentRules(rules);
    } catch (error) {
      setErrorMessage(error.message || "Failed to load content rules.");
    }
  }

  async function handleSaveSettings(event) {
    event.preventDefault();

    if (!areSettingsValid(settingsForm)) {
      setErrorMessage("Please enter valid SDK settings before saving.");
      return;
    }

    if (
      Number(settingsForm.highAttentionThresholdMs) <=
      Number(settingsForm.skipThresholdMs)
    ) {
      setErrorMessage(
        "High attention threshold must be greater than skip threshold."
      );
      return;
    }

    setIsSavingSettings(true);
    setErrorMessage("");
    setStatusMessage("");

    try {
      const updatedSettings = await updatePortalSettings(apiKey, {
        highAttentionThresholdMs: Number(settingsForm.highAttentionThresholdMs),
        skipThresholdMs: Number(settingsForm.skipThresholdMs),
        minVisiblePercentage: Number(settingsForm.minVisiblePercentage),
        visibilityCheckDelayMs: Number(settingsForm.visibilityCheckDelayMs),
      });

      setSettingsForm(updatedSettings);
      setStatusMessage("SDK settings saved successfully.");
    } catch (error) {
      setErrorMessage(error.message || "Failed to save SDK settings.");
    } finally {
      setIsSavingSettings(false);
    }
  }

  async function handleCreateRule(event) {
    event.preventDefault();

    const rulePayload = buildRulePayload(ruleForm);

    if (!rulePayload.word) {
      setErrorMessage("Rule word is required.");
      return;
    }

    setIsSavingRule(true);
    setErrorMessage("");
    setStatusMessage("");

    try {
      await createPortalContentRule(apiKey, rulePayload);

      setRuleForm(EMPTY_RULE_FORM);
      await loadContentRulesData(apiKey);
      setStatusMessage("Content rule created successfully.");
    } catch (error) {
      setErrorMessage(error.message || "Failed to create content rule.");
    } finally {
      setIsSavingRule(false);
    }
  }

  async function handleUpdateRule(ruleId, updatedRule) {
    const rulePayload = buildRulePayload(updatedRule);

    if (!rulePayload.word) {
      setErrorMessage("Rule word is required.");
      return false;
    }

    setErrorMessage("");
    setStatusMessage("");

    try {
      await updatePortalContentRule(apiKey, ruleId, rulePayload);

      await loadContentRulesData(apiKey);
      setStatusMessage("Content rule saved successfully.");
      return true;
    } catch (error) {
      setErrorMessage(error.message || "Failed to save content rule.");
      return false;
    }
  }

  async function handleToggleRule(rule) {
    setErrorMessage("");
    setStatusMessage("");

    try {
      await updatePortalContentRule(apiKey, rule.id, {
        ...buildRulePayload(rule),
        isActive: !rule.isActive,
      });

      await loadContentRulesData(apiKey);
      setStatusMessage("Content rule updated successfully.");
    } catch (error) {
      setErrorMessage(error.message || "Failed to update content rule.");
    }
  }

  async function handleDeleteRule(ruleId) {
    setErrorMessage("");
    setStatusMessage("");

    try {
      await deletePortalContentRule(apiKey, ruleId);
      await loadContentRulesData(apiKey);
      setStatusMessage("Content rule deleted successfully.");
    } catch (error) {
      setErrorMessage(error.message || "Failed to delete content rule.");
    }
  }

  function updateSettingsField(field, value) {
    setSettingsForm((current) => ({
      ...current,
      [field]: value,
    }));
  }

  if (!apiKey || !connectedApp) {
    return (
      <ConnectPage
        apiKeyInput={apiKeyInput}
        setApiKeyInput={setApiKeyInput}
        onConnect={handleConnect}
        isConnecting={isConnecting}
        errorMessage={errorMessage}
      />
    );
  }

  return (
    <div className="portal-layout">
      <TopHeader
        connectedApp={connectedApp}
        onMenuClick={() => setIsSidebarOpen(true)}
      />

      {isSidebarOpen && (
        <button
          type="button"
          className="sidebar-overlay"
          onClick={() => setIsSidebarOpen(false)}
          aria-label="Close menu"
        />
      )}

      <Sidebar
        connectedApp={connectedApp}
        activePage={activePage}
        isOpen={isSidebarOpen}
        onClose={() => setIsSidebarOpen(false)}
        onPageChange={handlePageChange}
        onDisconnect={handleDisconnect}
      />

      <main className="main-content">
        <header className="page-topbar compact">
          <div>
            <span className="panel-kicker">{pageDetails.kicker}</span>
            <h1>{pageDetails.title}</h1>
            <p>{pageDetails.description}</p>
          </div>

          {lastUpdated && (
            <div className="last-refresh-pill">
              Last refresh: {lastUpdated}
            </div>
          )}
        </header>

        {(errorMessage || statusMessage) && (
          <div className="messages-row">
            {errorMessage && <div className="message error">{errorMessage}</div>}
            {statusMessage && (
              <div className="message success">{statusMessage}</div>
            )}
          </div>
        )}

        {activePage === "dashboard" && (
          <DashboardPage
            summary={dashboardAnalytics.summary}
            formattedTimeseries={dashboardAnalytics.formattedTimeseries}
            eventTypeData={dashboardAnalytics.eventTypeData}
            weekdayUsage={dashboardAnalytics.weekdayUsage}
            topItems={dashboardAnalytics.topItems}
            topInteractedItems={dashboardAnalytics.topInteractedItems}
            availableActions={dashboardAnalytics.availableActions}
            ruleStats={dashboardAnalytics.ruleStats}
            selectedRange={selectedRange}
            selectedAction={selectedAction}
            isLoading={isLoadingDashboard}
            onRangeChange={handleRangeChange}
            onActionChange={handleActionChange}
            onRefresh={() => loadDashboardData(apiKey, true)}
          />
        )}

        {activePage === "settings" && (
          <SettingsPage
            settingsForm={settingsForm}
            onFieldChange={updateSettingsField}
            onSave={handleSaveSettings}
            isSaving={isSavingSettings}
          />
        )}

        {activePage === "rules" && (
          <RulesPage
            contentRules={contentRules}
            ruleForm={ruleForm}
            setRuleForm={setRuleForm}
            onCreateRule={handleCreateRule}
            onUpdateRule={handleUpdateRule}
            onToggleRule={handleToggleRule}
            onDeleteRule={handleDeleteRule}
            isSavingRule={isSavingRule}
          />
        )}
      </main>
    </div>
  );
}

function createEmptyDashboardState() {
  return {
    summary: null,
    formattedTimeseries: [],
    eventTypeData: [],
    weekdayUsage: [],
    topItems: [],
    topInteractedItems: [],
    availableActions: [],
    ruleStats: [],
  };
}

function areSettingsValid(settingsForm) {
  const values = [
    Number(settingsForm.highAttentionThresholdMs),
    Number(settingsForm.skipThresholdMs),
    Number(settingsForm.minVisiblePercentage),
    Number(settingsForm.visibilityCheckDelayMs),
  ];

  if (values.some((value) => !Number.isFinite(value) || value < 0)) {
    return false;
  }

  return (
    Number(settingsForm.minVisiblePercentage) >= 1 &&
    Number(settingsForm.minVisiblePercentage) <= 100 &&
    Number(settingsForm.visibilityCheckDelayMs) >= 50 &&
    Number(settingsForm.visibilityCheckDelayMs) <= 1000
  );
}

function buildRulePayload(rule) {
  return {
    word: String(rule.word || "").trim(),
    action: rule.action || "WARNING",
    isActive: Boolean(rule.isActive),
    reason: String(rule.reason || "").trim() || null,
  };
}

function normalizeDashboardResponse(response) {
  const data = response?.data || {};
  const eventCounts = data.summary?.eventCounts || {};

  return {
    summary: {
      totalEvents: Number(data.summary?.totalEvents || 0),
      eventCounts,
      itemViews: getEventCount(eventCounts, "ITEM_VIEW"),
      skipped: getEventCount(eventCounts, "SKIPPED"),
      highAttention: getEventCount(eventCounts, "HIGH_ATTENTION"),
      itemActions: getEventCount(eventCounts, "ITEM_ACTION"),
      contentBlocked: getEventCount(eventCounts, "CONTENT_BLOCKED"),
      contentWarnings: getEventCount(eventCounts, "CONTENT_WARNING"),
      contentMarked: getEventCount(eventCounts, "CONTENT_MARKED"),
    },
    formattedTimeseries: normalizeHourlyEvents(data.hourlyEvents),
    eventTypeData: normalizeEventsByType(data.eventsByType),
    weekdayUsage: normalizeWeekdayUsage(data.weekdayUsage),
    topItems: normalizeTopHighAttentionItems(data.topHighAttentionItems),
    topInteractedItems: normalizeTopInteractedItems(data.topInteractedItems),
    availableActions: Array.isArray(data.availableActions)
      ? data.availableActions
      : [],
    ruleStats: normalizeRuleStats(data.ruleStats),
  };
}

function getEventCount(eventCounts, eventType) {
  return Number(eventCounts?.[eventType] || 0);
}

function normalizeHourlyEvents(hourlyEvents) {
  if (!Array.isArray(hourlyEvents)) {
    return [];
  }

  return hourlyEvents.map((row) => ({
    hour: row.hour,
    time: row.time,
    ...(row.eventCounts || {}),
  }));
}

function normalizeEventsByType(eventsByType) {
  if (!Array.isArray(eventsByType)) {
    return [];
  }

  return eventsByType.map((row) => ({
    event_type: row.eventType,
    label: row.label,
    total_count: Number(row.totalCount || 0),
  }));
}

function normalizeWeekdayUsage(weekdayUsage) {
  if (!Array.isArray(weekdayUsage)) {
    return [];
  }

  return weekdayUsage.map((row) => ({
    dayIndex: row.dayIndex,
    day: row.day,
    usageCount: Number(row.usageCount || 0),
  }));
}

function normalizeTopHighAttentionItems(items) {
  if (!Array.isArray(items)) {
    return [];
  }

  return items.map((item) => ({
    list_id: item.listId,
    item_id: item.itemId,
    item_type: item.itemType,
    view_count: 0,
    skipped_count: 0,
    high_attention_count: Number(item.highAttentionCount || 0),
    action_count: 0,
    total_visible_time_ms: Number(item.totalVisibleTimeMs || 0),
  }));
}

function normalizeTopInteractedItems(items) {
  if (!Array.isArray(items)) {
    return [];
  }

  return items.map((item) => ({
    listId: item.listId,
    itemId: item.itemId,
    totalActions: Number(item.totalActions || 0),
    actionCounts: item.actionCounts || {},
  }));
}

function normalizeRuleStats(ruleStats) {
  if (!Array.isArray(ruleStats)) {
    return [];
  }

  return ruleStats.map((rule) => ({
    matched_word: rule.matchedWord,
    rule_action: rule.ruleAction,
    match_count: Number(rule.matchCount || 0),
  }));
}

export default App;
