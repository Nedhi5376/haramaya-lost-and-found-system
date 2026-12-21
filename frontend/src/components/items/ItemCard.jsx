import { MapPin, Calendar, ArrowUpRight } from "lucide-react";
import ItemVisual from "./ItemVisual";
import { formatDisplayDate } from "../../utils/format";

export default function ItemCard({ item, onOpen }) {
  return (
    <article
      className="item-card"
      onClick={() => onOpen(item)}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => (e.key === "Enter" || e.key === " ") && onOpen(item)}
    >
      <ItemVisual item={item} size="md" showBadge showRef />
      <div className="stack-xs">
        <div className="row-between">
          <span className="text-xs fw-600 text-muted" style={{ textTransform: "uppercase", letterSpacing: "0.05em" }}>
            {item.category}
          </span>
          <ArrowUpRight size={15} className="text-muted" />
        </div>
        <h3 style={{ fontSize: "1rem" }} className="truncate">{item.title}</h3>
        <div className="item-card-meta">
          <span>
            <MapPin size={13} />
            {item.location}
          </span>
          <span>
            <Calendar size={13} />
            {formatDisplayDate(item.date)}
          </span>
        </div>
      </div>
    </article>
  );
}
