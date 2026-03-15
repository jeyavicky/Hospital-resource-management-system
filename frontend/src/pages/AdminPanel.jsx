import { useState, useEffect } from "react";
import {
  getPatients, addPatient, admitPatient,
  getBeds, getStaff, getEquipment, getAdmissions,
} from "../services/api";

const CONDITIONS = [
  "Heart Attack","Fever","Accident","Critical","ENT Issue",
  "Neurology Case","Skin Problem","Dental Pain","Child Checkup","Fracture",
];

const statusPill = (s = "") => {
  const m = { available: "pill-green", occupied: "pill-red", busy: "pill-red", "in use": "pill-amber" };
  return m[s.toLowerCase()] || "pill-blue";
};

export default function AdminPanel({ showToast }) {
  const [patients, setPatients] = useState([]);
  const [beds, setBeds] = useState([]);
  const [staff, setStaff] = useState([]);
  const [equipment, setEquipment] = useState([]);
  const [admissions, setAdmissions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [admitting, setAdmitting] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  const [formPatient, setFormPatient] = useState({
    name: "", age: "", gender: "Male", condition: "Fever", priority: "Low",
  });

  const [formStaff, setFormStaff] = useState({
    name: "", role: "Doctor", department: ""
  });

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
    if (!formPatient.name.trim() || !formPatient.age) { showToast("Fill in all fields", "error"); return; }
    setSubmitting(true);
    try {
      const res = await addPatient({ ...formPatient, age: parseInt(formPatient.age) });
      showToast(res.message, "success");
      setFormPatient({ name: "", age: "", gender: "Male", condition: "Fever", priority: "Low" });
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
    if (!formStaff.name.trim() || !formStaff.role || !formStaff.department) {
      showToast("Fill in all staff fields", "error");
      return;
    }
    try {
      const res = await fetch("/staff", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formStaff)
      });
      const data = await res.json();
      showToast(data.message, res.ok ? "success" : "error");
      if (res.ok) {
        setFormStaff({ name: "", role: "Doctor", department: "" });
        load();
      }
    } catch {
      showToast("Failed to add staff", "error");
    }
  };

  const admittedSet = new Set(
    admissions.filter(a => a.status === "Active").map(a => a.patient_id)
  );

  const handleFormChange = (formSetter) => (key) => (e) => {
    formSetter(p => ({ ...p, [key]: e.target.value }));
  };

  return (
    <div className="admin-panel">
      <div className="dashboard-grid">
        {/* LEFT COLUMN */}
        <div className="column">
          <div className="card">{/* Register Patient */}
            <div className="card-header"><div className="card-title">➕ Register Patient</div></div>
            <div className="form-body">
              <div className="form-2col">
                <div className="form-field">
                  <label>Full Name</label>
                  <input value={formPatient.name} onChange={handleFormChange(setFormPatient)("name")} />
                </div>
                <div className="form-field">
                  <label>Age</label>
                  <input type="number" value={formPatient.age} onChange={handleFormChange(setFormPatient)("age")} />
                </div>
              </div>
              <div className="form-2col">
                <div className="form-field">
                  <label>Gender</label>
                  <select value={formPatient.gender} onChange={handleFormChange(setFormPatient)("gender")}>
                    <option>Male</option><option>Female</option><option>Other</option>
                  </select>
                </div>
                <div className="form-field">
                  <label>Priority</label>
                  <select value={formPatient.priority} onChange={handleFormChange(setFormPatient)("priority")}>
                    <option>Low</option><option>Medium</option><option>High</option>
                  </select>
                </div>
              </div>
              <div className="form-field">
                <label>Condition</label>
                <select value={formPatient.condition} onChange={handleFormChange(setFormPatient)("condition")}>
                  {CONDITIONS.map(c => <option key={c}>{c}</option>)}
                </select>
              </div>
              <button onClick={handleAddPatient}>{submitting ? "Registering…" : "Register Patient"}</button>
            </div>
          </div>

          <div className="card">{/* Admit Patient */}
            <div className="card-header"><div className="card-title">🏥 Admit Patient</div></div>
            {loading ? <div>Loading…</div> :
              <table>
                <thead><tr><th>Name</th><th>Condition</th><th>Priority</th><th>Action</th></tr></thead>
                <tbody>
                  {patients.map(p => {
                    const done = admittedSet.has(p.patient_id);
                    return (
                      <tr key={p.patient_id}>
                        <td>{p.name}</td>
                        <td>{p.condition}</td>
                        <td>{p.priority}</td>
                        <td>
                          {done ? "Admitted" :
                            <button onClick={() => handleAdmit(p.patient_id)} disabled={admitting === p.patient_id}>
                              {admitting === p.patient_id ? "…" : "Admit"}
                            </button>
                          }
                        </td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            }
          </div>
        </div>

        {/* RIGHT COLUMN */}
        <div className="column">
          <div className="card">{/* Register Staff */}
            <div className="card-header"><div className="card-title">➕ Register Staff</div></div>
            <div className="form-body">
              <div className="form-field">
                <label>Full Name</label>
                <input value={formStaff.name} onChange={handleFormChange(setFormStaff)("name")} />
              </div>
              <div className="form-field">
                <label>Role</label>
                <select value={formStaff.role} onChange={handleFormChange(setFormStaff)("role")}>
                  <option>Doctor</option><option>Nurse</option>
                </select>
              </div>
              <div className="form-field">
                <label>Department</label>
                <input value={formStaff.department} onChange={handleFormChange(setFormStaff)("department")} />
              </div>
              <button onClick={handleAddStaff}>Register Staff</button>
            </div>
          </div>

          <div className="card">{/* Staff Directory */}
            <div className="card-header"><div className="card-title">👨‍⚕️ Staff Directory</div></div>
            <table>
              <thead><tr><th>Name</th><th>Role</th><th>Department</th><th>Status</th></tr></thead>
              <tbody>
                {staff.map(s => (
                  <tr key={s.staff_id}>
                    <td>{s.name}</td>
                    <td>{s.role}</td>
                    <td>{s.department}</td>
                    <td>{s.status}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* BOTTOM ROW: Beds + Equipment */}
        <div className="column">
          <div className="card">{/* Bed Registry */}
            <div className="card-header"><div className="card-title">🛏 Bed Registry</div></div>
            <table>
              <thead><tr><th>ID</th><th>Type</th><th>Status</th></tr></thead>
              <tbody>
                {beds.map(b => (
                  <tr key={b.bed_id}><td>{b.bed_id}</td><td>{b.bed_type}</td><td>{b.status}</td></tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div className="column">
          <div className="card">{/* Equipment Inventory */}
            <div className="card-header"><div className="card-title">🩺 Equipment Inventory</div></div>
            <table>
              <thead><tr><th>ID</th><th>Equipment</th><th>Status</th></tr></thead>
              <tbody>
                {equipment.map(e => (
                  <tr key={e.equip_id}><td>{e.equip_id}</td><td>{e.equip_name}</td><td>{e.status}</td></tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

      </div>
    </div>
  );
}