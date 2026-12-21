import { ShieldAlert, ArrowLeft } from "lucide-react";
import Card from "./Card";
import Button from "./Button";

export default function AccessDenied({ roleLabel, pageId, onGoHome }) {
  return (
    <Card pad="lg" style={{ maxWidth: 540, margin: "40px auto", textAlign: "center", justifyItems: "center" }}>
      <div
        style={{
          width: 56,
          height: 56,
          borderRadius: "var(--radius-md)",
          background: "var(--status-danger-bg)",
          color: "var(--status-danger-fg)",
          display: "grid",
          placeItems: "center",
        }}
      >
        <ShieldAlert size={28} />
      </div>
      <h2>Access restricted</h2>
      <p className="text-sm text-muted">
        Your current role (<strong>{roleLabel}</strong>) does not have permission to open{" "}
        <span className="mono">{pageId}</span>. Switch to an authorized account from the sign-in screen to access this
        workspace.
      </p>
      <Button variant="primary" onClick={onGoHome}>
        <ArrowLeft size={15} /> Return to my dashboard
      </Button>
    </Card>
  );
}
