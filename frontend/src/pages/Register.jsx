import { useState } from "react";

export default function Register({ onRegistered, onGoLogin, dark }) {
  const [form, setForm] = useState({ name: "", email: "", role: "Nurse", password: "", confirm: "" });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const f = (k) => (e) => setForm((p) => ({ ...p, [k]: e.target.value }));

  const handleSubmit = async () => {
    if (!form.name.trim() || !form.email.trim() || !form.password.trim()) {
      setError("Please fill in all required fields.");
      return;
    }
    if (form.password !== form.confirm) { setError("Passwords do not match."); return; }
    if (form.password.length < 6) { setError("Password must be at least 6 characters."); return; }
    setError("");
    setLoading(true);
    await new Promise((r) => setTimeout(r, 1000));
    setLoading(false);
    onRegistered({ email: form.email, name: form.name, role: form.role });
  };

  return (
    <div className={`auth-shell ${dark ? "dark" : ""}`}>
      <div className="auth-bg-pattern" />
      <div className="auth-card auth-card-register">
        <div className="auth-logo">
          <svg className="auth-logo-mark" viewBox="0 0 36 36" fill="none">
            <rect width="36" height="36" rx="9" fill="#1a7f6e" />
            <rect x="15" y="8" width="6" height="20" rx="3" fill="white" />
            <rect x="8" y="15" width="20" height="6" rx="3" fill="white" />
          </svg>
          <div>
            <div className="auth-brand-name">Healthio</div>
            <div className="auth-brand-tag">Hospital System</div>
          </div>
        </div>

        <h2 className="auth-title">Create account</h2>
        <p className="auth-subtitle">Register a new staff member account</p>

        <div className="auth-form">
          <div className="form-2col">
            <div className="form-field">
              <label className="form-label">Full Name *</label>
              <input className="form-input" placeholder="Dr. Arjun Sharma" value={form.name} onChange={f("name")} />
            </div>
            <div className="form-field">
              <label className="form-label">Role *</label>
              <select className="form-select" value={form.role} onChange={f("role")}>
                <option>Administrator</option>
                <option>Doctor</option>
                <option>Nurse</option>
                <option>Receptionist</option>
                <option>Lab Technician</option>
              </select>
            </div>
          </div>

          <div className="form-field">
            <label className="form-label">Email Address *</label>
            <input className="form-input" type="email" placeholder="arjun@healthio.com" value={form.email} onChange={f("email")} />
          </div>

          <div className="form-2col">
            <div className="form-field">
              <label className="form-label">Password *</label>
              <input className="form-input" type="password" placeholder="Min. 6 characters" value={form.password} onChange={f("password")} />
            </div>
            <div className="form-field">
              <label className="form-label">Confirm Password *</label>
              <input className="form-input" type="password" placeholder="Re-enter password" value={form.confirm} onChange={f("confirm")} />
            </div>
          </div>

          {error && <div className="auth-error">{error}</div>}

          <button className="btn btn-primary btn-full auth-submit" onClick={handleSubmit} disabled={loading}>
            {loading ? (
              <span style={{ display: "flex", alignItems: "center", gap: 8, justifyContent: "center" }}>
                <span className="spinner" style={{ width: 15, height: 15, borderWidth: 2 }} />
                Creating account…
              </span>
            ) : "Create Account"}
          </button>
        </div>

        <div className="auth-switch">
          Already have an account?{" "}
          <button className="auth-link" onClick={onGoLogin}>Sign in</button>
        </div>
      </div>
    </div>
  );
}
