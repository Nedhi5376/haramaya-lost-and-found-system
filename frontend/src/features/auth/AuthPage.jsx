import { useState } from "react";
import { AlertTriangle, ArrowRight, Hash, Lock, Mail, User } from "lucide-react";
import { Button, Field } from "@/components/ui";
import { ENV } from "@/config/env";
import { QUICK_DEMO_USER_IDS, ROLE_META } from "@/constants";
import { roleIdFromLabel } from "@/utils/rbac";
import AuthHero from "./components/AuthHero";
import DemoAccountPicker from "./components/DemoAccountPicker";

function getFieldError(fieldErrors, ...keys) {
  if (!fieldErrors) return "";
  for (const key of keys) {
    const val = fieldErrors[key] || fieldErrors[key.toLowerCase()];
    if (Array.isArray(val) && val.length > 0) return val[0];
    if (typeof val === "string" && val) return val;
  }
  return "";
}

export default function AuthPage({
  mode = "signin",
  users = [],
  sessionMessage = "",
  onToggleMode,
  onSignIn,
  onSignUp,
}) {
  const isSignup = mode === "signup";
  const isMock = ENV.USE_MOCK_API;
  const demoAccounts = QUICK_DEMO_USER_IDS.map((id) => users.find((u) => u.id === id)).filter(Boolean);

  const [selectedEmail, setSelectedEmail] = useState(
    isMock ? demoAccounts[0]?.email || "yihune.baley@haramaya.edu.et" : ""
  );
  const [error, setError] = useState("");
  const [fieldErrors, setFieldErrors] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  const selectedAccount = isMock
    ? users.find((u) => u.email.toLowerCase() === selectedEmail.trim().toLowerCase())
    : null;
  const selectedRoleId = selectedAccount ? roleIdFromLabel(selectedAccount.role) : "campus";

  const clearErrors = () => {
    if (error) setError("");
    if (fieldErrors) setFieldErrors(null);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    clearErrors();
    const f = e.target.elements;

    if (isSignup) {
      if (f.pw.value !== f.pw2.value) {
        setFieldErrors({ confirmPassword: ["Passwords do not match. Please re-enter to confirm."] });
        setError("Passwords do not match. Please re-enter to confirm.");
        return;
      }
      setSubmitting(true);
      try {
        const res = await onSignUp({
          fullName: f.fullName.value.trim(),
          email: f.email.value.trim(),
          phoneNumber: f.phoneNumber?.value.trim() || "",
          password: f.pw.value,
          department: f.dept?.value.trim() || "",
        });
        if (res?.error) {
          setError(res.error);
          setFieldErrors(res.errors || null);
        }
      } catch (err) {
        setError(err?.message || "Registration failed.");
        setFieldErrors(err?.errors || null);
      } finally {
        setSubmitting(false);
      }
      return;
    }

    const email = f.email.value.trim();
    const password = f.pw.value;
    setSubmitting(true);
    try {
      const res = await onSignIn({ email, password });
      if (res?.error) {
        setError(res.error);
        setFieldErrors(res.errors || null);
      }
    } catch (err) {
      setError(err?.message || "Sign in failed.");
      setFieldErrors(err?.errors || null);
    } finally {
      setSubmitting(false);
    }
  };

  const displayedError = error || sessionMessage;

  return (
    <div className="auth-shell">
      <AuthHero />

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

          {!isSignup && isMock && (
            <DemoAccountPicker
              demoAccounts={demoAccounts}
              selectedEmail={selectedEmail}
              onSelect={(email) => {
                setSelectedEmail(email);
                clearErrors();
              }}
            />
          )}

          {isSignup && (
            <>
              <div className="form-grid">
                <Field
                  label="Full name"
                  name="fullName"
                  icon={User}
                  placeholder="e.g. Abebe Kebede"
                  error={getFieldError(fieldErrors, "fullName", "FullName")}
                  onChange={clearErrors}
                  required
                />
                <Field
                  label="Phone number"
                  name="phoneNumber"
                  placeholder="+251911223344"
                  error={getFieldError(fieldErrors, "phoneNumber", "PhoneNumber")}
                  onChange={clearErrors}
                  required
                />
              </div>
              {isMock && (
                <Field
                  label="Department"
                  name="dept"
                  icon={Hash}
                  placeholder="e.g. Software Engineering"
                />
              )}
            </>
          )}

          <Field
            label="University email"
            name="email"
            type="email"
            icon={Mail}
            placeholder="name@haramaya.edu.et"
            value={isSignup || !isMock ? undefined : selectedEmail}
            error={getFieldError(fieldErrors, "email", "Email")}
            onChange={(e) => {
              if (!isSignup && isMock) setSelectedEmail(e.target.value);
              clearErrors();
            }}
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
              defaultValue={!isSignup && isMock ? "demo1234" : ""}
              error={getFieldError(fieldErrors, "password", "Password")}
              onChange={clearErrors}
              required
            />
            {isSignup && (
              <Field
                label="Confirm password"
                name="pw2"
                type="password"
                icon={Lock}
                placeholder="Re-enter password"
                error={getFieldError(fieldErrors, "confirmPassword")}
                onChange={clearErrors}
                required
              />
            )}
          </div>

          {displayedError && (
            <div
              className="callout warn"
              role="alert"
              style={{
                padding: "10px 12px",
                fontSize: 12.5,
                background: "var(--status-danger-bg)",
                borderColor: "rgba(201,59,59,0.25)",
                color: "var(--status-danger-fg)",
              }}
            >
              <AlertTriangle size={16} style={{ color: "var(--status-danger-dot)" }} />
              <span>{displayedError}</span>
            </div>
          )}

          <div className="stack-sm">
            <Button type="submit" variant="primary" size="lg" block disabled={submitting}>
              {submitting
                ? isSignup
                  ? "Creating account..."
                  : "Signing in..."
                : isSignup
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
              disabled={submitting}
              onClick={() => {
                clearErrors();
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
