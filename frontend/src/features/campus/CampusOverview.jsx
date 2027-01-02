import {
  AlertCircle,
  ArrowRight,
  ClipboardCheck,
  FileText,
  PackageCheck,
  PackagePlus,
  Search,
  Sparkles,
} from "lucide-react";
import StatCard from "../../components/ui/StatCard";
import Card, { CardHeader } from "../../components/ui/Card";
import Button from "../../components/ui/Button";
import Badge from "../../components/ui/Badge";
import Table from "../../components/ui/Table";
import ItemCard from "../../components/items/ItemCard";
import { formatDisplayDate } from "@/utils/date";

export default function CampusOverview({
  userId,
  userName,
  items,
  reports,
  claims,
  matches = [],
  loading = false,
  error = "",
  onNavigate,
  onOpenItem,
}) {
  const firstName = userName.split(" ")[0];
  const myReports = reports.filter((r) => r.ownerId === userId);
  const myReportIds = new Set(myReports.map((r) => r.id));
  const myClaims = claims.filter((c) => c.claimantId === userId);
  const openClaims = myClaims.filter((c) => !c.isHandedOver && c.status !== "Returned" && c.status !== "Rejected").length;
  const recovered = myReports.filter((r) => ["Resolved", "Returned"].includes(r.status)).length;
  const availableItems = items.filter((i) => i.status === "Available");
  const matchedReports = myReports.filter((r) => r.isMatched || r.status === "Matched");
  const activeMatchCount =
    matchedReports.length > 0
      ? matchedReports.length
      : matches.filter(
          (m) => myReportIds.has(m.lostReportId) && (m.status === "Possible match" || m.status === "Linked")
        ).length;

  const columns = [
    {
      key: "title",
      label: "Item",
      render: (r) => (
        <div className="stack-xs" style={{ gap: 2 }}>
          <span className="fw-600">{r.title}</span>
          <span className="text-xs text-muted">{r.location}</span>
        </div>
      ),
    },
    { key: "id", label: "Reference", render: (r) => <span className="mono text-secondary">{r.id}</span> },
    { key: "type", label: "Type", render: (r) => <Badge tone={r.type === "Lost" ? "warn" : "info"}>{r.type}</Badge> },
    { key: "date", label: "Filed", render: (r) => formatDisplayDate(r.date) },
    { key: "status", label: "Status", render: (r) => <Badge status={r.status} /> },
  ];

  return (
    <div className="stack-lg">
      <div className="hero-banner">
        <div className="stack-sm">
          <span className="hero-eyebrow">
            <Sparkles size={12} /> Welcome back, {firstName}
          </span>
          <h2>Find your way back to what’s yours.</h2>
          <p>
            Lost something between lectures or found an item on campus? File a structured report or search the
            verified Lost &amp; Found catalog.
          </p>
          <div className="row" style={{ marginTop: 6 }}>
            <Button variant="gold" onClick={() => onNavigate("lost")}>
              <AlertCircle size={16} /> Report a lost item
            </Button>
            <Button
              variant="secondary"
              style={{ background: "rgba(255,255,255,0.12)", color: "#fff", borderColor: "rgba(255,255,255,0.28)" }}
              onClick={() => onNavigate("browse")}
            >
              <Search size={16} /> Browse found items
            </Button>
          </div>
        </div>
      </div>

      {activeMatchCount > 0 && (
        <div className="callout info">
          <Sparkles size={18} />
          <div className="row-between flex-1">
            <div>
              <strong>Possible match detected for your lost report!</strong>
              <div className="text-sm">
                The desk spotted {activeMatchCount} potential match{activeMatchCount > 1 ? "es" : ""} against your active reports.
              </div>
            </div>
            <Button size="sm" variant="secondary" onClick={() => onNavigate("reports")}>
              View reports <ArrowRight size={14} />
            </Button>
          </div>
        </div>
      )}

      <div className="grid-stats campus-stat-grid">
        <StatCard
          label="My reports"
          value={myReports.length}
          hint="Lost & found filings"
          icon={FileText}
          onClick={() => onNavigate("reports")}
        />
        <StatCard
          label="Open claims"
          value={openClaims}
          hint="Awaiting verification"
          icon={ClipboardCheck}
          tone="gold"
          onClick={() => onNavigate("claims")}
        />
        <StatCard
          label="Items recovered"
          value={recovered}
          hint="Successfully returned"
          icon={PackageCheck}
          tone="success"
          onClick={() => onNavigate("claims")}
        />
        <StatCard
          label="Available to claim"
          value={availableItems.length}
          hint="In desk custody now"
          icon={Search}
          tone="info"
          onClick={() => onNavigate("browse")}
        />
      </div>

      <div className="grid-3">
        <button className="quick-action" onClick={() => onNavigate("lost")}>
          <div className="quick-action-icon" style={{ background: "var(--status-warn-bg)", color: "var(--status-warn-fg)" }}>
            <AlertCircle size={18} />
          </div>
          <div>
            <strong style={{ display: "block", fontSize: 13.5 }}>Report Lost Item</strong>
            <span className="text-xs text-muted">Auto-checks found inventory</span>
          </div>
        </button>

        <button className="quick-action" onClick={() => onNavigate("found")}>
          <div className="quick-action-icon">
            <PackagePlus size={18} />
          </div>
          <div>
            <strong style={{ display: "block", fontSize: 13.5 }}>Report Found Item</strong>
            <span className="text-xs text-muted">Log an item for desk intake</span>
          </div>
        </button>

        <button className="quick-action" onClick={() => onNavigate("claims")}>
          <div className="quick-action-icon" style={{ background: "var(--status-info-bg)", color: "var(--status-info-fg)" }}>
            <ClipboardCheck size={18} />
          </div>
          <div>
            <strong style={{ display: "block", fontSize: 13.5 }}>Track Claim Status</strong>
            <span className="text-xs text-muted">Live 4-step pickup progress</span>
          </div>
        </button>
      </div>

      <Card pad="none">
        <CardHeader
          bordered
          title="Recent reports"
          subtitle="Your latest lost and found submissions"
          action={
            <Button variant="ghost" size="sm" onClick={() => onNavigate("reports")}>
              View all <ArrowRight size={14} />
            </Button>
          }
        />
        <Table columns={columns} rows={myReports.slice(0, 4)} onRowClick={() => onNavigate("reports")} />
      </Card>

      <div className="stack-md">
        <div className="row-between">
          <div>
            <h2>Recently handed in</h2>
            <p className="text-sm text-muted">Latest items verified and held at the Lost &amp; Found Desk</p>
          </div>
          <Button variant="secondary" size="sm" onClick={() => onNavigate("browse")}>
            Browse all {availableItems.length} <ArrowRight size={14} />
          </Button>
        </div>
        <div className="grid-cards">
          {availableItems.slice(0, 3).map((item) => (
            <ItemCard key={item.id} item={item} onOpen={onOpenItem} />
          ))}
        </div>
      </div>
    </div>
  );
}
