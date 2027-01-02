import { Card, CardHeader } from "@/components/ui";

export default function CategoryBreakdownCard({ categoryCounts, maxCat }) {
  return (
    <Card
      pad="lg"
      className="admin-chart-card"
      tabIndex={0}
      role="region"
      aria-label="Inventory by category chart"
    >
      <CardHeader title="Breakdown by category" subtitle="Lost, found, and returned counts" />
      <div className="stack-md">
        {categoryCounts.map(({ cat, count, lostCount, foundCount, returnedCount }) => {
          const total = count ?? foundCount ?? 0;
          const hasBreakdown =
            lostCount !== undefined || foundCount !== undefined || returnedCount !== undefined;
          return (
            <div className="stack-xs" key={cat} style={{ gap: 5 }}>
              <div className="row-between text-sm">
                <span className="fw-600">{cat}</span>
                <span className="mono text-muted">
                  {hasBreakdown
                    ? `${lostCount ?? 0} lost · ${foundCount ?? 0} found · ${returnedCount ?? 0} returned`
                    : total}
                </span>
              </div>
              <div className="progress-track">
                <div
                  className="progress-fill"
                  style={{ width: `${Math.round((total / Math.max(maxCat, 1)) * 100)}%` }}
                />
              </div>
            </div>
          );
        })}
      </div>
    </Card>
  );
}
