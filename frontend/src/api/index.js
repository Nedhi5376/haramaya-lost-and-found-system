import {
  ApiError,
  USE_MOCK_API,
  getAuthToken,
  setAuthToken,
  setUnauthorizedHandler,
} from "./apiClient";
import { authApi } from "./modules/auth.api";
import { lostReportsApi } from "./modules/lostReports.api";
import { foundItemsApi } from "./modules/foundItems.api";
import { claimsApi } from "./modules/claims.api";
import { activityApi } from "./modules/activity.api";
import { officerApi } from "./modules/officer.api";
import { adminApi } from "./modules/admin.api";
import { reportsApi } from "./modules/reports.api";

/**
 * Contract-aligned API service layer (US-01 – US-14).
 * When VITE_USE_MOCK_API=false, calls go directly to the ASP.NET Core Web API.
 * When VITE_USE_MOCK_API=true, the app uses the local StoreContext mock engine.
 */
export const apiService = {
  isMockMode: USE_MOCK_API,
  ...authApi,
  ...lostReportsApi,
  ...foundItemsApi,
  ...claimsApi,
  ...activityApi,
  ...officerApi,
  ...adminApi,
  ...reportsApi,
};

export {
  ApiError,
  USE_MOCK_API,
  getAuthToken,
  setAuthToken,
  setUnauthorizedHandler,
  authApi,
  lostReportsApi,
  foundItemsApi,
  claimsApi,
  activityApi,
  officerApi,
  adminApi,
  reportsApi,
};
