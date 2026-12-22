import { ArrowLeft, Calendar, CheckCircle2, MapPin, ShieldCheck, Tag } from "lucide-react";
import Card, { KeyValueList } from "../../components/ui/Card";
import Badge from "../../components/ui/Badge";
import Button from "../../components/ui/Button";
import ItemVisual from "../../components/items/ItemVisual";
import { formatDisplayDate } from "../../utils/format";

export default function ItemDetails({ item, onBack, onClaim }) {
  if (!item) return null;

  return (
    <div className="stack-lg">
      <div className="breadcrumb">
        <button onClick={onBack}>Browse found items</button>
        <span>/</span>
        <span className="mono">{item.id}</span>
      </div>

      <div className="grid-asymmetric">
        <Card pad="lg">
          <ItemVisual item={item} size="lg" showBadge showRef />
          <div className="stack-xs">
            <div className="row-between">
              <span className="text-xs fw-700 text-muted" style={{ textTransform: "uppercase", letterSpacing: "0.06em" }}>
                {item.category}
              </span>
              <Badge status={item.status} />
            </div>
            <h1>{item.title}</h1>
            <p>{item.description}</p>
          </div>

          <div className="divider" />

          <KeyValueList
            rows={[
              ["Reference ID", <span className="mono fw-600">{item.id}</span>],
              [
                "Found location",
                <span className="row-nowrap" style={{ gap: 6 }}>
                  <MapPin size={14} className="text-muted" /> {item.location}
                </span>,
              ],
              [
                "Date turned in",
                <span className="row-nowrap" style={{ gap: 6 }}>
                  <Calendar size={14} className="text-muted" /> {formatDisplayDate(item.date)}
                </span>,
              ],
              [
                "Category",
                <span className="row-nowrap" style={{ gap: 6 }}>
                  <Tag size={14} className="text-muted" /> {item.category}
                </span>,
              ],
              ["Current custody", item.receivedAt || "Lost & Found Desk"],
            ]}
          />
        </Card>

        <div className="stack-md">
          <Card pad="lg">
            <div className="row-nowrap" style={{ gap: 10 }}>
              <div className="stat-icon">
                <ShieldCheck size={19} />
              </div>
              <div>
                <h3>Is this your item?</h3>
                <p className="text-sm text-muted">Verify ownership safely</p>
              </div>
            </div>
            <p className="text-sm">
              For security, private identifying details are hidden from the public catalog. Submit details that only
              the true owner would know—such as scratches, stickers, wallpapers, or contents inside.
            </p>
            <div className="stack-xs text-sm text-secondary">
              <div className="row-nowrap" style={{ gap: 7 }}>
                <CheckCircle2 size={15} style={{ color: "var(--hu-emerald-700)" }} />
                Reviewed by an officer within ~24 hours
              </div>
              <div className="row-nowrap" style={{ gap: 7 }}>
                <CheckCircle2 size={15} style={{ color: "var(--hu-emerald-700)" }} />
                University ID required at final pickup
              </div>
            </div>
            <div className="stack-sm" style={{ marginTop: 4 }}>
              {item.status === "Available" ? (
                <Button variant="primary" size="lg" block onClick={() => onClaim(item)}>
                  Claim this item
                </Button>
              ) : (
                <div className="callout warn" role="status">
                  This item is not currently available to claim.
                </div>
              )}
              <Button variant="secondary" block onClick={onBack}>
                <ArrowLeft size={15} /> Back to found items
              </Button>
            </div>
          </Card>

          <div className="callout">
            <ShieldCheck size={17} />
            <span className="text-sm">
              <strong>Desk Hours:</strong> Student Affairs Main Campus · Mon–Fri, 08:30–17:00.
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
