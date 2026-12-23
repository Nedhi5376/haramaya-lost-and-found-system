export const ROLES = {
  CAMPUS: "campus",
  OFFICER: "officer",
  ADMIN: "admin",
};

export const ROLE_LABEL_TO_ID = {
  "Campus User": ROLES.CAMPUS,
  "Lost & Found Officer": ROLES.OFFICER,
  "System Administrator": ROLES.ADMIN,
  Administrator: ROLES.ADMIN,
};

export const PERMISSIONS = {
  VIEW_CATALOG: "catalog:view",
  REPORT_ITEM: "report:create",
  VIEW_OWN_REPORTS: "report:view_own",
  SUBMIT_CLAIM: "claim:create",
  VIEW_OWN_CLAIMS: "claim:view_own",

  VIEW_DESK_QUEUE: "desk:view_queue",
  MANAGE_INTAKE: "desk:intake",
  REVIEW_MATCHES: "desk:match",
  REVIEW_CLAIMS: "desk:review_claim",
  RECORD_HANDOVER: "desk:handover",

  VIEW_ADMIN_OVERVIEW: "admin:overview",
  MANAGE_USERS: "admin:users",
  VIEW_AUDIT_LOG: "admin:audit",
  EXPORT_AUDIT: "admin:export_audit",
};

export const ROLE_PERMISSIONS = {
  [ROLES.CAMPUS]: [
    PERMISSIONS.VIEW_CATALOG,
    PERMISSIONS.REPORT_ITEM,
    PERMISSIONS.VIEW_OWN_REPORTS,
    PERMISSIONS.SUBMIT_CLAIM,
    PERMISSIONS.VIEW_OWN_CLAIMS,
  ],
  [ROLES.OFFICER]: [
    PERMISSIONS.VIEW_DESK_QUEUE,
    PERMISSIONS.MANAGE_INTAKE,
    PERMISSIONS.REVIEW_MATCHES,
    PERMISSIONS.REVIEW_CLAIMS,
    PERMISSIONS.RECORD_HANDOVER,
  ],
  [ROLES.ADMIN]: [
    PERMISSIONS.VIEW_ADMIN_OVERVIEW,
    PERMISSIONS.MANAGE_USERS,
    PERMISSIONS.VIEW_AUDIT_LOG,
    PERMISSIONS.EXPORT_AUDIT,
  ],
};

export const PAGE_PERMISSIONS = {
  home: PERMISSIONS.VIEW_CATALOG,
  browse: PERMISSIONS.VIEW_CATALOG,
  details: PERMISSIONS.VIEW_CATALOG,
  claim: PERMISSIONS.SUBMIT_CLAIM,
  sent: PERMISSIONS.VIEW_OWN_CLAIMS,
  lost: PERMISSIONS.REPORT_ITEM,
  found: PERMISSIONS.REPORT_ITEM,
  reports: PERMISSIONS.VIEW_OWN_REPORTS,
  claims: PERMISSIONS.VIEW_OWN_CLAIMS,

  officer: PERMISSIONS.VIEW_DESK_QUEUE,
  intake: PERMISSIONS.MANAGE_INTAKE,
  match: PERMISSIONS.REVIEW_MATCHES,
  review: PERMISSIONS.REVIEW_CLAIMS,
  handover: PERMISSIONS.RECORD_HANDOVER,
  returned: PERMISSIONS.RECORD_HANDOVER,

  admin: PERMISSIONS.VIEW_ADMIN_OVERVIEW,
  users: PERMISSIONS.MANAGE_USERS,
  audit: PERMISSIONS.VIEW_AUDIT_LOG,
};

/**
 * Resolves a display role label (e.g. "Lost & Found Officer") to its internal role ID.
 * Falls back to `ROLES.CAMPUS` when the label is unrecognized.
 *
 * @param {string} roleLabel - Human-readable role label.
 * @returns {string} Internal role key (`"campus"`, `"officer"`, or `"admin"`).
 */
export function roleIdFromLabel(roleLabel) {
  return ROLE_LABEL_TO_ID[roleLabel] || ROLES.CAMPUS;
}

/**
 * Checks whether a role ID holds a specific permission token.
 *
 * @param {string} roleId - Internal role key.
 * @param {string} permission - Permission constant from `PERMISSIONS`.
 * @returns {boolean} True when authorized.
 */
export function hasPermission(roleId, permission) {
  if (!roleId || !permission) return false;
  return (ROLE_PERMISSIONS[roleId] || []).includes(permission);
}

/**
 * Checks whether a role ID is allowed to navigate to a page identifier.
 *
 * @param {string} roleId - Internal role key.
 * @param {string} pageId - Route/page identifier from `PAGE_PERMISSIONS`.
 * @returns {boolean} True when access is permitted.
 */
export function canAccessPage(roleId, pageId) {
  const required = PAGE_PERMISSIONS[pageId];
  if (!required) return false;
  return hasPermission(roleId, required);
}
