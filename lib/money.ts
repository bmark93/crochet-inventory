export function parseMoney(value: string | null | undefined): number | null {
  const digits = (value ?? "").replace(/[^\d]/g, "");
  return digits ? parseInt(digits, 10) : null;
}

export function formatDuration(
  totalSeconds: number,
  lang: "hu" | "en" = "hu"
): string {
  const seconds = Math.max(0, totalSeconds);
  const hours = Math.floor(seconds / 3600);
  const minutes = Math.floor((seconds % 3600) / 60);
  const [h, m] = lang === "en" ? ["h", "m"] : ["ó", "p"];
  return `${hours}${h} ${String(minutes).padStart(2, "0")}${m}`;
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
