import { useMemo, useState } from "react";
import { ArrowLeft, Sparkles, Upload, X } from "lucide-react";
import Card from "../../components/ui/Card";
import Field from "../../components/ui/Field";
import Button from "../../components/ui/Button";
import ItemVisual from "../../components/items/ItemVisual";
import { CATEGORIES, LOCATIONS } from "../../data/constants";
import { ALLOWED_PHOTO_TYPES, MAX_PHOTO_BYTES } from "../../api/contract";
import { computeMatchScore } from "../../utils/format";

export default function ReportForm({ kind = "lost", items, onCancel, onSubmit, onOpenItem }) {
  const isLost = kind === "lost";
  const today = new Date().toISOString().slice(0, 10);
  const [title, setTitle] = useState("");
  const [category, setCategory] = useState("");
  const [date, setDate] = useState(today);
  const [location, setLocation] = useState("");
  const [description, setDescription] = useState("");
  const [privateNotes, setPrivateNotes] = useState("");
  const [photo, setPhoto] = useState(null);
  const [photoError, setPhotoError] = useState("");
  const [formError, setFormError] = useState("");

  const liveMatches = useMemo(() => {
    if (!isLost || (!title && !category && !location)) return [];
    const draft = { title, category, location, date, description, privateNotes };
    return items
      .filter((it) => it.status === "Available")
      .map((it) => ({ item: it, ...computeMatchScore(draft, it) }))
      .filter((m) => m.score >= 35)
      .sort((a, b) => b.score - a.score)
      .slice(0, 3);
  }, [isLost, title, category, location, date, description, privateNotes, items]);

  const handlePhoto = (e) => {
    setPhotoError("");
    const file = e.target.files?.[0];
    if (!file) return;
    if (!ALLOWED_PHOTO_TYPES.includes(file.type)) {
      setPhoto(null);
      setPhotoError("Only JPG and PNG images are allowed.");
      return;
    }
    if (file.size > MAX_PHOTO_BYTES) {
      setPhoto(null);
      setPhotoError("Photo must be 2 MB or smaller (per API contract).");
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") {
        setPhoto(reader.result);
      } else {
        setPhotoError("The selected photo could not be read.");
      }
    };
    reader.onerror = () => {
      setPhoto(null);
      setPhotoError("The selected photo could not be read.");
    };
    reader.readAsDataURL(file);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const result = onSubmit({
      type: isLost ? "Lost" : "Found",
      title,
      category,
      date,
      location,
      description,
      privateNotes,
      photo,
    });
    if (result?.success === false) {
      setFormError(result.message);
      return;
    }
    setFormError("");
  };

  return (
    <div className="stack-lg">
      <div className="page-header">
        <div className="page-header-copy">
          <h1>Report a {kind} item</h1>
          <p>
            {isLost
              ? "Tell us what went missing. Our smart matcher checks currently held items as you type."
              : "Log an item you found on campus so the officer can receive it into custody and notify its owner."}
          </p>
        </div>
      </div>

      <div className="grid-asymmetric">
        <form className="card pad-lg" onSubmit={handleSubmit}>
          {formError && (
            <div className="callout warn" role="alert">
              {formError}
            </div>
          )}
          <Field
            label="Item title"
            required
            maxLength={100}
            placeholder={isLost ? "e.g. Black HP laptop charger" : "e.g. Silver Casio wristwatch"}
            value={title}
            onChange={(e) => {
              setTitle(e.target.value);
              setFormError("");
            }}
          />

          <div className="form-grid">
            <Field label="Category" required options={CATEGORIES} value={category} onChange={(e) => setCategory(e.target.value)} />
            <Field
              label={`Date ${kind}`}
              required
              type="date"
              max={today}
              value={date}
              onChange={(e) => {
                setDate(e.target.value);
                setFormError("");
              }}
            />
          </div>

          <Field
            label="Campus location"
            required
            options={LOCATIONS}
            placeholder="Where was it last seen / found?"
            value={location}
            onChange={(e) => setLocation(e.target.value)}
          />

          <Field
            label="Public description"
            as="textarea"
            required
            maxLength={1000}
            placeholder="Color, size, brand, or visible condition shown on the catalog."
            value={description}
            onChange={(e) => {
              setDescription(e.target.value);
              setFormError("");
            }}
          />

          <Field
            label="Private identifying details"
            as="textarea"
            placeholder="Unique scratches, stickers, lock-screen wallpaper, or contents inside..."
            hint="Kept private — used only for officer verification and match checks."
            value={privateNotes}
            onChange={(e) => setPrivateNotes(e.target.value)}
          />

          <div className="field">
            <span className="field-label">Photo (optional)</span>
            <label className="upload-zone">
              {photo ? (
                <img src={photo} alt="Preview" className="upload-preview" />
              ) : (
                <div className="upload-icon-box">
                  <Upload size={20} />
                </div>
              )}
              <div className="flex-1">
                <strong style={{ fontSize: 13.5, display: "block" }}>
                  {photo ? "Photo attached — click to replace" : "Click to upload an item photo"}
                </strong>
                <span className="text-xs text-muted">JPG or PNG up to 2 MB · Stored locally in demo</span>
              </div>
              {photo && (
                <button
                  type="button"
                  className="icon-btn"
                  style={{ width: 30, height: 30 }}
                  onClick={(e) => {
                    e.preventDefault();
                    setPhoto(null);
                    setPhotoError("");
                  }}
                  aria-label="Remove photo"
                >
                  <X size={14} />
                </button>
              )}
              <input type="file" accept="image/jpeg,image/png" className="sr-only" onChange={handlePhoto} />
            </label>
            {photoError && <span className="text-xs" style={{ color: "var(--status-danger-fg)", fontWeight: 600 }}>{photoError}</span>}
          </div>

          <div className="row" style={{ justifyContent: "flex-end", marginTop: 6 }}>
            <Button variant="secondary" onClick={onCancel}>
              <ArrowLeft size={15} /> Cancel
            </Button>
            <Button type="submit" variant={isLost ? "primary" : "gold"} size="lg">
              Submit {kind} report
            </Button>
          </div>
        </form>

        <div className="stack-md">
          {isLost ? (
            <Card>
              <div className="row-nowrap" style={{ gap: 8 }}>
                <Sparkles size={18} style={{ color: "var(--hu-gold-600)" }} />
                <h3>Smart Inventory Check</h3>
              </div>
              {liveMatches.length === 0 ? (
                <p className="text-sm text-muted">
                  Start entering a title, category, or campus location to check if your item has already been handed in.
                </p>
              ) : (
                <div className="stack-sm">
                  <p className="text-xs text-muted">
                    Found {liveMatches.length} possible match{liveMatches.length > 1 ? "es" : ""} already in desk custody:
                  </p>
                  {liveMatches.map(({ item, score, reasons }) => (
                    <div
                      key={item.id}
                      style={{
                        border: "1px solid var(--border-default)",
                        borderRadius: "var(--radius-sm)",
                        padding: 12,
                        display: "grid",
                        gap: 8,
                        background: "var(--bg-canvas)",
                      }}
                    >
                      <div className="row-nowrap">
                        <ItemVisual item={item} size="sm" />
                        <div className="flex-1" style={{ minWidth: 0 }}>
                          <strong className="truncate" style={{ display: "block", fontSize: 13 }}>
                            {item.title}
                          </strong>
                          <span className="text-xs text-muted">
                            {item.id} · {item.location}
                          </span>
                        </div>
                        <span className="match-chip">{score}%</span>
                      </div>
                      <div className="text-xs text-muted">{reasons.join(" · ")}</div>
                      <Button size="sm" variant="secondary" onClick={() => onOpenItem(item)}>
                        Inspect item
                      </Button>
                    </div>
                  ))}
                </div>
              )}
            </Card>
          ) : (
            <Card>
              <h3>What happens next?</h3>
              <div className="stack-sm text-sm text-secondary">
                <p>1. Your report receives a unique <span className="mono">FF-xxxx</span> tracking ID.</p>
                <p>2. Please drop the item at the Student Affairs Lost &amp; Found Desk or nearest security post.</p>
                <p>3. An officer confirms intake, assigns a storage slot, and publishes it for its owner to claim.</p>
              </div>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
}
