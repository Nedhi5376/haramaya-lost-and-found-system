import { CheckCircle2, ArrowRight, Search } from "lucide-react";
import Card, { KeyValueList } from "../../components/ui/Card";
import Badge from "../../components/ui/Badge";
import Button from "../../components/ui/Button";
import Stepper from "../../components/ui/Stepper";

export default function ClaimSubmitted({ claim, onGoClaims, onGoBrowse }) {
  return (
    <div className="stack-lg" style={{ maxWidth: 680, margin: "0 auto", width: "100%" }}>
      <Card pad="lg" style={{ textAlign: "center", justifyItems: "center" }}>
        <div
          style={{
            width: 60,
            height: 60,
            borderRadius: "50%",
            background: "var(--status-success-bg)",
            color: "var(--status-success-fg)",
            display: "grid",
            placeItems: "center",
          }}
        >
          <CheckCircle2 size={30} />
        </div>
        <h1>Claim submitted successfully</h1>
        <p style={{ maxWidth: 460 }}>
          We have received your ownership claim and notified the Lost &amp; Found Desk officer for review.
        </p>
        <Badge status="Under review" />
      </Card>

      <Card pad="lg">
        <Stepper status="Under review" />
        <div className="divider" />
        <KeyValueList
          rows={[
            ["Claim reference", <span className="mono fw-700">{claim?.id || "CL-NEW"}</span>],
            ["Item", claim?.itemTitle || "Selected item"],
            ["Item reference", <span className="mono">{claim?.itemId || "—"}</span>],
            ["Found location", claim?.location || "—"],
            ["Next step", "Officer reviews your submitted details against intake inspection"],
          ]}
        />
        <div className="row" style={{ justifyContent: "flex-end" }}>
          <Button variant="secondary" onClick={onGoBrowse}>
            <Search size={15} /> Browse more items
          </Button>
          <Button variant="primary" onClick={onGoClaims}>
            Track in My Claims <ArrowRight size={15} />
          </Button>
        </div>
      </Card>
    </div>
  );
}
