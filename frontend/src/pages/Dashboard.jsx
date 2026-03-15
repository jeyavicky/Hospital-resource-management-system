import { useState, useEffect } from "react";
import BedStatusCard       from "../components/BedStatusCard";
import StaffStatusCard     from "../components/StaffStatusCard";
import EquipmentStatusCard from "../components/EquipmentStatusCard";
import AlertsPanel         from "../components/AlertsPanel";
import BedChart            from "../charts/BedChart";
import StaffChart          from "../charts/StaffChart";
import EquipmentChart      from "../charts/EquipmentChart";
import { getDashboard, getPatients, getBeds, getStaff, getEquipment, getAlerts } from "../services/api";

const priorityPill = (p = "") => {
  const m = { high: "pill-red", medium: "pill-amber", low: "pill-green" };
  return m[p.toLowerCase()] || "pill-blue";
};

export default function Dashboard({ setAlertCount, showToast }) {
  const [summary,   setSummary]   = useState(null);
  const [patients,  setPatients]  = useState([]);
  const [beds,      setBeds]      = useState([]);
  const [staff,     setStaff]     = useState([]);
  const [equipment, setEquipment] = useState([]);
  const [alerts,    setAlerts]    = useState([]);
  const [loading,   setLoading]   = useState(true);
  const [search,    setSearch]    = useState(""); 
  const [simulating,setSimulating]= useState(false);

  // Load dashboard data
  const load = async () => {
    try {
      const [sum, pts, b, s, eq, al] = await Promise.all([
        getDashboard(), getPatients(), getBeds(), getStaff(), getEquipment(), getAlerts(),
      ]);
      setSummary(sum); setPatients(pts); setBeds(b);
      setStaff(s); setEquipment(eq); setAlerts(al);
      setAlertCount(al.length);
    } catch (e) { console.error(e); }
    finally { setLoading(false); }
  };

  useEffect(() => { 
    load(); 
    const t = setInterval(load, 30000); 
    return () => clearInterval(t); 
  }, []);

  const admitted = beds.filter(b => b.status === "Occupied").length;

  // Filter patients based on search
  const filteredPatients = patients.filter(p =>
    p.name.toLowerCase().includes(search.toLowerCase()) ||
    p.condition.toLowerCase().includes(search.toLowerCase()) ||
    p.priority.toLowerCase().includes(search.toLowerCase())
  );

  // Emergency Simulation
  const handleSimulate = async () => {
    setSimulating(true);
    try {
      const res = await fetch("http://127.0.0.1:5000/simulate", { method: "POST" });
      const data = await res.json();
      showToast(data.message || "Emergency simulation completed", "success");
      load(); // refresh dashboard after simulation
    } catch (err) {
      console.error(err);
      showToast("Simulation failed!", "error");
    }
    setSimulating(false);
  };

  return (
    <>
      {/* Simulation Button */}
      <div style={{ textAlign: "center", margin: "20px 0" }}>
        <button
          onClick={handleSimulate}
          disabled={simulating}
          style={{
            padding: "12px 24px",
            fontSize: "1rem",
            fontWeight: "bold",
            borderRadius: "8px",
            border: "none",
            cursor: "pointer",
            backgroundColor: simulating ? "#999" : "#7c6fff",
            color: "#fff",
          }}
        >
          {simulating ? "Simulating..." : "Simulate Emergency Patients"}
        </button>
      </div>

      {/* Stat cards */}
      <div className="stats-row">
        <BedStatusCard       data={summary} loading={loading} />
        <StaffStatusCard     data={summary} loading={loading} />
        <EquipmentStatusCard data={summary} loading={loading} />

        {/* Patients */}
        <div className="stat-card">
          <div className="stat-card-top">
            <div className="stat-icon-wrap red">🧑‍⚕️</div>
            <span className="stat-trend red">registered</span>
          </div>
          {loading ? (
            <div className="loading-row" style={{ padding: "10px 0" }}><div className="spinner"/></div>
          ) : (
            <>
              <div className="stat-num">{patients.length}</div>
              <div className="stat-label">Total Patients</div>
              <div className="stat-meta">
                <b>{admitted}</b> admitted · <b>{patients.length - admitted}</b> pending
              </div>
              <div className="stat-bar">
                <div className="stat-bar-fill red" style={{
                  width: `${patients.length ? (admitted / patients.length) * 100 : 0}%`
                }}/>
              </div>
            </>
          )}
        </div>
      </div>

      {/* Search Box */}
      <div style={{ margin: "20px 0" }}>
        <input
          type="text"
          placeholder="Search patients by name, condition, or priority..."
          value={search}
          onChange={e => setSearch(e.target.value)}
          style={{
            width: "100%",
            padding: "10px 14px",
            borderRadius: "8px",
            border: "1px solid #ccc",
            fontSize: "0.95rem",
          }}
        />
      </div>

      {/* Charts */}
      <div className="charts-row">
        <BedChart       beds={beds} />
        <StaffChart     staff={staff} />
        <EquipmentChart equipment={equipment} />
      </div>

      {/* Table + Alerts */}
      <div className="content-grid">
        <div className="card">
          <div className="card-header">
            <div className="card-title">
              <span className="card-title-icon">📋</span>
              Patient Registry
            </div>
            <span className="card-subtitle">{filteredPatients.length} records</span>
          </div>

          {loading ? (
            <div className="loading-row"><div className="spinner"/><span>Loading…</span></div>
          ) : filteredPatients.length === 0 ? (
            <div className="empty-state">
              <div className="empty-icon">🏥</div>No patients registered yet
            </div>
          ) : (
            <div className="table-scroll">
              <table>
                <thead>
                  <tr>
                    <th>ID</th><th>Name</th><th>Age</th><th>Gender</th>
                    <th>Condition</th><th>Priority</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredPatients.map(p => (
                    <tr key={p.patient_id}>
                      <td className="td-id">#{String(p.patient_id).padStart(4,"0")}</td>
                      <td className="td-name">{p.name}</td>
                      <td className="td-secondary">{p.age}</td>
                      <td className="td-secondary">{p.gender}</td>
                      <td className="td-secondary">{p.condition}</td>
                      <td><span className={`pill ${priorityPill(p.priority)}`}>{p.priority}</span></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        <AlertsPanel alerts={alerts.map(a => ({ text: a, critical: a.includes("⚠") }))} loading={loading} />
      </div>
    </>
  );
}