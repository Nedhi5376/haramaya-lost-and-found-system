import { STATUS_TONE } from "../../data/constants";

export default function Badge({ status, tone, children }) {
  const label = children ?? status;
  const resolved = tone || STATUS_TONE[status] || "neutral";
  return (
    <span className={`badge badge-${resolved}`}>
      <span className="badge-dot" aria-hidden="true" />
      {label}
    </span>
  );
}
