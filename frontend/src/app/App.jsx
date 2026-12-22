import { useMemo, useState } from "react";
import { StoreProvider, useStore } from "../context/StoreContext";
import { ToastProvider, useToast } from "../context/ToastContext";
import { ROLE_META } from "../data/constants";
import { canAccessPage, roleIdFromLabel } from "../utils/rbac";
import { getRoleMenu } from "./routes";
import AppShell from "../components/layout/AppShell";
import AccessDenied from "../components/ui/AccessDenied";
import AuthPage from "../features/auth/AuthPage";
import CampusOverview from "../features/campus/CampusOverview";
import BrowseItems from "../features/campus/BrowseItems";
import ItemDetails from "../features/campus/ItemDetails";
import ClaimForm from "../features/campus/ClaimForm";
import ClaimSubmitted from "../features/campus/ClaimSubmitted";
import ReportForm from "../features/campus/ReportForm";
import MyReports from "../features/campus/MyReports";
import MyClaims from "../features/campus/MyClaims";
import OfficerOverview from "../features/officer/OfficerOverview";
import IntakeForm from "../features/officer/IntakeForm";
import MatchReview from "../features/officer/MatchReview";
import ClaimReview from "../features/officer/ClaimReview";
import HandoverForm from "../features/officer/HandoverForm";
import ReturnReceipt from "../features/officer/ReturnReceipt";
import AdminOverview from "../features/admin/AdminOverview";
import ManageUsers from "../features/admin/ManageUsers";
import AuditLog from "../features/admin/AuditLog";

function WorkspaceApp() {
  const store = useStore();
  const { pushToast } = useToast();

  const [authMode, setAuthMode] = useState("signin");
  const [sessionUserId, setSessionUserId] = useState(null);
  const [page, setPage] = useState("home");

  const [selectedItemId, setSelectedItemId] = useState("FF-1088");
  const [taskId, setTaskId] = useState(null);
  const [lastClaim, setLastClaim] = useState(null);
  const [lastReceipt, setLastReceipt] = useState(null);

  // Derive live user & authoritative role directly from directory store
  const activeUser = useMemo(
    () => (sessionUserId ? store.users.find((u) => u.id === sessionUserId) || null : null),
    [sessionUserId, store.users]
  );

  const activeRole = activeUser ? roleIdFromLabel(activeUser.role) : null;

  // Strictly scoped personal records for Campus Users
  const userReports = useMemo(
    () => (activeUser ? store.reports.filter((r) => r.ownerId === activeUser.id) : []),
    [store.reports, activeUser]
  );

  const userClaims = useMemo(
    () => (activeUser ? store.claims.filter((c) => c.claimantId === activeUser.id) : []),
    [store.claims, activeUser]
  );

  const counts = useMemo(
    () => ({
      availableItems: store.items.filter((i) => i.status === "Available").length,
      openClaims: userClaims.filter((c) => c.status !== "Returned" && c.status !== "Rejected").length,
      awaitingIntake: store.items.filter((i) => ["Awaiting intake", "Pending Verification"].includes(i.status)).length,
      possibleMatches: store.matches.filter((m) => m.status === "Possible match").length,
      pendingClaims: store.claims.filter((c) => c.status === "Under review" || c.status === "More evidence needed").length,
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
        onToggleMode={setAuthMode}
        onSignIn={(user) => {
          const rId = roleIdFromLabel(user.role);
          setSessionUserId(user.id);
          setPage(ROLE_META[rId].defaultPage);
          pushToast({
            title: `Signed in as ${user.name}`,
            description: `Authorized workspace: ${ROLE_META[rId].label}.`,
            tone: "info",
          });
        }}
        onSignUp={(payload) => {
          const { user, duplicate } = store.registerAccount({ ...payload, role: "Campus User" });
          if (duplicate) {
            return { error: "An account with this email already exists. Please sign in instead." };
          }
          if (user) {
            setSessionUserId(user.id);
            setPage(ROLE_META.campus.defaultPage);
            pushToast({
              title: `Welcome, ${user.name}!`,
              description: `Created Campus User account ${user.id}.`,
            });
          }
          return null;
        }}
      />
    );
  }

  // Enforced RBAC route guard
  const navigate = (targetPage) => {
    if (!canAccessPage(activeRole, targetPage)) {
      store.logAccessDenied(activeUser.name, ROLE_META[activeRole].label, targetPage);
      pushToast({
        title: "Access denied",
        description: `${ROLE_META[activeRole].label} cannot open "${targetPage}".`,
        tone: "error",
      });
      return;
    }
    setPage(targetPage);
  };

  const menu = getRoleMenu(activeRole, counts);
  const selectedItem = store.items.find((i) => i.id === selectedItemId) || store.items[0];

  const openItem = (item) => {
    if (activeRole !== "campus") {
      navigate("details");
      return;
    }
    setSelectedItemId(item.id);
    navigate("details");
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
    if (!["U-0149", "U-0007", "U-0002", "U-0153", "U-0011", "U-0164"].includes(activeUser.id)) {
      setSessionUserId(null);
      setAuthMode("signin");
    } else {
      setPage(ROLE_META[activeRole].defaultPage);
    }
    pushToast({ title: "Demo data restored", description: "Reset back to default Haramaya sample records.", tone: "info" });
  };

  const renderPage = () => {
    // Hard guard against unauthorized rendering
    if (!canAccessPage(activeRole, page)) {
      return (
        <AccessDenied
          roleLabel={ROLE_META[activeRole].label}
          pageId={page}
          onGoHome={() => setPage(ROLE_META[activeRole].defaultPage)}
        />
      );
    }

    switch (page) {
      /* Campus User (own records only) */
      case "home":
        return (
          <CampusOverview
            userId={activeUser.id}
            userName={activeUser.name}
            items={store.items}
            reports={store.reports}
            claims={store.claims}
            matches={store.matches}
            onNavigate={navigate}
            onOpenItem={openItem}
          />
        );
      case "browse":
        return <BrowseItems items={store.items} onOpenItem={openItem} />;
      case "details":
        return <ItemDetails item={selectedItem} onBack={() => navigate("browse")} onClaim={() => navigate("claim")} />;
      case "claim":
        return (
          <ClaimForm
            item={selectedItem}
            onCancel={() => navigate("details")}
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
        return <MyClaims userId={activeUser.id} claims={store.claims} onNavigate={navigate} />;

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
            onDecide={(claimId, decision, note, pickup) => {
              store.decideClaim(claimId, decision, note, pickup, activeUser.name);
              if (decision === "approve") {
                setTaskId(claimId);
                navigate("handover");
                pushToast({ title: `Claim ${claimId} approved`, description: "Ready to record pickup handover." });
              } else {
                pushToast({
                  title: decision === "reject" ? `Claim ${claimId} rejected` : "More evidence requested",
                  tone: "info",
                });
              }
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

      /* Administrator */
      case "admin":
        return (
          <AdminOverview
            audit={store.audit}
            items={store.items}
            reports={store.reports}
            monthlyStats={store.monthlyStats}
            onNavigate={navigate}
          />
        );
      case "users":
        return (
          <ManageUsers
            currentUserId={activeUser.id}
            users={store.users}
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
      case "audit":
        return <AuditLog audit={store.audit} />;

      default:
        return (
          <AccessDenied
            roleLabel={ROLE_META[activeRole].label}
            pageId={page}
            onGoHome={() => setPage(ROLE_META[activeRole].defaultPage)}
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
        setSessionUserId(null);
        setTaskId(null);
        setAuthMode("signin");
      }}
    >
      {renderPage()}
    </AppShell>
  );
}

export default function App() {
  return (
    <ToastProvider>
      <StoreProvider>
        <WorkspaceApp />
      </StoreProvider>
    </ToastProvider>
  );
}
