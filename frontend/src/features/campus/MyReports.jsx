import { useState } from "react";
import { AlertCircle, Ban, PackagePlus, Pencil, Search } from "lucide-react";
import Card from "../../components/ui/Card";
import Badge from "../../components/ui/Badge";
import Button from "../../components/ui/Button";
import Table from "../../components/ui/Table";
import Field from "../../components/ui/Field";
import { Drawer } from "../../components/ui/Modal";
import { KeyValueList } from "../../components/ui/Card";
import { formatDisplayDate } from "../../utils/format";
import { CATEGORIES, LOCATIONS } from "../../data/constants";

export default function MyReports({ reports, onNavigate, onEditReport, onCancelReport }) {
  const [typeFilter, setTypeFilter] = useState("All");
  const [query, setQuery] = useState("");
  const [selected, setSelected] = useState(null);
  const [draft, setDraft] = useState(null);
  const [editing, setEditing] = useState(false);
  const [confirmCancel, setConfirmCancel] = useState(false);
  const [error, setError] = useState("");
  const today = new Date().toISOString().slice(0, 10);
  const selectedReport = selected ? reports.find((r) => r.id === selected.id) || selected : null;
  const canModifySelected =
    selectedReport?.type === "Lost" && ["Open", "Searching"].includes(selectedReport.status);

  const filtered = reports
    .filter((r) => typeFilter === "All" || r.type === typeFilter)
    .filter((r) => !query || `${r.id} ${r.title} ${r.location}`.toLowerCase().includes(query.toLowerCase()));

  const closeDetails = () => {
    setSelected(null);
    setDraft(null);
    setEditing(false);
    setConfirmCancel(false);
    setError("");
  };

  const startEditing = () => {
    setDraft({
      title: selectedReport.title,
      category: selectedReport.category,
      location: selectedReport.location,
      date: selectedReport.date,
      description: selectedReport.description,
    });
    setEditing(true);
    setConfirmCancel(false);
    setError("");
  };

  const handleEdit = (e) => {
    e.preventDefault();
    const result = onEditReport(selectedReport.id, draft);
    if (!result.success) {
      setError(result.message);
      return;
    }
    closeDetails();
  };

  const handleCancel = () => {
    const result = onCancelReport(selectedReport.id);
    if (!result.success) {
      setError(result.message);
      return;
    }
    closeDetails();
  };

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
        open={Boolean(selectedReport)}
        onClose={closeDetails}
        title={editing ? "Edit lost report" : selectedReport?.title || ""}
        subtitle={selectedReport ? `${selectedReport.type} report · ${selectedReport.id}` : ""}
        footer={
          editing ? (
            <>
              <Button variant="secondary" onClick={() => { setEditing(false); setError(""); }}>
                Back
              </Button>
              <Button type="submit" form="edit-report-form" variant="primary">
                Save changes
              </Button>
            </>
          ) : confirmCancel ? (
            <>
              <Button variant="secondary" onClick={() => { setConfirmCancel(false); setError(""); }}>
                Keep report
              </Button>
              <Button variant="danger" onClick={handleCancel}>
                Confirm cancellation
              </Button>
            </>
          ) : canModifySelected ? (
            <>
              <Button variant="secondary" onClick={startEditing}>
                <Pencil size={15} /> Edit report
              </Button>
              <Button variant="danger" onClick={() => { setConfirmCancel(true); setError(""); }}>
                <Ban size={15} /> Cancel report
              </Button>
            </>
          ) : (
            <Button variant="secondary" onClick={closeDetails}>
              Close
            </Button>
          )
        }
      >
        {selectedReport && editing && draft ? (
          <form id="edit-report-form" className="stack-md" onSubmit={handleEdit}>
            <Field
              label="Item title"
              required
              maxLength={100}
              value={draft.title}
              onChange={(e) => setDraft({ ...draft, title: e.target.value })}
            />
            <div className="form-grid">
              <Field
                label="Category"
                required
                options={CATEGORIES}
                value={draft.category}
                onChange={(e) => setDraft({ ...draft, category: e.target.value })}
              />
              <Field
                label="Date lost"
                required
                type="date"
                max={today}
                value={draft.date}
                onChange={(e) => setDraft({ ...draft, date: e.target.value })}
              />
            </div>
            <Field
              label="Campus location"
              required
              options={LOCATIONS}
              value={draft.location}
              onChange={(e) => setDraft({ ...draft, location: e.target.value })}
            />
            <Field
              label="Public description"
              as="textarea"
              required
              maxLength={1000}
              value={draft.description}
              onChange={(e) => setDraft({ ...draft, description: e.target.value })}
            />
            {error && <span className="text-xs" role="alert" style={{ color: "var(--status-danger-fg)", fontWeight: 600 }}>{error}</span>}
          </form>
        ) : selectedReport && confirmCancel ? (
          <div className="stack-md">
            <div className="callout warn">
              <Ban size={18} />
              <div className="text-sm">
                Cancel <strong>{selectedReport.title}</strong>? This report will be marked as cancelled and can no longer be edited.
              </div>
            </div>
            {error && <span className="text-xs" role="alert" style={{ color: "var(--status-danger-fg)", fontWeight: 600 }}>{error}</span>}
          </div>
        ) : selectedReport ? (
          <>
            <Badge status={selectedReport.status} />
            <KeyValueList
              rows={[
                ["Reference ID", <span className="mono">{selectedReport.id}</span>],
                ["Report type", selectedReport.type],
                ["Category", selectedReport.category],
                ["Location", selectedReport.location],
                ["Date filed", formatDisplayDate(selectedReport.date)],
                ["Public description", selectedReport.description],
                ["Private notes", selectedReport.privateNotes || "None provided"],
              ]}
            />
            {selectedReport.type === "Lost" && !canModifySelected && (
              <div className="callout warn">
                <Ban size={18} />
                <div className="text-sm">
                  This report can no longer be changed because its status is <strong>{selectedReport.status}</strong>.
                </div>
              </div>
            )}
          </>
        ) : null}
      </Drawer>
    </div>
  );
}
