function TopHeader({ connectedApp, onMenuClick }) {
  return (
    <header className="top-header">
      <div className="top-header-left">
        <button
          type="button"
          className="hamburger-button"
          onClick={onMenuClick}
          aria-label="Open menu"
        >
          <span />
          <span />
          <span />
        </button>

        <div className="top-header-brand">
          <strong>ListSense</strong>
          <span>Admin Portal</span>
        </div>
      </div>

      {connectedApp && (
        <div className="top-header-app">
          <span>Connected</span>
          <strong>{connectedApp?.appName || "Connected app"}</strong>
        </div>
      )}
    </header>
  );
}

export default TopHeader;