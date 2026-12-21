import { useMemo, useState } from "react";
import { LayoutGrid, List, Search, SlidersHorizontal, X } from "lucide-react";
import Card from "../../components/ui/Card";
import Field from "../../components/ui/Field";
import Button from "../../components/ui/Button";
import Badge from "../../components/ui/Badge";
import Table from "../../components/ui/Table";
import EmptyState from "../../components/ui/EmptyState";
import ItemCard from "../../components/items/ItemCard";
import ItemVisual from "../../components/items/ItemVisual";
import { CATEGORIES, LOCATIONS } from "../../data/constants";
import { formatDisplayDate } from "../../utils/format";

export default function BrowseItems({ items, onOpenItem }) {
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("");
  const [location, setLocation] = useState("");
  const [sortBy, setSortBy] = useState("newest");
  const [view, setView] = useState("grid");

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return items
      .filter((i) => i.status === "Available" || i.status === "Possible match")
      .filter((i) => !q || `${i.id} ${i.title} ${i.description} ${i.location}`.toLowerCase().includes(q))
      .filter((i) => !category || i.category === category)
      .filter((i) => !location || i.location === location)
      .sort((a, b) =>
        sortBy === "newest" ? b.date.localeCompare(a.date) : sortBy === "oldest" ? a.date.localeCompare(b.date) : a.title.localeCompare(b.title)
      );
  }, [items, query, category, location, sortBy]);

  const hasFilters = Boolean(query || category || location);
  const clearFilters = () => {
    setQuery("");
    setCategory("");
    setLocation("");
  };

  const tableColumns = [
    {
      key: "item",
      label: "Item",
      render: (it) => (
        <div className="row-nowrap">
          <ItemVisual item={it} size="sm" />
          <div className="stack-xs" style={{ gap: 1 }}>
            <span className="fw-600">{it.title}</span>
            <span className="text-xs text-muted">{it.category}</span>
          </div>
        </div>
      ),
    },
    { key: "id", label: "Ref", render: (it) => <span className="mono text-secondary">{it.id}</span> },
    { key: "location", label: "Found at" },
    { key: "date", label: "Date", render: (it) => formatDisplayDate(it.date) },
    { key: "status", label: "Status", render: (it) => <Badge status={it.status} /> },
  ];

  return (
    <div className="stack-lg">
      <div className="page-header">
        <div className="page-header-copy">
          <h1>Browse found items</h1>
          <p>Search verified belongings currently held in custody at the Haramaya Lost &amp; Found Desk.</p>
        </div>
        <div className="segmented" role="group" aria-label="View mode">
          <button className={view === "grid" ? "active" : ""} onClick={() => setView("grid")}>
            <LayoutGrid size={15} /> Grid
          </button>
          <button className={view === "list" ? "active" : ""} onClick={() => setView("list")}>
            <List size={15} /> Table
          </button>
        </div>
      </div>

      <Card>
        <div className="filter-bar">
          <Field
            label="Search catalog"
            icon={Search}
            placeholder="Item name, keyword, or reference (e.g. FF-1088)"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
          <Field
            label="Campus location"
            options={LOCATIONS}
            placeholder="All locations"
            value={location}
            onChange={(e) => setLocation(e.target.value)}
          />
          <Field
            label="Sort by"
            options={[
              { value: "newest", label: "Newest first" },
              { value: "oldest", label: "Oldest first" },
              { value: "title", label: "Name (A–Z)" },
            ]}
            value={sortBy}
            onChange={(e) => e.target.value && setSortBy(e.target.value)}
          />
          <Button variant="secondary" disabled={!hasFilters} onClick={clearFilters} style={{ height: 40 }}>
            <X size={15} /> Clear
          </Button>
        </div>

        <div className="divider" />

        <div className="row-between">
          <div className="chip-row">
            <button className={`chip ${!category ? "active" : ""}`} onClick={() => setCategory("")}>
              <SlidersHorizontal size={12} /> All categories
            </button>
            {CATEGORIES.map((cat) => (
              <button
                key={cat}
                className={`chip ${category === cat ? "active" : ""}`}
                onClick={() => setCategory(category === cat ? "" : cat)}
              >
                {cat}
              </button>
            ))}
          </div>
          <span className="text-sm text-muted fw-600">{filtered.length} found item{filtered.length !== 1 ? "s" : ""}</span>
        </div>
      </Card>

      {filtered.length === 0 ? (
        <Card>
          <EmptyState
            icon={Search}
            title="No matching items found"
            description="Try removing a filter or searching with a broader keyword. You can also file a lost report to get alerted when it turns up."
            action={
              hasFilters ? (
                <Button variant="secondary" onClick={clearFilters}>
                  Reset filters
                </Button>
              ) : null
            }
          />
        </Card>
      ) : view === "grid" ? (
        <div className="grid-cards">
          {filtered.map((item) => (
            <ItemCard key={item.id} item={item} onOpen={onOpenItem} />
          ))}
        </div>
      ) : (
        <Card pad="none">
          <Table columns={tableColumns} rows={filtered} onRowClick={onOpenItem} />
        </Card>
      )}
    </div>
  );
}
