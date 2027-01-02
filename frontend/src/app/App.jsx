import { Suspense, lazy, useEffect, useMemo, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "@/context/AuthContext";
import { useReferenceData } from "@/context/ReferenceDataContext";
import { useStore } from "@/context/StoreContext";
import { useToast } from "@/context/ToastContext";
import { ENV } from "@/config/env";
import { DEMO_USER_IDS, ROLE_META } from "@/constants";
import { useMyActivity } from "@/hooks";
import { canAccessPage } from "@/utils/rbac";
import { AccessDenied, ErrorBoundary } from "@/components/ui";
import AppShell from "@/components/layout/AppShell";
import AuthPage from "@/features/auth/AuthPage";
import AppProviders from "./providers";
import { RouteGuard } from "./guards";
import { getPageFromPath, getPagePath, getRoleMenu } from "./routes";

const CampusOverview = lazy(() => import("@/features/campus/CampusOverview"));
const BrowseItems = lazy(() => import("@/features/campus/BrowseItems"));
const ItemDetails = lazy(() => import("@/features/campus/ItemDetails"));
const ClaimForm = lazy(() => import("@/features/campus/ClaimForm"));
const ClaimSubmitted = lazy(() => import("@/features/campus/ClaimSubmitted"));
const ReportForm = lazy(() => import("@/features/campus/ReportForm"));
const MyReports = lazy(() => import("@/features/campus/MyReports"));
const MyClaims = lazy(() => import("@/features/campus/MyClaims"));

const OfficerOverview = lazy(() => import("@/features/officer/OfficerOverview"));
const IntakeForm = lazy(() => import("@/features/officer/IntakeForm"));
const MatchReview = lazy(() => import("@/features/officer/MatchReview"));
const ClaimReview = lazy(() => import("@/features/officer/ClaimReview"));
const HandoverForm = lazy(() => import("@/features/officer/HandoverForm"));
const ReturnReceipt = lazy(() => import("@/features/officer/ReturnReceipt"));

const SummaryReports = lazy(() => import("@/features/reports/SummaryReports"));
const AdminOverview = lazy(() => import("@/features/admin/AdminOverview"));
const ManageUsers = lazy(() => import("@/features/admin/ManageUsers"));
const ManageReferenceData = lazy(() => import("@/features/admin/ManageReferenceData"));
const AuditLog = lazy(() => import("@/features/admin/AuditLog"));

function PageFallback() {
  return (
    <div className="card pad-lg" style={{ textAlign: "center" }}>
      <p className="text-sm text-muted">Loading view...</p>
    </div>
  );
}

function WorkspaceApp() {
  const store = useStore();
  const auth = useAuth();
  const refData = useReferenceData();
  const { pushToast } = useToast();
  const location = useLocation();
  const routerNavigate = useNavigate();

  const { activeUser, activeRole, authMode, setAuthMode } = auth;
  const myActivity = useMyActivity(activeUser);
  const isMock = ENV.USE_MOCK_API;

  const [selectedItemId, setSelectedItemId] = useState("FF-1088");
  const [taskId, setTaskId] = useState(null);
  const [lastClaim, setLastClaim] = useState(null);
  const [lastReceipt, setLastReceipt] = useState(null);

  const routeInfo = getPageFromPath(location.pathname);
  const page = routeInfo.page;
  const effectiveItemId = routeInfo.itemId || selectedItemId;

  // Redirect root / login paths to the authenticated role's default workspace
  useEffect(() => {
    if (!activeUser || !activeRole) return;
    if (location.pathname === "/" || location.pathname === "/login") {
      routerNavigate(getPagePath(ROLE_META[activeRole].defaultPage), { replace: true });
    }
  }, [activeUser, activeRole, location.pathname, routerNavigate]);

  // Keep selectedItemId synced when arriving via /items/:id URL
  useEffect(() => {
    if (routeInfo.itemId && routeInfo.itemId !== selectedItemId) {
      setSelectedItemId(routeInfo.itemId);
    }
  }, [routeInfo.itemId, selectedItemId]);

  // Strictly scoped personal records for Campus Users
  const userReports = useMemo(() => {
    if (!activeUser) return [];
    if (!isMock) return myActivity.reports;
    return store.reports.filter((r) => r.ownerId === activeUser.id);
  }, [isMock, myActivity.reports, store.reports, activeUser]);

  const userClaims = useMemo(() => {
    if (!activeUser) return [];
    if (!isMock) return myActivity.claims;
    return store.claims.filter((c) => c.claimantId === activeUser.id);
  }, [isMock, myActivity.claims, store.claims, activeUser]);

  const counts = useMemo(
    () => ({
      availableItems: store.items.filter((i) => i.status === "Available").length,
      openClaims: userClaims.filter((c) => !c.isHandedOver && c.status !== "Returned" && c.status !== "Rejected").length,
      awaitingIntake: store.items.filter((i) => ["Awaiting intake", "Pending Verification"].includes(i.status)).length,
      possibleMatches: store.matches.filter((m) => m.status === "Possible match").length,
      pendingClaims: store.claims.filter((c) => c.status === "Under review" || c.status === "More evidence needed" || c.status === "Pending").length,
      readyPickup: store.claims.filter((c) => ["Approved", "Ready for pickup"].includes(c.status)).length,
      userCount: store.users.length,
    }),
    [store.items, store.claims, store.matches, store.users, userClaims]
  );

  if (!activeUser || !activeRole) {
    return (
      <AuthPage
        mode={authMode}
        users={store.users}
        sessionMessage={auth.sessionExpiredMessage}
        onToggleMode={setAuthMode}
        onSignIn={async (credentialsOrUser) => {
          const res = await auth.signIn(credentialsOrUser);
          if (res?.error) return res;
          if (res?.user && res?.roleId) {
            routerNavigate(getPagePath(ROLE_META[res.roleId].defaultPage), { replace: true });
            pushToast({
              title: `Signed in as ${res.user.name}`,
              description: `Authorized workspace: ${ROLE_META[res.roleId].label}.`,
              tone: "info",
            });
          }
          return res;
        }}
        onSignUp={async (payload) => {
          const res = await auth.signUp(payload);
          if (res?.error) return res;
          if (res?.user) {
            const targetRole = res.roleId || "campus";
            routerNavigate(getPagePath(ROLE_META[targetRole].defaultPage), { replace: true });
            pushToast({
              title: `Welcome, ${res.user.name}!`,
              description: `Created Campus User account ${res.user.id}.`,
            });
          }
          return res;
        }}
      />
    );
  }

  // Enforced RBAC route guard
  const navigate = (targetPage, itemIdOverride) => {
    if (!canAccessPage(activeRole, targetPage)) {
      store.logAccessDenied(activeUser.name, ROLE_META[activeRole].label, targetPage);
      pushToast({
        title: "Access denied",
        description: `${ROLE_META[activeRole].label} cannot open "${targetPage}".`,
        tone: "error",
      });
      return;
    }
    const targetItemId = itemIdOverride ?? effectiveItemId;
    routerNavigate(getPagePath(targetPage, targetItemId));
  };

  const menu = getRoleMenu(activeRole, counts);
  const selectedItem = store.items.find((i) => i.id === effectiveItemId) || store.items[0];

  const openItem = (item) => {
    if (activeRole !== "campus") {
      navigate("details");
      return;
    }
    setSelectedItemId(item.id);
    navigate("details", item.id);
  };

  const handleSelectOfficerTask = (target, id) => {
    if (activeRole !== "officer") {
      navigate(target);
      return;
    }
    setTaskId(id);
    navigate(target);
  };

  const handleReset = () => {
    store.resetDemoData();
    setTaskId(null);
    setLastClaim(null);
    setLastReceipt(null);
    if (!DEMO_USER_IDS.includes(activeUser.id)) {
      auth.signOut();
      routerNavigate("/login", { replace: true });
    } else {
      routerNavigate(getPagePath(ROLE_META[activeRole].defaultPage), { replace: true });
    }
    pushToast({ title: "Demo data restored", description: "Reset back to default Haramaya sample records.", tone: "info" });
  };

  const renderPageContent = () => {
    switch (page) {
      /* Campus User (own records only) */
      case "home":
        return (
          <CampusOverview
            userId={activeUser.id}
            userName={activeUser.name}
            items={store.items}
            reports={isMock ? store.reports : userReports}
            claims={isMock ? store.claims : userClaims}
            matches={store.matches}
            loading={!isMock && myActivity.loading}
            error={!isMock ? myActivity.error : ""}
            onNavigate={navigate}
            onOpenItem={openItem}
          />
        );
      case "browse":
        return (
          <BrowseItems
            items={store.items}
            categories={refData.activeCategoryNames}
            locations={refData.activeLocationNames}
            onOpenItem={openItem}
          />
        );
      case "details":
        return <ItemDetails item={selectedItem} onBack={() => navigate("browse")} onClaim={() => navigate("claim", selectedItem?.id)} />;
      case "claim":
        return (
          <ClaimForm
            item={selectedItem}
            onCancel={() => navigate("details", selectedItem?.id)}
            onSubmit={(payload) => {
              const result = store.submitClaim(payload, activeUser);
              if (!result.success) return result;
              setLastClaim(result.claim);
              navigate("sent");
              pushToast({ title: `Claim ${result.claim.id} submitted`, description: "Officer notified for review." });
              return result;
            }}
          />
        );
      case "sent":
        return (
          <ClaimSubmitted
            claim={lastClaim}
            onGoClaims={() => navigate("claims")}
            onGoBrowse={() => navigate("browse")}
          />
        );
      case "lost":
      case "found":
        return (
          <ReportForm
            key={page}
            kind={page}
            items={store.items}
            categories={refData.activeCategoryNames}
            locations={refData.activeLocationNames}
            onCancel={() => navigate("home")}
            onOpenItem={openItem}
            onSubmit={(payload) => {
              const result = store.addReport({ ...payload, ownerId: activeUser.id }, activeUser.name);
              if (!result.success) return result;
              navigate("reports");
              pushToast({
                title: `${payload.type} report ${result.report.id} filed`,
                description:
                  payload.type === "Found"
                    ? "Queued for officer desk intake."
                    : "Smart matcher is monitoring found items.",
              });
              return result;
            }}
          />
        );
      case "reports":
        return (
          <MyReports
            reports={userReports}
            categories={refData.activeCategoryNames}
            locations={refData.activeLocationNames}
            loading={!isMock && myActivity.loading}
            error={!isMock ? myActivity.error : ""}
            onRefresh={!isMock ? myActivity.refresh : undefined}
            onNavigate={navigate}
            onEditReport={(reportId, payload) => {
              const result = store.updateReport(reportId, payload, activeUser.id, activeUser.name);
              if (result.success) {
                pushToast({ title: "Report updated", description: "Your lost-item report has been saved." });
              }
              return result;
            }}
            onCancelReport={(reportId) => {
              const result = store.cancelReport(reportId, activeUser.id, activeUser.name);
              if (result.success) {
                pushToast({ title: "Report cancelled", description: "Your lost-item report is now cancelled." });
              }
              return result;
            }}
          />
        );
      case "claims":
        return (
          <MyClaims
            userId={activeUser.id}
            claims={userClaims}
            loading={!isMock && myActivity.loading}
            error={!isMock ? myActivity.error : ""}
            onRefresh={!isMock ? myActivity.refresh : undefined}
            onNavigate={navigate}
          />
        );

      /* Officer */
      case "officer":
        return (
          <OfficerOverview
            items={store.items}
            claims={store.claims}
            matches={store.matches}
            onNavigate={navigate}
            onSelectTask={handleSelectOfficerTask}
          />
        );
      case "intake":
        return (
          <IntakeForm
            items={store.items}
            initialId={taskId}
            onCancel={() => navigate("officer")}
            onSubmit={(itemId, details) => {
              const result = store.recordIntake(itemId, details, activeUser.name);
              if (!result.success) return result;
              navigate("officer");
              pushToast({
                title: `Found item ${itemId} verified`,
                description: `Stored at ${details.storageBinCode} and published to the catalog.`,
              });
              return result;
            }}
            onReject={(itemId, rejectionNote) => {
              const result = store.rejectFoundItem(itemId, rejectionNote, activeUser.name);
              if (!result.success) return result;
              navigate("officer");
              pushToast({ title: `Found item ${itemId} rejected`, description: rejectionNote, tone: "info" });
              return result;
            }}
          />
        );
      case "match":
        return (
          <MatchReview
            matches={store.matches}
            reports={store.reports}
            items={store.items}
            onResolve={(matchId, decision, note) => {
              const result = store.resolveMatch(matchId, decision, note, activeUser.name);
              if (!result.success) return result;
              pushToast({
                title: decision === "Linked" ? "Records linked" : "Suggestion dismissed",
                description: "Reporter notified and audit event recorded.",
              });
              return result;
            }}
          />
        );
      case "review":
        return (
          <ClaimReview
            claims={store.claims}
            items={store.items}
            initialId={taskId}
            onRefreshDone={({ decision, claimId, autoRejectedCount, message }) => {
              if (decision === "approve") {
                pushToast({
                  title: `Claim ${claimId} approved`,
                  description:
                    autoRejectedCount > 0
                      ? `Item marked Claimed. ${autoRejectedCount} other pending claim(s) auto-rejected.`
                      : message || "Claim approved.",
                });
              } else {
                pushToast({
                  title: `Claim ${claimId} rejected`,
                  description: message || "Rejection recorded.",
                  tone: "info",
                });
              }
            }}
            onDecide={(claimId, decision, note, pickup) => {
              const result = store.decideClaim(claimId, decision, note, pickup, activeUser.name);
              if (!result?.success) return result;
              if (decision === "approve") {
                setTaskId(claimId);
                navigate("handover");
                pushToast({
                  title: `Claim ${claimId} approved`,
                  description:
                    result.autoRejectedCount > 0
                      ? `Ready for handover. ${result.autoRejectedCount} other pending claim(s) auto-rejected.`
                      : "Ready to record pickup handover.",
                });
              } else {
                pushToast({
                  title: decision === "reject" ? `Claim ${claimId} rejected` : "More evidence requested",
                  tone: "info",
                });
              }
              return result;
            }}
          />
        );
      case "handover":
        return (
          <HandoverForm
            claims={store.claims}
            initialId={taskId}
            onCancel={() => navigate("officer")}
            onConfirm={(claimId, details) => {
              const result = store.recordHandover(claimId, details, activeUser.name);
              if (!result.success) return result;
              setLastReceipt(result.receipt);
              navigate("returned");
              pushToast({
                title: `Return recorded · ${result.receipt.id}`,
                description: "Official handover receipt ready.",
              });
              return result;
            }}
          />
        );
      case "returned":
        return <ReturnReceipt receipt={lastReceipt || store.receipts[0]} onBack={() => navigate("officer")} />;

      case "summary":
        return (
          <SummaryReports
            items={store.items}
            reports={store.reports}
            monthlyStats={store.monthlyStats}
            categories={refData.allCategoryNames}
            locations={refData.allLocationNames}
          />
        );
      /* Administrator */
      case "admin":
        return (
          <AdminOverview
            audit={store.audit}
            items={store.items}
            reports={store.reports}
            monthlyStats={store.monthlyStats}
            categories={refData.allCategoryNames}
            locations={refData.allLocationNames}
            onNavigate={navigate}
          />
        );
      case "users":
        return (
          <ManageUsers
            currentUserId={activeUser.id}
            users={store.users}
            onNotify={(title, description) => pushToast({ title, description, tone: "info" })}
            onAddUser={(payload) => {
              const created = store.addUser(payload, activeUser.name);
              pushToast({ title: `Added ${created.name}`, description: `Assigned ${created.role} (${created.id}).` });
            }}
            onUpdateUser={(userId, patch) => {
              store.updateUser(userId, patch, activeUser.name);
              pushToast({ title: `Updated ${userId}`, description: "Saved & written to audit log.", tone: "info", duration: 2200 });
            }}
          />
        );
      case "reference":
        return (
          <ManageReferenceData
            categories={refData.categories}
            locations={refData.locations}
            items={store.items}
            reports={store.reports}
            onNotify={(title, description) => pushToast({ title, description, tone: "info" })}
            onAddCategory={(name) => {
              const res = refData.addCategory(name, activeUser.name);
              if (res.success) pushToast({ title: "Category added", description: `Created "${res.entry.name}".` });
              return res;
            }}
            onUpdateCategory={(id, patch) => {
              const res = refData.updateCategory(id, patch, activeUser.name);
              if (res.success) pushToast({ title: "Category updated", description: "Saved & written to audit log.", tone: "info" });
              return res;
            }}
            onDeleteCategory={(id) => {
              const res = refData.deleteCategory(id, activeUser.name);
              if (res.success) pushToast({ title: "Category deleted", tone: "info" });
              return res;
            }}
            onAddLocation={(name) => {
              const res = refData.addLocation(name, activeUser.name);
              if (res.success) pushToast({ title: "Location added", description: `Created "${res.entry.name}".` });
              return res;
            }}
            onUpdateLocation={(id, patch) => {
              const res = refData.updateLocation(id, patch, activeUser.name);
              if (res.success) pushToast({ title: "Location updated", description: "Saved & written to audit log.", tone: "info" });
              return res;
            }}
            onDeleteLocation={(id) => {
              const res = refData.deleteLocation(id, activeUser.name);
              if (res.success) pushToast({ title: "Location deleted", tone: "info" });
              return res;
            }}
          />
        );
      case "audit":
        return <AuditLog audit={store.audit} />;

      default:
        return (
          <AccessDenied
            roleLabel={ROLE_META[activeRole].label}
            pageId={page}
            onGoHome={() => navigate(ROLE_META[activeRole].defaultPage)}
          />
        );
    }
  };

  return (
    <AppShell
      roleId={activeRole}
      userId={activeUser.id}
      userName={activeUser.name}
      userEmail={activeUser.email}
      menu={menu}
      page={page}
      notifications={store.notifications}
      items={store.items}
      reports={store.reports}
      claims={store.claims}
      users={store.users}
      audit={store.audit}
      onNavigate={navigate}
      onOpenItem={openItem}
      onSelectOfficerTask={handleSelectOfficerTask}
      onMarkRead={(roleId) => store.markNotificationsRead(roleId)}
      onReset={handleReset}
      onSignOut={() => {
        auth.signOut();
        setTaskId(null);
        routerNavigate("/login", { replace: true });
      }}
    >
      <RouteGuard
        roleId={activeRole}
        page={page}
        onGoHome={() => navigate(ROLE_META[activeRole].defaultPage)}
      >
        <ErrorBoundary key={page} onReset={() => navigate(ROLE_META[activeRole].defaultPage)}>
          <Suspense fallback={<PageFallback />}>{renderPageContent()}</Suspense>
        </ErrorBoundary>
      </RouteGuard>
    </AppShell>
  );
}

export default function App() {
  return (
    <AppProviders>
      <WorkspaceApp />
    </AppProviders>
  );
}
