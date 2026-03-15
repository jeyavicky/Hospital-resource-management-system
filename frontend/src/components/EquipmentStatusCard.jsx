export default function EquipmentStatusCard({ data, loading }) {
  const total     = data?.total_equipment     || 0;
  const available = data?.available_equipment || 0;
  const inUse     = total - available;
  const pct       = total ? Math.round((available / total) * 100) : 0;

  return (
    <div className="stat-card">
      <div className="stat-card-top">
        <div className="stat-icon-wrap amber">🩺</div>
        <span className={`stat-trend ${pct > 50 ? "amber" : "red"}`}>{pct}% ready</span>
      </div>
      {loading ? (
        <div className="loading-row" style={{ padding: "10px 0" }}><div className="spinner" /></div>
      ) : (
        <>
          <div className="stat-num">{available}</div>
          <div className="stat-label">Equipment Ready</div>
          <div className="stat-meta">
            <b>{inUse}</b> in use · <b>{total}</b> total
          </div>
          <div className="stat-bar">
            <div className="stat-bar-fill amber" style={{ width: `${pct}%` }} />
          </div>
        </>
      )}
    </div>
  );
}
