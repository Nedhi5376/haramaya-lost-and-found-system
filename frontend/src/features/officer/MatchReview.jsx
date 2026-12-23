import { useState } from "react";
import { Check, CheckCircle2, GitCompare, Link2, Sparkles, X } from "lucide-react";
import Card, { KeyValueList } from "../../components/ui/Card";
import Badge from "../../components/ui/Badge";
import Button from "../../components/ui/Button";
import Field from "../../components/ui/Field";
import EmptyState from "../../components/ui/EmptyState";
import { computeMatchScore, formatDisplayDate } from "../../utils/format";

export default function MatchReview({ matches, reports, items, onResolve }) {
  const [selectedId, setSelectedId] = useState(matches[0]?.id || "");
  const [note, setNote] = useState("");
  const [error, setError] = useState("");

  const current = matches.find((m) => m.id === selectedId) || matches[0];
  const resolve = (decision) => {
    const result = onResolve(current.id, decision, note);
    if (result?.success === false) setError(result.message);
  };

  if (!current) {
    return (
      <div className="stack-lg">
        <div className="page-header">
          <div className="page-header-copy">
            <h1>Match lost and found records</h1>
          </div>
        </div>
        <Card>
          <EmptyState icon={CheckCircle2} title="No match pairs to review" description="When lost reports overlap with found items, they appear here automatically." />
        </Card>
      </div>
    );
  }

  const lost = reports.find((r) => r.id === current.lostReportId);
  const found = items.find((i) => i.id === current.foundItemId);
  const { score, reasons } = computeMatchScore(lost, found);
  const isResolved = current.status === "Linked" || current.status === "Dismissed";

  return (
    <div className="stack-lg">
      <div className="page-header">
        <div className="page-header-copy">
          <h1>Match lost and found records</h1>
          <p>Compare details side by side. Linking records alerts the reporter but does not grant automatic ownership.</p>
        </div>
        {matches.length > 1 && (
          <div className="chip-row">
            {matches.map((m) => (
              <button
                key={m.id}
                className={`chip ${m.id === current.id ? "active" : ""}`}
                onClick={() => {
                  setSelectedId(m.id);
                  setNote("");
                  setError("");
                }}
              >
                <GitCompare size={12} /> {m.id}
              </button>
            ))}
          </div>
        )}
      </div>

      <Card pad="lg">
        <div className="row-between">
          <div className="row-nowrap" style={{ gap: 10 }}>
            <div className="stat-icon gold">
              <Sparkles size={18} />
            </div>
            <div>
              <div className="row-nowrap" style={{ gap: 8 }}>
                <h3>Smart similarity score: {score}%</h3>
                <Badge status={current.status} />
              </div>
              <div className="chip-row" style={{ marginTop: 6 }}>
                {reasons.map((r) => (
                  <span key={r} className="match-chip">
                    <Check size={12} /> {r}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </div>
        <div className="score-bar">
          <div className="score-fill" style={{ width: `${score}%` }} />
        </div>
      </Card>

      <div className="grid-2">
        <Card pad="lg">
          <div className="row-between">
            <h3>Lost report</h3>
            <Badge tone="warn">{lost?.id || current.lostReportId}</Badge>
          </div>
          <KeyValueList
            rows={[
              ["Item title", <strong>{lost?.title || "—"}</strong>],
              ["Category", lost?.category],
              ["Location", lost?.location],
              ["Date lost", formatDisplayDate(lost?.date)],
              ["Public description", lost?.description],
              ["Private details", lost?.privateNotes || "None"],
            ]}
          />
        </Card>

        <Card pad="lg">
          <div className="row-between">
            <h3>Found item (desk)</h3>
            <Badge tone="info">{found?.id || current.foundItemId}</Badge>
          </div>
          <KeyValueList
            rows={[
              ["Item title", <strong>{found?.title || "—"}</strong>],
              ["Category", found?.category],
              ["Location", found?.location],
              ["Date found", formatDisplayDate(found?.date)],
              ["Storage", found?.storage],
              ["Private inspection", found?.privateNotes || "None"],
            ]}
          />
        </Card>
      </div>

      <Card pad="lg">
        {isResolved ? (
          <div className="callout">
            <CheckCircle2 size={18} />
            <div className="text-sm">
              <strong>Match resolved as {current.status}.</strong> {current.officerNote || "Reporter has been notified."}
            </div>
          </div>
        ) : (
          <>
            {error && (
              <div className="callout warn" role="alert">
                {error}
              </div>
            )}
            <Field
              label="Officer note (optional)"
              as="textarea"
              placeholder="Add any observation before linking or dismissing..."
              value={note}
              onChange={(e) => {
                setNote(e.target.value);
                setError("");
              }}
            />
            <div className="row" style={{ justifyContent: "flex-end" }}>
              <Button variant="secondary" onClick={() => resolve("Dismissed")}>
                <X size={15} /> Dismiss suggestion
              </Button>
              <Button variant="primary" size="lg" onClick={() => resolve("Linked")}>
                <Link2 size={16} /> Link records &amp; notify owner
              </Button>
            </div>
          </>
        )}
      </Card>
    </div>
  );
}
