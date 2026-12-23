export const CATEGORIES = [
  "Electronics",
  "ID & documents",
  "Keys",
  "Bags & accessories",
  "Personal items",
];

export const LOCATIONS = [
  "Central Library",
  "Main Gate",
  "Student Cafeteria",
  "ICT Building",
  "Engineering Block",
  "Administration Building",
  "Science Complex",
  "Sport Field",
];

export const STORAGE_SLOTS = [
  "Cabinet A · Tray 1",
  "Cabinet A · Tray 2",
  "Cabinet A · Tray 3",
  "Cabinet B · Shelf 1",
  "Cabinet B · Shelf 2",
  "Cabinet C · Locker 4",
  "Safe Vault · Drawer 1",
];

export const DEMO_USER_IDS = ["U-0149", "U-0007", "U-0002", "U-0153", "U-0011", "U-0164"];
export const QUICK_DEMO_USER_IDS = ["U-0149", "U-0007", "U-0002"];

export const ROLE_META = {
  campus: {
    id: "campus",
    label: "Campus User",
    shortLabel: "Campus",
    defaultPage: "home",
    defaultUserId: "U-0149",
    description: "Report lost or found items & track claims",
  },
  officer: {
    id: "officer",
    label: "Lost & Found Officer",
    shortLabel: "Officer",
    defaultPage: "officer",
    defaultUserId: "U-0007",
    description: "Intake items, link matches & verify returns",
  },
  admin: {
    id: "admin",
    label: "System Administrator",
    shortLabel: "Admin",
    defaultPage: "admin",
    defaultUserId: "U-0002",
    description: "Manage campus accounts, reference data & audit logs",
  },
};

export const STATUS_TONE = {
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

export const CLAIM_STEPS = [
  { key: "submitted", label: "Submitted", sub: "Claim filed" },
  { key: "review", label: "Under review", sub: "Officer check" },
  { key: "decision", label: "Decision", sub: "Approval / note" },
  { key: "pickup", label: "Pickup", sub: "Handover complete" },
];
