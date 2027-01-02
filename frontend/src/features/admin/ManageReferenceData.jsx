import { useCallback, useEffect, useMemo, useState } from "react";
import { Edit3, MapPin, Plus, Power, Search, Tags, Trash2 } from "lucide-react";
import { adminApi } from "@/api";
import { Badge, Button, Card, EmptyState, Field, Table } from "@/components/ui";
import { ENV } from "@/config/env";
import { useDisclosure } from "@/hooks";
import ReferenceDataModal from "./components/ReferenceDataModal";

function normalizeRefEntry(entry, type) {
  const id =
    type === "categories"
      ? entry.categoryId ?? entry.id
      : entry.locationId ?? entry.id;
  return {
    id,
    name: entry.name || "",
    isActive: entry.isActive !== undefined ? Boolean(entry.isActive) : true,
  };
}

const TABS = [
  { id: "categories", label: "Categories", singular: "category", icon: Tags, placeholder: "e.g. Lab Equipment" },
  { id: "locations", label: "Campus Locations", singular: "location", icon: MapPin, placeholder: "e.g. Main Library" },
];

export default function ManageReferenceData({
  categories: mockCategories = [],
  locations: mockLocations = [],
  items = [],
  reports = [],
  onAddCategory,
  onUpdateCategory,
  onDeleteCategory,
  onAddLocation,
  onUpdateLocation,
  onDeleteLocation,
  onNotify,
}) {
  const isMock = ENV.USE_MOCK_API;
  const [liveCategories, setLiveCategories] = useState([]);
  const [liveLocations, setLiveLocations] = useState([]);
  const [loading, setLoading] = useState(!isMock);
  const [activeTab, setActiveTab] = useState("categories");
  const [query, setQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [error, setError] = useState("");

  const loadReferenceData = useCallback(async () => {
    if (isMock) return;
    setLoading(true);
    setError("");
    try {
      const [catRes, locRes] = await Promise.all([
        adminApi.getCategories(),
        adminApi.getLocations(),
      ]);
      const cats = Array.isArray(catRes?.data) ? catRes.data : catRes?.data?.items || [];
      const locs = Array.isArray(locRes?.data) ? locRes.data : locRes?.data?.items || [];
      setLiveCategories(cats.map((c) => normalizeRefEntry(c, "categories")));
      setLiveLocations(locs.map((l) => normalizeRefEntry(l, "locations")));
    } catch (err) {
      setError(err?.message || "Failed to load categories and locations.");
    } finally {
      setLoading(false);
    }
  }, [isMock]);

  useEffect(() => {
    loadReferenceData();
  }, [loadReferenceData]);

  const categories = isMock ? mockCategories : liveCategories;
  const locations = isMock ? mockLocations : liveLocations;

  const addModal = useDisclosure(false);
  const [newName, setNewName] = useState("");
  const [editing, setEditing] = useState(null);
  const [editName, setEditName] = useState("");
  const [editActive, setEditActive] = useState(true);
  const [modalError, setModalError] = useState("");

  const isCategory = activeTab === "categories";
  const tabMeta = TABS.find((t) => t.id === activeTab);
  const entries = isCategory ? categories : locations;
  const nameLabel = `${isCategory ? "Category" : "Location"} name`;
  const maxLength = isCategory ? 100 : 120;

  const usageCountMap = useMemo(() => {
    const counts = new Map();
    const bump = (name) => {
      if (!name) return;
      counts.set(name, (counts.get(name) || 0) + 1);
    };
    items.forEach((it) => bump(isCategory ? it.category : it.location));
    reports.forEach((rep) => bump(isCategory ? rep.category : rep.location));
    return counts;
  }, [items, reports, isCategory]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return entries
      .filter((entry) => !q || `${entry.id} ${entry.name}`.toLowerCase().includes(q))
      .filter(
        (entry) =>
          !statusFilter ||
          (statusFilter === "Active" ? entry.isActive : !entry.isActive)
      );
  }, [entries, query, statusFilter]);

  const activeCount = entries.filter((e) => e.isActive).length;
  const inactiveCount = entries.length - activeCount;

  const switchTab = (tabId) => {
    setActiveTab(tabId);
    setQuery("");
    setStatusFilter("");
    setError("");
    setModalError("");
  };

  const handleCreate = async (e) => {
    e.preventDefault();
    if (isMock) {
      const handler = isCategory ? onAddCategory : onAddLocation;
      const res = handler(newName);
      if (res?.success === false) {
        setModalError(res.message);
        return;
      }
      setNewName("");
      setModalError("");
      addModal.close();
      return;
    }

    try {
      const res = isCategory
        ? await adminApi.createCategory(newName.trim())
        : await adminApi.createLocation(newName.trim());
      const created = normalizeRefEntry(res?.data || { name: newName.trim(), isActive: true }, activeTab);
      if (isCategory) {
        setLiveCategories((prev) => [...prev, created]);
      } else {
        setLiveLocations((prev) => [...prev, created]);
      }
      if (onNotify) onNotify(`${isCategory ? "Category" : "Location"} added`, `Created "${created.name}" (#${created.id}).`);
      setNewName("");
      setModalError("");
      addModal.close();
    } catch (err) {
      setModalError(err?.message || "Failed to create entry.");
    }
  };

  const openEdit = (entry) => {
    setEditing(entry);
    setEditName(entry.name);
    setEditActive(entry.isActive);
    setModalError("");
    setError("");
  };

  const handleUpdate = async (e) => {
    e.preventDefault();
    if (!editing) return;
    if (isMock) {
      const handler = isCategory ? onUpdateCategory : onUpdateLocation;
      const res = handler(editing.id, { name: editName, isActive: editActive });
      if (res?.success === false) {
        setModalError(res.message);
        return;
      }
      setEditing(null);
      setModalError("");
      return;
    }

    try {
      const payload = { name: editName.trim(), isActive: editActive };
      const res = isCategory
        ? await adminApi.updateCategory(editing.id, payload)
        : await adminApi.updateLocation(editing.id, payload);
      const updated = normalizeRefEntry(res?.data || { ...editing, ...payload }, activeTab);
      if (isCategory) {
        setLiveCategories((prev) => prev.map((c) => (String(c.id) === String(editing.id) ? updated : c)));
      } else {
        setLiveLocations((prev) => prev.map((l) => (String(l.id) === String(editing.id) ? updated : l)));
      }
      if (onNotify) onNotify(`${isCategory ? "Category" : "Location"} updated`, `"${updated.name}" saved.`);
      setEditing(null);
      setModalError("");
    } catch (err) {
      setModalError(err?.message || "Failed to update entry.");
    }
  };

  const handleToggleActive = async (entry) => {
    setError("");
    if (isMock) {
      const handler = isCategory ? onUpdateCategory : onUpdateLocation;
      const res = handler(entry.id, { name: entry.name, isActive: !entry.isActive });
      if (res?.success === false) setError(res.message);
      return;
    }

    try {
      const payload = { name: entry.name, isActive: !entry.isActive };
      const res = isCategory
        ? await adminApi.updateCategory(entry.id, payload)
        : await adminApi.updateLocation(entry.id, payload);
      const updated = normalizeRefEntry(res?.data || { ...entry, ...payload }, activeTab);
      if (isCategory) {
        setLiveCategories((prev) => prev.map((c) => (String(c.id) === String(entry.id) ? updated : c)));
      } else {
        setLiveLocations((prev) => prev.map((l) => (String(l.id) === String(entry.id) ? updated : l)));
      }
      if (onNotify) onNotify(`${isCategory ? "Category" : "Location"} updated`, `"${updated.name}" is now ${updated.isActive ? "Active" : "Inactive"}.`);
    } catch (err) {
      setError(err?.message || "Failed to update status.");
    }
  };

  const handleDelete = async (entry) => {
    setError("");
    if (isMock) {
      const handler = isCategory ? onDeleteCategory : onDeleteLocation;
      const res = handler(entry.id);
      if (res?.success === false) setError(res.message);
      return;
    }

    try {
      await (isCategory ? adminApi.deleteCategory(entry.id) : adminApi.deleteLocation(entry.id));
      if (isCategory) {
        setLiveCategories((prev) => prev.filter((c) => String(c.id) !== String(entry.id)));
      } else {
        setLiveLocations((prev) => prev.filter((l) => String(l.id) !== String(entry.id)));
      }
      if (onNotify) onNotify(`${isCategory ? "Category" : "Location"} deleted`, `"${entry.name}" removed.`);
    } catch (err) {
      setError(err?.message || "Failed to delete entry.");
    }
  };

  const columns = [
    {
      key: "id",
      label: "ID",
      render: (entry) => <span className="mono text-secondary">{entry.id}</span>,
    },
    {
      key: "name",
      label: nameLabel,
      render: (entry) => <span className="fw-600">{entry.name}</span>,
    },
    {
      key: "usage",
      label: "Records using",
      render: (entry) => {
        const count = usageCountMap.get(entry.name) || 0;
        return (
          <span className="text-sm text-muted">
            {count} record{count !== 1 ? "s" : ""}
          </span>
        );
      },
    },
    {
      key: "status",
      label: "Status",
      render: (entry) => <Badge status={entry.isActive ? "Active" : "Inactive"} />,
    },
    {
      key: "actions",
      label: "",
      align: "right",
      render: (entry) => (
        <div className="row-nowrap" style={{ justifyContent: "flex-end", gap: 6 }}>
          <Button
            size="sm"
            variant="ghost"
            onClick={(e) => {
              e.stopPropagation();
              openEdit(entry);
            }}
          >
            <Edit3 size={14} /> Edit
          </Button>
          <Button
            size="sm"
            variant="ghost"
            onClick={(e) => {
              e.stopPropagation();
              handleToggleActive(entry);
            }}
          >
            <Power size={14} /> {entry.isActive ? "Deactivate" : "Activate"}
          </Button>
          <Button
            size="sm"
            variant="ghost"
            onClick={(e) => {
              e.stopPropagation();
              handleDelete(entry);
            }}
            style={{ color: "var(--status-danger-fg)" }}
          >
            <Trash2 size={14} /> Delete
          </Button>
        </div>
      ),
    },
  ];

  return (
    <div className="stack-lg">
      <div className="page-header">
        <div className="page-header-copy">
          <h1>Categories &amp; locations</h1>
          <p>
            Manage reference data used across lost and found reporting. Entries already in use cannot be deleted — deactivate them instead.
          </p>
        </div>
        <Button
          variant="primary"
          onClick={() => {
            setNewName("");
            setModalError("");
            setError("");
            addModal.open();
          }}
        >
          <Plus size={15} /> Add {tabMeta.singular}
        </Button>
      </div>

      <div className="row-between">
        <div className="segmented" role="tablist" aria-label="Reference data type">
          {TABS.map((tab) => {
            const Icon = tab.icon;
            const list = tab.id === "categories" ? categories : locations;
            return (
              <button
                key={tab.id}
                role="tab"
                aria-selected={activeTab === tab.id}
                className={activeTab === tab.id ? "active" : ""}
                onClick={() => switchTab(tab.id)}
              >
                <Icon size={15} /> {tab.label} ({list.length})
              </button>
            );
          })}
        </div>
        <div className="row" style={{ gap: 8 }}>
          <Badge tone="success">{activeCount} Active</Badge>
          {inactiveCount > 0 && <Badge tone="neutral">{inactiveCount} Inactive</Badge>}
        </div>
      </div>

      {error && (
        <div className="callout warn" role="alert">
          {error}
        </div>
      )}

      <Card pad="none">
        <div style={{ padding: "14px 18px", borderBottom: "1px solid var(--border-default)" }}>
          <div className="filter-bar">
            <Field
              label={`Search ${tabMeta.label.toLowerCase()}`}
              icon={Search}
              placeholder="Search by name or ID..."
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
            <Field
              label="Status"
              options={["Active", "Inactive"]}
              placeholder="All statuses"
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
            />
          </div>
        </div>
        {filtered.length === 0 ? (
          <div style={{ padding: 24 }}>
            <EmptyState
              icon={tabMeta.icon}
              title={`No matching ${tabMeta.label.toLowerCase()}`}
              description="Try clearing your filters or add a new entry."
            />
          </div>
        ) : (
          <Table columns={columns} rows={filtered} onRowClick={openEdit} />
        )}
      </Card>

      <ReferenceDataModal
        open={addModal.isOpen}
        mode="add"
        title={`Add ${tabMeta.singular}`}
        formId="add-ref-form"
        submitLabel={`Create ${tabMeta.singular}`}
        nameLabel={nameLabel}
        maxLength={maxLength}
        placeholder={tabMeta.placeholder}
        nameValue={newName}
        onNameChange={(e) => {
          setNewName(e.target.value);
          if (modalError) setModalError("");
        }}
        error={modalError}
        onClose={() => {
          addModal.close();
          setModalError("");
        }}
        onSubmit={handleCreate}
      />

      <ReferenceDataModal
        open={Boolean(editing)}
        mode="edit"
        title={editing ? `Edit ${tabMeta.singular} · ${editing.id}` : ""}
        formId="edit-ref-form"
        submitLabel="Save changes"
        nameLabel={nameLabel}
        maxLength={maxLength}
        nameValue={editName}
        onNameChange={(e) => {
          setEditName(e.target.value);
          if (modalError) setModalError("");
        }}
        statusValue={editActive}
        onStatusChange={setEditActive}
        error={modalError}
        onClose={() => {
          setEditing(null);
          setModalError("");
        }}
        onSubmit={handleUpdate}
      />
    </div>
  );
}
