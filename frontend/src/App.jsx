import { useState, useEffect } from "react";
import Navbar     from "./components/Navbar";
import Dashboard  from "./pages/Dashboard";
import Login      from "./pages/Login";
import Register   from "./pages/Register";
import "./styles/dashboard.css";

import {
  getPatients, addPatient, admitPatient,
  getBeds, getStaff, getEquipment, getAdmissions,
} from "./services/api";

const pages = {
  dashboard: { title: "Dashboard",   sub: "Live overview of all hospital resources" },
  admin:     { title: "Admin Panel", sub: "Register patients and manage admissions" },
};

const CONDITIONS = [
  "Heart Attack","Fever","Accident","Critical","ENT Issue",
  "Neurology Case","Skin Problem","Dental Pain","Child Checkup","Fracture",
];

const DEPARTMENTS = [
  "ICU","Emergency","Cardiology","General Medicine","ENT",
  "Neurology","Dermatology","Dental","Pediatrics","Orthopedics"
];

const statusPill = (s = "") => {
  const m = { available: "pill-green", occupied: "pill-red", busy: "pill-red", "in use": "pill-amber" };
  return m[s.toLowerCase()] || "pill-blue";
};

export default function App() {
  /* ── auth state ── */
  const [authView, setAuthView] = useState("login");
  const [user,     setUser]     = useState(null);

  /* ── theme ── */
  const [dark, setDark] = useState(false);

  /* ── app state ── */
  const [page,       setPage]       = useState("dashboard");
  const [alertCount, setAlertCount] = useState(0);
  const [toasts,     setToasts]     = useState([]);

  const showToast = (msg, type = "success") => {
    const id = Date.now();
    setToasts((t) => [...t, { id, msg, type }]);
    setTimeout(() => setToasts((t) => t.filter((x) => x.id !== id)), 3800);
  };

  const handleLogin = (userData) => {
    setUser(userData);
    setAuthView("app");
    showToast(`Welcome back, ${userData.name}!`, "success");
  };

  const handleRegistered = (userData) => {
    setUser(userData);
    setAuthView("app");
    showToast(`Account created! Welcome, ${userData.name}!`, "success");
  };

  const handleLogout = () => {
    setUser(null);
    setAuthView("login");
    setPage("dashboard");
  };

  /* ── Auth screens ── */
  if (authView === "login") {
    return (
      <div className={dark ? "dark" : ""} style={{minHeight:"100vh"}}>
        <ThemeToggle dark={dark} setDark={setDark} floating />
        <Login dark={dark} onLogin={handleLogin} onGoRegister={() => setAuthView("register")} />
      </div>
    );
  }

  if (authView === "register") {
    return (
      <div className={dark ? "dark" : ""} style={{minHeight:"100vh"}}>
        <ThemeToggle dark={dark} setDark={setDark} floating />
        <Register dark={dark} onRegistered={handleRegistered} onGoLogin={() => setAuthView("login")} />
      </div>
    );
  }

  /* ── Admin Panel ── */
  function AdminPanel() {
    const [patients, setPatients] = useState([]);
    const [beds, setBeds] = useState([]);
    const [staff, setStaff] = useState([]);
    const [equipment, setEquipment] = useState([]);
    const [admissions, setAdmissions] = useState([]);
    const [loading, setLoading] = useState(true);

    const [admitting, setAdmitting] = useState(null);
    const [submitting, setSubmitting] = useState(false);

    const [form, setForm] = useState({ name: "", age: "", gender: "Male", condition: "Fever", priority: "Low" });
    const [staffForm, setStaffForm] = useState({ name: "", role: "Doctor", department: "General Medicine" });
    const [staffSubmitting, setStaffSubmitting] = useState(false);

    const load = async () => {
      try {
        const [pts, b, s, eq, adm] = await Promise.all([
          getPatients(), getBeds(), getStaff(), getEquipment(), getAdmissions(),
        ]);
        setPatients(pts); setBeds(b); setStaff(s); setEquipment(eq); setAdmissions(adm);
      } catch (e) { console.error(e); }
      finally { setLoading(false); }
    };

    useEffect(() => { load(); }, []);

    const handleAddPatient = async () => {
      if (!form.name.trim() || !form.age) { showToast("Fill in all fields", "error"); return; }
      setSubmitting(true);
      try {
        const res = await addPatient({ ...form, age: parseInt(form.age) });
        showToast(res.message, "success");
        setForm({ name: "", age: "", gender: "Male", condition: "Fever", priority: "Low" });
        load();
      } catch { showToast("Failed to register patient", "error"); }
      finally { setSubmitting(false); }
    };

    const handleAdmit = async (pid) => {
      setAdmitting(pid);
      try {
        const res = await admitPatient(pid);
        if (res.message?.includes("successfully")) {
          showToast(`Admitted · Bed #${res.bed_id} · Doctor #${res.doctor_id}`, "success");
          load();
        } else {
          showToast(res.message || "Admission failed", "error");
        }
      } catch { showToast("Admission error", "error"); }
      finally { setAdmitting(null); }
    };

    const handleAddStaff = async () => {
      if (!staffForm.name.trim()) return showToast("Name is required", "error");
      setStaffSubmitting(true);
      try {
        const res = await fetch("http://127.0.0.1:5000/staff", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(staffForm)
        });
        const data = await res.json();
        if (res.ok) {
          showToast(data.message, "success");
          setStaffForm({ name: "", role: "Doctor", department: "General Medicine" });
          load();
        } else {
          showToast(data.message || "Failed to add staff", "error");
        }
      } catch (err) {
        console.error(err);
        showToast("Server error", "error");
      }
      setStaffSubmitting(false);
    };

    const admittedSet = new Set(admissions.filter(a => a.status === "Active").map(a => a.patient_id));
    const f = (k, setter) => (e) => setter(p => ({ ...p, [k]: e.target.value }));

    return (
      <div className="admin-grid">

        {/* ── Register Patient ── */}
        <div className="card">
          <div className="card-header">
            <div className="card-title"><span className="card-title-icon">➕</span>Register Patient</div>
          </div>
          <div className="form-body">
            <div className="form-2col">
              <div className="form-field">
                <label className="form-label">Full Name</label>
                <input className="form-input" placeholder="e.g. Kirubhakaran"
                  value={form.name} onChange={f("name", setForm)} />
              </div>
              <div className="form-field">
                <label className="form-label">Age</label>
                <input className="form-input" type="number" placeholder="e.g. 22"
                  value={form.age} onChange={f("age", setForm)} />
              </div>
            </div>

            <div className="form-2col">
              <div className="form-field">
                <label className="form-label">Gender</label>
                <select className="form-select" value={form.gender} onChange={f("gender", setForm)}>
                  <option>Male</option><option>Female</option><option>Other</option>
                </select>
              </div>
              <div className="form-field">
                <label className="form-label">Priority</label>
                <select className="form-select" value={form.priority} onChange={f("priority", setForm)}>
                  <option>Low</option><option>Medium</option><option>High</option>
                </select>
              </div>
            </div>

            <div className="form-field">
              <label className="form-label">Condition</label>
              <select className="form-select" value={form.condition} onChange={f("condition", setForm)}>
                {CONDITIONS.map(c => <option key={c}>{c}</option>)}
              </select>
            </div>

            <button className="btn btn-primary btn-full" onClick={handleAddPatient} disabled={submitting}>
              {submitting ? "Registering…" : "Register Patient"}
            </button>
          </div>
        </div>

        {/* ── Admit Patient ── */}
        <div className="card">
          <div className="card-header">
            <div className="card-title"><span className="card-title-icon">🏥</span>Admit Patient</div>
            <span className="card-subtitle">{patients.length} registered</span>
          </div>
          {loading ? (
            <div className="loading-row"><div className="spinner"/></div>
          ) : patients.length === 0 ? (
            <div className="empty-state"><div className="empty-icon">🧑‍⚕️</div>No patients yet</div>
          ) : (
            <div className="table-scroll">
              <table>
                <thead><tr><th>Name</th><th>Condition</th><th>Priority</th><th>Action</th></tr></thead>
                <tbody>
                  {patients.map(p => {
                    const done = admittedSet.has(p.patient_id);
                    return (
                      <tr key={p.patient_id}>
                        <td className="td-name">{p.name}</td>
                        <td className="td-secondary">{p.condition}</td>
                        <td><span className={`pill ${statusPill(p.priority)}`}>{p.priority}</span></td>
                        <td>
                          {done ? (
                            <span className="pill pill-green">Admitted</span>
                          ) : (
                            <button
                              className="btn btn-primary btn-sm"
                              onClick={() => handleAdmit(p.patient_id)}
                              disabled={admitting === p.patient_id}
                            >
                              {admitting === p.patient_id ? "…" : "Admit"}
                            </button>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* ── Beds ── */}
        <div className="card">
          <div className="card-header">
            <div className="card-title"><span className="card-title-icon">🛏</span>Bed Registry</div>
            <span className="card-subtitle">{beds.filter(b => b.status === "Available").length} available</span>
          </div>
          <div className="table-scroll">
            <table>
              <thead><tr><th>ID</th><th>Type</th><th>Status</th></tr></thead>
              <tbody>
                {beds.map(b => (
                  <tr key={b.bed_id}>
                    <td className="td-id">#{String(b.bed_id).padStart(3,"0")}</td>
                    <td className="td-secondary">{b.bed_type}</td>
                    <td><span className={`pill ${statusPill(b.status)}`}>{b.status}</span></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* ── Staff ── */}
        <div className="card">
          <div className="card-header">
            <div className="card-title"><span className="card-title-icon">👨‍⚕️</span>Staff Directory</div>
            <span className="card-subtitle">{staff.filter(s => s.status === "Available").length} available</span>
          </div>
          <div className="form-body">
            <div className="form-2col">
              <div className="form-field">
                <label className="form-label">Name</label>
                <input className="form-input" placeholder="Staff Name"
                  value={staffForm.name} onChange={f("name", setStaffForm)} />
              </div>
              <div className="form-field">
                <label className="form-label">Role</label>
                <select className="form-select" value={staffForm.role} onChange={f("role", setStaffForm)}>
                  <option>Doctor</option>
                  <option>Nurse</option>
                </select>
              </div>
            </div>
            <div className="form-field">
              <label className="form-label">Department</label>
              <select className="form-select" value={staffForm.department} onChange={f("department", setStaffForm)}>
                {DEPARTMENTS.map(d => <option key={d}>{d}</option>)}
              </select>
            </div>
            <button className="btn btn-primary btn-full" onClick={handleAddStaff} disabled={staffSubmitting}>
              {staffSubmitting ? "Adding…" : "Add Staff"}
            </button>
          </div>
          <div className="table-scroll">
            <table>
              <thead><tr><th>Name</th><th>Role</th><th>Department</th><th>Status</th></tr></thead>
              <tbody>
                {staff.map(s => (
                  <tr key={s.staff_id}>
                    <td className="td-name">{s.name}</td>
                    <td className="td-secondary">{s.role}</td>
                    <td className="td-secondary">{s.department}</td>
                    <td><span className={`pill ${statusPill(s.status)}`}>{s.status}</span></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* ── Equipment ── */}
        <div className="card col-full">
          <div className="card-header">
            <div className="card-title"><span className="card-title-icon">🩺</span>Equipment Inventory</div>
            <span className="card-subtitle">
              {equipment.filter(e => e.status === "Available").length} / {equipment.length} available
            </span>
          </div>
          <div className="table-scroll">
            <table>
              <thead><tr><th>ID</th><th>Equipment</th><th>Status</th></tr></thead>
              <tbody>
                {equipment.map(e => (
                  <tr key={e.equip_id}>
                    <td className="td-id">#{String(e.equip_id).padStart(3,"0")}</td>
                    <td className="td-name">{e.equip_name}</td>
                    <td><span className={`pill ${statusPill(e.status)}`}>{e.status}</span></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

      </div>
    );
  }

  const info = pages[page];

  /* ── Main App ── */
  return (
    <div className={`shell ${dark ? "dark" : ""}`}>
      <Navbar
        activePage={page}
        setActivePage={setPage}
        alertCount={alertCount}
        dark={dark}
        user={user}
        onLogout={handleLogout}
      />

      <div className="main">
        <header className="topbar">
          <div>
            <div className="topbar-heading">{info.title}</div>
            <div className="topbar-sub">{info.sub}</div>
          </div>
          <div className="topbar-actions">
            <ThemeToggle dark={dark} setDark={setDark} />
            <button className="tb-btn" onClick={() => window.location.reload()}>↻ Refresh</button>
            {alertCount > 0 && <button className="tb-btn tb-btn-alert">🔔 {alertCount} alert{alertCount>1?"s":""}</button>}
            
          </div>
        </header>

        <main className="page">
          {page === "dashboard" && <Dashboard setAlertCount={setAlertCount} />}
          {page === "admin" && <AdminPanel />}
        </main>
      </div>

      <div className="toast-wrap">
        {toasts.map((t) => (
          <div key={t.id} className={`toast ${t.type}`}>
            <span className="toast-dot" />
            {t.msg}
          </div>
        ))}
      </div>
    </div>
  );
}

/* ─── Theme Toggle Button ─── */
function ThemeToggle({ dark, setDark, floating = false }) {
  return (
    <button
      className={`theme-toggle ${floating ? "theme-toggle-floating" : ""}`}
      onClick={() => setDark((d) => !d)}
      title={dark ? "Switch to Light Mode" : "Switch to Dark Mode"}
    >
      {dark ? (
        <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round">
          <circle cx="12" cy="12" r="5"/>
          <line x1="12" y1="1" x2="12" y2="3"/>
          <line x1="12" y1="21" x2="12" y2="23"/>
          <line x1="4.22" y1="4.22" x2="5.64" y2="5.64"/>
          <line x1="18.36" y1="18.36" x2="19.78" y2="19.78"/>
          <line x1="1" y1="12" x2="3" y2="12"/>
          <line x1="21" y1="12" x2="23" y2="12"/>
          <line x1="4.22" y1="19.78" x2="5.64" y2="18.36"/>
          <line x1="18.36" y1="5.64" x2="19.78" y2="4.22"/>
        </svg>
      ) : (
        <svg width="15" height="15" viewBox="0 0 24 24" fill="currentColor">
          <path d="M21 12.79A9 9 0 1 1 11.21 3a7 7 0 0 0 9.79 9.79z"/>
        </svg>
      )}
      <span>{dark ? "Light" : "Dark"}</span>
    </button>
  );
}