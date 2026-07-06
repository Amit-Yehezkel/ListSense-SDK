const NAV_ITEMS = [
  {
    page: "dashboard",
    label: "Dashboard",
  },
  {
    page: "settings",
    label: "SDK Settings",
  },
  {
    page: "rules",
    label: "Content Rules",
  },
];

function Sidebar({
  connectedApp,
  activePage,
  isOpen,
  onClose,
  onPageChange,
  onDisconnect,
}) {
  function navigateTo(pageName) {
    onPageChange(pageName);
    onClose();
  }

  return (
    <aside className={`sidebar-drawer ${isOpen ? "open" : ""}`}>
      <div className="sidebar-drawer-header">
        <div>
          <strong>ListSense</strong>
          <span>Admin Portal</span>
        </div>

        <button
          type="button"
          className="close-menu-button"
          onClick={onClose}
          aria-label="Close menu"
        >
          ×
        </button>
      </div>

      <nav className="sidebar-nav" aria-label="Main navigation">
        {/* Portal sections shown in the sidebar drawer. */}
        {NAV_ITEMS.map((item) => (
          <button
            key={item.page}
            type="button"
            className={activePage === item.page ? "active" : ""}
            aria-current={activePage === item.page ? "page" : undefined}
            onClick={() => navigateTo(item.page)}
          >
            {item.label}
          </button>
        ))}
      </nav>

      <div className="sidebar-footer">
        <span>Connected application</span>
        <strong>{connectedApp?.appName || "Unknown app"}</strong>
        <small>{connectedApp?.packageName || "No package name"}</small>

        <button
          type="button"
          className="secondary-button"
          onClick={onDisconnect}
        >
          Disconnect
        </button>
      </div>
    </aside>
  );
}

export default Sidebar;