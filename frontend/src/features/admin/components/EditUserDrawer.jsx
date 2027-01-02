import { useState } from "react";
import { Button, Drawer, Field } from "@/components/ui";
import { ENV } from "@/config/env";
import { getInitials } from "@/utils/id";

export default function EditUserDrawer({
  editing,
  currentUserId,
  roles,
  onClose,
  onChange,
  onUpdateUser,
}) {
  const isMock = ENV.USE_MOCK_API;
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const isSelf = editing && String(editing.id) === String(currentUserId);

  const handlePatch = async (patch, optimisticPatch) => {
    if (!editing || isSelf) return;
    setError("");
    setSaving(true);
    try {
      const res = await onUpdateUser(editing.id, patch);
      if (res?.success === false) {
        setError(res.message || "Unable to update user.");
        return;
      }
      if (res?.user) {
        onChange(res.user);
      } else {
        onChange({ ...editing, ...optimisticPatch });
      }
    } catch (err) {
      setError(err?.message || "Unable to update user.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <Drawer
      open={Boolean(editing)}
      onClose={() => {
        setError("");
        onClose();
      }}
      title={editing?.name || "Edit account"}
      subtitle={editing ? `${editing.id} · ${editing.email}` : ""}
      footer={
        <Button
          variant="primary"
          onClick={() => {
            setError("");
            onClose();
          }}
        >
          Done
        </Button>
      }
    >
      {editing && (
        <>
          <div className="row-nowrap" style={{ gap: 12 }}>
            <div className={`avatar lg ${editing.role === "System Administrator" ? "gold" : ""}`}>
              {getInitials(editing.name)}
            </div>
            <div>
              <strong>{editing.name}</strong>
              <div className="text-sm text-muted">
                {isMock ? editing.department : editing.phoneNumber || editing.email}
              </div>
            </div>
          </div>

          {error && (
            <div className="callout warn" role="alert">
              {error}
            </div>
          )}

          <Field
            label="Assigned role"
            options={roles}
            value={editing.role}
            disabled={isSelf || saving}
            hint={isSelf ? "You cannot change your own active administrator role." : undefined}
            onChange={(e) => {
              const nextRole = e.target.value;
              if (!nextRole || isSelf) return;
              handlePatch({ role: nextRole }, { role: nextRole });
            }}
          />
          <Field
            label="Account status"
            options={["Active", "Inactive"]}
            value={editing.status}
            disabled={isSelf || saving}
            hint={isSelf ? "You cannot deactivate your own active session." : undefined}
            onChange={(e) => {
              const nextStatus = e.target.value;
              if (!nextStatus || isSelf) return;
              handlePatch({ status: nextStatus }, { status: nextStatus });
            }}
          />
          {isMock && (
            <Field
              label="Department"
              value={editing.department}
              onChange={(e) => onChange({ ...editing, department: e.target.value })}
              onBlur={() => onUpdateUser(editing.id, { department: editing.department })}
            />
          )}
          <p className="text-xs text-muted">
            {saving ? "Saving changes..." : "Changes apply immediately and are logged in the campus audit trail."}
          </p>
        </>
      )}
    </Drawer>
  );
}
