import { CheckCircle2, MapPin, Search } from "lucide-react";
import Card from "../../components/ui/Card";
import Badge from "../../components/ui/Badge";
import Button from "../../components/ui/Button";
import Stepper from "../../components/ui/Stepper";
import EmptyState from "../../components/ui/EmptyState";
import { formatDisplayDate } from "@/utils/date";

export default function MyClaims({ userId, claims, loading = false, error = "", onRefresh, onNavigate }) {
  const myClaims = claims.filter((c) => c.claimantId === userId);

  return (
    <div className="stack-lg">
      <div className="page-header">
        <div className="page-header-copy">
          <h1>My claims</h1>
          <p>Follow every ownership claim from submission through officer review to campus pickup.</p>
        </div>
        <div className="row">
          {onRefresh && (
            <Button variant="secondary" onClick={onRefresh} disabled={loading}>
              {loading ? "Refreshing..." : "Refresh"}
            </Button>
          )}
          <Button variant="secondary" onClick={() => onNavigate("browse")}>
            <Search size={15} /> Browse found items
          </Button>
        </div>
      </div>

      {error && (
        <div className="callout warn" role="alert">
          {error}
        </div>
      )}

      {loading && myClaims.length === 0 ? (
        <Card pad="lg">
          <p className="text-sm text-muted">Loading your claims...</p>
        </Card>
      ) : myClaims.length === 0 ? (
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
                    {claim.location && (
                      <span>
                        <MapPin size={13} /> {claim.location}
                      </span>
                    )}
                    <span>Submitted {formatDisplayDate(claim.submittedDate)}</span>
                  </div>
                </div>
                <div className="row" style={{ gap: 8 }}>
                  {claim.isHandedOver && claim.status !== "Returned" && <Badge status="Returned" />}
                  <Badge status={claim.status} />
                </div>
              </div>

              <div className="divider" />

              <Stepper status={claim.isHandedOver ? "Returned" : claim.status} />

              <div
                className="callout"
                style={{
                  background:
                    claim.isHandedOver || claim.status === "Returned"
                      ? "var(--status-success-bg)"
                      : claim.status === "Rejected"
                      ? "var(--status-danger-bg)"
                      : "var(--bg-canvas)",
                }}
              >
                <CheckCircle2 size={17} />
                <div className="text-sm">
                  {claim.isHandedOver || claim.status === "Returned" ? (
                    <>
                      <strong>Item handed over:</strong> Pickup completed and recorded by the Lost &amp; Found Office.
                    </>
                  ) : claim.status === "Approved" || claim.status === "Ready for pickup" ? (
                    <>
                      <strong>Ready for collection{claim.storageBinCode ? ` (${claim.storageBinCode})` : ""}:</strong>{" "}
                      {claim.pickupInstructions || claim.decisionNote || "Visit the Lost & Found Office with your Campus ID."}
                    </>
                  ) : claim.status === "Rejected" ? (
                    <>
                      <strong>Claim rejected:</strong>{" "}
                      {claim.rejectionReason || claim.decisionNote || "Proof did not match desk inspection records."}
                    </>
                  ) : (
                    <>
                      <strong>Pending review:</strong>{" "}
                      {claim.decisionNote || "An officer is reviewing your submitted ownership proof."}
                    </>
                  )}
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
