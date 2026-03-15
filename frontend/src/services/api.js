const BASE = import.meta.env.VITE_API_URL || "http://localhost:5000";
const ok = async (r) => { if (!r.ok) throw new Error(r.status); return r.json(); };

export const getDashboard  = () => fetch(`${BASE}/dashboard`).then(ok);
export const getPatients   = () => fetch(`${BASE}/patients`).then(ok);
export const getBeds       = () => fetch(`${BASE}/beds`).then(ok);
export const getStaff      = () => fetch(`${BASE}/staff`).then(ok);
export const getEquipment  = () => fetch(`${BASE}/equipment`).then(ok);
export const getAdmissions = () => fetch(`${BASE}/admissions`).then(ok);
export const getAlerts     = () => fetch(`${BASE}/alerts`).then(ok);

export const addPatient = (data) =>
  fetch(`${BASE}/patients`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  }).then(ok);

export const admitPatient = (patient_id) =>
  fetch(`${BASE}/admit`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ patient_id }),
  }).then(ok);
