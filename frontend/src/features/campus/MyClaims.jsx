import { CheckCircle2, MapPin, Search } from "lucide-react";
import Card from "../../components/ui/Card";
import Badge from "../../components/ui/Badge";
import Button from "../../components/ui/Button";
import Stepper from "../../components/ui/Stepper";
import EmptyState from "../../components/ui/EmptyState";
import { formatDisplayDate } from "../../utils/format";

export default function MyClaims({ userId, claims, onNavigate }) {
  const myClaims = claims.filter((c) => c.claimantId === userId);

  return (
    <div className="stack-lg">
      <div className="page-header">
        <div className="page-header-copy">
          <h1>My claims</h1>
          <p>Follow every ownership claim from submission through officer review to campus pickup.</p>
        </div>
        <Button variant="secondary" onClick={() => onNavigate("browse")}>
          <Search size={15} /> Browse found items
        </Button>
      </div>

      {myClaims.length === 0 ? (
        <Card>
          <EmptyState
            title="No claims submitted yet"
            description="When you find a matching item in the catalog, submit an ownership claim to track it here."
            action={
              <Button variant="primary" onClick={() => onNavigate("browse")}>
                Browse found items
              </Button>
            }
          />
        </Card>
      ) : (
        <div className="stack-md">
          {myClaims.map((claim) => (
            <Card key={claim.id} pad="lg">
              <div className="row-between">
                <div className="stack-xs" style={{ gap: 3 }}>
                  <div className="row-nowrap" style={{ gap: 8 }}>
                    <span className="mono text-xs text-muted">{claim.id}</span>
                    <span className="text-xs text-muted">·</span>
                    <span className="mono text-xs text-muted">{claim.itemId}</span>
                  </div>
                  <h3>{claim.itemTitle}</h3>
                  <div className="item-card-meta">
                    <span>
                      <MapPin size={13} /> {claim.location}
                    </span>
                    <span>Submitted {formatDisplayDate(claim.submittedDate)}</span>
                  </div>
                </div>
                <Badge status={claim.status} />
              </div>

              <div className="divider" />

              <Stepper status={claim.status} />

              <div className="callout" style={{ background: claim.status === "Returned" ? "var(--status-success-bg)" : "var(--bg-canvas)" }}>
                <CheckCircle2 size={17} />
                <div className="text-sm">
                  <strong>{claim.status === "Ready for pickup" ? "Ready for collection:" : "Latest update:"}</strong>{" "}
                  {claim.decisionNote || claim.pickupInstructions}
                  {claim.receiptId && (
                    <span className="mono fw-600" style={{ marginLeft: 6 }}>
                      ({claim.receiptId})
                    </span>
                  )}
                </div>
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
