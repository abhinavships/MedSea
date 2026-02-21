// src/pages/login/LoginPage.jsx
import { useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";

export default function LoginPage() {
  const [email, setEmail] = useState("doctor@medsea.com");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const navigate = useNavigate();
  const { login, register } = useAuth();
  const { role } = useParams();

  const [showSignup, setShowSignup] = useState(false);
  const [signupName, setSignupName] = useState("");
  const [signupEmail, setSignupEmail] = useState("");
  const [signupPassword, setSignupPassword] = useState("");
  const [signupError, setSignupError] = useState("");

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!email) { setError("Please enter your email."); return; }
    login(email, password, role);
    // Navigate to role-specific dashboard if role provided
    if (role) navigate(`/app/${role}/dashboard`);
    else navigate("/app/dashboard");
  };

  const handleSignupSubmit = (e) => {
    e.preventDefault();
    setSignupError("");
    if (!signupEmail) { setSignupError("Please enter an email."); return; }
    // create new user (demo). Replace with real API call.
    register(signupName, signupEmail, signupPassword, role);
    setShowSignup(false);
    if (role) navigate(`/app/${role}/dashboard`);
    else navigate("/app/dashboard");
  };

  return (
    <div style={{
      minHeight: "100vh", display: "flex",
      background: "linear-gradient(135deg, var(--s950) 0%, var(--s800) 55%, var(--s600) 100%)",
    }}>
      {/* Left branding panel */}
      <div style={{
        flex: 1, display: "flex", flexDirection: "column",
        alignItems: "center", justifyContent: "center",
        padding: 48, position: "relative", overflow: "hidden",
      }}>
        {/* Decorative circles */}
        {[[300, -80, -80], [200, 60, 380], [150, 350, 120]].map(([s, t, l], i) => (
          <div key={i} style={{
            position: "absolute", width: s, height: s, borderRadius: "50%",
            border: "1px solid rgba(255,255,255,0.08)", top: t, left: l,
          }} />
        ))}

        <div style={{ textAlign: "center", marginBottom: 40, position: "relative" }}>
          <h1 style={{ fontFamily: "var(--font-display)", fontSize: 44, color: "#fff" }}>MedSea EMR</h1>
          <p style={{ color: "var(--s200)", fontSize: 15, marginTop: 8 }}>Electronic Medical Records System</p>
        </div>

        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 14, maxWidth: 360, position: "relative" }}>
          {[
            ["🧑‍⚕️", "Patient Records"],
            ["📅",    "Appointments"],
            ["🏷️",   "ICD-10 Codes"],
            ["📝",    "Clinical Notes"],
          ].map(([icon, label]) => (
            <div key={label} style={{
              background: "rgba(255,255,255,0.07)", borderRadius: 10,
              padding: "14px 16px", border: "1px solid rgba(255,255,255,0.1)",
              fontSize: 13, color: "var(--s200)",
              display: "flex", alignItems: "center", gap: 10,
            }}>
              <span style={{ fontSize: 20 }}>{icon}</span> {label}
            </div>
          ))}
        </div>

        <p style={{ color: "var(--s300)", textAlign: "center", maxWidth: 340, lineHeight: 1.7, fontSize: 14, marginTop: 32, position: "relative" }}>
          Streamline clinical workflows, manage patient data, and deliver better care — all in one place.
        </p>
      </div>

      {/* Right form panel */}
      <div style={{
        width: 440, background: "#fff",
        display: "flex", alignItems: "center", justifyContent: "center",
        padding: "56px 48px",
      }}>
        <div style={{ width: "100%" }}>
          <h2 style={{ fontFamily: "var(--font-display)", fontSize: 28, color: "var(--s900)", marginBottom: 4 }}>
            {role ? `Sign in as ${role.charAt(0).toUpperCase() + role.slice(1)}` : 'Welcome back'}
          </h2>
          <p style={{ fontSize: 13, color: "var(--text-muted)", marginBottom: 28 }}>
            {role ? `Sign in to your ${role} account` : 'Sign in to your MedSea account'}
          </p>

          <form onSubmit={handleSubmit} style={{ display: "flex", flexDirection: "column", gap: 14 }}>
            <div className="form-group">
              <label className="form-label">Email Address</label>
              <input className="form-input" type="email" value={email} onChange={e => setEmail(e.target.value)} placeholder="doctor@medsea.com" />
            </div>
            <div className="form-group">
              <label className="form-label">Password</label>
              <input className="form-input" type="password" value={password} onChange={e => setPassword(e.target.value)} placeholder="••••••••" />
            </div>

            {error && <p style={{ color: "var(--coral)", fontSize: 12 }}>{error}</p>}

            <div style={{ display: "flex", justifyContent: "flex-end" }}>
              <span style={{ fontSize: 12, color: "var(--s500)", cursor: "pointer" }}>Forgot password?</span>
            </div>

            <button type="submit" className="btn btn-primary" style={{ width: "100%", justifyContent: "center", padding: 13, fontSize: 14 }}>
              Sign In
            </button>
          </form>
          {/* Create account link/button */}
          <div style={{ marginTop: 14, textAlign: "center" }}>
            <button
              type="button"
              onClick={() => setShowSignup(true)}
              className="btn"
              style={{ background: "transparent", border: "none", color: "var(--s600)", cursor: "pointer" }}
            >
              Create an account
            </button>
          </div>

          {/* Signup modal */}
          {showSignup && (
            <div style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.45)", display: "flex", alignItems: "center", justifyContent: "center", zIndex: 60 }}>
              <div style={{ width: 420, background: "#fff", borderRadius: 10, padding: 22, boxShadow: "0 10px 30px rgba(0,0,0,0.25)" }}>
                <h3 style={{ marginTop: 0, fontFamily: "var(--font-display)", fontSize: 20 }}>Create account</h3>
                <form onSubmit={handleSignupSubmit} style={{ display: "flex", flexDirection: "column", gap: 10 }}>
                  <div className="form-group">
                    <label className="form-label">Full name</label>
                    <input className="form-input" value={signupName} onChange={e => setSignupName(e.target.value)} placeholder="Dr. Jane Doe" />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Email</label>
                    <input className="form-input" type="email" value={signupEmail} onChange={e => setSignupEmail(e.target.value)} placeholder="you@medsea.com" />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Password</label>
                    <input className="form-input" type="password" value={signupPassword} onChange={e => setSignupPassword(e.target.value)} placeholder="••••••••" />
                  </div>
                  {signupError && <p style={{ color: "var(--coral)", fontSize: 12 }}>{signupError}</p>}
                  <div style={{ display: "flex", gap: 10, marginTop: 8 }}>
                    <button type="button" className="btn" onClick={() => setShowSignup(false)} style={{ flex: 1 }}>Cancel</button>
                    <button type="submit" className="btn btn-primary" style={{ flex: 1 }}>Create account</button>
                  </div>
                </form>
              </div>
            </div>
          )}

          <div style={{
            marginTop: 24, background: "var(--s50)", border: "1px solid var(--border)",
            borderRadius: 8, padding: "10px 14px", fontSize: 12, color: "var(--text-muted)", textAlign: "center",
          }}>
            Demo: use any email · click Sign In
          </div>
        </div>
      </div>
    </div>
  );
}
