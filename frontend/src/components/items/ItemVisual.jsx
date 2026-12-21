import {
  Smartphone,
  CreditCard,
  KeyRound,
  Briefcase,
  BookOpen,
  Headphones,
  Umbrella,
  Droplet,
  Package,
} from "lucide-react";
import Badge from "../ui/Badge";

function getCategoryVisual(category = "", title = "") {
  const lower = title.toLowerCase();
  if (lower.includes("earbud") || lower.includes("headphone")) {
    return { cls: "cat-electronics", Icon: Headphones };
  }
  if (lower.includes("umbrella")) {
    return { cls: "cat-personal", Icon: Umbrella };
  }
  if (lower.includes("bottle")) {
    return { cls: "cat-electronics", Icon: Droplet };
  }
  switch (category) {
    case "Electronics":
      return { cls: "cat-electronics", Icon: Smartphone };
    case "ID & documents":
      return { cls: "cat-documents", Icon: CreditCard };
    case "Keys":
      return { cls: "cat-keys", Icon: KeyRound };
    case "Bags & accessories":
      return { cls: "cat-bags", Icon: Briefcase };
    case "Personal items":
      return { cls: "cat-personal", Icon: BookOpen };
    default:
      return { cls: "cat-bags", Icon: Package };
  }
}

export default function ItemVisual({
  item,
  size = "md",
  showBadge = false,
  showRef = false,
}) {
  const { cls, Icon } = getCategoryVisual(item?.category, item?.title);
  const iconSize = size === "sm" ? 20 : size === "lg" ? 64 : 44;

  return (
    <div className={`item-visual ${size} ${item?.photo ? "" : cls}`}>
      {item?.photo ? (
        <img src={item.photo} alt={item.title} />
      ) : (
        <Icon size={iconSize} strokeWidth={1.6} />
      )}
      {showBadge && item?.status && (
        <div className="item-visual-badge">
          <Badge status={item.status} />
        </div>
      )}
      {showRef && item?.id && <span className="item-visual-ref">{item.id}</span>}
    </div>
  );
}
