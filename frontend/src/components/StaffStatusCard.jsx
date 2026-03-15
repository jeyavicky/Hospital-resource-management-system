export default function StaffStatusCard({ data, loading }) {
  const total     = data?.total_staff     || 0;
  const available = data?.available_staff || 0;
  const busy      = total - available;
  const pct       = total ? Math.round((available / total) * 100) : 0;

  return (
    <div className="stat-card">
      <div className="stat-card-top">
        <div className="stat-icon-wrap blue">👨‍⚕️</div>
        <span className={`stat-trend ${pct > 30 ? "blue" : "amber"}`}>{pct}% available</span>
      </div>
      {loading ? (
        <div className="loading-row" style={{ padding: "10px 0" }}><div className="spinner" /></div>
      ) : (
        <>
          <div className="stat-num">{available}</div>
          <div className="stat-label">Staff Available</div>
          <div className="stat-meta">
            <b>{busy}</b> on duty · <b>{total}</b> total
          </div>
          <div className="stat-bar">
            <div className="stat-bar-fill blue" style={{ width: `${pct}%` }} />
          </div>
        </>
      )}
    </div>
  );
}
