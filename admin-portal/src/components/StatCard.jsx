function StatCard({ label, value, hint }) {
  const displayValue = value ?? "-";

  return (
    <div className="stat-card">
      <span className="stat-label">{label}</span>
      <strong>{displayValue}</strong>
      {hint && <small>{hint}</small>}
    </div>
  );
}

export default StatCard;