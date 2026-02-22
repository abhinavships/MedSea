// src/components/layout/AppLayout.jsx
import { Outlet } from "react-router-dom";
import Sidebar from "./Sidebar";
import Icon from "../ui/Icon";
import { useUI } from "../../context/UIContext.jsx";

const toastColors = {
  success: { bg: "var(--s500)", border: "var(--s600)" },
  error:   { bg: "#e74c3c",     border: "#c0392b"     },
  info:    { bg: "var(--indigo)", border: "#4a6f9a"   },
};

export default function AppLayout() {
  const { toasts, dismissToast, sidebarOpen, setSidebarOpen } = useUI();

  return (
    <div className="app-shell">
      {/* Mobile Sidebar Overlay */}
      {sidebarOpen && (
        <div 
          style={{
            position: 'fixed',
            inset: 0,
            background: 'rgba(0,0,0,0.5)',
            zIndex: 999,
            display: 'none',
          }}
          className="mobile-overlay"
          onClick={() => setSidebarOpen(false)}
        />
      )}
      
      <Sidebar />
      
      <main className="main-content">
        {/* Mobile Menu Toggle */}
        <div style={{
          display: 'none',
          padding: '12px 16px',
          borderBottom: '1px solid var(--border)',
          background: '#fff',
        }}
        className="mobile-menu-toggle">
          <button 
            onClick={() => setSidebarOpen(!sidebarOpen)}
            style={{
              background: 'none',
              border: 'none',
              cursor: 'pointer',
              padding: 0,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              width: 40,
              height: 40,
              borderRadius: 8,
              transition: 'background 0.2s',
            }}
            onMouseEnter={e => e.target.style.background = 'var(--s100)'}
            onMouseLeave={e => e.target.style.background = 'none'}
          >
            <Icon name="menu" size={20} />
          </button>
        </div>
        
        <Outlet />
      </main>

      {/* Toast container */}
      <div style={{ position: "fixed", bottom: 24, right: 24, display: "flex", flexDirection: "column", gap: 10, zIndex: 999 }}>
        {toasts.map((t) => {
          const c = toastColors[t.type] || toastColors.success;
          return (
            <div key={t.id} className="fade-up" style={{
              background: c.bg, border: `1.5px solid ${c.border}`,
              color: "#fff", padding: "12px 18px", borderRadius: 10,
              fontSize: 13, fontWeight: 500,
              display: "flex", alignItems: "center", gap: 12,
              boxShadow: "0 8px 24px rgba(0,0,0,0.18)", minWidth: 260,
            }}>
              <span style={{ flex: 1 }}>{t.message}</span>
              <span onClick={() => dismissToast(t.id)} style={{ cursor: "pointer", opacity: .7 }}>✕</span>
            </div>
          );
        })}
      </div>
    </div>
  );
}
