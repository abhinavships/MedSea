import React from "react";
import { Link } from "react-router-dom";

export default function LandingPage() {
  return (
    <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'linear-gradient(135deg,#f6f9fc 0%, #e9f1fb 100%)' }}>
      <div style={{ width: 920, display: 'flex', gap: 20, padding: 28 }}>
        <div style={{ flex: 1, background: '#fff', borderRadius: 12, padding: 28, boxShadow: '0 6px 30px rgba(30,40,60,0.08)' }}>
          <h1 style={{ marginTop: 0, fontFamily: 'var(--font-display)', fontSize: 28 }}>Welcome to MedSea</h1>
          <p style={{ color: 'var(--text-muted)' }}>Choose how you'd like to sign in. Each role has a dedicated login and dashboard.</p>

          <div style={{ display: 'flex', gap: 12, marginTop: 20 }}>
            <Link to="/login/patient" style={{ flex: 1 }}>
              <button className="btn" style={{ width: '100%', padding: 14 }}>Patient Portal</button>
            </Link>
            <Link to="/login/doctor" style={{ flex: 1 }}>
              <button className="btn btn-primary" style={{ width: '100%', padding: 14 }}>Doctor Portal</button>
            </Link>
            <Link to="/login/admin" style={{ flex: 1 }}>
              <button className="btn" style={{ width: '100%', padding: 14 }}>Admin Portal</button>
            </Link>
          </div>

          <div style={{ marginTop: 18, fontSize: 13, color: 'var(--s500)' }}>
            For demos use any email and password — click sign in.
          </div>
        </div>

        <div style={{ width: 420, background: 'linear-gradient(180deg,#0b67b2,#0b9bd8)', borderRadius: 12, color: '#fff', padding: 28 }}>
          <h3 style={{ marginTop: 0 }}>Why MedSea?</h3>
          <ul style={{ lineHeight: 1.9 }}>
            <li>Secure patient records</li>
            <li>Fast appointment workflows</li>
            <li>Role-based access and dashboards</li>
          </ul>
        </div>
      </div>
    </div>
  );
}
