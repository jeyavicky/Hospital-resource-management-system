import { useState, useEffect } from "react";

const HealthioLogo = () => (
  <svg className="logo-mark" viewBox="0 0 36 36" fill="none" xmlns="http://www.w3.org/2000/svg">
    <rect width="36" height="36" rx="9" fill="#1a7f6e"/>
    <rect x="15" y="8" width="6" height="20" rx="3" fill="white"/>
    <rect x="8" y="15" width="20" height="6" rx="3" fill="white"/>
    <path d="M7 22 Q9 16 11 22 Q13 28 15 22" stroke="rgba(255,255,255,0.35)" strokeWidth="1.2" fill="none" strokeLinecap="round"/>
  </svg>
);

export default function Navbar({ activePage, setActivePage, alertCount, dark, user, onLogout }) {
  const [time, setTime] = useState(new Date());

  useEffect(() => {
    const t = setInterval(() => setTime(new Date()), 1000);
    return () => clearInterval(t);
  }, []);

  const navItems = [
    { id: "dashboard", label: "Dashboard",  icon: "◈" },
    { id: "admin",     label: "Admin Panel", icon: "⊞" },
  ];

  const initials = user?.name
    ? user.name.split(" ").map((w) => w[0]).join("").slice(0, 2).toUpperCase()
    : "?";

  return (
    <aside className="sidebar">
      <div className="sidebar-logo">
        <HealthioLogo />
        <div className="logo-wordmark">
          <span className="logo-wordmark-name">Healthio</span>
          <span className="logo-wordmark-tag">Hospital System</span>
        </div>
      </div>

      <nav className="sidebar-nav">
        <div className="nav-group-label">Main</div>
        {navItems.map((item) => (
          <button
            key={item.id}
            className={`nav-btn ${activePage === item.id ? "active" : ""}`}
            onClick={() => setActivePage(item.id)}
          >
            <span className="nav-btn-icon">{item.icon}</span>
            {item.label}
            {item.id === "dashboard" && alertCount > 0 && (
              <span className="nav-badge">{alertCount}</span>
            )}
          </button>
        ))}
      </nav>

      <div className="sidebar-footer">
        {user && (
          <div className="sidebar-user">
            <div className="sidebar-user-avatar">{initials}</div>
            <div className="sidebar-user-info">
              <div className="sidebar-user-name">{user.name}</div>
              <div className="sidebar-user-role">{user.role}</div>
            </div>
            <button className="sidebar-logout-btn" onClick={onLogout} title="Sign out">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/>
                <polyline points="16 17 21 12 16 7"/>
                <line x1="21" y1="12" x2="9" y2="12"/>
              </svg>
            </button>
          </div>
        )}
        <div className="sidebar-status">
          <span className="pulse-dot" />
          All systems operational
        </div>
        <div className="sidebar-time">
          {time.toLocaleDateString("en-US", { weekday: "short", month: "short", day: "numeric" })}
          {" · "}
          {time.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
        </div>
      </div>
    </aside>
  );
}