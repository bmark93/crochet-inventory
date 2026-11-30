import type { Lang } from "@/lib/i18n/dictionaries";
import { getDictionary } from "@/lib/i18n/dictionaries";

export const OPEN_PROJECT_STATUSES = ["waiting", "active", "ready"] as const;
export const CLOSED_PROJECT_STATUSES = ["completed", "cancelled"] as const;
export const ALL_PROJECT_STATUSES = [
  ...OPEN_PROJECT_STATUSES,
  ...CLOSED_PROJECT_STATUSES,
] as const;

export type ProjectStatusKey = (typeof ALL_PROJECT_STATUSES)[number];

export function isClosedStatus(status: string | null | undefined): boolean {
  return status === "completed" || status === "cancelled";
}

export function statusLabels(lang: Lang): Record<string, string> {
  const t = getDictionary(lang);
  return {
    waiting: t.status.waiting,
    active: t.status.active,
    ready: t.status.ready,
    completed: t.status.completed,
    cancelled: t.status.cancelled,
  };
}

export function openStatusLabels(lang: Lang): Record<string, string> {
  const t = getDictionary(lang);
  return {
    waiting: t.status.waiting,
    active: t.status.active,
    ready: t.status.ready,
  };
}

export function closedStatusLabels(lang: Lang): Record<string, string> {
  const t = getDictionary(lang);
  return {
    completed: t.status.completed,
    cancelled: t.status.cancelled,
  };
}

export const CONTACT_PLATFORMS = [
  "Instagram",
  "Facebook",
  "Messenger",
  "Vinted",
  "TikTok",
  "Email",
  "Személyes",
];

export const THICKNESS_OPTIONS = [
  "Lace / Csipke",
  "Super Fine / Szuperfinom (1–2 mm)",
  "Fine / Finom (2–3 mm)",
  "Light / Könnyű (3–4 mm)",
  "Medium / Közepes (4–5 mm)",
  "Bulky / Vastag (5–6 mm)",
  "Super Bulky / Szupervastag (6–9 mm)",
  "Jumbo (9 mm+)",
];

export const PAYMENT_METHODS = [
  "Revolut",
  "Raiffeisen Bank",
  "Átutalás",
  "KP",
];

export const SHIPPING_METHODS = [
  "Foxpost",
  "Packeta",
  "MPL Csomagautomata",
  "GLS",
  "Csomagautomata",
  "Személyes átvétel",
];

