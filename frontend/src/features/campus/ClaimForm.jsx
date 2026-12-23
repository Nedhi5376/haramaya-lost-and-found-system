import { useState } from "react";
import { ArrowLeft, ShieldCheck, Upload } from "lucide-react";
import Card from "../../components/ui/Card";
import Field from "../../components/ui/Field";
import Button from "../../components/ui/Button";
import ItemVisual from "../../components/items/ItemVisual";

export default function ClaimForm({ item, onCancel, onSubmit }) {
  const [evidence, setEvidence] = useState("");
  const [lostContext, setLostContext] = useState("");
  const [contactPhone, setContactPhone] = useState("");
  const [fileName, setFileName] = useState("");
  const [error, setError] = useState("");

  if (!item) return null;
  const isAvailable = item.status === "Available";

  const handleFile = (e) => {
    const file = e.target.files?.[0];
    if (file) setFileName(`${file.name} (${Math.max(1, Math.round(file.size / 1024))} KB)`);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!isAvailable) {
      setError("This item is no longer available to claim.");
      return;
    }
    if (evidence.trim().length < 15) {
      setError("Proof description must be at least 15 characters (per API contract).");
      return;
    }
    const result = onSubmit({
      itemId: item.id,
      itemTitle: item.title,
      location: item.location,
      evidence,
      lostContext,
      contactPhone,
      evidenceFile: fileName || null,
    });
    if (result?.success === false) {
      setError(result.message);
      return;
    }
    setError("");
  };

  return (
    <div className="stack-lg">
      <div className="breadcrumb">
        <button onClick={onCancel}>{item.title}</button>
        <span>/</span>
        <span>Submit ownership claim</span>
      </div>

      <div className="page-header">
        <div className="page-header-copy">
          <h1>Submit ownership claim</h1>
          <p>Provide accurate identifying details to help the Lost &amp; Found Officer verify ownership.</p>
        </div>
      </div>

      <div className="grid-asymmetric">
        <form className="card pad-lg" onSubmit={handleSubmit}>
          {!isAvailable && (
            <div className="callout warn" role="status">
              This item is no longer available to claim. Return to the catalog to browse available items.
            </div>
          )}
          <Field
            label="What identifies this item as yours? (min. 15 chars)"
            as="textarea"
            required
            minLength={15}
            value={evidence}
            onChange={(e) => {
              setEvidence(e.target.value);
              setError("");
            }}
            placeholder="Describe hidden marks, phone wallpaper, case damage, serial numbers, or contents inside..."
            hint={`${evidence.trim().length}/15 minimum characters · Only the reviewing officer can see this.`}
          />

          <Field
            label="Contact phone number"
            type="tel"
            required
            value={contactPhone}
            onChange={(e) => setContactPhone(e.target.value)}
            placeholder="+251911223344"
          />

          {error && <span className="text-xs" role="alert" style={{ color: "var(--status-danger-fg)", fontWeight: 600 }}>{error}</span>}

          <Field
            label="When and where did you lose it?"
            as="textarea"
            required
            value={lostContext}
            onChange={(e) => setLostContext(e.target.value)}
            placeholder="Approximate time, building/room, and what you were doing when you last saw it."
          />

          <div className="field">
            <span className="field-label">Supporting evidence (optional)</span>
            <label className="upload-zone">
              <div className="upload-icon-box">
                <Upload size={20} />
              </div>
              <div className="flex-1">
                <strong style={{ fontSize: 13.5, display: "block" }}>
                  {fileName || "Upload receipt, photo, or ID proof"}
                </strong>
                <span className="text-xs text-muted">JPG, PNG, or PDF up to 5 MB</span>
              </div>
              <input type="file" accept=".jpg,.jpeg,.png,.pdf" className="sr-only" onChange={handleFile} />
            </label>
          </div>

          <div className="row" style={{ justifyContent: "flex-end", marginTop: 6 }}>
            <Button variant="secondary" onClick={onCancel}>
              <ArrowLeft size={15} /> Cancel
            </Button>
            <Button type="submit" variant="primary" size="lg" disabled={!isAvailable}>
              {isAvailable ? "Submit ownership claim" : "Item unavailable"}
            </Button>
          </div>
        </form>

        <div className="stack-md">
          <Card>
            <div className="row-nowrap">
              <ItemVisual item={item} size="sm" />
              <div className="flex-1" style={{ minWidth: 0 }}>
                <span className="mono text-xs text-muted">{item.id}</span>
                <h3 className="truncate">{item.title}</h3>
                <span className="text-xs text-muted">{item.location}</span>
              </div>
            </div>
          </Card>

          <div className="callout">
            <ShieldCheck size={18} />
            <div className="text-sm">
              <strong>False-claim policy:</strong> Ownership claims are logged in the university audit trail. Bring
              your physical Haramaya University ID when collecting approved items.
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
