import {
  LayoutDashboard,
  Search,
  AlertCircle,
  PackagePlus,
  FileText,
  ClipboardCheck,
  Inbox,
  GitCompare,
  UserCheck,
  PackageCheck,
  Users,
  History,
} from "lucide-react";

export function getRoleMenu(roleId, counts = {}) {
  if (roleId === "officer") {
    return [
      { id: "officer", label: "Desk Overview", icon: LayoutDashboard },
      { id: "intake", label: "Found-item Intake", icon: Inbox, count: counts.awaitingIntake },
      { id: "match", label: "Match Records", icon: GitCompare, count: counts.possibleMatches },
      { id: "review", label: "Review Claims", icon: UserCheck, count: counts.pendingClaims },
      { id: "handover", label: "Record Return", icon: PackageCheck, count: counts.readyPickup },
    ];
  }
  if (roleId === "admin") {
    return [
      { id: "admin", label: "Admin Overview", icon: LayoutDashboard },
      { id: "users", label: "Manage Users", icon: Users, count: counts.userCount },
      { id: "audit", label: "Audit Log", icon: History },
    ];
  }
  return [
    { id: "home", label: "Overview", icon: LayoutDashboard },
    { id: "browse", label: "Browse Found", icon: Search, count: counts.availableItems },
    { id: "lost", label: "Report Lost", icon: AlertCircle },
    { id: "found", label: "Report Found", icon: PackagePlus },
    { id: "reports", label: "My Reports", icon: FileText },
    { id: "claims", label: "My Claims", icon: ClipboardCheck, count: counts.openClaims },
  ];
}

export const PAGE_ROLE_MAP = {
  home: "campus",
  browse: "campus",
  details: "campus",
  claim: "campus",
  sent: "campus",
  lost: "campus",
  found: "campus",
  reports: "campus",
  claims: "campus",
  officer: "officer",
  intake: "officer",
  match: "officer",
  review: "officer",
  handover: "officer",
  returned: "officer",
  admin: "admin",
  users: "admin",
  audit: "admin",
};
