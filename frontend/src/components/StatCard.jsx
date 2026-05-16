function StatCard({ label, value, hint }) {
  return (
    <div className="stat-card">
      <p className="eyebrow">{label}</p>
      <h3>{value}</h3>
      {hint ? <p className="muted">{hint}</p> : null}
    </div>
  );
}

export default StatCard;

