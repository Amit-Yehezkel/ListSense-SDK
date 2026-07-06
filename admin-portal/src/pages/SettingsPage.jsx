const SETTINGS_FIELDS = [
  {
    name: "highAttentionThresholdMs",
    title: "High Attention Threshold",
    unit: "ms",
    min: 1,
    max: null,
    description: "Milliseconds required to mark an item as high attention.",
    previewLabel: "High Attention",
  },
  {
    name: "skipThresholdMs",
    title: "Skip Threshold",
    unit: "ms",
    min: 0,
    max: null,
    description: "Items visible below this duration may be marked as skipped.",
    previewLabel: "Skipped",
  },
  {
    name: "minVisiblePercentage",
    title: "Minimum Visible Percentage",
    unit: "%",
    min: 1,
    max: 100,
    description: "Minimum visible area required before the SDK tracks an item.",
    previewLabel: "Visible Area",
  },
  {
    name: "visibilityCheckDelayMs",
    title: "Visibility Check Delay",
    unit: "ms",
    min: 50,
    max: 1000,
    description: "Delay between visibility checks in milliseconds.",
    previewLabel: "Check Delay",
  },
];

function SettingsPage({
  settingsForm,
  onFieldChange,
  onSave,
  isSaving,
}) {
  const isSaveDisabled = isSaving || !areSettingsValid(settingsForm);

  return (
    <div className="page-stack">
      <div className="settings-layout">
        <form className="panel settings-form-panel" onSubmit={onSave}>
          <span className="panel-kicker">Remote Configuration</span>
          <h3>Measurement thresholds</h3>

          {/* SDK measurement settings that are loaded remotely by the Android SDK. */}
          {SETTINGS_FIELDS.map((field) => (
            <label key={field.name}>
              <span className="field-title">{field.title}</span>

              <input
                type="number"
                min={field.min}
                max={field.max ?? undefined}
                step="1"
                required
                value={settingsForm[field.name] ?? ""}
                onChange={(event) =>
                  onFieldChange(field.name, event.target.value)
                }
              />

              <span className="field-description">{field.description}</span>
            </label>
          ))}

          <button
            className="primary-button"
            type="submit"
            disabled={isSaveDisabled}
          >
            {isSaving ? "Saving..." : "Save settings"}
          </button>
        </form>

        <aside className="settings-info">
          <div className="settings-info-card highlighted">
            <span className="panel-kicker">How it works</span>
            <h3>Remote SDK behavior</h3>
            <p>
              These settings are stored in the backend and loaded by the Android
              SDK. This allows changing measurement behavior without releasing a
              new app version.
            </p>
          </div>

          <div className="settings-preview-grid">
            {SETTINGS_FIELDS.map((field) => (
              <div className="settings-preview-card" key={field.name}>
                <span>{field.previewLabel}</span>
                <strong>
                  {formatSettingValue(settingsForm[field.name], field.unit)}
                </strong>
              </div>
            ))}
          </div>

          <div className="settings-info-card">
            <h3>Why this is useful</h3>

            <ul className="settings-list">
              <li>
                <strong>No app update:</strong> thresholds can change from the
                portal.
              </li>

              <li>
                <strong>Dynamic behavior:</strong> each app can have different
                measurement rules.
              </li>

              <li>
                <strong>Better control:</strong> the developer can tune what is
                considered skipped or high-attention.
              </li>
            </ul>
          </div>
        </aside>
      </div>
    </div>
  );
}

function areSettingsValid(settingsForm) {
  return SETTINGS_FIELDS.every((field) => {
    const value = Number(settingsForm[field.name]);

    if (!Number.isFinite(value)) {
      return false;
    }

    if (value < field.min) {
      return false;
    }

    if (field.max !== null && value > field.max) {
      return false;
    }

    return true;
  });
}

function formatSettingValue(value, unit) {
  if (value === undefined || value === null || value === "") {
    return "-";
  }

  return `${value}${unit}`;
}

export default SettingsPage;