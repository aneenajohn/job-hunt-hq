import type { DateFormat, YearMonth } from "./types";

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

/** "2021-03" -> "Mar 2021" / "03/2021" / "2021". A bare year stays a year. */
export function formatYearMonth(value: YearMonth | undefined, format: DateFormat): string {
  if (!value) return "";
  const [year, month] = value.split("-");
  if (!month || format === "YYYY") return year;
  const m = Number(month);
  if (format === "MM/YYYY") return `${month.padStart(2, "0")}/${year}`;
  return `${MONTHS[m - 1] ?? month} ${year}`;
}

export function formatRange(start: YearMonth | undefined, end: YearMonth | undefined, format: DateFormat): string {
  const s = formatYearMonth(start, format);
  const e = end ? formatYearMonth(end, format) : "Present";
  if (!s) return end ? e : "";
  return `${s} – ${e}`;
}

const MONTH_INDEX: Record<string, number> = Object.fromEntries(
  ["jan", "feb", "mar", "apr", "may", "jun", "jul", "aug", "sep", "oct", "nov", "dec"].map((m, i) => [m, i + 1]),
);

/** Parse "Mar 2021", "March 2021", "03/2021", "2021-03" or "2021" into YearMonth. */
export function parseYearMonth(text: string): YearMonth | undefined {
  const t = text.trim().toLowerCase();
  let m = t.match(/^([a-z]{3})[a-z]*\.?\s+(\d{4})$/);
  if (m && MONTH_INDEX[m[1]]) return `${m[2]}-${String(MONTH_INDEX[m[1]]).padStart(2, "0")}`;
  m = t.match(/^(\d{1,2})[/-](\d{4})$/);
  if (m) return `${m[2]}-${m[1].padStart(2, "0")}`;
  m = t.match(/^(\d{4})-(\d{2})$/);
  if (m) return `${m[1]}-${m[2]}`;
  m = t.match(/^(\d{4})$/);
  if (m) return m[1];
  return undefined;
}

/** Sort key: later dates are larger. Missing end (current role) sorts last-most. */
export function dateKey(value: YearMonth | undefined, missing = "9999-99"): string {
  if (!value) return missing;
  return value.length === 4 ? `${value}-00` : value;
}
