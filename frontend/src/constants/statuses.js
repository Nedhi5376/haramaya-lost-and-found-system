/**
 * Exact Status constants and UI badge tone mappings aligned with docs/api-contract.md.
 */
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

export const STATUS_TONE = {
  Open: "warn",
  Matched: "info",
  Resolved: "success",
  Cancelled: "neutral",
  Pending: "warn",
  Available: "success",
  Published: "success",
  Returned: "success",
  Approved: "success",
  "Ready for pickup": "info",
  Active: "success",
  Recorded: "success",
  Linked: "success",
  "Under review": "warn",
  Searching: "warn",
  "Pending Verification": "warn",
  "Possible match": "info",
  "More evidence needed": "warn",
  Rejected: "danger",
  Blocked: "danger",
  Dismissed: "neutral",
  Inactive: "neutral",
  Claimed: "info",
};
