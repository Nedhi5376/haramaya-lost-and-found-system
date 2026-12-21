import { useMemo, useState } from "react";
import { Edit3, Search, UserPlus } from "lucide-react";
import Card from "../../components/ui/Card";
import Field from "../../components/ui/Field";
import Badge from "../../components/ui/Badge";
import Button from "../../components/ui/Button";
import Table from "../../components/ui/Table";
import { Drawer, Modal } from "../../components/ui/Modal";
import { getInitials } from "../../utils/format";

const ROLES = ["Campus User", "Lost & Found Officer", "System Administrator"];

export default function ManageUsers({ currentUserId, users, onAddUser, onUpdateUser }) {
  const [query, setQuery] = useState("");
  const [roleFilter, setRoleFilter] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [editing, setEditing] = useState(null);
  const [addOpen, setAddOpen] = useState(false);

  const [newUser, setNewUser] = useState({
    name: "",
    email: "",
    department: "",
    role: "Campus User",
    status: "Active",
  });

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return users
      .filter((u) => !q || `${u.name} ${u.id} ${u.email} ${u.department}`.toLowerCase().includes(q))
      .filter((u) => !roleFilter || u.role === roleFilter)
      .filter((u) => !statusFilter || u.status === statusFilter);
  }, [users, query, roleFilter, statusFilter]);

  const columns = [
    {
      key: "name",
      label: "User",
      render: (u) => (
        <div className="row-nowrap">
          <div className={`avatar ${u.role === "System Administrator" ? "gold" : ""}`}>{getInitials(u.name)}</div>
          <div className="stack-xs" style={{ gap: 1 }}>
            <span className="fw-600">{u.name}</span>
            <span className="text-xs text-muted">{u.email}</span>
          </div>
        </div>
      ),
    },
    { key: "id", label: "Account ID", render: (u) => <span className="mono text-secondary">{u.id}</span> },
    { key: "department", label: "Department" },
    { key: "role", label: "Role", render: (u) => <Badge tone={u.role === "System Administrator" ? "info" : u.role === "Lost & Found Officer" ? "warn" : "neutral"}>{u.role}</Badge> },
    { key: "lastActive", label: "Last active", render: (u) => <span className="text-sm text-muted">{u.lastActive}</span> },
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
    setNewUser({ name: "", email: "", department: "", role: "Campus User", status: "Active" });
    setAddOpen(false);
  };

  return (
    <div className="stack-lg">
      <div className="page-header">
        <div className="page-header-copy">
          <h1>Manage users</h1>
          <p>Assign workspace roles, activate accounts, and maintain campus directory access.</p>
        </div>
        <Button variant="primary" onClick={() => setAddOpen(true)}>
          <UserPlus size={15} /> Add user account
        </Button>
      </div>

      <Card>
        <div className="filter-bar">
          <Field icon={Search} label="Search" placeholder="Name, ID, email, or department" value={query} onChange={(e) => setQuery(e.target.value)} />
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

      <Card pad="none">
        <Table columns={columns} rows={filtered} onRowClick={(u) => setEditing(u)} />
      </Card>

      <Drawer
        open={Boolean(editing)}
        onClose={() => setEditing(null)}
        title={editing?.name || "Edit account"}
        subtitle={editing ? `${editing.id} · ${editing.email}` : ""}
        footer={
          <Button variant="primary" onClick={() => setEditing(null)}>
            Done
          </Button>
        }
      >
        {editing && (
          <>
            <div className="row-nowrap" style={{ gap: 12 }}>
              <div className={`avatar lg ${editing.role === "System Administrator" ? "gold" : ""}`}>{getInitials(editing.name)}</div>
              <div>
                <strong>{editing.name}</strong>
                <div className="text-sm text-muted">{editing.department}</div>
              </div>
            </div>
            <Field
              label="Assigned role"
              options={ROLES}
              value={editing.role}
              disabled={editing.id === currentUserId}
              hint={editing.id === currentUserId ? "You cannot change your own active administrator role." : undefined}
              onChange={(e) => {
                if (!e.target.value || editing.id === currentUserId) return;
                onUpdateUser(editing.id, { role: e.target.value });
                setEditing({ ...editing, role: e.target.value });
              }}
            />
            <Field
              label="Account status"
              options={["Active", "Inactive"]}
              value={editing.status}
              disabled={editing.id === currentUserId}
              hint={editing.id === currentUserId ? "You cannot deactivate your own active session." : undefined}
              onChange={(e) => {
                if (!e.target.value || editing.id === currentUserId) return;
                onUpdateUser(editing.id, { status: e.target.value });
                setEditing({ ...editing, status: e.target.value });
              }}
            />
            <Field
              label="Department"
              value={editing.department}
              onChange={(e) => setEditing({ ...editing, department: e.target.value })}
              onBlur={() => onUpdateUser(editing.id, { department: editing.department })}
            />
            <p className="text-xs text-muted">Changes apply immediately and are logged in the campus audit trail.</p>
          </>
        )}
      </Drawer>

      <Modal
        open={addOpen}
        onClose={() => setAddOpen(false)}
        title="Add campus account"
        subtitle="Provision a new student, staff, officer, or administrator account."
        footer={
          <>
            <Button variant="secondary" onClick={() => setAddOpen(false)}>
              Cancel
            </Button>
            <Button variant="primary" type="submit" form="add-user-form">
              Create account
            </Button>
          </>
        }
      >
        <form id="add-user-form" className="stack-md" onSubmit={handleCreate}>
          <Field
            label="Full name"
            required
            placeholder="e.g. Mekdes Alemu"
            value={newUser.name}
            onChange={(e) => setNewUser({ ...newUser, name: e.target.value })}
          />
          <Field
            label="University email"
            type="email"
            required
            placeholder="name@haramaya.edu.et"
            value={newUser.email}
            onChange={(e) => setNewUser({ ...newUser, email: e.target.value })}
          />
          <Field
            label="Department / unit"
            placeholder="e.g. Software Engineering"
            value={newUser.department}
            onChange={(e) => setNewUser({ ...newUser, department: e.target.value })}
          />
          <div className="form-grid">
            <Field label="Role" options={ROLES} required value={newUser.role} onChange={(e) => setNewUser({ ...newUser, role: e.target.value })} />
            <Field label="Status" options={["Active", "Inactive"]} required value={newUser.status} onChange={(e) => setNewUser({ ...newUser, status: e.target.value })} />
          </div>
        </form>
      </Modal>
    </div>
  );
}
