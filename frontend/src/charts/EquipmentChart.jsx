export default function EquipmentChart({ equipment }) {
  const grouped = equipment.reduce((acc, e) => {
    if (!acc[e.equip_name]) acc[e.equip_name] = { avail: 0, inUse: 0 };
    e.status === "Available" ? acc[e.equip_name].avail++ : acc[e.equip_name].inUse++;
    return acc;
  }, {});

  const palette = ["#1a7f6e", "#2563eb", "#d97706", "#e03c52", "#7c3aed"];

  return (
    <div className="card">
      <div className="card-header">
        <div className="card-title"><span className="card-title-icon">🩺</span>Equipment</div>
      </div>
      <div className="chart-body">
        <div className="equip-rows">
          {Object.entries(grouped).map(([name, counts], i) => {
            const total = counts.avail + counts.inUse;
            const pct   = total ? Math.round((counts.avail / total) * 100) : 0;
            const color = palette[i % palette.length];
            return (
              <div key={name}>
                <div className="equip-row-top">
                  <span className="equip-name">{name}</span>
                  <span className="equip-count" style={{ color }}>
                    {counts.avail}<span style={{ color: "var(--text-3)", fontWeight: 400 }}>/{total}</span>
                  </span>
                </div>
                <div className="bar-track">
                  <div className="bar-fill" style={{ width: `${pct}%`, background: color }}/>
                </div>
              </div>
            );
          })}
          {equipment.length === 0 && (
            <div className="empty-state"><div className="empty-icon">🩺</div>No equipment data</div>
          )}
        </div>
      </div>
    </div>
  );
}
