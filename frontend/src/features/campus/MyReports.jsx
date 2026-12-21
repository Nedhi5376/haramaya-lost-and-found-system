import { useState } from "react";
import { AlertCircle, PackagePlus, Search } from "lucide-react";
import Card from "../../components/ui/Card";
import Badge from "../../components/ui/Badge";
import Button from "../../components/ui/Button";
import Table from "../../components/ui/Table";
import Field from "../../components/ui/Field";
import { Drawer } from "../../components/ui/Modal";
import { KeyValueList } from "../../components/ui/Card";
import { formatDisplayDate } from "../../utils/format";

export default function MyReports({ reports, onNavigate }) {
  const [typeFilter, setTypeFilter] = useState("All");
  const [query, setQuery] = useState("");
  const [selected, setSelected] = useState(null);

  const filtered = reports
    .filter((r) => typeFilter === "All" || r.type === typeFilter)
    .filter((r) => !query || `${r.id} ${r.title} ${r.location}`.toLowerCase().includes(query.toLowerCase()));

  const columns = [
    {
      key: "title",
      label: "Item",
      render: (r) => (
        <div className="stack-xs" style={{ gap: 2 }}>
          <span className="fw-600">{r.title}</span>
          <span className="text-xs text-muted">{r.category}</span>
        </div>
      ),
    },
    { key: "id", label: "Reference", render: (r) => <span className="mono text-secondary">{r.id}</span> },
    { key: "type", label: "Type", render: (r) => <Badge tone={r.type === "Lost" ? "warn" : "info"}>{r.type}</Badge> },
    { key: "location", label: "Location" },
    { key: "date", label: "Date filed", render: (r) => formatDisplayDate(r.date) },
    { key: "status", label: "Status", render: (r) => <Badge status={r.status} /> },
  ];

  return (
    <div className="stack-lg">
      <div className="page-header">
        <div className="page-header-copy">
          <h1>My reports</h1>
          <p>Track all lost and found items you have reported to the campus desk.</p>
        </div>
        <div className="row">
          <Button variant="secondary" onClick={() => onNavigate("found")}>
            <PackagePlus size={15} /> Report found
          </Button>
          <Button variant="primary" onClick={() => onNavigate("lost")}>
            <AlertCircle size={15} /> Report lost
          </Button>
        </div>
      </div>

      <Card>
        <div className="row-between">
          <div className="chip-row">
            {["All", "Lost", "Found"].map((t) => (
              <button key={t} className={`chip ${typeFilter === t ? "active" : ""}`} onClick={() => setTypeFilter(t)}>
                {t}
              </button>
            ))}
          </div>
          <div style={{ width: "min(280px, 100%)" }}>
            <Field icon={Search} placeholder="Search reference or title..." value={query} onChange={(e) => setQuery(e.target.value)} />
          </div>
        </div>
      </Card>

      <Card pad="none">
        <Table columns={columns} rows={filtered} onRowClick={(r) => setSelected(r)} />
      </Card>

      <Drawer
        open={Boolean(selected)}
        onClose={() => setSelected(null)}
        title={selected?.title || ""}
        subtitle={selected ? `${selected.type} report · ${selected.id}` : ""}
        footer={
          <Button variant="secondary" onClick={() => setSelected(null)}>
            Close
          </Button>
        }
      >
        {selected && (
          <>
            <Badge status={selected.status} />
            <KeyValueList
              rows={[
                ["Reference ID", <span className="mono">{selected.id}</span>],
                ["Report type", selected.type],
                ["Category", selected.category],
                ["Location", selected.location],
                ["Date filed", formatDisplayDate(selected.date)],
                ["Public description", selected.description],
                ["Private notes", selected.privateNotes || "None provided"],
              ]}
            />
          </>
        )}
      </Drawer>
    </div>
  );
}
