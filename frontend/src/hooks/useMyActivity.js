import { useCallback, useEffect, useState } from "react";
import { activityApi } from "@/api";
import { ENV } from "@/config/env";

function normalizeLostReport(r, ownerId) {
  return {
    id: r.referenceCode || String(r.lostReportId),
    lostReportId: r.lostReportId,
    referenceCode: r.referenceCode || String(r.lostReportId),
    ownerId,
    type: "Lost",
    title: r.title,
    category: r.categoryName || r.category || "",
    location: r.locationName || r.location || "",
    date: r.dateLost || (r.createdAt ? r.createdAt.slice(0, 10) : ""),
    description: r.description || "",
    status: r.status,
    isMatched: Boolean(r.isMatched || r.status === "Matched"),
    matchNotice: r.matchNotice || null,
    createdAt: r.createdAt,
  };
}

function normalizeFoundReport(r, ownerId) {
  return {
    id: r.referenceCode || String(r.foundItemId),
    foundItemId: r.foundItemId,
    referenceCode: r.referenceCode || String(r.foundItemId),
    ownerId,
    type: "Found",
    title: r.title,
    category: r.categoryName || r.category || "",
    location: r.locationName || r.location || "",
    date: r.dateFound || (r.createdAt ? r.createdAt.slice(0, 10) : ""),
    status: r.status,
    createdAt: r.createdAt,
  };
}

function normalizeClaim(c, claimantId) {
  return {
    id: c.referenceCode || String(c.claimId),
    claimId: c.claimId,
    claimantId,
    itemId: c.foundItemReferenceCode || String(c.foundItemId),
    foundItemId: c.foundItemId,
    itemTitle: c.foundItemTitle || c.title || "Found item",
    location: c.locationName || c.location || "",
    status: c.status,
    submittedDate: c.submittedAt ? c.submittedAt.slice(0, 10) : "",
    submittedAt: c.submittedAt,
    storageBinCode: c.storageBinCode || null,
    pickupInstructions: c.pickupInstructions || null,
    rejectionReason: c.rejectionReason || null,
    isHandedOver: Boolean(c.isHandedOver || c.status === "Returned"),
  };
}

export function useMyActivity(activeUser) {
  const [data, setData] = useState({ reports: [], claims: [] });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const refresh = useCallback(async () => {
    if (ENV.USE_MOCK_API || !activeUser) return;
    setLoading(true);
    setError("");
    try {
      const res = await activityApi.getMyActivity();
      const payload = res?.data || {};
      const lost = (payload.lostReports || []).map((r) => normalizeLostReport(r, activeUser.id));
      const found = (payload.foundReports || []).map((r) => normalizeFoundReport(r, activeUser.id));
      const claims = (payload.claims || []).map((c) => normalizeClaim(c, activeUser.id));
      setData({
        reports: [...lost, ...found].sort((a, b) => String(b.createdAt || b.date).localeCompare(String(a.createdAt || a.date))),
        claims,
      });
    } catch (err) {
      setError(err?.message || "Failed to load your personal activity.");
    } finally {
      setLoading(false);
    }
  }, [activeUser]);

  useEffect(() => {
    refresh();
  }, [refresh]);

  return {
    reports: data.reports,
    claims: data.claims,
    loading,
    error,
    refresh,
  };
}
