import { useState } from "react";

export default function Login({ onLogin, onGoRegister, dark }) {
  const [form, setForm] = useState({ email: "", password: "" });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const f = (k) => (e) => setForm((p) => ({ ...p, [k]: e.target.value }));

  const handleSubmit = async () => {
    if (!form.email.trim() || !form.password.trim()) {
      setError("Please fill in all fields.");
      return;
    }
    setError("");
    setLoading(true);
    await new Promise((r) => setTimeout(r, 900));
    if (form.email === "admin@healthio.com" && form.password === "admin123") {
      onLogin({ email: form.email, name: "Admin User", role: "Administrator" });
    } else {
      setError("Invalid email or password. Try admin@healthio.com / admin123");
    }
    setLoading(false);
  };

  return (
    <div className={`auth-shell ${dark ? "dark" : ""}`}>
      <div className="auth-bg-pattern" />
      <div className="auth-card">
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

        <h2 className="auth-title">Welcome back</h2>
        <p className="auth-subtitle">Sign in to your account to continue</p>

        <div className="auth-form">
          <div className="form-field">
            <label className="form-label">Email Address</label>
            <input
              className="form-input"
              type="email"
              placeholder="Enter your email"
              value={form.email}
              onChange={f("email")}
              onKeyDown={(e) => e.key === "Enter" && handleSubmit()}
            />
          </div>

          <div className="form-field">
            <label className="form-label">Password</label>
            <input
              className="form-input"
              type="password"
              placeholder="Enter your password"
              value={form.password}
              onChange={f("password")}
              onKeyDown={(e) => e.key === "Enter" && handleSubmit()}
            />
          </div>

          {error && <div className="auth-error">{error}</div>}

          <button
            className="btn btn-primary btn-full auth-submit"
            onClick={handleSubmit}
            disabled={loading}
          >
            {loading ? (
              <span style={{ display: "flex", alignItems: "center", gap: 8, justifyContent: "center" }}>
                <span className="spinner" style={{ width: 15, height: 15, borderWidth: 2 }} />
                Signing in…
              </span>
            ) : "Sign In"}
          </button>

          <div className="auth-hint">
            <span className="pill pill-blue" style={{ fontSize: 11 }}>
              Demo: admin@healthio.com / admin123
            </span>
          </div>
        </div>

        <div className="auth-switch">
          Don't have an account?{" "}
          <button className="auth-link" onClick={onGoRegister}>Create one</button>
        </div>
      </div>
    </div>
  );
}
