// src/pages/error/ErrorPage.jsx
import { useNavigate } from "react-router-dom";

export default function ErrorPage() {
  const navigate = useNavigate();
  return (
    <div style={{
      minHeight: "80vh", display: "flex", flexDirection: "column",
      alignItems: "center", justifyContent: "center", textAlign: "center", gap: 16,
    }}>
      <div style={{ fontSize: 64 }}>🩺</div>
      <h1 style={{ fontFamily: "var(--font-display)", fontSize: 48, color: "var(--s900)" }}>404</h1>
      <p style={{ color: "var(--text-muted)", fontSize: 16 }}>Page not found — this chart doesn't exist.</p>
      <button className="btn btn-primary" onClick={() => navigate("/dashboard")}>
        Back to Dashboard
      </button>
    </div>
  );
}
