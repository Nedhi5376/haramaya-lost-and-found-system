export function nextId(prefix, existingIds = [], pad = 4) {
  const maxNum = existingIds.reduce((max, id) => {
    const match = String(id).match(/(\d+)$/);
    return match ? Math.max(max, Number(match[1])) : max;
  }, 100);
  return `${prefix}-${String(maxNum + 1).padStart(pad, "0")}`;
}

export function formatDisplayDate(dateStr) {
  if (!dateStr) return "—";
  if (/^\d{4}-\d{2}-\d{2}$/.test(dateStr)) {
    const d = new Date(`${dateStr}T00:00:00`);
    return d.toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" });
  }
  return dateStr;
}

export function getTodayIsoDate() {
  return new Date().toISOString().slice(0, 10);
}

export function getCurrentTimeHHMM() {
  return new Date().toTimeString().slice(0, 5);
}

export function formatNowTimestamp() {
  const now = new Date();
  const date = now.toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" });
  const time = now.toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit", hour12: false });
  return `${date}, ${time}`;
}

export function getInitials(name = "") {
  return name
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0].toUpperCase())
    .join("");
}

export function computeMatchScore(lost, found) {
  if (!lost || !found) return { score: 0, reasons: [] };
  let score = 0;
  const reasons = [];

  if (lost.category && found.category && lost.category === found.category) {
    score += 35;
    reasons.push("Same category");
  }
  if (lost.location && found.location && lost.location === found.location) {
    score += 25;
    reasons.push("Same campus location");
  }

  const stop = new Set(["the", "and", "with", "for", "near", "from", "black", "blue", "small", "item"]);
  const words = (text = "") =>
    text
      .toLowerCase()
      .replace(/[^a-z0-9\s]/g, " ")
      .split(/\s+/)
      .filter((w) => w.length >= 3 && !stop.has(w));

  const lostWords = new Set(words(`${lost.title} ${lost.description || ""} ${lost.privateNotes || ""}`));
  const foundWords = words(`${found.title} ${found.description || ""} ${found.privateNotes || ""}`);
  const overlap = [...new Set(foundWords.filter((w) => lostWords.has(w)))];

  if (overlap.length > 0) {
    score += Math.min(30, overlap.length * 10);
    reasons.push(`Matching keywords: ${overlap.slice(0, 3).join(", ")}`);
  }

  if (lost.date && found.date) {
    const t1 = Date.parse(lost.date);
    const t2 = Date.parse(found.date);
    if (!Number.isNaN(t1) && !Number.isNaN(t2)) {
      const days = Math.abs(Math.round((t2 - t1) / 86400000));
      if (days <= 2) {
        score += 10;
        reasons.push("Reported within 2 days");
      } else if (days <= 7) {
        score += 5;
        reasons.push("Reported within 1 week");
      }
    }
  }

  return { score: Math.min(99, score), reasons };
}

export function exportToCsv(filename, headers, rows) {
  const esc = (val) => {
    const s = String(val ?? "");
    return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
  };
  const csv = [headers.map(esc).join(","), ...rows.map((r) => r.map(esc).join(","))].join("\n");
  const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  link.click();
  URL.revokeObjectURL(url);
}
