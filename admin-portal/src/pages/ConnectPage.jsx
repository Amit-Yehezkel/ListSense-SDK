const FEATURE_CARDS = [
  {
    number: "01",
    title: "Analytics Dashboard",
    description:
      "Track item views, high-attention activity, skipped content, and user actions.",
  },
  {
    number: "02",
    title: "Remote SDK Settings",
    description:
      "Change measurement thresholds without releasing a new Android app version.",
  },
  {
    number: "03",
    title: "Content Rules",
    description:
      "Manage filtering rules that are loaded remotely by the SDK.",
  },
];

function ConnectPage({
  apiKeyInput,
  setApiKeyInput,
  onConnect,
  isConnecting,
  errorMessage,
}) {
  const isConnectDisabled = isConnecting || apiKeyInput.trim().length === 0;

  return (
    <div className="connect-page">
      <div className="connect-shell premium-connect-shell">
        <section className="connect-hero">
          <span className="connect-eyebrow">LIST ANALYTICS PLATFORM</span>

          <h1>
            ListSense
            <br />
            Admin Portal
          </h1>

          <p className="connect-description">
            Monitor real-time list analytics, manage remote SDK settings, and
            update content filtering rules from one clean admin workspace.
          </p>

          <div className="connect-feature-grid">
            {/* Main portal capabilities shown before application connection. */}
            {FEATURE_CARDS.map((feature) => (
              <div className="connect-feature-card" key={feature.number}>
                <span>{feature.number}</span>
                <h3>{feature.title}</h3>
                <p>{feature.description}</p>
              </div>
            ))}
          </div>
        </section>

        <section className="connect-panel-wrapper">
          <form
            className="connect-card premium-connect-card"
            onSubmit={onConnect}
          >
            <div className="connect-card-header">
              <span className="panel-kicker">Application Access</span>

              <h2>Connect your app</h2>

              <p>
                Enter the API key assigned to your application. The portal will
                load analytics, settings, and content rules for that app only.
              </p>
            </div>

            <label htmlFor="apiKey">
              API Key
              <input
                id="apiKey"
                name="apiKey"
                value={apiKeyInput}
                onChange={(event) => setApiKeyInput(event.target.value)}
                placeholder="Enter application API key"
                autoComplete="off"
              />
            </label>

            {errorMessage && <div className="message error">{errorMessage}</div>}

            <button
              className="primary-button"
              type="submit"
              disabled={isConnectDisabled}
            >
              {isConnecting ? "Connecting..." : "Connect Application"}
            </button>

            <div className="connect-meta-grid">
              <div>
                <span>Environment</span>
                <strong>Configured Backend</strong>
              </div>

              <div>
                <span>Access Type</span>
                <strong>API Key</strong>
              </div>
            </div>
          </form>
        </section>
      </div>
    </div>
  );
}

export default ConnectPage;