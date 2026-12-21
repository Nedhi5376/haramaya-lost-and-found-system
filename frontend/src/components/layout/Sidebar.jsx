import { LogOut, RotateCcw } from "lucide-react";
import BrandLogo from "../brand/BrandLogo";
import { ROLE_META } from "../../data/constants";

export default function Sidebar({ roleId, menu, page, onNavigate, onSignOut, onReset, open, onClose }) {
  const meta = ROLE_META[roleId];

  return (
    <>
      <div className={`sidebar-backdrop ${open ? "open" : ""}`} onClick={onClose} aria-hidden="true" />
      <aside className={`sidebar ${open ? "open" : ""}`} aria-label="Primary navigation">
        <div className="sidebar-brand">
          <BrandLogo size={38} />
          <div className="sidebar-brand-text">
            <strong>Haramaya University</strong>
            <span>Lost &amp; Found Desk</span>
          </div>
        </div>

        <div className="sidebar-role-chip">
          <div>
            <small>Active workspace</small>
            <strong style={{ display: "block" }}>{meta.label}</strong>
          </div>
        </div>

        <div className="sidebar-section-label">Navigation</div>
        <nav className="sidebar-nav">
          {menu.map(({ id, label, icon: Icon, count }) => {
            const isActive =
              page === id ||
              (id === "browse" && (page === "details" || page === "claim" || page === "sent")) ||
              (id === "handover" && page === "returned");

            return (
              <button
                key={id}
                className={`nav-item ${isActive ? "active" : ""}`}
                onClick={() => {
                  onNavigate(id);
                  onClose();
                }}
              >
                <Icon size={17} />
                <span className="truncate">{label}</span>
                {typeof count === "number" && count > 0 && <span className="nav-count">{count}</span>}
              </button>
            );
          })}
        </nav>

        <div className="sidebar-footer">
          <button
            className="nav-item"
            onClick={() => {
              onReset();
              onClose();
            }}
          >
            <RotateCcw size={16} />
            <span>Reset demo data</span>
          </button>
          <button
            className="nav-item"
            onClick={() => {
              onSignOut();
              onClose();
            }}
          >
            <LogOut size={16} />
            <span>Sign out</span>
          </button>
        </div>
      </aside>
    </>
  );
}
