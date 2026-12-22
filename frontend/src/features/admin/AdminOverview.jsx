import {
  ArrowRight,
  CheckCircle2,
  ClipboardCheck,
  Clock3,
  FileText,
  History,
  PackageCheck,
  TrendingUp,
  Users,
} from "lucide-react";
import StatCard from "../../components/ui/StatCard";
import Card, { CardHeader } from "../../components/ui/Card";
import Badge from "../../components/ui/Badge";
import Button from "../../components/ui/Button";
import Table from "../../components/ui/Table";
import EmptyState from "../../components/ui/EmptyState";
import { CATEGORIES, LOCATIONS } from "../../data/constants";

const VERIFIED_ITEM_STATUSES = ["Available", "Claimed", "Ready for pickup", "Returned"];

function getAgeInDays(date) {
  const foundAt = new Date(`${date}T00:00:00`);
  if (Number.isNaN(foundAt.getTime())) return null;
  return Math.max(0, Math.floor((Date.now() - foundAt.getTime()) / 86400000));
}

export default function AdminOverview({
  audit = [],
  items = [],
  reports = [],
  monthlyStats = [],
  onNavigate,
}) {
  const maxVal = Math.max(...monthlyStats.map((m) => m.reported), 1);
  const totalReportedInPeriod = monthlyStats.reduce((sum, month) => sum + month.reported, 0);
  const totalReturnedInPeriod = monthlyStats.reduce((sum, month) => sum + month.returned, 0);
  const recoveryRate = totalReportedInPeriod
    ? Math.round((totalReturnedInPeriod / totalReportedInPeriod) * 100)
    : 0;
  const pendingVerification = items.filter((item) =>
    ["Pending Verification", "Awaiting intake"].includes(item.status)
  ).length;
  const verifiedItems = items.filter((item) => VERIFIED_ITEM_STATUSES.includes(item.status));
  const returnedItems = items.filter((item) => item.status === "Returned").length;

  const categoryCounts = CATEGORIES.map((cat) => ({
    cat,
    count: items.filter((i) => i.category === cat).length,
  })).sort((a, b) => b.count - a.count);
  const maxCat = Math.max(...categoryCounts.map((c) => c.count), 1);

  const statusDistribution = [
    {
      key: "pending",
      label: "Pending verification",
      count: pendingVerification,
      color: "var(--status-warn-dot)",
    },
    {
      key: "available",
      label: "Available",
      count: items.filter((item) => item.status === "Available").length,
      color: "var(--status-success-dot)",
    },
    {
      key: "claimed",
      label: "Claimed / pickup",
      count: items.filter((item) => ["Claimed", "Ready for pickup"].includes(item.status)).length,
      color: "var(--status-info-dot)",
    },
    {
      key: "returned",
      label: "Returned",
      count: returnedItems,
      color: "var(--hu-forest-900)",
    },
    {
      key: "rejected",
      label: "Rejected",
      count: items.filter((item) => item.status === "Rejected").length,
      color: "var(--status-danger-dot)",
    },
  ];
  const statusTotal = statusDistribution.reduce((sum, status) => sum + status.count, 0);

  const locationCounts = LOCATIONS.map((location) => ({
    location,
    lost: reports.filter((report) => report.type === "Lost" && report.location === location).length,
    found: verifiedItems.filter((item) => item.location === location).length,
    returned: items.filter((item) => item.location === location && item.status === "Returned").length,
  }))
    .filter((entry) => entry.lost + entry.found > 0)
    .sort((a, b) => b.lost + b.found - (a.lost + a.found));
  const maxLocationValue = Math.max(
    ...locationCounts.flatMap((entry) => [entry.lost, entry.found, entry.returned]),
    1
  );

  const agingItems = items
    .filter((item) => item.status === "Available" && item.date)
    .map((item) => ({ ...item, ageInDays: getAgeInDays(item.date) }))
    .filter((item) => item.ageInDays !== null)
    .sort((a, b) => b.ageInDays - a.ageInDays);
  const ageBuckets = [
    { key: "week", label: "0–7 days", count: agingItems.filter((item) => item.ageInDays <= 7).length },
    {
      key: "month",
      label: "8–30 days",
      count: agingItems.filter((item) => item.ageInDays > 7 && item.ageInDays <= 30).length,
    },
    { key: "older", label: "31+ days", count: agingItems.filter((item) => item.ageInDays > 30).length },
  ];
  const maxAgeBucket = Math.max(...ageBuckets.map((bucket) => bucket.count), 1);

  const columns = [
    { key: "id", label: "Event ID", render: (e) => <span className="mono text-secondary">{e.id}</span> },
    { key: "action", label: "Action", render: (e) => <span className="fw-600">{e.action}</span> },
    { key: "actor", label: "Actor" },
    { key: "timestamp", label: "Timestamp", render: (e) => <span className="text-muted text-sm">{e.timestamp}</span> },
    { key: "outcome", label: "Outcome", render: (e) => <Badge status={e.outcome} /> },
  ];

  return (
    <div className="stack-lg admin-dashboard">
      <div className="page-header">
        <div className="page-header-copy">
          <h1>Administration dashboard</h1>
          <p>System health, inventory verification, recovery performance, location activity, and audit history.</p>
        </div>
        <div className="row">
          <Button variant="secondary" onClick={() => onNavigate("audit")}>
            <History size={15} /> Audit log
          </Button>
          <Button variant="primary" onClick={() => onNavigate("users")}>
            <Users size={15} /> Manage users
          </Button>
        </div>
      </div>

      <div className="grid-stats admin-stats">
        <StatCard label="Total reports" value={reports.length} hint="Lost and found submissions" icon={FileText} tone="emerald" />
        <StatCard label="Verified found" value={verifiedItems.length} hint="Items cleared for custody" icon={PackageCheck} tone="info" />
        <StatCard label="Items returned" value={returnedItems} hint="Successfully handed over" icon={CheckCircle2} tone="success" />
        <StatCard label="Recovery rate" value={`${recoveryRate}%`} hint="Across recorded months" icon={TrendingUp} tone="gold" />
        <StatCard label="Awaiting verification" value={pendingVerification} hint="Officer intake queue" icon={ClipboardCheck} tone="gold" />
      </div>

      <div className="grid-asymmetric">
        <Card
          pad="lg"
          className="admin-chart-card"
          tabIndex={0}
          role="region"
          aria-label="Monthly recovery trend chart"
        >
          <CardHeader
            title="Monthly recovery trend"
            subtitle="Reported items vs verified returns across campus"
            action={
              <span className="badge badge-success">
                <TrendingUp size={12} /> {recoveryRate}% recovery rate
              </span>
            }
          />
          <div className="chart-bars" role="group" aria-label="Monthly reported and returned items">
            {monthlyStats.map((m) => (
              <div className="chart-col" key={m.month}>
                <div className="chart-pair">
                  <div
                    className="chart-bar"
                    role="img"
                    tabIndex={0}
                    aria-label={`${m.month}: ${m.reported} items reported`}
                    style={{ height: `${Math.round((m.reported / maxVal) * 100)}%` }}
                    title={`${m.month}: ${m.reported} reported`}
                  />
                  <div
                    className="chart-bar primary"
                    role="img"
                    tabIndex={0}
                    aria-label={`${m.month}: ${m.returned} items returned`}
                    style={{ height: `${Math.round((m.returned / maxVal) * 100)}%` }}
                    title={`${m.month}: ${m.returned} returned`}
                  />
                </div>
                <span className="chart-label">{m.month}</span>
              </div>
            ))}
          </div>
          <div className="row text-xs text-muted" style={{ gap: 16 }}>
            <span className="row-nowrap" style={{ gap: 6 }}>
              <span style={{ width: 10, height: 10, borderRadius: 3, background: "var(--hu-mint-200)", display: "inline-block" }} />
              Reported items
            </span>
            <span className="row-nowrap" style={{ gap: 6 }}>
              <span style={{ width: 10, height: 10, borderRadius: 3, background: "var(--hu-emerald-700)", display: "inline-block" }} />
              Returned to owner
            </span>
          </div>
        </Card>

        <Card
          pad="lg"
          className="admin-chart-card"
          tabIndex={0}
          role="region"
          aria-label="Inventory by category chart"
        >
          <CardHeader title="Inventory by category" subtitle="Current desk holdings" />
          <div className="stack-md">
            {categoryCounts.map(({ cat, count }) => (
              <div className="stack-xs" key={cat} style={{ gap: 5 }}>
                <div className="row-between text-sm">
                  <span className="fw-600">{cat}</span>
                  <span className="mono text-muted">{count}</span>
                </div>
                <div className="progress-track">
                  <div className="progress-fill" style={{ width: `${Math.round((count / maxCat) * 100)}%` }} />
                </div>
              </div>
            ))}
          </div>
        </Card>
      </div>

      <div className="admin-insights-grid">
        <Card
          pad="lg"
          className="admin-chart-card"
          tabIndex={0}
          role="region"
          aria-label="Found item lifecycle chart"
        >
          <CardHeader title="Found-item lifecycle" subtitle="Current status across all found-item reports" />
          {statusTotal > 0 ? (
            <>
              <div
                className="admin-status-stack"
                role="group"
                aria-label="Found item counts by status"
              >
                {statusDistribution.filter((status) => status.count > 0).map((status) => (
                  <span
                    key={status.key}
                    className="admin-status-segment"
                    role="img"
                    tabIndex={0}
                    aria-label={`${status.label}: ${status.count}`}
                    style={{
                      width: `${(status.count / statusTotal) * 100}%`,
                      backgroundColor: status.color,
                    }}
                    title={`${status.label}: ${status.count}`}
                  />
                ))}
              </div>
              <div className="admin-status-legend">
                {statusDistribution.map((status) => (
                  <div className="admin-status-key" key={status.key}>
                    <span className="admin-legend-dot" style={{ backgroundColor: status.color }} />
                    <span>{status.label}</span>
                    <strong>{status.count}</strong>
                  </div>
                ))}
              </div>
            </>
          ) : (
            <EmptyState title="No found items yet" description="Item status totals will appear after reports are submitted." />
          )}
        </Card>

        <Card
          pad="lg"
          className="admin-chart-card"
          tabIndex={0}
          role="region"
          aria-label="Activity by location chart"
        >
          <CardHeader title="Activity by location" subtitle="Lost reports, verified finds, and returns" />
          {locationCounts.length > 0 ? (
            <>
              <div className="admin-location-legend">
                <span><i className="lost" /> Lost</span>
                <span><i className="found" /> Verified found</span>
                <span><i className="returned" /> Returned</span>
              </div>
              <div className="admin-location-list">
                {locationCounts.map((entry) => (
                  <div className="admin-location-row" key={entry.location}>
                    <div className="row-between text-sm">
                      <strong>{entry.location}</strong>
                      <span className="text-muted">{entry.lost + entry.found} records</span>
                    </div>
                    <div
                      className="admin-location-bars"
                      role="group"
                      aria-label={`${entry.location} activity`}
                    >
                      {[
                        { key: "lost", label: "lost", count: entry.lost },
                        { key: "found", label: "verified found", count: entry.found },
                        { key: "returned", label: "returned", count: entry.returned },
                      ]
                        .filter((series) => series.count > 0)
                        .map((series) => (
                          <span
                            key={series.key}
                            className={series.key}
                            role="img"
                            tabIndex={0}
                            aria-label={`${entry.location}: ${series.count} ${series.label}`}
                            style={{ width: `${(series.count / maxLocationValue) * 100}%` }}
                            title={`${series.count} ${series.label}`}
                          />
                        ))}
                    </div>
                  </div>
                ))}
              </div>
            </>
          ) : (
            <EmptyState title="No location data yet" description="Location comparisons will appear as reports are recorded." />
          )}
        </Card>
      </div>

      <Card
        pad="lg"
        className="admin-chart-card"
        tabIndex={0}
        role="region"
        aria-label="Unclaimed item aging"
      >
        <CardHeader title="Unclaimed item aging" subtitle="Available items grouped by time in custody" />
        {agingItems.length > 0 ? (
          <div className="admin-aging-layout">
            <div className="admin-age-buckets">
              {ageBuckets.map((bucket) => (
                <div
                  className="admin-age-bucket"
                  key={bucket.key}
                  tabIndex={0}
                  role="img"
                  aria-label={`${bucket.label}: ${bucket.count} unclaimed items`}
                >
                  <div className="row-between text-sm">
                    <span>{bucket.label}</span>
                    <strong>{bucket.count}</strong>
                  </div>
                  <div className="progress-track">
                    <div
                      className={`progress-fill age-${bucket.key}`}
                      style={{ width: `${(bucket.count / maxAgeBucket) * 100}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
            <div className="admin-aging-list">
              {agingItems.slice(0, 5).map((item) => (
                <div className="admin-aging-item" key={item.id}>
                  <div className="admin-aging-copy">
                    <strong>{item.title}</strong>
                    <span className="text-xs text-muted">{item.location} · {item.storage || "Storage not assigned"}</span>
                  </div>
                  <Badge tone={item.ageInDays > 30 ? "warn" : "neutral"}>{item.ageInDays} days</Badge>
                </div>
              ))}
            </div>
          </div>
        ) : (
          <EmptyState icon={Clock3} title="No unclaimed items" description="Available items will appear here with their time in custody." />
        )}
      </Card>

      <Card pad="none">
        <CardHeader
          bordered
          title="Recent audit activity"
          subtitle="Latest recorded user, desk, and security events"
          action={
            <Button variant="ghost" size="sm" onClick={() => onNavigate("audit")}>
              View full log <ArrowRight size={14} />
            </Button>
          }
        />
        <Table columns={columns} rows={audit.slice(0, 5)} onRowClick={() => onNavigate("audit")} />
      </Card>
    </div>
  );
}
