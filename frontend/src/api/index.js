import { apiRequest, setAuthToken, USE_MOCK_API } from "./apiClient";
import { API_ENDPOINTS } from "./endpoints";

/**
 * Contract-aligned API service layer (US-01 – US-14).
 * When VITE_USE_MOCK_API=false, calls go directly to the ASP.NET Core Web API.
 * When VITE_USE_MOCK_API=true, the app uses the local StoreContext mock engine.
 */
export const apiService = {
  isMockMode: USE_MOCK_API,

  // US-01: Register
  register: (payload) => apiRequest(API_ENDPOINTS.AUTH_REGISTER, { method: "POST", body: payload }),

  // US-02: Login
  async login(payload) {
    const res = await apiRequest(API_ENDPOINTS.AUTH_LOGIN, { method: "POST", body: payload });
    if (res?.data?.token) setAuthToken(res.data.token);
    return res;
  },
  logout: () => setAuthToken(null),

  // US-03 & US-05: Lost Reports
  createLostReport: (formData) =>
    apiRequest(API_ENDPOINTS.LOST_REPORTS, { method: "POST", body: formData, isFormData: true }),
  updateLostReport: (id, payload) =>
    apiRequest(API_ENDPOINTS.lostReportById(id), { method: "PUT", body: payload }),
  cancelLostReport: (id) =>
    apiRequest(API_ENDPOINTS.cancelLostReport(id), { method: "PATCH" }),

  // US-04 & US-06: Found Items
  createFoundItem: (payload) => apiRequest(API_ENDPOINTS.FOUND_ITEMS, { method: "POST", body: payload }),
  searchFoundItems: (query) => apiRequest(API_ENDPOINTS.FOUND_ITEMS, { query }),

  // US-09: Claims
  submitClaim: (payload) => apiRequest(API_ENDPOINTS.CLAIMS, { method: "POST", body: payload }),

  // US-12: Personal Activity
  getMyActivity: () => apiRequest(API_ENDPOINTS.MY_ACTIVITY),

  // US-07: Verify Found Item
  getPendingFoundItems: () => apiRequest(API_ENDPOINTS.OFFICER_PENDING_FOUND),
  verifyFoundItem: (id, storageBinCode) =>
    apiRequest(API_ENDPOINTS.verifyFoundItem(id), { method: "PATCH", body: { storageBinCode } }),
  rejectFoundItem: (id, rejectionNote) =>
    apiRequest(API_ENDPOINTS.rejectFoundItem(id), { method: "PATCH", body: { rejectionNote } }),

  // US-08: Matching
  getSuggestedMatches: (foundItemId) => apiRequest(API_ENDPOINTS.suggestedMatches(foundItemId)),
  confirmMatch: (lostReportId, foundItemId) =>
    apiRequest(API_ENDPOINTS.OFFICER_MATCHES, { method: "POST", body: { lostReportId, foundItemId } }),

  // US-10: Review Claims
  getPendingClaims: () => apiRequest(API_ENDPOINTS.OFFICER_PENDING_CLAIMS),
  approveClaim: (id) => apiRequest(API_ENDPOINTS.approveClaim(id), { method: "PATCH" }),
  rejectClaim: (id, rejectionReason) =>
    apiRequest(API_ENDPOINTS.rejectClaim(id), { method: "PATCH", body: { rejectionReason } }),

  // US-11: Handover
  recordHandover: (payload) => apiRequest(API_ENDPOINTS.OFFICER_HANDOVERS, { method: "POST", body: payload }),

  // US-13: Admin Users, Categories & Locations
  getUsers: () => apiRequest(API_ENDPOINTS.ADMIN_USERS),
  updateUser: (id, payload) => apiRequest(API_ENDPOINTS.adminUserById(id), { method: "PATCH", body: payload }),
  getCategories: () => apiRequest(API_ENDPOINTS.ADMIN_CATEGORIES),
  createCategory: (name) => apiRequest(API_ENDPOINTS.ADMIN_CATEGORIES, { method: "POST", body: { name } }),
  updateCategory: (id, payload) => apiRequest(API_ENDPOINTS.adminCategoryById(id), { method: "PUT", body: payload }),
  deleteCategory: (id) => apiRequest(API_ENDPOINTS.adminCategoryById(id), { method: "DELETE" }),
  getLocations: () => apiRequest(API_ENDPOINTS.ADMIN_LOCATIONS),
  createLocation: (name) => apiRequest(API_ENDPOINTS.ADMIN_LOCATIONS, { method: "POST", body: { name } }),
  updateLocation: (id, payload) => apiRequest(API_ENDPOINTS.adminLocationById(id), { method: "PUT", body: payload }),
  deleteLocation: (id) => apiRequest(API_ENDPOINTS.adminLocationById(id), { method: "DELETE" }),

  // US-14: Summary Reports
  getSummaryReport: (startDate, endDate) =>
    apiRequest(API_ENDPOINTS.REPORTS_SUMMARY, { query: { startDate, endDate } }),
};
