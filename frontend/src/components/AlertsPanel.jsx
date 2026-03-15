export default function AlertsPanel({ alerts, loading }) {
  return (
    <div className="card">
      <div className="card-header">
        <div className="card-title">
          <span className="card-title-icon"> ⚠</span>
          Alerts
        </div>
        <span className="card-subtitle">{alerts.length} active</span>
      </div>

      {loading ? (
        <div className="loading-row"><div className="spinner"/><span>Loading…</span></div>
      ) : alerts.length === 0 ? (
        <div className="empty-state">
          <div className="empty-icon">✅</div>No alerts
        </div>
      ) : (
        <div className="alerts-list">
          {alerts.map((a, i) => (
            <div key={i} className={a.critical ? "alert-critical" : "alert-normal"}>
              {a.text}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}