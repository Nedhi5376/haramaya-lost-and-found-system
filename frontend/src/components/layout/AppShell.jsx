import { useEffect, useState } from "react";
import Sidebar from "./Sidebar";
import TopBar from "./TopBar";
import CommandPalette from "./CommandPalette";

export default function AppShell({
  roleId,
  userId,
  userName,
  userEmail,
  menu,
  page,
  notifications,
  items,
  reports,
  claims,
  users,
  audit,
  onNavigate,
  onOpenItem,
  onSelectOfficerTask,
  onMarkRead,
  onReset,
  onSignOut,
  children,
}) {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [cmdOpen, setCmdOpen] = useState(false);

  useEffect(() => {
    const onKey = (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setCmdOpen((v) => !v);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  return (
    <div className="shell">
      <Sidebar
        roleId={roleId}
        menu={menu}
        page={page}
        open={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
        onNavigate={onNavigate}
        onReset={onReset}
        onSignOut={onSignOut}
      />

      <div className="main">
        <TopBar
          roleId={roleId}
          userId={userId}
          userName={userName}
          userEmail={userEmail}
          notifications={notifications}
          onOpenMenu={() => setSidebarOpen(true)}
          onOpenSearch={() => setCmdOpen(true)}
          onNavigate={onNavigate}
          onMarkRead={onMarkRead}
          onReset={onReset}
          onSignOut={onSignOut}
        />
        <main className="page page-enter" key={page}>
          {children}
        </main>
      </div>

      <CommandPalette
        open={cmdOpen}
        onClose={() => setCmdOpen(false)}
        roleId={roleId}
        activeUserId={userId}
        menu={menu}
        items={items}
        reports={reports}
        claims={claims}
        users={users}
        audit={audit}
        onNavigate={onNavigate}
        onOpenItem={onOpenItem}
        onSelectOfficerTask={onSelectOfficerTask}
      />
    </div>
  );
}
