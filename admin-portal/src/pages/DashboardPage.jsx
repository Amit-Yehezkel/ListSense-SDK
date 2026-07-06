import { useMemo } from "react";
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  LabelList,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

import EmptyState from "../components/EmptyState";
import StatCard from "../components/StatCard";

const RANGE_OPTIONS = [
  {
    value: "today",
    label: "Today",
  },
  {
    value: "7d",
    label: "7 Days",
  },
  {
    value: "30d",
    label: "30 Days",
  },
  {
    value: "year",
    label: "This Year",
  },
  {
    value: "all",
    label: "All Time",
  },
];

const CHART_COLORS = [
  "#2563eb",
  "#16a34a",
  "#7c3aed",
  "#f59e0b",
  "#dc2626",
  "#0f766e",
  "#ea580c",
  "#0891b2",
  "#be185d",
  "#4f46e5",
];

const WEEKDAY_USAGE_COLOR = "#14b8a6";

function DashboardPage({
  summary = {},
  formattedTimeseries = [],
  eventTypeData = [],
  weekdayUsage = [],
  topItems = [],
  topInteractedItems = [],
  availableActions = [],
  ruleStats = [],
  selectedRange = "today",
  selectedAction = "all",
  isLoading = false,
  onRangeChange,
  onActionChange,
  onRefresh,
}) {
  const safeSummary = summary || {};
  const safeFormattedTimeseries = Array.isArray(formattedTimeseries)
    ? formattedTimeseries
    : [];
  const safeEventTypeData = Array.isArray(eventTypeData) ? eventTypeData : [];
  const safeWeekdayUsage = Array.isArray(weekdayUsage) ? weekdayUsage : [];
  const safeTopItems = Array.isArray(topItems) ? topItems : [];
  const safeTopInteractedItems = Array.isArray(topInteractedItems)
    ? topInteractedItems
    : [];
  const safeAvailableActions = Array.isArray(availableActions)
    ? availableActions
    : [];
  const safeRuleStats = Array.isArray(ruleStats) ? ruleStats : [];

  const eventSeries = useMemo(
    () => buildEventSeries(safeEventTypeData, safeFormattedTimeseries),
    [safeEventTypeData, safeFormattedTimeseries]
  );

  const hourlyChartData = useMemo(
    () => buildHourlyChartData(safeFormattedTimeseries, eventSeries),
    [safeFormattedTimeseries, eventSeries]
  );

  const totalUsage = useMemo(
    () =>
      safeWeekdayUsage.reduce(
        (total, row) => total + Number(row.usageCount || 0),
        0
      ),
    [safeWeekdayUsage]
  );

  const topUsageDay = useMemo(
    () => getTopUsageDay(safeWeekdayUsage),
    [safeWeekdayUsage]
  );

  const hasHourlyData = useMemo(
    () => hasAnySeriesValue(hourlyChartData, eventSeries),
    [hourlyChartData, eventSeries]
  );

  const hasEventTypeData = useMemo(
    () => safeEventTypeData.some((item) => Number(item.total_count || 0) > 0),
    [safeEventTypeData]
  );

  const hasWeekdayUsage = useMemo(
    () => safeWeekdayUsage.some((item) => Number(item.usageCount || 0) > 0),
    [safeWeekdayUsage]
  );

  return (
    <div className="dashboard-page">
      <section className="dashboard-filter-panel">
        <div>
            <span className="filter-label">Time range</span>

            <div className="range-filter">
            {RANGE_OPTIONS.map((option) => (
                <button
                key={option.value}
                type="button"
                className={
                    selectedRange === option.value
                    ? "range-button active"
                    : "range-button"
                }
                aria-pressed={selectedRange === option.value}
                onClick={() => onRangeChange?.(option.value)}
                >
                {option.label}
                </button>
            ))}
            </div>
        </div>

        <button
            className="secondary-button refresh-button"
            type="button"
            onClick={onRefresh}
        >
            {isLoading ? "Refreshing..." : "Refresh now"}
        </button>
        </section>

      <section className="stats-grid">
        <StatCard
          label="Total Events"
          value={formatCompactNumber(safeSummary.totalEvents ?? 0)}
        />

        <StatCard
          label="List Usage"
          value={formatCompactNumber(totalUsage)}
          hint="Views, skipped items, and high-attention items"
        />

        <StatCard
          label="Item Actions"
          value={formatCompactNumber(safeSummary.itemActions ?? 0)}
          hint="User-triggered actions"
        />

        <StatCard
          label="Top Usage Day"
          value={topUsageDay}
          hint="Based on selected range"
        />
      </section>

      <section className="charts-grid">
        <div className="panel chart-panel wide">
          <div className="chart-panel-header">
            <div>
              <h3>Events Over Time</h3>
              <p>
                Events grouped by hour of day according to the selected time
                range.
              </p>
            </div>
          </div>

          {hasHourlyData ? (
            <ResponsiveContainer width="100%" height={370}>
              <AreaChart
                data={hourlyChartData}
                margin={{
                  top: 22,
                  right: 24,
                  left: 0,
                  bottom: 8,
                }}
              >
                <defs>
                  {eventSeries.map((event) => (
                    <linearGradient
                      key={event.key}
                      id={`gradient-${event.key}`}
                      x1="0"
                      y1="0"
                      x2="0"
                      y2="1"
                    >
                      <stop
                        offset="5%"
                        stopColor={event.color}
                        stopOpacity={0.2}
                      />
                      <stop
                        offset="95%"
                        stopColor={event.color}
                        stopOpacity={0.02}
                      />
                    </linearGradient>
                  ))}
                </defs>

                <CartesianGrid
                  strokeDasharray="3 3"
                  stroke="#d9e4ef"
                  opacity={0.85}
                />

                <XAxis
                  dataKey="time"
                  stroke="#64748b"
                  interval={1}
                  tick={{
                    fill: "#64748b",
                    fontSize: 12,
                    fontWeight: 750,
                  }}
                  tickMargin={12}
                />

                <YAxis
                  allowDecimals={false}
                  stroke="#64748b"
                  tick={{
                    fill: "#64748b",
                    fontSize: 12,
                    fontWeight: 750,
                  }}
                  tickFormatter={formatCompactNumber}
                  domain={[
                    0,
                    (dataMax) => Math.max(5, Math.ceil(dataMax * 1.2)),
                  ]}
                />

                <Tooltip
                  content={<TimeseriesTooltip eventSeries={eventSeries} />}
                />

                <Legend
                  verticalAlign="top"
                  align="left"
                  iconType="circle"
                  wrapperStyle={{
                    paddingBottom: 18,
                    color: "#334155",
                    fontSize: 13,
                    fontWeight: 850,
                  }}
                  formatter={(value) =>
                    eventSeries.find((event) => event.key === value)?.label ||
                    value
                  }
                />

                {eventSeries.map((event) => (
                  <Area
                    key={event.key}
                    type="monotone"
                    dataKey={event.key}
                    name={event.key}
                    stroke={event.color}
                    fill={`url(#gradient-${event.key})`}
                    strokeWidth={3}
                    fillOpacity={1}
                    dot={{
                      r: 3,
                      strokeWidth: 2,
                      fill: "#ffffff",
                    }}
                    activeDot={{
                      r: 6,
                      strokeWidth: 2,
                      fill: event.color,
                    }}
                    connectNulls
                  />
                ))}
              </AreaChart>
            </ResponsiveContainer>
          ) : (
            <EmptyState
              title="No hourly data yet"
              description="Run an app that integrates the SDK and interact with a scrollable list to generate hourly analytics."
            />
          )}
        </div>

        <div className="panel chart-panel">
          <div className="chart-panel-header">
            <div>
              <h3>Events by Type</h3>
              <p>Dynamic event distribution for the selected range.</p>
            </div>
          </div>

          {hasEventTypeData ? (
            <ResponsiveContainer width="100%" height={370}>
              <BarChart
                data={safeEventTypeData}
                margin={{
                  top: 26,
                  right: 14,
                  left: 0,
                  bottom: 64,
                }}
              >
                <CartesianGrid
                  strokeDasharray="3 3"
                  stroke="#d9e4ef"
                  opacity={0.85}
                />

                <XAxis
                  dataKey="label"
                  stroke="#64748b"
                  interval={0}
                  angle={-28}
                  textAnchor="end"
                  height={82}
                  tick={{
                    fill: "#64748b",
                    fontSize: 12,
                    fontWeight: 800,
                  }}
                />

                <YAxis
                  allowDecimals={false}
                  stroke="#64748b"
                  tick={{
                    fill: "#64748b",
                    fontSize: 12,
                    fontWeight: 750,
                  }}
                  tickFormatter={formatCompactNumber}
                  domain={[
                    0,
                    (dataMax) => Math.max(5, Math.ceil(dataMax * 1.2)),
                  ]}
                />

                <Tooltip content={<EventTypeTooltip />} />

                <Bar
                  dataKey="total_count"
                  radius={[10, 10, 0, 0]}
                  maxBarSize={58}
                >
                  {safeEventTypeData.map((entry, index) => (
                    <Cell
                      key={entry.event_type || `event-${index}`}
                      fill={CHART_COLORS[index % CHART_COLORS.length]}
                    />
                  ))}

                  <LabelList
                    dataKey="total_count"
                    position="top"
                    fill="#102033"
                    fontSize={13}
                    fontWeight={900}
                    formatter={(value) =>
                      Number(value) > 0 ? formatCompactNumber(value) : ""
                    }
                  />
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          ) : (
            <EmptyState
              title="No event types yet"
              description="Event types will appear automatically when the SDK sends data."
            />
          )}
        </div>
      </section>

      <section className="charts-grid weekday-grid">
        <div className="panel chart-panel wide">
          <div className="chart-panel-header">
            <div>
              <h3>Usage by Weekday</h3>
              <p>
                Shows which days of the week have the highest application usage.
              </p>
            </div>
          </div>

          {hasWeekdayUsage ? (
            <ResponsiveContainer width="100%" height={300}>
              <BarChart
                data={safeWeekdayUsage}
                margin={{
                  top: 24,
                  right: 18,
                  left: 0,
                  bottom: 10,
                }}
              >
                <CartesianGrid
                  strokeDasharray="3 3"
                  stroke="#d9e4ef"
                  opacity={0.85}
                />

                <XAxis
                  dataKey="day"
                  stroke="#64748b"
                  tick={{
                    fill: "#64748b",
                    fontSize: 12,
                    fontWeight: 800,
                  }}
                  tickMargin={12}
                />

                <YAxis
                  allowDecimals={false}
                  stroke="#64748b"
                  tick={{
                    fill: "#64748b",
                    fontSize: 12,
                    fontWeight: 750,
                  }}
                  tickFormatter={formatCompactNumber}
                  domain={[
                    0,
                    (dataMax) => Math.max(5, Math.ceil(dataMax * 1.2)),
                  ]}
                />

                <Tooltip content={<WeekdayTooltip />} />

                <Bar
                  dataKey="usageCount"
                  fill={WEEKDAY_USAGE_COLOR}
                  radius={[10, 10, 0, 0]}
                  maxBarSize={68}
                >
                  <LabelList
                    dataKey="usageCount"
                    position="top"
                    fill="#102033"
                    fontSize={13}
                    fontWeight={900}
                    formatter={(value) =>
                      Number(value) > 0 ? formatCompactNumber(value) : ""
                    }
                  />
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          ) : (
            <EmptyState
              title="No weekday usage yet"
              description="Usage by weekday will appear after users interact with scrollable lists."
            />
          )}
        </div>
      </section>

      <section className="tables-grid">
        <div className="panel table-panel">
          <div className="table-panel-header">
            <div>
              <h3>Top High-Attention Items</h3>
              <p>Items ranked by high-attention count in the selected range.</p>
            </div>

            <span className="table-count-badge">
              {safeTopItems.length} items
            </span>
          </div>

          <div className="table-wrapper">
            <table>
              <thead>
                <tr>
                  <th>Item ID</th>
                  <th>Type</th>
                  <th>High Attention</th>
                  <th>Total Visible Time</th>
                </tr>
              </thead>

              <tbody>
                {safeTopItems.map((item) => (
                  <tr key={`${item.list_id || "list"}-${item.item_id}`}>
                    <td>
                      <strong className="item-id-cell">{item.item_id}</strong>
                    </td>
                    <td>{item.item_type || "-"}</td>
                    <td>{item.high_attention_count ?? 0}</td>
                    <td>{formatDuration(item.total_visible_time_ms)}</td>
                  </tr>
                ))}

                {safeTopItems.length === 0 && (
                  <tr>
                    <td colSpan="4">No high-attention items for this range.</td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>

        <div className="panel table-panel">
          <div className="table-panel-header">
            <div>
              <h3>Top Interacted Items</h3>
              <p>Items ranked by user actions for the selected action filter.</p>
            </div>

            <div className="action-filter-control">
              <span>Action</span>

              <select
                value={selectedAction}
                onChange={(event) => onActionChange?.(event.target.value)}
              >
                <option value="all">All Actions</option>

                {safeAvailableActions.map((action) => (
                  <option key={action} value={action}>
                    {formatActionLabel(action)}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="table-wrapper">
            <table>
              <thead>
                <tr>
                  <th>Item ID</th>
                  <th>Total Actions</th>
                  <th>Breakdown</th>
                </tr>
              </thead>

              <tbody>
                {safeTopInteractedItems.map((item) => (
                  <tr key={`${item.listId || "list"}-${item.itemId}`}>
                    <td>
                      <strong className="item-id-cell">{item.itemId}</strong>
                    </td>
                    <td>{item.totalActions ?? 0}</td>
                    <td>
                      <ActionBreakdown actionCounts={item.actionCounts} />
                    </td>
                  </tr>
                ))}

                {safeTopInteractedItems.length === 0 && (
                  <tr>
                    <td colSpan="3">No item actions for this range.</td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      <section className="tables-grid single-grid">
        <div className="panel table-panel">
          <div className="table-panel-header">
            <div>
              <h3>Content Rule Stats</h3>
              <p>
                Content rule matches for apps that use remote filtering rules.
              </p>
            </div>

            <span className="table-count-badge">
              {safeRuleStats.length} rules
            </span>
          </div>

          {safeRuleStats.length > 0 ? (
            <div className="rule-stats-list">
              {safeRuleStats.map((rule, index) => (
                <div
                  className="rule-stat-card"
                  key={`${rule.matched_word || "word"}-${rule.rule_action || "action"}-${index}`}
                >
                  <div>
                    <strong>{rule.matched_word || "-"}</strong>
                    <span>{formatActionLabel(rule.rule_action)}</span>
                  </div>

                  <b>{rule.match_count ?? 0}</b>
                </div>
              ))}
            </div>
          ) : (
            <EmptyState
              title="No content rule matches"
              description="This section stays empty for apps that do not use content filtering events."
            />
          )}
        </div>
      </section>
    </div>
  );
}

function TimeseriesTooltip({ active, payload, label, eventSeries = [] }) {
  if (!active || !payload || payload.length === 0) {
    return null;
  }

  const visiblePayload = payload.filter((item) => Number(item.value) > 0);

  if (visiblePayload.length === 0) {
    return null;
  }

  return (
    <div className="chart-tooltip">
      <div className="chart-tooltip-title">{label}</div>

      <div className="chart-tooltip-list">
        {visiblePayload.map((item) => {
          const series = eventSeries.find((event) => event.key === item.dataKey);

          return (
            <div className="chart-tooltip-row" key={item.dataKey}>
              <span
                className="chart-tooltip-marker"
                style={{
                  backgroundColor: series?.color || item.color,
                }}
              />
              <span>{series?.label || item.dataKey}</span>
              <strong>{formatCompactNumber(item.value)}</strong>
            </div>
          );
        })}
      </div>
    </div>
  );
}

function EventTypeTooltip({ active, payload }) {
  if (!active || !payload || payload.length === 0) {
    return null;
  }

  const item = payload[0];
  const row = item.payload || {};

  return (
    <div className="chart-tooltip">
      <div className="chart-tooltip-title">{row.label || "-"}</div>

      <div className="chart-tooltip-list">
        <div className="chart-tooltip-row">
          <span
            className="chart-tooltip-marker"
            style={{
              backgroundColor: item.fill,
            }}
          />
          <span>Total events</span>
          <strong>{formatCompactNumber(row.total_count)}</strong>
        </div>
      </div>
    </div>
  );
}

function WeekdayTooltip({ active, payload, label }) {
  if (!active || !payload || payload.length === 0) {
    return null;
  }

  const value = payload[0].value;

  return (
    <div className="chart-tooltip">
      <div className="chart-tooltip-title">{label}</div>

      <div className="chart-tooltip-list">
        <div className="chart-tooltip-row">
          <span
            className="chart-tooltip-marker"
            style={{
              backgroundColor: WEEKDAY_USAGE_COLOR,
            }}
          />
          <span>Usage count</span>
          <strong>{formatCompactNumber(value)}</strong>
        </div>
      </div>
    </div>
  );
}

function ActionBreakdown({ actionCounts }) {
  const entries = Object.entries(actionCounts || {}).sort(
    ([, firstCount], [, secondCount]) => Number(secondCount) - Number(firstCount)
  );

  if (entries.length === 0) {
    return <span className="muted-cell">-</span>;
  }

  return (
    <div className="action-breakdown">
      {entries.map(([action, count]) => (
        <span key={action}>
          {formatActionLabel(action)}: {count}
        </span>
      ))}
    </div>
  );
}

function buildEventSeries(eventTypeData = [], formattedTimeseries = []) {
  const labelsByType = new Map();

  eventTypeData.forEach((item) => {
    if (!item.event_type) {
      return;
    }

    labelsByType.set(
      item.event_type,
      item.label || formatEventLabel(item.event_type)
    );
  });

  const eventTypes = new Set(
    eventTypeData.map((item) => item.event_type).filter(Boolean)
  );

  formattedTimeseries.forEach((row) => {
    Object.keys(row || {}).forEach((key) => {
      if (key !== "hour" && key !== "time") {
        eventTypes.add(key);
      }
    });
  });

  // Event series are built dynamically so the dashboard does not assume fixed event types.
  return Array.from(eventTypes).map((eventType, index) => ({
    key: eventType,
    label: labelsByType.get(eventType) || formatEventLabel(eventType),
    color: CHART_COLORS[index % CHART_COLORS.length],
  }));
}

function buildHourlyChartData(formattedTimeseries = [], eventSeries = []) {
  return formattedTimeseries.map((row) => {
    const normalizedRow = {
      hour: row?.hour,
      time: row?.time,
    };

    eventSeries.forEach((event) => {
      normalizedRow[event.key] = Number(row?.[event.key] || 0);
    });

    return normalizedRow;
  });
}

function hasAnySeriesValue(chartData = [], eventSeries = []) {
  return chartData.some((row) =>
    eventSeries.some((event) => Number(row?.[event.key] || 0) > 0)
  );
}

function getTopUsageDay(weekdayUsage = []) {
  if (!weekdayUsage || weekdayUsage.length === 0) {
    return "-";
  }

  const topDay = weekdayUsage.reduce(
    (currentTop, row) => {
      const usageCount = Number(row.usageCount || 0);

      if (usageCount > currentTop.usageCount) {
        return {
          day: row.day,
          usageCount,
        };
      }

      return currentTop;
    },
    {
      day: "-",
      usageCount: 0,
    }
  );

  return topDay.usageCount > 0 ? topDay.day : "-";
}

function formatCompactNumber(value) {
  const numericValue = Number(value) || 0;

  return new Intl.NumberFormat("en-US", {
    notation: numericValue >= 1000 ? "compact" : "standard",
    maximumFractionDigits: 1,
  }).format(numericValue);
}

function formatDuration(valueInMs) {
  const seconds = Math.round((Number(valueInMs) || 0) / 1000);

  if (seconds < 60) {
    return `${seconds}s`;
  }

  const minutes = Math.floor(seconds / 60);
  const remainingSeconds = seconds % 60;

  if (remainingSeconds === 0) {
    return `${minutes}m`;
  }

  return `${minutes}m ${remainingSeconds}s`;
}

function formatEventLabel(eventType) {
  return String(eventType || "")
    .toLowerCase()
    .split("_")
    .filter(Boolean)
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(" ");
}

function formatActionLabel(action) {
  return String(action || "")
    .replaceAll("_", " ")
    .toLowerCase()
    .replace(/\b\w/g, (letter) => letter.toUpperCase());
}

export default DashboardPage;