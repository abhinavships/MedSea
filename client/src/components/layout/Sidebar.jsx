// src/components/layout/Sidebar.jsx
import { NavLink, useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext.jsx";
import { useUI } from "../../context/UIContext.jsx";
import Icon, { icons } from "../ui/Icon.jsx";
// nav list is resolved per-role via SidebarNav.getNavByRole
import { getNavByRole } from "./SidebarNav";

const sidebarStyle = {
  width: "var(--sidebar-w)",
  background: "var(--s900)",
  display: "flex",
  flexDirection: "column",
  position: "fixed",
  top: 0, left: 0,
  height: "100vh",
  zIndex: 1000,
  transition: 'transform 0.3s ease',
};

export default function Sidebar() {
  const { currentUser, logout } = useAuth();
  const { sidebarOpen, setSidebarOpen } = useUI();
  const navigate = useNavigate();
  const navItems = getNavByRole(currentUser?.normalizedRole ?? currentUser?.role);
  const groups = [...new Set(navItems.map(n => n.group))];

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  const handleNavClick = () => {
    // Close sidebar on mobile when nav item is clicked
    if (window.innerWidth < 1024) {
      setSidebarOpen(false);
    }
  };

  return (
    <>
      {/* Mobile Overlay */}
      {sidebarOpen && (
        <div 
          style={{
            position: 'fixed',
            inset: 0,
            background: 'rgba(0,0,0,0.5)',
            zIndex: 999,
            display: 'none',
          }}
          className="sidebar-overlay"
          onClick={() => setSidebarOpen(false)}
        />
      )}
      
      <div style={{
        ...sidebarStyle,
        transform: sidebarOpen ? 'translateX(0)' : 'translateX(-100%)',
      }}
      className="sidebar">
        {/* Logo */}
        <div style={{ padding: "28px 24px 20px", borderBottom: "1px solid rgba(255,255,255,0.08)" }}>
          <h1 style={{ fontFamily: "var(--font-display)", fontSize: 22, color: "var(--s300)", letterSpacing: ".5px" }}>MedSea</h1>
          <p style={{ fontSize: 11, color: "var(--s400)", marginTop: 2, letterSpacing: "1.2px", textTransform: "uppercase" }}>EMR System</p>
        </div>

        {/* Nav */}
        <nav style={{ flex: 1, padding: "16px 12px", display: "flex", flexDirection: "column", gap: 2, overflowY: "auto" }}>
          {groups.map((group) => (
            <div key={group}>
              <div style={{ fontSize: 10, color: "var(--s600)", textTransform: "uppercase", letterSpacing: "1.5px", padding: "12px 12px 4px", marginTop: 8 }}>
                {group}
              </div>
              {navItems.filter((n) => n.group === group).map((n) => (
                <NavLink
                  key={n.to}
                  to={n.to}
                  onClick={handleNavClick}
                  style={({ isActive }) => ({
                    display: "flex", alignItems: "center", gap: 12,
                    padding: "10px 14px", borderRadius: 10,
                    cursor: "pointer", transition: "all .2s",
                    fontSize: 14, fontWeight: 500,
                    textDecoration: "none",
                    color: isActive ? "#fff" : "rgba(255,255,255,0.6)",
                    background: isActive ? "var(--s500)" : "transparent",
                    boxShadow: isActive ? "0 4px 16px rgba(30,160,142,0.35)" : "none",
                    marginBottom: 2,
                  })}
                >
                  <Icon name={n.icon} size={16} />
                  {n.label}
                </NavLink>
              ))}
            </div>
          ))}
        </nav>

        {/* Bottom */}
        <div style={{ padding: "16px 12px", borderTop: "1px solid rgba(255,255,255,0.08)" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 10, padding: "10px 12px", borderRadius: 10, background: "rgba(255,255,255,0.05)" }}>
            <div style={{ width: 34, height: 34, borderRadius: "50%", background: "var(--s500)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 13, fontWeight: 700, color: "#fff" }}>
              {currentUser?.initials || "U"}
            </div>
            <div>
              <p style={{ fontSize: 13, fontWeight: 600, color: "#fff" }}>{currentUser?.name || "User"}</p>
              <p style={{ fontSize: 11, color: "var(--s400)" }}>
                {(() => {
                  const r = currentUser?.normalizedRole ?? currentUser?.role;
                  if (!r) return '';
                  const label = String(r).replace(/_/g, ' ').toLowerCase();
                  return label.charAt(0).toUpperCase() + label.slice(1);
                })()}
              </p>
            </div>
          </div>
          <div
            onClick={handleLogout}
            style={{ display: "flex", alignItems: "center", gap: 12, padding: "10px 14px", borderRadius: 10, cursor: "pointer", color: "rgba(255,255,255,0.6)", fontSize: 14, fontWeight: 500, marginTop: 8, transition: "all .2s" }}
            onMouseEnter={e => e.currentTarget.style.color = "#fff"}
            onMouseLeave={e => e.currentTarget.style.color = "rgba(255,255,255,0.6)"}
          >
            <Icon name="logout" size={16} /> Sign Out
          </div>
        </div>
      </div>
    </>
  );
}
