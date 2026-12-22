import { useEffect, useMemo, useRef, useState } from "react";
import { ArrowRight, Package, Search, FileText, ClipboardCheck, Users, History, X } from "lucide-react";

export default function CommandPalette({
  open,
  onClose,
  roleId,
  activeUserId,
  menu,
  items,
  reports,
  claims,
  users,
  audit,
  onNavigate,
  onOpenItem,
  onSelectOfficerTask,
}) {
  const [query, setQuery] = useState("");
  const inputRef = useRef(null);

  useEffect(() => {
    if (!open) {
      setQuery("");
      return;
    }
    setTimeout(() => inputRef.current?.focus(), 20);
    const onKey = (e) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  const q = query.trim().toLowerCase();

  const filteredPages = useMemo(
    () => menu.filter((m) => !q || m.label.toLowerCase().includes(q)),
    [menu, q]
  );

  // Strictly role-scoped search results
  const filteredItems = useMemo(() => {
    if (roleId === "admin") return [];
    const visible =
      roleId === "officer"
        ? items
        : items.filter((i) => i.status === "Available");
    return visible
      .filter((i) => !q || `${i.id} ${i.title} ${i.category} ${i.location}`.toLowerCase().includes(q))
      .slice(0, 5);
  }, [roleId, items, q]);

  const filteredReports = useMemo(() => {
    if (!q || roleId !== "campus") return [];
    return reports
      .filter((r) => r.ownerId === activeUserId)
      .filter((r) => `${r.id} ${r.title} ${r.location}`.toLowerCase().includes(q))
      .slice(0, 3);
  }, [roleId, activeUserId, reports, q]);

  const filteredClaims = useMemo(() => {
    if (!q || roleId === "admin") return [];
    const visible = roleId === "officer" ? claims : claims.filter((c) => c.claimantId === activeUserId);
    return visible
      .filter((c) => `${c.id} ${c.itemTitle} ${c.claimantName}`.toLowerCase().includes(q))
      .slice(0, 3);
  }, [roleId, activeUserId, claims, q]);

  const filteredUsers = useMemo(() => {
    if (roleId !== "admin") return [];
    return users
      .filter((u) => !q || `${u.id} ${u.name} ${u.email} ${u.role}`.toLowerCase().includes(q))
      .slice(0, 4);
  }, [roleId, users, q]);

  const filteredAudit = useMemo(() => {
    if (!q || roleId !== "admin") return [];
    return audit
      .filter((a) => `${a.id} ${a.action} ${a.actor}`.toLowerCase().includes(q))
      .slice(0, 3);
  }, [roleId, audit, q]);

  if (!open) return null;

  const total =
    filteredPages.length +
    filteredItems.length +
    filteredReports.length +
    filteredClaims.length +
    filteredUsers.length +
    filteredAudit.length;

  return (
    <div className="cmd-backdrop" onClick={onClose} role="dialog" aria-modal="true" aria-label="Quick search">
      <div className="cmd-panel" onClick={(e) => e.stopPropagation()}>
        <div className="cmd-input-row">
          <Search size={18} className="text-muted" />
          <input
            ref={inputRef}
            className="cmd-input"
            placeholder="Jump to an authorized page or record..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
          <button className="icon-btn" style={{ width: 28, height: 28, border: 0 }} onClick={onClose} aria-label="Close">
            <X size={16} />
          </button>
        </div>

        <div className="cmd-results">
          {total === 0 && (
            <div style={{ padding: 28, textAlign: "center" }} className="text-sm text-muted">
              No authorized results found for “{query}”.
            </div>
          )}

          {filteredPages.length > 0 && (
            <>
              <div className="cmd-group-label">Navigation</div>
              {filteredPages.map((p) => {
                const Icon = p.icon;
                return (
                  <button
                    key={p.id}
                    className="cmd-item"
                    onClick={() => {
                      onNavigate(p.id);
                      onClose();
                    }}
                  >
                    <Icon size={16} className="text-muted" />
                    <span className="fw-600">{p.label}</span>
                    <ArrowRight size={14} className="cmd-item-sub" />
                  </button>
                );
              })}
            </>
          )}

          {filteredItems.length > 0 && (
            <>
              <div className="cmd-group-label">{roleId === "officer" ? "Desk Inventory" : "Found Items"}</div>
              {filteredItems.map((it) => (
                <button
                  key={it.id}
                  className="cmd-item"
                  onClick={() => {
                    if (roleId === "officer") {
                      const target = ["Awaiting intake", "Pending Verification"].includes(it.status)
                        ? "intake"
                        : "officer";
                      onSelectOfficerTask(target, it.id);
                    } else {
                      onOpenItem(it);
                    }
                    onClose();
                  }}
                >
                  <Package size={16} className="text-muted" />
                  <span className="mono text-muted">{it.id}</span>
                  <span className="fw-600 truncate">{it.title}</span>
                  <span className="cmd-item-sub">{roleId === "officer" ? it.status : it.location}</span>
                </button>
              ))}
            </>
          )}

          {filteredReports.length > 0 && (
            <>
              <div className="cmd-group-label">My Reports</div>
              {filteredReports.map((r) => (
                <button
                  key={r.id}
                  className="cmd-item"
                  onClick={() => {
                    onNavigate("reports");
                    onClose();
                  }}
                >
                  <FileText size={16} className="text-muted" />
                  <span className="mono text-muted">{r.id}</span>
                  <span className="fw-600 truncate">{r.title}</span>
                  <span className="cmd-item-sub">{r.status}</span>
                </button>
              ))}
            </>
          )}

          {filteredClaims.length > 0 && (
            <>
              <div className="cmd-group-label">{roleId === "officer" ? "All Claims" : "My Claims"}</div>
              {filteredClaims.map((c) => (
                <button
                  key={c.id}
                  className="cmd-item"
                  onClick={() => {
                    if (roleId === "officer") {
                      onSelectOfficerTask(c.status === "Ready for pickup" ? "handover" : "review", c.id);
                    } else {
                      onNavigate("claims");
                    }
                    onClose();
                  }}
                >
                  <ClipboardCheck size={16} className="text-muted" />
                  <span className="mono text-muted">{c.id}</span>
                  <span className="fw-600 truncate">{c.itemTitle}</span>
                  <span className="cmd-item-sub">{c.status}</span>
                </button>
              ))}
            </>
          )}

          {filteredUsers.length > 0 && (
            <>
              <div className="cmd-group-label">User Directory</div>
              {filteredUsers.map((u) => (
                <button
                  key={u.id}
                  className="cmd-item"
                  onClick={() => {
                    onNavigate("users");
                    onClose();
                  }}
                >
                  <Users size={16} className="text-muted" />
                  <span className="mono text-muted">{u.id}</span>
                  <span className="fw-600 truncate">{u.name}</span>
                  <span className="cmd-item-sub">{u.role}</span>
                </button>
              ))}
            </>
          )}

          {filteredAudit.length > 0 && (
            <>
              <div className="cmd-group-label">Audit Log</div>
              {filteredAudit.map((a) => (
                <button
                  key={a.id}
                  className="cmd-item"
                  onClick={() => {
                    onNavigate("audit");
                    onClose();
                  }}
                >
                  <History size={16} className="text-muted" />
                  <span className="mono text-muted">{a.id}</span>
                  <span className="fw-600 truncate">{a.action}</span>
                  <span className="cmd-item-sub">{a.actor}</span>
                </button>
              ))}
            </>
          )}
        </div>
      </div>
    </div>
  );
}
