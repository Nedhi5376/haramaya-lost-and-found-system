import { useState } from "react";
import { CheckCircle2, HelpCircle, XCircle } from "lucide-react";
import Card, { KeyValueList } from "../../components/ui/Card";
import Field from "../../components/ui/Field";
import Badge from "../../components/ui/Badge";
import Button from "../../components/ui/Button";
import EmptyState from "../../components/ui/EmptyState";
import { formatDisplayDate } from "../../utils/format";

export default function ClaimReview({ claims, items, initialId, onDecide }) {
  const reviewable = claims.filter((c) => c.status !== "Returned");
  const [selectedId, setSelectedId] = useState(
    reviewable.find((c) => c.id === initialId)?.id || reviewable[0]?.id || ""
  );
  const current = reviewable.find((c) => c.id === selectedId) || reviewable[0];
  const item = items.find((i) => i.id === current?.itemId);

  const [note, setNote] = useState(
    current?.decisionNote || "Case and lock-screen details agree with the intake record."
  );
  const [pickup, setPickup] = useState(
    current?.pickupInstructions || "Lost & Found Desk · Open 08:30–17:00 · Bring university ID"
  );

  if (!current) {
    return (
      <div className="stack-lg">
        <h1>Review ownership claim</h1>
        <Card>
          <EmptyState icon={CheckCircle2} title="All claims reviewed" description="No active ownership claims need verification right now." />
        </Card>
      </div>
    );
  }

  return (
    <div className="stack-lg">
      <div className="page-header">
        <div className="page-header-copy">
          <h1>Review ownership claim</h1>
          <p>Compare claimant evidence against private desk inspection records before issuing a decision.</p>
        </div>
        <div className="chip-row">
          {reviewable.map((c) => (
            <button
              key={c.id}
              className={`chip ${c.id === current.id ? "active" : ""}`}
              onClick={() => {
                setSelectedId(c.id);
                setNote(c.decisionNote || "");
                setPickup(c.pickupInstructions || "Lost & Found Desk · Bring university ID");
              }}
            >
              <span className="mono">{c.id}</span> · {c.itemTitle}
            </button>
          ))}
        </div>
      </div>

      <div className="grid-2">
        <Card pad="lg">
          <div className="row-between">
            <h3>Claimant evidence</h3>
            <Badge status={current.status} />
          </div>
          <KeyValueList
            rows={[
              ["Claim ID", <span className="mono fw-600">{current.id}</span>],
              ["Claimant", <strong>{current.claimantName}</strong>],
              ["Submitted", formatDisplayDate(current.submittedDate)],
              ["Item reference", <span className="mono">{current.itemId}</span>],
              ["Identifying proof", current.evidence],
              ["Lost context", current.lostContext],
              ["Attachment", current.evidenceFile || "None uploaded"],
            ]}
          />
        </Card>

        <Card pad="lg">
          <div className="row-between">
            <h3>Desk item inspection</h3>
            <Badge status={item?.status || "Available"} />
          </div>
          <KeyValueList
            rows={[
              ["Item", <strong>{item?.title || current.itemTitle}</strong>],
              ["Received date", formatDisplayDate(item?.date)],
              ["Storage slot", <span className="fw-600">{item?.storage || "Desk custody"}</span>],
              ["Found location", item?.location || current.location],
              ["Verified private notes", item?.privateNotes || "No private inspection notes recorded."],
            ]}
          />
        </Card>
      </div>

      <Card pad="lg">
        <Field
          label="Decision note"
          as="textarea"
          required
          value={note}
          onChange={(e) => setNote(e.target.value)}
          placeholder="Document why this claim is approved, rejected, or needs more proof..."
        />
        <Field
          label="Pickup instructions"
          value={pickup}
          onChange={(e) => setPickup(e.target.value)}
          placeholder="Desk location, hours, and ID requirement"
        />
        <div className="row" style={{ justifyContent: "flex-end" }}>
          <Button variant="danger" onClick={() => onDecide(current.id, "reject", note, pickup)}>
            <XCircle size={15} /> Reject claim
          </Button>
          <Button variant="secondary" onClick={() => onDecide(current.id, "more_evidence", note, pickup)}>
            <HelpCircle size={15} /> Request more evidence
          </Button>
          <Button variant="primary" size="lg" onClick={() => onDecide(current.id, "approve", note, pickup)}>
            <CheckCircle2 size={16} /> Approve for pickup
          </Button>
        </div>
      </Card>
    </div>
  );
}
