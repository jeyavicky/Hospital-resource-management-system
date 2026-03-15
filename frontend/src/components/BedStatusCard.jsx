export default function BedStatusCard({ data, loading }) {
  const total     = data?.total_beds     || 0;
  const available = data?.available_beds || 0;
  const occupied  = total - available;
  const pct       = total ? Math.round((available / total) * 100) : 0;

  return (
    <div className="stat-card">
      <div className="stat-card-top">
        <div className="stat-icon-wrap green">🛏</div>
        <span className={`stat-trend ${pct > 40 ? "green" : "red"}`}>{pct}% free</span>
      </div>
      {loading ? (
        <div className="loading-row" style={{ padding: "10px 0" }}><div className="spinner" /></div>
      ) : (
        <>
          <div className="stat-num">{available}</div>
          <div className="stat-label">Available Beds</div>
          <div className="stat-meta">
            <b>{occupied}</b> occupied · <b>{total}</b> total
          </div>
          <div className="stat-bar">
            <div className="stat-bar-fill green" style={{ width: `${pct}%` }} />
          </div>
        </>
      )}
    </div>
  );
}
