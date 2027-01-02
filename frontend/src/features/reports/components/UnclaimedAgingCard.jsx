import { Clock3 } from "lucide-react";
import { Badge, Card, CardHeader, EmptyState } from "@/components/ui";
import { formatDisplayDate } from "@/utils/date";

export default function UnclaimedAgingCard({ agingItems, ageBuckets, maxAgeBucket }) {
  return (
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
                    style={{ width: `${(bucket.count / Math.max(maxAgeBucket, 1)) * 100}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
          <div className="admin-aging-list">
            {agingItems.slice(0, 5).map((item) => {
              const days = item.daysSinceFound ?? item.ageInDays ?? 0;
              const bin = item.storageBinCode || item.storage || "Storage not assigned";
              const ref = item.referenceCode || item.id;
              const dateFound = item.dateFound || item.date;
              return (
                <div className="admin-aging-item" key={item.foundItemId ?? item.id}>
                  <div className="admin-aging-copy">
                    <strong>
                      {ref ? <span className="mono text-xs text-muted" style={{ marginRight: 6 }}>{ref}</span> : null}
                      {item.title}
                    </strong>
                    <span className="text-xs text-muted">
                      {[item.location, bin, dateFound ? `Found ${formatDisplayDate(dateFound)}` : null]
                        .filter(Boolean)
                        .join(" · ")}
                    </span>
                  </div>
                  <Badge tone={days > 30 ? "warn" : "neutral"}>{days} days</Badge>
                </div>
              );
            })}
          </div>
        </div>
      ) : (
        <EmptyState icon={Clock3} title="No unclaimed items" description="Available items will appear here with their time in custody." />
      )}
    </Card>
  );
}
