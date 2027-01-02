import { useState } from "react";
import { AlertCircle, PackagePlus, Search } from "lucide-react";
import { Badge, Button, Card, Field, Table } from "@/components/ui";
import { CATEGORIES, LOCATIONS } from "@/constants";
import { formatDisplayDate, getTodayIsoDate } from "@/utils/date";
import ReportDetailDrawer from "./components/ReportDetailDrawer";

export default function MyReports({
  reports,
  categories = CATEGORIES,
  locations = LOCATIONS,
  loading = false,
  error: loadError = "",
  onRefresh,
  onNavigate,
  onEditReport,
  onCancelReport,
}) {
  const [typeFilter, setTypeFilter] = useState("All");
  const [query, setQuery] = useState("");
  const [selected, setSelected] = useState(null);
  const [draft, setDraft] = useState(null);
  const [editing, setEditing] = useState(false);
  const [confirmCancel, setConfirmCancel] = useState(false);
  const [error, setError] = useState("");
  const today = getTodayIsoDate();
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
          {r.isMatched && r.matchNotice && (
            <span className="text-xs" style={{ color: "var(--status-info-fg)" }}>
              {r.matchNotice}
            </span>
          )}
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
          {onRefresh && (
            <Button variant="secondary" onClick={onRefresh} disabled={loading}>
              {loading ? "Refreshing..." : "Refresh"}
            </Button>
          )}
          <Button variant="secondary" onClick={() => onNavigate("found")}>
            <PackagePlus size={15} /> Report found
          </Button>
          <Button variant="primary" onClick={() => onNavigate("lost")}>
            <AlertCircle size={15} /> Report lost
          </Button>
        </div>
      </div>

      {loadError && (
        <div className="callout warn" role="alert">
          {loadError}
        </div>
      )}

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

      <ReportDetailDrawer
        selectedReport={selectedReport}
        canModifySelected={canModifySelected}
        editing={editing}
        draft={draft}
        setDraft={setDraft}
        confirmCancel={confirmCancel}
        error={error}
        today={today}
        categories={categories}
        locations={locations}
        onClose={closeDetails}
        onStartEditing={startEditing}
        onStopEditing={() => {
          setEditing(false);
          setError("");
        }}
        onStartCancel={() => {
          setConfirmCancel(true);
          setError("");
        }}
        onStopCancel={() => {
          setConfirmCancel(false);
          setError("");
        }}
        onSubmitEdit={handleEdit}
        onConfirmCancel={handleCancel}
      />
    </div>
  );
}
