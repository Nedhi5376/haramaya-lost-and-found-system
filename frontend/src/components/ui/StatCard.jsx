export default function StatCard({ label, value, hint, icon: Icon, tone = "emerald", onClick }) {
  const iconClass = tone === "emerald" ? "" : tone;
  return (
    <div
      className={`stat-card ${tone !== "emerald" ? `tone-${tone}` : "tone-emerald"} ${onClick ? "clickable" : ""}`}
      onClick={onClick}
      role={onClick ? "button" : undefined}
      tabIndex={onClick ? 0 : undefined}
      onKeyDown={onClick ? (e) => (e.key === "Enter" || e.key === " ") && onClick() : undefined}
    >
      <div className="stat-top">
        <span className="stat-label">{label}</span>
        {Icon && (
          <div className={`stat-icon ${iconClass}`}>
            <Icon size={17} />
          </div>
        )}
      </div>
      <div className="stat-value">{String(value).padStart(2, "0")}</div>
      {hint && <div className="stat-hint">{hint}</div>}
    </div>
  );
}
