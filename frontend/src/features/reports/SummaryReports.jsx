import { useCallback, useEffect, useMemo, useState } from "react";
import {
  CheckCircle2,
  ClipboardCheck,
  FileText,
  PackageCheck,
  TrendingUp,
  X,
} from "lucide-react";
import { reportsApi } from "@/api";
import { Button, Card, Field, StatCard } from "@/components/ui";
import { ENV } from "@/config/env";
import { CATEGORIES, LOCATIONS } from "@/constants";
import MonthlyRecoveryChart from "./components/MonthlyRecoveryChart";
import CategoryBreakdownCard from "./components/CategoryBreakdownCard";
import StatusLifecycleCard from "./components/StatusLifecycleCard";
import LocationActivityCard from "./components/LocationActivityCard";
import UnclaimedAgingCard from "./components/UnclaimedAgingCard";

const VERIFIED_ITEM_STATUSES = ["Available", "Claimed", "Ready for pickup", "Returned"];

function getAgeInDays(date) {
  const foundAt = new Date(`${date}T00:00:00`);
  if (Number.isNaN(foundAt.getTime())) return null;
  return Math.max(0, Math.floor((Date.now() - foundAt.getTime()) / 86400000));
}

/**
 * Shared US-14 Summary Reports view used by both Lost & Found Officers
 * and System Administrators (via AdminOverview).
 */
export default function SummaryReports({
  title = "Summary reports",
  subtitle = "Operational summary of lost reports, verified found items, recovery rate, and unclaimed aging.",
  headerActions = null,
  footer = null,
  items = [],
  reports = [],
  monthlyStats = [],
  categories = CATEGORIES,
  locations = LOCATIONS,
}) {
  const isMock = ENV.USE_MOCK_API;
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [liveSummary, setLiveSummary] = useState(null);
  const [loading, setLoading] = useState(!isMock);
  const [apiError, setApiError] = useState("");

  const hasDateFilter = Boolean(startDate || endDate);
  const hasValidDateRange = !startDate || !endDate || startDate <= endDate;

  const fetchSummary = useCallback(async () => {
    if (isMock || !hasValidDateRange) return;
    setLoading(true);
    setApiError("");
    try {
      const res = await reportsApi.getSummaryReport(
        startDate || undefined,
        endDate || undefined
      );
      setLiveSummary(res?.data || null);
    } catch (err) {
      setApiError(err?.message || "Failed to load summary report.");
    } finally {
      setLoading(false);
    }
  }, [isMock, startDate, endDate, hasValidDateRange]);

  useEffect(() => {
    fetchSummary();
  }, [fetchSummary]);

  const filteredItems = useMemo(() => {
    if (!isMock || !hasValidDateRange) return [];
    return items
      .filter((item) => !startDate || (item.date && item.date >= startDate))
      .filter((item) => !endDate || (item.date && item.date <= endDate));
  }, [isMock, items, startDate, endDate, hasValidDateRange]);

  const filteredReports = useMemo(() => {
    if (!isMock || !hasValidDateRange) return [];
    return reports
      .filter((report) => !startDate || (report.date && report.date >= startDate))
      .filter((report) => !endDate || (report.date && report.date <= endDate));
  }, [isMock, reports, startDate, endDate, hasValidDateRange]);

  // Derived metrics (live API vs mock)
  const totalLostReports = isMock
    ? filteredReports.filter((r) => r.type === "Lost").length
    : liveSummary?.totalLostReports ?? 0;

  const verifiedItems = useMemo(
    () => (isMock ? filteredItems.filter((item) => VERIFIED_ITEM_STATUSES.includes(item.status)) : []),
    [isMock, filteredItems]
  );

  const totalVerifiedFound = isMock
    ? verifiedItems.length
    : liveSummary?.totalVerifiedFoundItems ?? 0;

  const returnedItems = isMock
    ? filteredItems.filter((item) => item.status === "Returned").length
    : liveSummary?.totalReturnedItems ?? 0;

  const recoveryRate = isMock
    ? totalVerifiedFound
      ? Math.round((returnedItems / totalVerifiedFound) * 100)
      : 0
    : Math.round(liveSummary?.recoveryRatePercent ?? 0);

  const pendingVerification = isMock
    ? filteredItems.filter((item) =>
        ["Pending Verification", "Awaiting intake"].includes(item.status)
      ).length
    : 0;

  const categoryCounts = isMock
    ? categories
        .map((cat) => ({
          cat,
          count: filteredItems.filter((i) => i.category === cat).length,
          lostCount: filteredReports.filter((r) => r.type === "Lost" && r.category === cat).length,
          foundCount: verifiedItems.filter((i) => i.category === cat).length,
          returnedCount: filteredItems.filter((i) => i.category === cat && i.status === "Returned").length,
        }))
        .sort((a, b) => b.count - a.count)
    : (liveSummary?.byCategory || [])
        .map((c) => ({
          cat: c.categoryName,
          count: c.foundCount ?? 0,
          lostCount: c.lostCount ?? 0,
          foundCount: c.foundCount ?? 0,
          returnedCount: c.returnedCount ?? 0,
        }))
        .sort((a, b) => b.count - a.count);

  const maxCat = Math.max(...categoryCounts.map((c) => c.count), 1);

  const locationCounts = isMock
    ? locations
        .map((location) => ({
          location,
          lost: filteredReports.filter((report) => report.type === "Lost" && report.location === location).length,
          found: verifiedItems.filter((item) => item.location === location).length,
          returned: filteredItems.filter((item) => item.location === location && item.status === "Returned").length,
        }))
        .filter((entry) => entry.lost + entry.found > 0)
        .sort((a, b) => b.lost + b.found - (a.lost + a.found))
    : (liveSummary?.byLocation || [])
        .map((l) => ({
          location: l.locationName,
          lost: l.lostCount ?? 0,
          found: l.foundCount ?? 0,
          returned: l.returnedCount ?? 0,
        }))
        .sort((a, b) => b.lost + b.found - (a.lost + a.found));

  const maxLocationValue = Math.max(
    ...locationCounts.flatMap((entry) => [entry.lost, entry.found, entry.returned]),
    1
  );

  const agingItems = isMock
    ? filteredItems
        .filter((item) => item.status === "Available" && item.date)
        .map((item) => ({ ...item, ageInDays: getAgeInDays(item.date) }))
        .filter((item) => item.ageInDays !== null)
        .sort((a, b) => b.ageInDays - a.ageInDays)
    : (liveSummary?.agingUnclaimedItems || [])
        .map((item) => ({
          ...item,
          id: item.foundItemId,
          ageInDays: item.daysSinceFound ?? 0,
        }))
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

  const maxVal = Math.max(...monthlyStats.map((m) => m.reported), 1);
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
      count: isMock ? filteredItems.filter((item) => item.status === "Available").length : agingItems.length,
      color: "var(--status-success-dot)",
    },
    {
      key: "claimed",
      label: "Claimed / pickup",
      count: isMock
        ? filteredItems.filter((item) => ["Claimed", "Ready for pickup"].includes(item.status)).length
        : Math.max(0, totalVerifiedFound - returnedItems - agingItems.length),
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
      count: isMock ? filteredItems.filter((item) => item.status === "Rejected").length : 0,
      color: "var(--status-danger-dot)",
    },
  ];
  const statusTotal = statusDistribution.reduce((sum, status) => sum + status.count, 0);

  return (
    <div className="stack-lg admin-dashboard">
      <div className="page-header">
        <div className="page-header-copy">
          <h1>{title}</h1>
          <p>{subtitle}</p>
        </div>
        {headerActions}
      </div>

      <Card>
        <div className="filter-bar">
          <Field
            label="Start date"
            type="date"
            value={startDate}
            max={endDate || undefined}
            onChange={(e) => setStartDate(e.target.value)}
          />
          <Field
            label="End date"
            type="date"
            value={endDate}
            min={startDate || undefined}
            onChange={(e) => setEndDate(e.target.value)}
          />
          <Button
            variant="secondary"
            disabled={!hasDateFilter}
            onClick={() => {
              setStartDate("");
              setEndDate("");
            }}
            style={{ height: 40 }}
          >
            <X size={15} /> Clear dates
          </Button>
        </div>
        {!hasValidDateRange && (
          <div className="callout warn" role="alert" style={{ marginTop: 10 }}>
            Start date must be on or before end date.
          </div>
        )}
        {hasValidDateRange && apiError && (
          <div className="callout warn" role="alert" style={{ marginTop: 10 }}>
            {apiError}
          </div>
        )}
      </Card>

      {loading && !liveSummary && !isMock ? (
        <Card pad="lg">
          <p className="text-sm text-muted">Loading summary report...</p>
        </Card>
      ) : (
        <>
          <div className="grid-stats admin-stats">
            <StatCard
              label="Total lost reports"
              value={totalLostReports}
              hint={hasDateFilter ? "In selected date range" : "Lost item submissions"}
              icon={FileText}
              tone="emerald"
            />
            <StatCard
              label="Verified found"
              value={totalVerifiedFound}
              hint="Items cleared for custody"
              icon={PackageCheck}
              tone="info"
            />
            <StatCard
              label="Items returned"
              value={returnedItems}
              hint="Successfully handed over"
              icon={CheckCircle2}
              tone="success"
            />
            <StatCard
              label="Recovery rate"
              value={`${recoveryRate}%`}
              hint="Returned / verified found"
              icon={TrendingUp}
              tone="gold"
            />
            {isMock && (
              <StatCard
                label="Awaiting verification"
                value={pendingVerification}
                hint="Officer intake queue"
                icon={ClipboardCheck}
                tone="gold"
              />
            )}
          </div>

          <div className={isMock ? "grid-asymmetric" : "stack-lg"}>
            {isMock && (
              <MonthlyRecoveryChart monthlyStats={monthlyStats} maxVal={maxVal} recoveryRate={recoveryRate} />
            )}
            <CategoryBreakdownCard categoryCounts={categoryCounts} maxCat={maxCat} />
          </div>

          <div className="admin-insights-grid">
            <StatusLifecycleCard statusDistribution={statusDistribution} statusTotal={statusTotal} />
            <LocationActivityCard locationCounts={locationCounts} maxLocationValue={maxLocationValue} />
          </div>

          <UnclaimedAgingCard agingItems={agingItems} ageBuckets={ageBuckets} maxAgeBucket={maxAgeBucket} />
        </>
      )}

      {footer}
    </div>
  );
}
