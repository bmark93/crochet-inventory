import { cookies } from "next/headers";
import { type Lang, getDictionary } from "@/lib/i18n/dictionaries";

export const LANG_COOKIE = "lang";

export async function getLang(): Promise<Lang> {
  const store = await cookies();
  const value = store.get(LANG_COOKIE)?.value;
  return value === "en" ? "en" : "hu";
}

export async function getT() {
  const lang = await getLang();
  return { lang, t: getDictionary(lang) };
}
