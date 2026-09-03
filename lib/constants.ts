import type { Lang } from "@/lib/i18n/dictionaries";
import { getDictionary } from "@/lib/i18n/dictionaries";

export function statusLabels(lang: Lang): Record<string, string> {
  const t = getDictionary(lang);
  return { active: t.status.active, completed: t.status.completed };
}

export const CONTACT_PLATFORMS = ["Instagram", "Facebook", "Személyes"];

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

export const PAYMENT_METHODS = ["Revolut", "Raiffeisen Bank", "KP"];

export const SHIPPING_METHODS = ["Csomagautomata", "Személyes átvétel"];
