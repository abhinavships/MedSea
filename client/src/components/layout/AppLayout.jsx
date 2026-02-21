// src/components/layout/AppLayout.jsx
import { Outlet } from "react-router-dom";
import Sidebar from "./Sidebar";
import { useUI } from "../../context/UIContext";

const toastColors = {
  success: { bg: "var(--s500)", border: "var(--s600)" },
  error:   { bg: "#e74c3c",     border: "#c0392b"     },
  info:    { bg: "var(--indigo)", border: "#4a6f9a"   },
};

export default function AppLayout() {
  const { toasts, dismissToast } = useUI();

  return (
    <div className="app-shell">
      <Sidebar />
      <main className="main-content">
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
