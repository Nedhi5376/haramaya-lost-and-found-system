import { useEffect, useRef, useState } from "react";
import { Bell, LogOut, Menu, RotateCcw, Search, CheckCheck, ShieldCheck } from "lucide-react";
import { ROLE_META } from "../../data/constants";
import { getInitials } from "../../utils/format";

export default function TopBar({
  roleId,
  userName,
  userEmail,
  userId,
  notifications,
  onOpenMenu,
  onOpenSearch,
  onNavigate,
  onMarkRead,
  onReset,
  onSignOut,
}) {
  const [notifOpen, setNotifOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const notifRef = useRef(null);
  const profileRef = useRef(null);

  const roleNotifs = notifications.filter((n) => n.role === roleId);
  const unreadCount = roleNotifs.filter((n) => n.unread).length;

  useEffect(() => {
    const close = (e) => {
      if (notifRef.current && !notifRef.current.contains(e.target)) setNotifOpen(false);
      if (profileRef.current && !profileRef.current.contains(e.target)) setProfileOpen(false);
    };
    document.addEventListener("mousedown", close);
    return () => document.removeEventListener("mousedown", close);
  }, []);

  const searchHint =
    roleId === "admin"
      ? "Search users, audit events, pages..."
      : roleId === "officer"
      ? "Search queue, items, claims, reports..."
      : "Search found items, my reports & claims...";

  return (
    <header className="topbar">
      <div className="topbar-left">
        <button className="menu-btn" onClick={onOpenMenu} aria-label="Open menu">
          <Menu size={18} />
        </button>

        <button className="search-trigger" onClick={onOpenSearch} aria-label="Open quick search">
          <Search size={15} />
          <span>{searchHint}</span>
          <kbd>Ctrl K</kbd>
        </button>
      </div>

      <div className="topbar-right">
        <span
          className={`badge ${roleId === "admin" ? "badge-info" : roleId === "officer" ? "badge-warn" : "badge-success"}`}
          title="Authenticated workspace role"
        >
          <ShieldCheck size={13} />
          {ROLE_META[roleId].label}
        </span>

        <div className="popover-anchor" ref={notifRef}>
          <button
            className="icon-btn"
            onClick={() => {
              setNotifOpen((v) => !v);
              setProfileOpen(false);
            }}
            aria-label={`Notifications (${unreadCount} unread)`}
          >
            <Bell size={17} />
            {unreadCount > 0 && <span className="icon-dot" />}
          </button>

          {notifOpen && (
            <div className="popover">
              <div className="popover-head">
                <strong style={{ fontSize: 13 }}>Notifications</strong>
                {unreadCount > 0 && (
                  <button
                    className="btn btn-ghost btn-sm"
                    onClick={() => onMarkRead(roleId)}
                    style={{ padding: "4px 8px" }}
                  >
                    <CheckCheck size={14} /> Mark read
                  </button>
                )}
              </div>
              <div className="popover-body">
                {roleNotifs.length === 0 ? (
                  <div style={{ padding: 24, textAlign: "center" }} className="text-sm text-muted">
                    You’re all caught up.
                  </div>
                ) : (
                  roleNotifs.map((n) => (
                    <button
                      key={n.id}
                      className={`notif-item ${n.unread ? "unread" : ""}`}
                      onClick={() => {
                        setNotifOpen(false);
                        if (n.targetPage) onNavigate(n.targetPage);
                      }}
                    >
                      <span className="notif-item-title">
                        {n.unread && <span className="notif-item-dot" />}
                        {n.title}
                      </span>
                      <span className="text-xs text-secondary">{n.message}</span>
                      <span className="text-xs text-muted">{n.time}</span>
                    </button>
                  ))
                )}
              </div>
            </div>
          )}
        </div>

        <div className="popover-anchor" ref={profileRef}>
          <button
            className="user-pill"
            onClick={() => {
              setProfileOpen((v) => !v);
              setNotifOpen(false);
            }}
            aria-label="Account menu"
          >
            <div className={`avatar ${roleId === "admin" ? "gold" : ""}`}>{getInitials(userName)}</div>
            <div className="user-pill-info">
              <strong>{userName}</strong>
              <small className="mono">{userId}</small>
            </div>
          </button>

          {profileOpen && (
            <div className="popover compact">
              <div style={{ padding: "12px 14px", borderBottom: "1px solid var(--border-default)" }}>
                <strong style={{ fontSize: 13, display: "block" }}>{userName}</strong>
                <span className="text-xs text-muted truncate" style={{ display: "block" }}>
                  {userEmail}
                </span>
                <span className="text-xs text-muted" style={{ display: "block", marginTop: 2 }}>
                  Role: {ROLE_META[roleId].label}
                </span>
              </div>
              <div style={{ padding: 6, display: "grid", gap: 2 }}>
                <button
                  className="menu-item"
                  onClick={() => {
                    setProfileOpen(false);
                    onReset();
                  }}
                >
                  <RotateCcw size={15} />
                  Reset demo data
                </button>
                <button
                  className="menu-item danger"
                  onClick={() => {
                    setProfileOpen(false);
                    onSignOut();
                  }}
                >
                  <LogOut size={15} />
                  Sign out / Switch account
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
