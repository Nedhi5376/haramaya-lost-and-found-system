import { useState } from "react";
import { ArrowLeft, CheckCircle2, PackageCheck, ShieldAlert } from "lucide-react";
import Card, { KeyValueList } from "../../components/ui/Card";
import Field from "../../components/ui/Field";
import Button from "../../components/ui/Button";
import Badge from "../../components/ui/Badge";
import EmptyState from "../../components/ui/EmptyState";
import { Modal } from "../../components/ui/Modal";
import { getCurrentTimeHHMM, getTodayIsoDate } from "../../utils/format";

export default function HandoverForm({ claims, initialId, onCancel, onConfirm }) {
  const ready = claims.filter((c) => c.status === "Ready for pickup");
  const [selectedId, setSelectedId] = useState(
    ready.find((c) => c.id === initialId)?.id || ready[0]?.id || ""
  );
  const current = ready.find((c) => c.id === selectedId) || ready[0];

  const [date, setDate] = useState(getTodayIsoDate());
  const [time, setTime] = useState(getCurrentTimeHHMM());
  const [recipient, setRecipient] = useState(current?.claimantName || "");
  const [verification, setVerification] = useState("University ID checked");
  const [note, setNote] = useState("Item handed over to approved claimant in good condition.");
  const [confirmOpen, setConfirmOpen] = useState(false);

  if (!current) {
    return (
      <div className="stack-lg">
        <h1>Record item return</h1>
        <Card>
          <EmptyState
            icon={CheckCircle2}
            title="No approved claims waiting for pickup"
            description="Approve an ownership claim first, then record the final ID-verified handover here."
            action={
              <Button variant="secondary" onClick={onCancel}>
                Back to desk overview
              </Button>
            }
          />
        </Card>
      </div>
    );
  }

  return (
    <div className="stack-lg">
      <div className="page-header">
        <div className="page-header-copy">
          <h1>Record item return</h1>
          <p>Verify the recipient’s university ID and generate an official handover receipt.</p>
        </div>
      </div>

      <div className="grid-asymmetric">
        <form
          className="card pad-lg"
          onSubmit={(e) => {
            e.preventDefault();
            setConfirmOpen(true);
          }}
        >
          <div className="row-between">
            <div>
              <span className="mono text-xs text-muted">
                {current.id} · {current.itemId}
              </span>
              <h3>{current.itemTitle}</h3>
            </div>
            <Badge status={current.status} />
          </div>

          <div className="form-grid">
            <Field label="Handover date" type="date" required value={date} onChange={(e) => setDate(e.target.value)} />
            <Field label="Handover time" type="time" required value={time} onChange={(e) => setTime(e.target.value)} />
          </div>

          <div className="form-grid">
            <Field label="Recipient full name" required value={recipient} onChange={(e) => setRecipient(e.target.value)} />
            <Field
              label="Identity verification"
              required
              options={[
                "University ID checked",
                "National ID / Kebele ID checked",
                "Staff badge checked",
                "Student portal photo verified",
              ]}
              value={verification}
              onChange={(e) => setVerification(e.target.value)}
            />
          </div>

          <Field
            label="Handover note"
            as="textarea"
            value={note}
            onChange={(e) => setNote(e.target.value)}
          />

          <div className="row" style={{ justifyContent: "flex-end" }}>
            <Button variant="secondary" onClick={onCancel}>
              <ArrowLeft size={15} /> Cancel
            </Button>
            <Button type="submit" variant="primary" size="lg">
              <PackageCheck size={16} /> Confirm return &amp; issue receipt
            </Button>
          </div>
        </form>

        <Card>
          <h3>Ready for pickup ({ready.length})</h3>
          <div className="stack-xs">
            {ready.map((c) => (
              <button
                key={c.id}
                type="button"
                className={`demo-role-btn ${c.id === current.id ? "active" : ""}`}
                onClick={() => {
                  setSelectedId(c.id);
                  setRecipient(c.claimantName);
                }}
              >
                <div className="flex-1" style={{ minWidth: 0 }}>
                  <strong style={{ fontSize: 13, display: "block" }}>{c.itemTitle}</strong>
                  <span className="text-xs text-muted">
                    {c.id} · {c.claimantName}
                  </span>
                </div>
              </button>
            ))}
          </div>
          <div className="divider" />
          <KeyValueList
            rows={[
              ["Pickup spot", "Lost & Found Desk"],
              ["Claimant", current.claimantName],
              ["Approved note", current.decisionNote || "Verified"],
            ]}
          />
        </Card>
      </div>

      <Modal
        open={confirmOpen}
        onClose={() => setConfirmOpen(false)}
        title="Confirm item handover?"
        subtitle="This action completes the claim and writes an immutable entry to the audit log."
        footer={
          <>
            <Button variant="secondary" onClick={() => setConfirmOpen(false)}>
              Go back
            </Button>
            <Button
              variant="primary"
              onClick={() => {
                setConfirmOpen(false);
                onConfirm(current.id, { date, time, recipient, verification, note });
              }}
            >
              Complete return
            </Button>
          </>
        }
      >
        <div className="callout warn">
          <ShieldAlert size={18} />
          <div className="text-sm">
            Confirming marks <strong className="mono">{current.itemId}</strong> and claim{" "}
            <strong className="mono">{current.id}</strong> as <strong>Returned</strong> to{" "}
            <strong>{recipient}</strong>.
          </div>
        </div>
      </Modal>
    </div>
  );
}
