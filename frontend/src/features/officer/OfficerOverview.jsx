import { useMemo, useState } from "react";
import { ArrowRight, GitCompare, Inbox, PackageCheck, UserCheck } from "lucide-react";
import StatCard from "../../components/ui/StatCard";
import Card, { CardHeader } from "../../components/ui/Card";
import Badge from "../../components/ui/Badge";
import Button from "../../components/ui/Button";
import Table from "../../components/ui/Table";

export default function OfficerOverview({ items, claims, matches, onNavigate, onSelectTask }) {
  const [filter, setFilter] = useState("All");

  const awaitingIntake = items.filter((i) => ["Awaiting intake", "Pending Verification"].includes(i.status));
  const pendingMatches = matches.filter((m) => m.status === "Possible match");
  const pendingClaims = claims.filter((c) => c.status === "Under review" || c.status === "More evidence needed");
  const readyPickup = claims.filter((c) => ["Approved", "Ready for pickup"].includes(c.status));

  const queue = useMemo(() => {
    const rows = [
      ...pendingClaims.map((c) => ({
        id: c.id,
        item: c.itemTitle,
        task: "Ownership claim",
        nextAction: "Review evidence",
        status: c.status,
        target: "review",
        payload: c.id,
      })),
      ...pendingMatches.map((m) => {
        const found = items.find((i) => i.id === m.foundItemId);
        return {
          id: m.id,
          item: found?.title || m.foundItemId,
          task: "Possible match",
          nextAction: "Compare records",
          status: m.status,
          target: "match",
          payload: m.id,
        };
      }),
      ...readyPickup.map((c) => ({
        id: c.id,
        item: c.itemTitle,
        task: "Approved claim",
        nextAction: "Verify pickup",
        status: c.status,
        target: "handover",
        payload: c.id,
      })),
      ...awaitingIntake.map((i) => ({
        id: i.id,
        item: i.title,
        task: "Found report",
        nextAction: "Confirm hand-in",
        status: i.status,
        target: "intake",
        payload: i.id,
      })),
    ];
    return filter === "All" ? rows : rows.filter((r) => r.task === filter);
  }, [pendingClaims, pendingMatches, readyPickup, awaitingIntake, items, filter]);

  const columns = [
    { key: "id", label: "Record", render: (r) => <span className="mono fw-600 text-secondary">{r.id}</span> },
    { key: "item", label: "Item", render: (r) => <span className="fw-600">{r.item}</span> },
    { key: "task", label: "Task" },
    { key: "status", label: "Status", render: (r) => <Badge status={r.status} /> },
    {
      key: "action",
      label: "Next action",
      align: "right",
      render: (r) => (
        <Button
          size="sm"
          variant="secondary"
          onClick={(e) => {
            e.stopPropagation();
            onSelectTask(r.target, r.payload);
          }}
        >
          {r.nextAction} <ArrowRight size={13} />
        </Button>
      ),
    },
  ];

  return (
    <div className="stack-lg">
      <div className="page-header">
        <div className="page-header-copy">
          <h1>Lost &amp; Found Desk</h1>
          <p>Process physical intake, verify ownership claims, link matched records, and issue return receipts.</p>
        </div>
        <div className="row">
          <Button variant="secondary" onClick={() => onNavigate("intake")}>
            <Inbox size={15} /> Log intake
          </Button>
          <Button variant="primary" onClick={() => onNavigate("review")}>
            <UserCheck size={15} /> Review claims
          </Button>
        </div>
      </div>

      <div className="grid-stats">
        <StatCard
          label="Pending verification"
          value={awaitingIntake.length}
          hint="Confirm desk hand-in"
          icon={Inbox}
          tone="gold"
          onClick={() => onNavigate("intake")}
        />
        <StatCard
          label="Possible matches"
          value={pendingMatches.length}
          hint="Compare lost vs found"
          icon={GitCompare}
          tone="info"
          onClick={() => onNavigate("match")}
        />
        <StatCard
          label="Claims to review"
          value={pendingClaims.length}
          hint="Verify owner details"
          icon={UserCheck}
          tone="gold"
          onClick={() => onNavigate("review")}
        />
        <StatCard
          label="Ready for pickup"
          value={readyPickup.length}
          hint="Awaiting ID handover"
          icon={PackageCheck}
          onClick={() => onNavigate("handover")}
        />
      </div>

      <Card pad="none">
        <CardHeader
          bordered
          title="Live work queue"
          subtitle={`${queue.length} active desk task${queue.length !== 1 ? "s" : ""}`}
          action={
            <div className="chip-row">
              {["All", "Ownership claim", "Possible match", "Approved claim", "Found report"].map((tab) => (
                <button key={tab} className={`chip ${filter === tab ? "active" : ""}`} onClick={() => setFilter(tab)}>
                  {tab === "All" ? "All tasks" : tab}
                </button>
              ))}
            </div>
          }
        />
        <Table
          columns={columns}
          rows={queue}
          onRowClick={(r) => onSelectTask(r.target, r.payload)}
          emptyTitle="Queue is clear!"
          emptyDescription="No tasks match this filter right now."
        />
      </Card>
    </div>
  );
}
