/**
 * Local-timezone date helpers.
 *
 * Avoids `Date.prototype.toISOString().slice(0, 10)` which converts to UTC
 * and shifts WIB/WITA/WIT mornings (00:00–08:59 local time, including Subuh!)
 * back to yesterday.
 */

export function toLocalDateKey(date: Date = new Date()): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

export function parseLocalDateKey(dateKey: string): Date {
  const [y, m, d] = dateKey.split("-").map(Number);
  return new Date(y, (m || 1) - 1, d || 1);
}

export function addLocalDays(date: Date, days: number): Date {
  const copy = new Date(date.getFullYear(), date.getMonth(), date.getDate());
  copy.setDate(copy.getDate() + days);
  return copy;
}

export function diffLocalDateKeys(newerKey: string, olderKey: string): number {
  const a = parseLocalDateKey(newerKey);
  const b = parseLocalDateKey(olderKey);
  const utcA = Date.UTC(a.getFullYear(), a.getMonth(), a.getDate());
  const utcB = Date.UTC(b.getFullYear(), b.getMonth(), b.getDate());
  return Math.round((utcA - utcB) / 86400000);
}

export function getLocalDayNumber(date: Date = new Date()): number {
  return Math.floor(
    Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()) / 86400000
  );
}
