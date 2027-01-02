import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { ENV } from "@/config/env";
import { authApi, getAuthToken, setAuthToken, setUnauthorizedHandler } from "@/api";
import { roleIdFromLabel } from "@/utils/rbac";
import { useStore } from "./StoreContext";

const SESSION_KEY = "hu-lf-session";
const AuthContext = createContext(null);

function normalizeApiUser(apiUser) {
  if (!apiUser) return null;
  const roleName = apiUser.roleName || apiUser.role || "Campus User";
  const fullName = apiUser.fullName || apiUser.name || "";
  const id = apiUser.userId ?? apiUser.id;
  return {
    id,
    userId: id,
    name: fullName,
    fullName,
    email: apiUser.email || "",
    role: roleName,
    roleName,
    status: apiUser.isActive === false ? "Inactive" : "Active",
  };
}

function readStoredSession() {
  try {
    const raw = localStorage.getItem(SESSION_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (parsed?.expiresAt && Date.now() >= new Date(parsed.expiresAt).getTime()) {
      localStorage.removeItem(SESSION_KEY);
      setAuthToken(null);
      return null;
    }
    if (!ENV.USE_MOCK_API && !getAuthToken()) {
      localStorage.removeItem(SESSION_KEY);
      return null;
    }
    return parsed?.user || null;
  } catch {
    return null;
  }
}

function writeStoredSession(user, expiresAt = null) {
  try {
    if (!user) {
      localStorage.removeItem(SESSION_KEY);
      return;
    }
    localStorage.setItem(SESSION_KEY, JSON.stringify({ user, expiresAt }));
  } catch {
    // ignore storage errors
  }
}

/**
 * Manages the active authenticated session separately from domain inventory data.
 * Supports both live JWT authentication (US-01/US-02) and local mock mode.
 */
export function AuthProvider({ children }) {
  const { users, registerAccount } = useStore();
  const [authMode, setAuthMode] = useState("signin");
  const [sessionUser, setSessionUser] = useState(() => readStoredSession());
  const [sessionExpiredMessage, setSessionExpiredMessage] = useState("");

  const activeUser = useMemo(() => {
    if (!sessionUser) return null;
    if (ENV.USE_MOCK_API) {
      return users.find((u) => u.id === sessionUser.id) || sessionUser;
    }
    return sessionUser;
  }, [sessionUser, users]);

  const activeRole = activeUser ? roleIdFromLabel(activeUser.role) : null;

  const signOut = useCallback((expiredMsg = "") => {
    authApi.logout();
    writeStoredSession(null);
    setSessionUser(null);
    setAuthMode("signin");
    if (expiredMsg) setSessionExpiredMessage(expiredMsg);
  }, []);

  useEffect(() => {
    setUnauthorizedHandler((msg) => {
      signOut(msg);
    });
    return () => setUnauthorizedHandler(null);
  }, [signOut]);

  const signIn = useCallback(
    async (credentialsOrUser) => {
      setSessionExpiredMessage("");
      if (!ENV.USE_MOCK_API) {
        const res = await authApi.login({
          email: credentialsOrUser.email,
          password: credentialsOrUser.password,
        });
        const normalized = normalizeApiUser(res?.data?.user);
        const expiresAt = res?.data?.expiresAt || null;
        writeStoredSession(normalized, expiresAt);
        setSessionUser(normalized);
        return { user: normalized, roleId: roleIdFromLabel(normalized.role) };
      }

      const email = String(credentialsOrUser?.email || "").trim().toLowerCase();
      const matched =
        users.find((u) => u.id === credentialsOrUser?.id) ||
        users.find((u) => u.email.toLowerCase() === email);

      if (!matched) {
        return { error: "Invalid email or password." };
      }
      if (matched.status !== "Active") {
        return { error: `This account (${matched.id}) is currently inactive. Contact an administrator to reactivate access.` };
      }
      writeStoredSession(matched, null);
      setSessionUser(matched);
      return { user: matched, roleId: roleIdFromLabel(matched.role) };
    },
    [users]
  );

  const signUp = useCallback(
    async (payload) => {
      setSessionExpiredMessage("");
      if (!ENV.USE_MOCK_API) {
        const regRes = await authApi.register({
          fullName: payload.fullName,
          email: payload.email,
          phoneNumber: payload.phoneNumber,
          password: payload.password,
        });
        // Automatically sign in after successful registration to obtain a JWT
        const loginRes = await authApi.login({
          email: payload.email,
          password: payload.password,
        });
        const normalized = normalizeApiUser(loginRes?.data?.user || regRes?.data);
        const expiresAt = loginRes?.data?.expiresAt || null;
        writeStoredSession(normalized, expiresAt);
        setSessionUser(normalized);
        return { user: normalized, roleId: roleIdFromLabel(normalized.role) };
      }

      const { user, duplicate } = registerAccount({
        name: payload.fullName,
        email: payload.email,
        phoneNumber: payload.phoneNumber,
        department: payload.department || "Student · Campus",
        role: "Campus User",
      });
      if (duplicate) {
        return {
          error: "Email is already registered.",
          errors: { email: ["Email is already registered."] },
        };
      }
      if (user) {
        writeStoredSession(user, null);
        setSessionUser(user);
      }
      return { user, roleId: "campus" };
    },
    [registerAccount]
  );

  const value = useMemo(
    () => ({
      authMode,
      setAuthMode,
      sessionUserId: activeUser?.id || null,
      activeUser,
      activeRole,
      sessionExpiredMessage,
      clearSessionExpiredMessage: () => setSessionExpiredMessage(""),
      signIn,
      signUp,
      signOut,
    }),
    [authMode, activeUser, activeRole, sessionExpiredMessage, signIn, signUp, signOut]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within AuthProvider");
  return ctx;
}
