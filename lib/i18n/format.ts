import type { Lang } from "@/lib/i18n/dictionaries";

export function countLabel(
  n: number,
  lang: Lang,
  hu: string,
  enSingular: string,
  enPlural?: string
): string {
  if (lang === "hu") return `${n} ${hu}`;
  return `${n} ${n === 1 ? enSingular : (enPlural ?? `${enSingular}s`)}`;
}

export function overdueLabel(days: number, lang: Lang): string {
  if (lang === "hu") return `Lejárt ${days} napja`;
  return `Overdue by ${days} day${days === 1 ? "" : "s"}`;
}

export function inDaysLabel(days: number, lang: Lang): string {
  if (lang === "hu") return `${days} nap múlva`;
  return `In ${days} day${days === 1 ? "" : "s"}`;
}

export function episodesLabel(n: number, lang: Lang): string {
  return lang === "hu" ? `${n} rész` : `${n} episode${n === 1 ? "" : "s"}`;
}

export function logLabel(n: number, lang: Lang): string {
  return lang === "hu" ? `Napló (${n})` : `Log (${n})`;
}

export function activeStatusHintLabel(lang: Lang, statusLabel: string): string {
  return lang === "hu"
    ? `A ${statusLabel} státuszú projektek határideje jelenik meg itt.`
    : `Deadlines for projects with status "${statusLabel}" appear here.`;
}
