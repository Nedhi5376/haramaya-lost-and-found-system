/**
 * Generates the next sequential record ID using the given prefix.
 *
 * @param {string} prefix - Record prefix (e.g. "LF", "FF", "CL", "EV").
 * @param {string[]} [existingIds=[]] - Existing IDs to scan for the highest numeric suffix.
 * @param {number} [pad=4] - Minimum zero-padded width for the numeric suffix.
 * @returns {string} Next formatted identifier (e.g. "CL-0102").
 */
export function nextId(prefix, existingIds = [], pad = 4) {
  const maxNum = existingIds.reduce((max, id) => {
    const match = String(id).match(/(\d+)$/);
    return match ? Math.max(max, Number(match[1])) : max;
  }, 100);
  return `${prefix}-${String(maxNum + 1).padStart(pad, "0")}`;
}

/**
 * Formats an ISO date string (`YYYY-MM-DD`) into a readable `DD MMM YYYY` label.
 *
 * @param {string} dateStr - Raw date string or ISO date.
 * @returns {string} Display date or `"—"` when empty.
 */
export function formatDisplayDate(dateStr) {
  if (!dateStr) return "—";
  if (/^\d{4}-\d{2}-\d{2}$/.test(dateStr)) {
    const d = new Date(`${dateStr}T00:00:00`);
    return d.toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" });
  }
  return dateStr;
}

/**
 * Returns today's date in `YYYY-MM-DD` format for date inputs and records.
 *
 * @returns {string} ISO date string.
 */
export function getTodayIsoDate() {
  return new Date().toISOString().slice(0, 10);
}

/**
 * Returns the current local time in `HH:MM` (24-hour) format.
 *
 * @returns {string} Time string.
 */
export function getCurrentTimeHHMM() {
  return new Date().toTimeString().slice(0, 5);
}

/**
 * Returns the current date and time formatted for audit log timestamps.
 *
 * @returns {string} Timestamp such as `"23 Dec 2026, 16:12"`.
 */
export function formatNowTimestamp() {
  const now = new Date();
  const date = now.toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" });
  const time = now.toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit", hour12: false });
  return `${date}, ${time}`;
}

/**
 * Extracts up to two uppercase initials from a user's full name.
 *
 * @param {string} [name=""] - Full name string.
 * @returns {string} One- or two-letter initials.
 */
export function getInitials(name = "") {
  return name
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0].toUpperCase())
    .join("");
}

/**
 * Computes a weighted similarity score (0–99) between a lost report and a found item.
 * Weights: category (+35), location (+25), keyword overlap (up to +30), date proximity (+5/+10).
 *
 * @param {object} lost - Lost report or draft form payload.
 * @param {object} found - Found inventory item.
 * @returns {{ score: number, reasons: string[] }} Similarity percentage and human-readable reasons.
 */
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

/**
 * Escapes tabular data into RFC 4180 CSV and triggers a browser file download.
 *
 * @param {string} filename - Output filename ending in `.csv`.
 * @param {string[]} headers - Column header labels.
 * @param {Array<Array<unknown>>} rows - Row value arrays aligned with `headers`.
 */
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
