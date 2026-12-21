import { useState } from "react";
import { ArrowLeft, CheckCircle2, Inbox } from "lucide-react";
import Card, { KeyValueList } from "../../components/ui/Card";
import Field from "../../components/ui/Field";
import Button from "../../components/ui/Button";
import Badge from "../../components/ui/Badge";
import EmptyState from "../../components/ui/EmptyState";
import { STORAGE_SLOTS } from "../../data/constants";
import { formatDisplayDate } from "../../utils/format";

export default function IntakeForm({ items, initialId, onCancel, onSubmit }) {
  const awaiting = items.filter((i) => i.status === "Awaiting intake");
  const [selectedId, setSelectedId] = useState(
    awaiting.find((i) => i.id === initialId)?.id || awaiting[0]?.id || ""
  );
  const current = awaiting.find((i) => i.id === selectedId);

  const [date, setDate] = useState(new Date().toISOString().slice(0, 10));
  const [time, setTime] = useState("11:44");
  const [receivedAt, setReceivedAt] = useState("Lost & Found Desk");
  const [storage, setStorage] = useState(STORAGE_SLOTS[2]);
  const [privateNotes, setPrivateNotes] = useState(current?.privateNotes || "");

  const handleSelect = (id) => {
    setSelectedId(id);
    const next = awaiting.find((i) => i.id === id);
    if (next) setPrivateNotes(next.privateNotes || "");
  };

  if (awaiting.length === 0) {
    return (
      <div className="stack-lg">
        <div className="page-header">
          <div className="page-header-copy">
            <h1>Record found-item intake</h1>
            <p>Verify physical items turned in at the Lost &amp; Found Desk.</p>
          </div>
        </div>
        <Card>
          <EmptyState
            icon={CheckCircle2}
            title="All found items are logged in custody"
            description="There are no pending found reports awaiting physical intake right now."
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
          <h1>Record found-item intake</h1>
          <p>Confirm physical custody, assign a storage slot, and publish the item to the campus catalog.</p>
        </div>
      </div>

      <div className="grid-asymmetric">
        <form
          className="card pad-lg"
          onSubmit={(e) => {
            e.preventDefault();
            onSubmit(current.id, { date, time, receivedAt, storage, privateNotes });
          }}
        >
          <div className="row-between">
            <div className="stack-xs" style={{ gap: 2 }}>
              <span className="mono text-xs text-muted">{current.id}</span>
              <h3>{current.title}</h3>
            </div>
            <Badge status={current.status} />
          </div>

          <div className="form-grid">
            <Field label="Received date" type="date" required value={date} onChange={(e) => setDate(e.target.value)} />
            <Field label="Received time" type="time" required value={time} onChange={(e) => setTime(e.target.value)} />
          </div>

          <div className="form-grid">
            <Field label="Received at" required value={receivedAt} onChange={(e) => setReceivedAt(e.target.value)} />
            <Field label="Storage location" required options={STORAGE_SLOTS} value={storage} onChange={(e) => setStorage(e.target.value)} />
          </div>

          <Field
            label="Private identifying details (officer inspection)"
            as="textarea"
            value={privateNotes}
            onChange={(e) => setPrivateNotes(e.target.value)}
            placeholder="Record hidden identifiers confirmed during physical inspection..."
          />

          <div className="row" style={{ justifyContent: "flex-end" }}>
            <Button variant="secondary" onClick={onCancel}>
              <ArrowLeft size={15} /> Cancel
            </Button>
            <Button type="submit" variant="primary" size="lg">
              <Inbox size={16} /> Record custody &amp; publish
            </Button>
          </div>
        </form>

        <div className="stack-md">
          <Card>
            <h3>Pending intake ({awaiting.length})</h3>
            <div className="stack-xs">
              {awaiting.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  className={`demo-role-btn ${item.id === current.id ? "active" : ""}`}
                  onClick={() => handleSelect(item.id)}
                >
                  <div className="flex-1" style={{ minWidth: 0 }}>
                    <strong style={{ fontSize: 13, display: "block" }} className="truncate">
                      {item.title}
                    </strong>
                    <span className="text-xs text-muted">
                      {item.id} · {item.location}
                    </span>
                  </div>
                </button>
              ))}
            </div>
          </Card>

          <Card>
            <h3>Report snapshot</h3>
            <KeyValueList
              rows={[
                ["Category", current.category],
                ["Reported location", current.location],
                ["Reported date", formatDisplayDate(current.date)],
                ["Reported by", current.reportedBy || "Campus user"],
              ]}
            />
          </Card>
        </div>
      </div>
    </div>
  );
}
