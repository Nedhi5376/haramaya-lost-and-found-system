export default function Card({ pad = "md", className = "", children, ...props }) {
  const padClass = pad === "lg" ? "pad-lg" : pad === "none" ? "pad-none" : "";
  return (
    <div className={`card ${padClass} ${className}`.trim()} {...props}>
      {children}
    </div>
  );
}

export function CardHeader({ title, subtitle, action, bordered = false }) {
  return (
    <div className={`card-header ${bordered ? "card-header-pad" : ""}`}>
      <div className="card-title-group">
        <h3>{title}</h3>
        {subtitle && <p className="text-sm text-muted">{subtitle}</p>}
      </div>
      {action}
    </div>
  );
}

export function KeyValueList({ rows = [] }) {
  return (
    <div className="kv-list">
      {rows.map(([key, val]) => (
        <div className="kv-row" key={key}>
          <span className="kv-key">{key}</span>
          <span className="kv-val">{val ?? "—"}</span>
        </div>
      ))}
    </div>
  );
}
