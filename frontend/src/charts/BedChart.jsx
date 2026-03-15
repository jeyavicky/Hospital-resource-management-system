export default function BedChart({ beds }) {
  const icu     = beds.filter(b => b.bed_type === "ICU");
  const general = beds.filter(b => b.bed_type === "General");
  const icuOcc  = icu.filter(b => b.status === "Occupied").length;
  const genOcc  = general.filter(b => b.status === "Occupied").length;
  const total   = beds.length;
  const avail   = total - icuOcc - genOcc;
  const pct     = total ? Math.round(((icuOcc + genOcc) / total) * 100) : 0;

  const r = 38, cx = 48, cy = 48, circ = 2 * Math.PI * r;
  const icuArc  = total ? (icuOcc / total) * circ : 0;
  const genArc  = total ? (genOcc / total) * circ : 0;
  const genOffset = icuArc;

  return (
    <div className="card">
      <div className="card-header">
        <div className="card-title"><span className="card-title-icon">🛏</span>Bed Occupancy</div>
      </div>
      <div className="chart-body">
        <div className="donut-wrap">
          <div className="donut-svg-container">
            <svg width="96" height="96" viewBox="0 0 96 96">
              <circle cx={cx} cy={cy} r={r} fill="none" stroke="var(--surface-2)" strokeWidth="10"/>
              <circle cx={cx} cy={cy} r={r} fill="none" stroke="#059669" strokeWidth="10"
                strokeDasharray={`${genArc} ${circ - genArc}`}
                strokeDashoffset={-genOffset}
                strokeLinecap="butt"/>
              <circle cx={cx} cy={cy} r={r} fill="none" stroke="#2563eb" strokeWidth="10"
                strokeDasharray={`${icuArc} ${circ - icuArc}`}
                strokeLinecap="butt"/>
            </svg>
            <div className="donut-center-text">
              <span className="donut-pct">{pct}%</span>
              <span className="donut-pct-label">occupied</span>
            </div>
          </div>
          <div className="donut-legend">
            {[
              { label: "ICU Occupied",     val: icuOcc,  color: "#2563eb" },
              { label: "Gen. Occupied",    val: genOcc,  color: "#059669" },
              { label: "Available",        val: avail,   color: "#e2e8ee" },
            ].map(item => (
              <div className="donut-legend-row" key={item.label}>
                <div className="donut-legend-left">
                  <span className="donut-legend-dot" style={{ background: item.color }}/>
                  {item.label}
                </div>
                <span className="donut-legend-val">{item.val}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
