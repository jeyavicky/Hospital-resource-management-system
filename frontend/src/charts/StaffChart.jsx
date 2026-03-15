export default function StaffChart({ staff }) {
  const doctors = staff.filter(s => s.role === "Doctor");
  const nurses  = staff.filter(s => s.role === "Nurse");
  const docAvail   = doctors.filter(s => s.status === "Available").length;
  const nurseAvail = nurses.filter(s => s.status === "Available").length;
  const depts = [...new Set(staff.map(s => s.department))];

  const bars = [
    { label: "Doctors", avail: docAvail, total: doctors.length, color: "#2563eb" },
    { label: "Nurses",  avail: nurseAvail, total: nurses.length, color: "#1a7f6e" },
  ];

  return (
    <div className="card">
      <div className="card-header">
        <div className="card-title"><span className="card-title-icon">👨‍⚕️</span>Staff</div>
      </div>
      <div className="chart-body">
        <div className="bar-chart">
          {bars.map(b => {
            const pct = b.total ? Math.round((b.avail / b.total) * 100) : 0;
            return (
              <div className="bar-row" key={b.label}>
                <div className="bar-row-top">
                  <span className="bar-row-label">{b.label}</span>
                  <span className="bar-row-val" style={{ color: b.color }}>
                    {b.avail}<span style={{ color: "var(--text-3)", fontWeight: 400 }}>/{b.total}</span>
                  </span>
                </div>
                <div className="bar-track">
                  <div className="bar-fill" style={{ width: `${pct}%`, background: b.color }}/>
                </div>
              </div>
            );
          })}
        </div>
        <div className="dept-tags">
          {depts.slice(0, 6).map(d => (
            <span className="dept-tag" key={d}>{d}</span>
          ))}
        </div>
      </div>
    </div>
  );
}
