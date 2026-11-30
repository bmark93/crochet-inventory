export function parseMoney(value: string | null | undefined): number | null {
  const digits = (value ?? "").replace(/[^\d]/g, "");
  return digits ? parseInt(digits, 10) : null;
}

export function formatMoneyHuf(
  amount: number | null | undefined,
  lang: "hu" | "en" = "hu"
): string {
  const safe = amount ?? 0;
  const locale = lang === "en" ? "en-GB" : "hu-HU";
  return `${safe.toLocaleString(locale)} Ft`;
}

export function formatDuration(
  totalSeconds: number,
  lang: "hu" | "en" = "hu"
): string {
  const seconds = Math.max(0, totalSeconds);
  const hours = Math.floor(seconds / 3600);
  const minutes = Math.floor((seconds % 3600) / 60);
  const secs = seconds % 60;
  const [h, m, s] = lang === "en" ? ["h", "m", "s"] : ["ó", "p", "mp"];
  if (hours === 0 && minutes === 0 && secs > 0) {
    return `${secs}${s}`;
  }
  return `${hours}${h} ${String(minutes).padStart(2, "0")}${m}`;
}

export function formatClock(totalSeconds: number): {
  hours: string;
  minutes: string;
  seconds: string;
  full: string;
} {
  const safe = Math.max(0, Math.floor(totalSeconds));
  const hours = String(Math.floor(safe / 3600)).padStart(2, "0");
  const minutes = String(Math.floor((safe % 3600) / 60)).padStart(2, "0");
  const seconds = String(safe % 60).padStart(2, "0");
  return { hours, minutes, seconds, full: `${hours}:${minutes}:${seconds}` };
}

export function toIntOrNull(value: string | null | undefined): number | null {
  const trimmed = (value ?? "").trim();
  if (!trimmed) return null;
  const n = Number(trimmed);
  return Number.isFinite(n) ? Math.trunc(n) : null;
}

/** Legacy data cleanup: the old Python/Jinja app sometimes stored the literal
 * text "None" instead of an empty value. Treat it the same as empty/null. */
export function cleanLegacyNone(value: string | null | undefined): string {
  if (!value || value === "None") return "";
  return value;
}

