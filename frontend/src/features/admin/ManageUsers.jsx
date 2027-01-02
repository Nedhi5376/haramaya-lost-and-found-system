import { useCallback, useEffect, useMemo, useState } from "react";
import { Edit3, Search, UserPlus } from "lucide-react";
import { adminApi } from "@/api";
import { Badge, Button, Card, Field, Table } from "@/components/ui";
import { ENV } from "@/config/env";
import { CONTRACT_ROLES, ROLE_ID_MAP } from "@/constants";
import { useDisclosure } from "@/hooks";
import { formatDisplayDate } from "@/utils/date";
import { getInitials } from "@/utils/id";
import EditUserDrawer from "./components/EditUserDrawer";
import AddUserModal from "./components/AddUserModal";

const ROLES = [
  CONTRACT_ROLES.CAMPUS_USER,
  CONTRACT_ROLES.OFFICER,
  CONTRACT_ROLES.ADMIN,
];
const EMPTY_USER = { name: "", email: "", department: "", role: CONTRACT_ROLES.CAMPUS_USER, status: "Active" };

function normalizeApiUser(u) {
  const roleName = u.roleName || u.role || CONTRACT_ROLES.CAMPUS_USER;
  const isActive = u.isActive !== undefined ? Boolean(u.isActive) : u.status === "Active";
  return {
    id: u.userId ?? u.id,
    userId: u.userId ?? u.id,
    name: u.fullName || u.name || "",
    email: u.email || "",
    phoneNumber: u.phoneNumber || "",
    roleId: u.roleId ?? ROLE_ID_MAP[roleName] ?? 1,
    role: roleName,
    isActive,
    status: isActive ? "Active" : "Inactive",
    createdAt: u.createdAt || "",
    lastActive: u.createdAt ? formatDisplayDate(u.createdAt.slice(0, 10)) : u.lastActive || "—",
    department: u.department || "",
  };
}

export default function ManageUsers({
  currentUserId,
  users: mockUsers = [],
  onAddUser,
  onUpdateUser,
  onNotify,
}) {
  const isMock = ENV.USE_MOCK_API;
  const [liveUsers, setLiveUsers] = useState([]);
  const [loading, setLoading] = useState(!isMock);
  const [loadError, setLoadError] = useState("");
  const [query, setQuery] = useState("");
  const [roleFilter, setRoleFilter] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [editing, setEditing] = useState(null);
  const addModal = useDisclosure(false);
  const [newUser, setNewUser] = useState(EMPTY_USER);

  const loadUsers = useCallback(async () => {
    if (isMock) return;
    setLoading(true);
    setLoadError("");
    try {
      const res = await adminApi.getUsers();
      const list = Array.isArray(res?.data) ? res.data : res?.data?.items || [];
      setLiveUsers(list.map(normalizeApiUser));
    } catch (err) {
      setLoadError(err?.message || "Failed to load users.");
    } finally {
      setLoading(false);
    }
  }, [isMock]);

  useEffect(() => {
    loadUsers();
  }, [loadUsers]);

  const users = isMock ? mockUsers : liveUsers;

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return users
      .filter((u) => !q || `${u.name} ${u.id} ${u.email} ${u.phoneNumber || ""} ${u.department || ""}`.toLowerCase().includes(q))
      .filter((u) => !roleFilter || u.role === roleFilter)
      .filter((u) => !statusFilter || u.status === statusFilter);
  }, [users, query, roleFilter, statusFilter]);

  const handleUpdateUser = async (userId, patch) => {
    if (isMock) {
      onUpdateUser(userId, patch);
      return { success: true };
    }
    const target = liveUsers.find((u) => String(u.id) === String(userId));
    const nextRole = patch.role ?? target?.role ?? CONTRACT_ROLES.CAMPUS_USER;
    const nextIsActive =
      patch.status !== undefined ? patch.status === "Active" : target?.isActive ?? true;

    const res = await adminApi.updateUser(userId, {
      roleId: ROLE_ID_MAP[nextRole] ?? 1,
      isActive: nextIsActive,
    });
    const updated = normalizeApiUser(res?.data || { ...target, roleName: nextRole, isActive: nextIsActive });
    setLiveUsers((prev) => prev.map((u) => (String(u.id) === String(userId) ? updated : u)));
    if (onNotify) {
      onNotify(`Updated ${updated.name}`, `${updated.role} · ${updated.status}`);
    }
    return { success: true, user: updated };
  };

  const columns = [
    {
      key: "name",
      label: "User",
      render: (u) => (
        <div className="row-nowrap">
          <div className={`avatar ${u.role === CONTRACT_ROLES.ADMIN ? "gold" : ""}`}>{getInitials(u.name)}</div>
          <div className="stack-xs" style={{ gap: 1 }}>
            <span className="fw-600">{u.name}</span>
            <span className="text-xs text-muted">{u.email}</span>
          </div>
        </div>
      ),
    },
    { key: "id", label: "Account ID", render: (u) => <span className="mono text-secondary">{u.id}</span> },
    {
      key: isMock ? "department" : "phoneNumber",
      label: isMock ? "Department" : "Phone",
      render: (u) => <span className="text-sm">{(isMock ? u.department : u.phoneNumber) || "—"}</span>,
    },
    {
      key: "role",
      label: "Role",
      render: (u) => (
        <Badge tone={u.role === CONTRACT_ROLES.ADMIN ? "info" : u.role === CONTRACT_ROLES.OFFICER ? "warn" : "neutral"}>
          {u.role}
        </Badge>
      ),
    },
    {
      key: "lastActive",
      label: isMock ? "Last active" : "Created",
      render: (u) => <span className="text-sm text-muted">{u.lastActive}</span>,
    },
    { key: "status", label: "Status", render: (u) => <Badge status={u.status} /> },
    {
      key: "edit",
      label: "",
      align: "right",
      render: (u) => (
        <Button
          size="sm"
          variant="ghost"
          onClick={(e) => {
            e.stopPropagation();
            setEditing(u);
          }}
        >
          <Edit3 size={14} /> Edit
        </Button>
      ),
    },
  ];

  const handleCreate = (e) => {
    e.preventDefault();
    onAddUser(newUser);
    setNewUser(EMPTY_USER);
    addModal.close();
  };

  return (
    <div className="stack-lg">
      <div className="page-header">
        <div className="page-header-copy">
          <h1>Manage users</h1>
          <p>Assign workspace roles, activate accounts, and maintain campus directory access.</p>
        </div>
        <div className="row">
          {!isMock && (
            <Button variant="secondary" onClick={loadUsers} disabled={loading}>
              {loading ? "Refreshing..." : "Refresh"}
            </Button>
          )}
          {isMock && (
            <Button variant="primary" onClick={addModal.open}>
              <UserPlus size={15} /> Add user account
            </Button>
          )}
        </div>
      </div>

      {loadError && (
        <div className="callout warn" role="alert">
          {loadError}
        </div>
      )}

      <Card>
        <div className="filter-bar">
          <Field
            icon={Search}
            label="Search"
            placeholder={isMock ? "Name, ID, email, or department" : "Name, ID, email, or phone"}
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
          <Field label="Role" options={ROLES} placeholder="All roles" value={roleFilter} onChange={(e) => setRoleFilter(e.target.value)} />
          <Field label="Status" options={["Active", "Inactive"]} placeholder="All statuses" value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} />
          <Button
            variant="secondary"
            style={{ height: 40 }}
            onClick={() => {
              setQuery("");
              setRoleFilter("");
              setStatusFilter("");
            }}
          >
            Clear
          </Button>
        </div>
      </Card>

      {loading && users.length === 0 ? (
        <Card pad="lg">
          <p className="text-sm text-muted">Loading users...</p>
        </Card>
      ) : (
        <Card pad="none">
          <Table columns={columns} rows={filtered} onRowClick={(u) => setEditing(u)} />
        </Card>
      )}

      <EditUserDrawer
        editing={editing}
        currentUserId={currentUserId}
        roles={ROLES}
        onClose={() => setEditing(null)}
        onChange={setEditing}
        onUpdateUser={handleUpdateUser}
      />

      {isMock && (
        <AddUserModal
          open={addModal.isOpen}
          roles={ROLES}
          newUser={newUser}
          onChange={setNewUser}
          onClose={addModal.close}
          onSubmit={handleCreate}
        />
      )}
    </div>
  );
}
