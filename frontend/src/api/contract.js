/**
 * Exact Role & Status constants aligned 1:1 with docs/api-contract.md
 * and backend/src/LostAndFound.Api/Helpers/AppConstants.cs
 */
export const CONTRACT_ROLES = {
  CAMPUS_USER: "Campus User",
  OFFICER: "Lost & Found Officer",
  ADMIN: "System Administrator",
};

export const LOST_REPORT_STATUS = {
  OPEN: "Open",
  MATCHED: "Matched",
  RESOLVED: "Resolved",
  CANCELLED: "Cancelled",
};

export const FOUND_ITEM_STATUS = {
  PENDING_VERIFICATION: "Pending Verification",
  AVAILABLE: "Available",
  CLAIMED: "Claimed",
  RETURNED: "Returned",
  REJECTED: "Rejected",
};

export const CLAIM_STATUS = {
  PENDING: "Pending",
  APPROVED: "Approved",
  REJECTED: "Rejected",
};

export const ROLE_ID_MAP = {
  [CONTRACT_ROLES.CAMPUS_USER]: 1,
  [CONTRACT_ROLES.OFFICER]: 2,
  [CONTRACT_ROLES.ADMIN]: 3,
};

export const MAX_PHOTO_BYTES = 2 * 1024 * 1024; // 2 MB per US-03 contract
export const ALLOWED_PHOTO_TYPES = ["image/jpeg", "image/png"];
