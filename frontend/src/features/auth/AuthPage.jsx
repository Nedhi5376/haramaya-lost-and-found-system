import { useState } from "react";
import { Mail, Lock, User, Hash, ArrowRight, ShieldCheck, Users, PackageCheck, AlertTriangle } from "lucide-react";
import BrandLogo from "../../components/brand/BrandLogo";
import Field from "../../components/ui/Field";
import Button from "../../components/ui/Button";
import Badge from "../../components/ui/Badge";
import { ROLE_META } from "../../data/constants";
import { roleIdFromLabel } from "../../utils/rbac";

const ROLE_ICON = {
  campus: User,
  officer: PackageCheck,
  admin: ShieldCheck,
};

export default function AuthPage({ mode = "signin", users = [], onToggleMode, onSignIn, onSignUp }) {
  const isSignup = mode === "signup";

  const demoAccounts = [
    users.find((u) => u.id === "U-0149"),
    users.find((u) => u.id === "U-0007"),
    users.find((u) => u.id === "U-0002"),
  ].filter(Boolean);

  const [selectedEmail, setSelectedEmail] = useState(demoAccounts[0]?.email || "yihune.baley@haramaya.edu.et");
  const [error, setError] = useState("");

  const selectedAccount = users.find((u) => u.email.toLowerCase() === selectedEmail.trim().toLowerCase());
  const selectedRoleId = selectedAccount ? roleIdFromLabel(selectedAccount.role) : "campus";

  const handleSubmit = (e) => {
    e.preventDefault();
    setError("");
    const f = e.target.elements;

    if (isSignup) {
      if (f.pw.value !== f.pw2.value) {
        setError("Passwords do not match. Please re-enter to confirm.");
        return;
      }
      const res = onSignUp({
        name: f.fullName.value,
        email: f.email.value,
        phoneNumber: f.phoneNumber?.value || "",
        department: f.dept?.value || "Student · Campus",
      });
      if (res?.error) setError(res.error);
      return;
    }

    const email = f.email.value.trim().toLowerCase();
    const matched = users.find((u) => u.email.toLowerCase() === email);
    if (!matched) {
      setError("No account found with that university email. Pick a demo account above or create a new account.");
      return;
    }
    if (matched.status !== "Active") {
      setError(`This account (${matched.id}) is currently inactive. Contact an administrator to reactivate access.`);
      return;
    }
    onSignIn(matched);
  };

  return (
    <div className="auth-shell">
      <section className="auth-hero">
        <div className="auth-hero-inner row-nowrap" style={{ gap: 12 }}>
          <BrandLogo size={42} />
          <div>
            <div style={{ fontFamily: "var(--font-display)", fontWeight: 700, fontSize: 16 }}>
              Haramaya University
            </div>
            <div style={{ fontSize: 11, letterSpacing: "0.14em", color: "var(--hu-gold-400)", fontWeight: 700 }}>
              LOST &amp; FOUND SYSTEM
            </div>
          </div>
        </div>

        <div className="auth-hero-inner">
          <h1 className="auth-headline">
            Lost on campus?
            <br />
            <em>Find it back faster.</em>
          </h1>
          <p className="auth-sub">
            The unified digital desk for reporting missing belongings, matching found items with smart checks,
            verifying ownership claims, and recording secure campus handovers — with strict role-based workspaces.
          </p>

          <div className="auth-stats">
            <div className="auth-stat">
              <strong>79%</strong>
              <span>Recovery rate</span>
            </div>
            <div className="auth-stat">
              <strong>24h</strong>
              <span>Avg. review time</span>
            </div>
            <div className="auth-stat">
              <strong>3</strong>
              <span>RBAC roles</span>
            </div>
          </div>
        </div>

        <div className="auth-hero-inner text-xs" style={{ color: "rgba(215, 232, 223, 0.72)", display: "flex", alignItems: "center", gap: 8 }}>
          <Users size={14} />
          Student Affairs Directorate · Main Campus Desk · Open 08:30–17:00
        </div>
      </section>

      <section className="auth-panel">
        <form className="auth-card" onSubmit={handleSubmit} key={mode}>
          <div className="stack-xs">
            <h2>{isSignup ? "Create your account" : "Sign in to campus desk"}</h2>
            <p className="text-sm text-muted">
              {isSignup
                ? "New self-registered accounts are created with Campus User permissions."
                : "Your assigned account role strictly controls which pages and data you can access."}
            </p>
          </div>

          {!isSignup && (
            <div className="stack-xs">
              <span className="field-label">Quick demo accounts</span>
              <div className="demo-role-grid">
                {demoAccounts.map((acct) => {
                  const rId = roleIdFromLabel(acct.role);
                  const Icon = ROLE_ICON[rId] || User;
                  const active = selectedEmail.toLowerCase() === acct.email.toLowerCase();
                  return (
                    <button
                      type="button"
                      key={acct.id}
                      className={`demo-role-btn ${active ? "active" : ""}`}
                      onClick={() => {
                        setSelectedEmail(acct.email);
                        setError("");
                      }}
                    >
                      <div className="demo-role-icon">
                        <Icon size={16} />
                      </div>
                      <div className="flex-1" style={{ minWidth: 0 }}>
                        <div className="row-between" style={{ gap: 6 }}>
                          <strong style={{ fontSize: 13 }}>{acct.name}</strong>
                          <Badge status={acct.status === "Active" ? undefined : "Inactive"} tone={rId === "admin" ? "info" : rId === "officer" ? "warn" : "success"}>
                            {ROLE_META[rId].shortLabel}
                          </Badge>
                        </div>
                        <div className="text-xs text-muted truncate">{acct.email}</div>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {isSignup && (
            <>
              <div className="form-grid">
                <Field label="Full name" name="fullName" icon={User} placeholder="e.g. Abebe Kebede" required />
                <Field label="Phone number" name="phoneNumber" placeholder="+251911223344" required />
              </div>
              <Field label="Department" name="dept" icon={Hash} placeholder="e.g. Software Engineering" required />
            </>
          )}

          <Field
            label="University email"
            name="email"
            type="email"
            icon={Mail}
            placeholder="name@haramaya.edu.et"
            value={isSignup ? undefined : selectedEmail}
            onChange={isSignup ? undefined : (e) => { setSelectedEmail(e.target.value); setError(""); }}
            required
          />

          <div className={isSignup ? "form-grid" : "stack-md"}>
            <Field
              label="Password"
              name="pw"
              type="password"
              icon={Lock}
              placeholder="••••••••"
              minLength={isSignup ? 8 : undefined}
              defaultValue={isSignup ? "" : "demo1234"}
              required
            />
            {isSignup && (
              <Field
                label="Confirm password"
                name="pw2"
                type="password"
                icon={Lock}
                placeholder="Re-enter password"
                required
                onChange={() => setError("")}
              />
            )}
          </div>

          {error && (
            <div className="callout warn" style={{ padding: "10px 12px", fontSize: 12.5, background: "var(--status-danger-bg)", borderColor: "rgba(201,59,59,0.25)", color: "var(--status-danger-fg)" }}>
              <AlertTriangle size={16} style={{ color: "var(--status-danger-dot)" }} />
              <span>{error}</span>
            </div>
          )}

          <div className="stack-sm">
            <Button type="submit" variant="primary" size="lg" block>
              {isSignup
                ? "Create Campus User account"
                : selectedAccount
                ? `Sign in as ${ROLE_META[selectedRoleId].label}`
                : "Sign in"}
              <ArrowRight size={16} />
            </Button>
            <Button
              type="button"
              variant="secondary"
              block
              onClick={() => {
                setError("");
                onToggleMode(isSignup ? "signin" : "signup");
              }}
            >
              {isSignup ? "Already registered? Sign in" : "New here? Create an account"}
            </Button>
          </div>
        </form>
      </section>
    </div>
  );
}
