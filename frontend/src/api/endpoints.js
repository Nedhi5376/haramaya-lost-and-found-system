/**
 * Exact endpoints matching docs/api-contract.md (US-01 through US-14).
 * Base URL is configured via VITE_API_BASE_URL (default: /api).
 */
export const API_ENDPOINTS = {
  // US-01, US-02: Auth
  AUTH_REGISTER: "/auth/register",
  AUTH_LOGIN: "/auth/login",

  // US-03, US-05: Lost Reports
  LOST_REPORTS: "/lost-reports",
  lostReportById: (id) => `/lost-reports/${id}`,
  cancelLostReport: (id) => `/lost-reports/${id}/cancel`,

  // US-04, US-06: Found Items
  FOUND_ITEMS: "/found-items",

  // US-09: Claims
  CLAIMS: "/claims",

  // US-12: Personal Activity Dashboard
  MY_ACTIVITY: "/my-activity",

  // US-07, US-08, US-10, US-11: Officer Operations
  OFFICER_PENDING_FOUND: "/officer/found-items/pending",
  verifyFoundItem: (id) => `/officer/found-items/${id}/verify`,
  rejectFoundItem: (id) => `/officer/found-items/${id}/reject`,
  suggestedMatches: (id) => `/officer/found-items/${id}/suggested-matches`,
  OFFICER_MATCHES: "/officer/matches",
  OFFICER_PENDING_CLAIMS: "/officer/claims/pending",
  approveClaim: (id) => `/officer/claims/${id}/approve`,
  rejectClaim: (id) => `/officer/claims/${id}/reject`,
  OFFICER_HANDOVERS: "/officer/handovers",

  // US-13: Admin Users & Reference Data
  ADMIN_USERS: "/admin/users",
  adminUserById: (id) => `/admin/users/${id}`,
  ADMIN_CATEGORIES: "/admin/categories",
  adminCategoryById: (id) => `/admin/categories/${id}`,
  ADMIN_LOCATIONS: "/admin/locations",
  adminLocationById: (id) => `/admin/locations/${id}`,

  // US-14: Summary Reports (Officer & System Administrator)
  REPORTS_SUMMARY: "/reports/summary",
};
