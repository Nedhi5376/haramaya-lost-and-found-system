import { useMemo, useState } from "react";
import { Download, Search } from "lucide-react";
import Card, { KeyValueList } from "../../components/ui/Card";
import Field from "../../components/ui/Field";
import Badge from "../../components/ui/Badge";
import Button from "../../components/ui/Button";
import Table from "../../components/ui/Table";
import { Modal } from "../../components/ui/Modal";
import { exportToCsv } from "../../utils/format";

const CATEGORIES = ["All", "Report", "Intake", "Match", "Claim", "Handover", "Account", "Security"];

export default function AuditLog({ audit }) {
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("All");
  const [selected, setSelected] = useState(null);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return audit
      .filter((e) => category === "All" || e.category === category)
      .filter((e) => !q || `${e.id} ${e.action} ${e.actor} ${e.target} ${e.details}`.toLowerCase().includes(q));
  }, [audit, query, category]);

  const handleExport = () => {
    exportToCsv(
      "haramaya-lost-found-audit.csv",
      ["Event ID", "Category", "Action", "Actor", "Target", "Timestamp", "Outcome", "Details"],
      filtered.map((e) => [e.id, e.category, e.action, e.actor, e.target, e.timestamp, e.outcome, e.details])
    );
  };

  const columns = [
    { key: "id", label: "Event ID", render: (e) => <span className="mono text-secondary">{e.id}</span> },
    { key: "category", label: "Category", render: (e) => <Badge tone="neutral">{e.category}</Badge> },
    { key: "action", label: "Action", render: (e) => <span className="fw-600">{e.action}</span> },
    { key: "actor", label: "Actor" },
    { key: "timestamp", label: "Timestamp", render: (e) => <span className="text-sm text-muted">{e.timestamp}</span> },
    { key: "outcome", label: "Outcome", render: (e) => <Badge status={e.outcome} /> },
  ];

  return (
    <div className="stack-lg">
      <div className="page-header">
        <div className="page-header-copy">
          <h1>Audit log</h1>
          <p>Traceable history of reports, physical intake, match links, claim decisions, handovers, and account edits.</p>
        </div>
        <Button variant="secondary" onClick={handleExport}>
          <Download size={15} /> Export CSV ({filtered.length})
        </Button>
      </div>

      <Card>
        <div className="row-between">
          <div className="chip-row">
            {CATEGORIES.map((c) => (
              <button key={c} className={`chip ${category === c ? "active" : ""}`} onClick={() => setCategory(c)}>
                {c}
              </button>
            ))}
          </div>
          <div style={{ width: "min(300px, 100%)" }}>
            <Field icon={Search} placeholder="Search ID, action, actor..." value={query} onChange={(e) => setQuery(e.target.value)} />
          </div>
        </div>
      </Card>

      <Card pad="none">
        <Table columns={columns} rows={filtered} onRowClick={(e) => setSelected(e)} />
      </Card>

      <Modal
        open={Boolean(selected)}
        onClose={() => setSelected(null)}
        title={selected?.action || ""}
        subtitle={selected ? `Immutable event · ${selected.id}` : ""}
        footer={
          <Button variant="secondary" onClick={() => setSelected(null)}>
            Close
          </Button>
        }
      >
        {selected && (
          <>
            <KeyValueList
              rows={[
                ["Event ID", <span className="mono">{selected.id}</span>],
                ["Category", selected.category],
                ["Target record", <span className="mono">{selected.target}</span>],
                ["Actor", selected.actor],
                ["Timestamp", selected.timestamp],
                ["Outcome", <Badge status={selected.outcome} />],
                ["Details", selected.details],
              ]}
            />
            <pre
              className="mono"
              style={{
                background: "var(--bg-canvas)",
                border: "1px solid var(--border-default)",
                borderRadius: "var(--radius-sm)",
                padding: 12,
                fontSize: 11.5,
                overflowX: "auto",
                color: "var(--text-secondary)",
              }}
            >
              {JSON.stringify(selected, null, 2)}
            </pre>
          </>
        )}
      </Modal>
    </div>
  );
}
