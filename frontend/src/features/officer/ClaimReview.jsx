import { useCallback, useEffect, useState } from "react";
import { CheckCircle2, HelpCircle, XCircle } from "lucide-react";
import { officerApi } from "@/api";
import { ENV } from "@/config/env";
import Card, { KeyValueList } from "../../components/ui/Card";
import Field from "../../components/ui/Field";
import Badge from "../../components/ui/Badge";
import Button from "../../components/ui/Button";
import EmptyState from "../../components/ui/EmptyState";
import { formatDisplayDate } from "@/utils/date";

function normalizePendingClaim(c) {
  return {
    id: c.claimId ?? c.id,
    claimId: c.claimId ?? c.id,
    referenceCode: c.referenceCode || `CL-${c.claimId ?? c.id}`,
    itemId: c.foundItemReferenceCode || c.foundItemId || c.itemId,
    foundItemId: c.foundItemId ?? c.itemId,
    itemTitle: c.foundItemTitle || c.itemTitle || c.title || "Found item",
    claimantName: c.claimantName || "",
    contactPhone: c.contactPhone || "",
    submittedDate: c.submittedAt ? c.submittedAt.slice(0, 10) : c.submittedDate || "",
    evidence: c.proofDescription || c.evidence || "",
    lostContext: c.lostContext || "",
    evidenceFile: c.evidenceFile || "",
    status: c.status || "Pending",
    dateFound: c.dateFound || "",
    storageBinCode: c.storageBinCode || "",
    location: c.locationName || c.location || "",
    privateDetails: c.privateDetails || c.privateNotes || "",
    decisionNote: c.decisionNote || "",
    pickupInstructions: c.pickupInstructions || "",
  };
}

export default function ClaimReview({ claims = [], items = [], initialId, onDecide, onRefreshDone }) {
  const isMock = ENV.USE_MOCK_API;
  const [liveClaims, setLiveClaims] = useState([]);
  const [loading, setLoading] = useState(!isMock);
  const [loadError, setLoadError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const loadPendingClaims = useCallback(async () => {
    if (isMock) return;
    setLoading(true);
    setLoadError("");
    try {
      const res = await officerApi.getPendingClaims();
      const list = Array.isArray(res?.data) ? res.data : res?.data?.items || [];
      setLiveClaims(list.map(normalizePendingClaim));
    } catch (err) {
      setLoadError(err?.message || "Failed to load pending claims.");
    } finally {
      setLoading(false);
    }
  }, [isMock]);

  useEffect(() => {
    loadPendingClaims();
  }, [loadPendingClaims]);

  const reviewable = isMock
    ? claims.filter((c) => c.status !== "Returned" && c.status !== "Rejected")
    : liveClaims;

  const [selectedId, setSelectedId] = useState(
    reviewable.find((c) => String(c.id) === String(initialId))?.id || reviewable[0]?.id || ""
  );

  useEffect(() => {
    if (reviewable.length > 0 && !reviewable.some((c) => String(c.id) === String(selectedId))) {
      setSelectedId(reviewable[0].id);
    }
  }, [reviewable, selectedId]);

  const current = reviewable.find((c) => String(c.id) === String(selectedId)) || reviewable[0];
  const item = isMock ? items.find((i) => i.id === current?.itemId) : null;

  const [note, setNote] = useState(
    current?.decisionNote || ""
  );
  const [pickup, setPickup] = useState(
    current?.pickupInstructions || "Lost & Found Desk · Open 08:30–17:00 · Bring university ID"
  );
  const [formError, setFormError] = useState("");

  const handleDecision = async (decision) => {
    if (!current) return;
    if (decision === "reject" && !note.trim()) {
      setFormError("Rejection reason is required.");
      return;
    }
    setFormError("");
    setSubmitting(true);
    try {
      if (isMock) {
        const result = await onDecide(current.id, decision, note, pickup);
        if (result?.success === false) {
          setFormError(result.message);
        }
        return;
      }

      if (decision === "approve") {
        const res = await officerApi.approveClaim(current.claimId);
        const autoRejectedCount = res?.data?.autoRejectedCount ?? 0;
        if (onRefreshDone) {
          onRefreshDone({
            decision: "approve",
            claimId: current.claimId,
            autoRejectedCount,
            message: res?.message,
          });
        }
        await loadPendingClaims();
        setNote("");
        return;
      }

      if (decision === "reject") {
        const res = await officerApi.rejectClaim(current.claimId, note.trim());
        if (onRefreshDone) {
          onRefreshDone({
            decision: "reject",
            claimId: current.claimId,
            message: res?.message,
          });
        }
        await loadPendingClaims();
        setNote("");
      }
    } catch (err) {
      setFormError(err?.message || "Failed to submit claim decision.");
    } finally {
      setSubmitting(false);
    }
  };

  if (loading && reviewable.length === 0) {
    return (
      <div className="stack-lg">
        <h1>Review ownership claim</h1>
        <Card pad="lg">
          <p className="text-sm text-muted">Loading pending claims...</p>
        </Card>
      </div>
    );
  }

  if (!current) {
    return (
      <div className="stack-lg">
        <div className="page-header">
          <h1>Review ownership claim</h1>
          {!isMock && (
            <Button variant="secondary" onClick={loadPendingClaims} disabled={loading}>
              {loading ? "Refreshing..." : "Refresh"}
            </Button>
          )}
        </div>
        {loadError && (
          <div className="callout warn" role="alert">
            {loadError}
          </div>
        )}
        <Card>
          <EmptyState
            icon={CheckCircle2}
            title="All claims reviewed"
            description="No pending ownership claims need verification right now."
          />
        </Card>
      </div>
    );
  }

  return (
    <div className="stack-lg">
      <div className="page-header">
        <div className="page-header-copy">
          <h1>Review ownership claim</h1>
          <p>Compare claimant evidence against private desk inspection records before issuing a decision.</p>
        </div>
        <div className="row" style={{ gap: 8, flexWrap: "wrap" }}>
          {!isMock && (
            <Button variant="secondary" size="sm" onClick={loadPendingClaims} disabled={loading}>
              {loading ? "Refreshing..." : "Refresh"}
            </Button>
          )}
          <div className="chip-row">
            {reviewable.map((c) => (
              <button
                key={c.id}
                className={`chip ${String(c.id) === String(current.id) ? "active" : ""}`}
                onClick={() => {
                  setSelectedId(c.id);
                  setNote(c.decisionNote || "");
                  setPickup(c.pickupInstructions || "Lost & Found Desk · Bring university ID");
                  setFormError("");
                }}
              >
                <span className="mono">{c.referenceCode || c.id}</span> · {c.itemTitle}
              </button>
            ))}
          </div>
        </div>
      </div>

      {loadError && (
        <div className="callout warn" role="alert">
          {loadError}
        </div>
      )}

      <div className="grid-2">
        <Card pad="lg">
          <div className="row-between">
            <h3>Claimant evidence</h3>
            <Badge status={current.status} />
          </div>
          <KeyValueList
            rows={[
              ["Claim ID", <span className="mono fw-600">{current.referenceCode || current.id}</span>],
              ["Claimant", <strong>{current.claimantName}</strong>],
              ...(current.contactPhone ? [["Contact phone", <span className="mono">{current.contactPhone}</span>]] : []),
              ["Submitted", formatDisplayDate(current.submittedDate)],
              ["Item reference", <span className="mono">{current.itemId}</span>],
              ["Identifying proof", current.evidence],
              ...(current.lostContext ? [["Lost context", current.lostContext]] : []),
              ...(isMock ? [["Attachment", current.evidenceFile || "None uploaded"]] : []),
            ]}
          />
        </Card>

        <Card pad="lg">
          <div className="row-between">
            <h3>Desk item inspection</h3>
            <Badge status={item?.status || "Available"} />
          </div>
          <KeyValueList
            rows={[
              ["Item", <strong>{item?.title || current.itemTitle}</strong>],
              ["Date found", formatDisplayDate(item?.date || current.dateFound)],
              ["Storage bin", <span className="fw-600">{item?.storage || current.storageBinCode || "Desk custody"}</span>],
              ["Found location", item?.location || current.location || "—"],
              [
                "Private inspection details",
                item?.privateNotes || current.privateDetails || "No private inspection details recorded.",
              ],
            ]}
          />
        </Card>
      </div>

      <Card pad="lg">
        {formError && (
          <div className="callout warn" role="alert">
            {formError}
          </div>
        )}
        <Field
          label={isMock ? "Decision note" : "Rejection reason (required if rejecting)"}
          as="textarea"
          required={false}
          value={note}
          onChange={(e) => {
            setNote(e.target.value);
            if (formError) setFormError("");
          }}
          placeholder="Document why this claim is rejected (or decision notes)..."
        />
        {isMock && (
          <Field
            label="Pickup instructions"
            value={pickup}
            onChange={(e) => setPickup(e.target.value)}
            placeholder="Desk location, hours, and ID requirement"
          />
        )}
        <div className="row" style={{ justifyContent: "flex-end" }}>
          <Button variant="danger" disabled={submitting} onClick={() => handleDecision("reject")}>
            <XCircle size={15} /> {submitting ? "Processing..." : "Reject claim"}
          </Button>
          {isMock && (
            <Button variant="secondary" disabled={submitting} onClick={() => handleDecision("more_evidence")}>
              <HelpCircle size={15} /> Request more evidence
            </Button>
          )}
          <Button variant="primary" size="lg" disabled={submitting} onClick={() => handleDecision("approve")}>
            <CheckCircle2 size={16} /> {submitting ? "Processing..." : "Approve for pickup"}
          </Button>
        </div>
      </Card>
    </div>
  );
}
