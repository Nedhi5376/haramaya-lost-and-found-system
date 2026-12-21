import { ArrowRight, History, ShieldCheck, TrendingUp, UserCheck, Users } from "lucide-react";
import StatCard from "../../components/ui/StatCard";
import Card, { CardHeader } from "../../components/ui/Card";
import Badge from "../../components/ui/Badge";
import Button from "../../components/ui/Button";
import Table from "../../components/ui/Table";
import { CATEGORIES } from "../../data/constants";

export default function AdminOverview({ users, audit, items, monthlyStats, onNavigate }) {
  const officers = users.filter((u) => u.role === "Lost & Found Officer").length;
  const admins = users.filter((u) => u.role === "System Administrator" || u.role === "Administrator").length;
  const maxVal = Math.max(...monthlyStats.map((m) => m.reported), 1);

  const categoryCounts = CATEGORIES.map((cat) => ({
    cat,
    count: items.filter((i) => i.category === cat).length,
  })).sort((a, b) => b.count - a.count);
  const maxCat = Math.max(...categoryCounts.map((c) => c.count), 1);

  const columns = [
    { key: "id", label: "Event ID", render: (e) => <span className="mono text-secondary">{e.id}</span> },
    { key: "action", label: "Action", render: (e) => <span className="fw-600">{e.action}</span> },
    { key: "actor", label: "Actor" },
    { key: "timestamp", label: "Timestamp", render: (e) => <span className="text-muted text-sm">{e.timestamp}</span> },
    { key: "outcome", label: "Outcome", render: (e) => <Badge status={e.outcome} /> },
  ];

  return (
    <div className="stack-lg">
      <div className="page-header">
        <div className="page-header-copy">
          <h1>Administration dashboard</h1>
          <p>System health, campus user accounts, recovery performance, and verified audit activity.</p>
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

      <div className="grid-stats">
        <StatCard label="Campus accounts" value={users.length} hint="Active directory records" icon={Users} onClick={() => onNavigate("users")} />
        <StatCard label="Desk officers" value={officers} hint="Assigned reviewers" icon={UserCheck} tone="info" onClick={() => onNavigate("users")} />
        <StatCard label="Administrators" value={admins} hint="Full governance access" icon={ShieldCheck} tone="gold" onClick={() => onNavigate("users")} />
        <StatCard label="Audit events" value={audit.length} hint="Immutable log records" icon={History} onClick={() => onNavigate("audit")} />
      </div>

      <div className="grid-asymmetric">
        <Card pad="lg">
          <CardHeader
            title="Monthly recovery trend"
            subtitle="Reported items vs verified returns across campus"
            action={
              <span className="badge badge-success">
                <TrendingUp size={12} /> 79% return rate
              </span>
            }
          />
          <div className="chart-bars" role="img" aria-label="Monthly reported and returned items bar chart">
            {monthlyStats.map((m) => (
              <div className="chart-col" key={m.month}>
                <div className="chart-pair">
                  <div
                    className="chart-bar"
                    style={{ height: `${Math.round((m.reported / maxVal) * 100)}%` }}
                    title={`${m.month}: ${m.reported} reported`}
                  />
                  <div
                    className="chart-bar primary"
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

        <Card pad="lg">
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
