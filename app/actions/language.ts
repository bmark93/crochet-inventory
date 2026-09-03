"use server";

import { cookies, headers } from "next/headers";
import { redirect } from "next/navigation";
import { LANG_COOKIE } from "@/lib/i18n/lang";
import type { Lang } from "@/lib/i18n/dictionaries";

export async function setLanguage(lang: Lang, _formData: FormData) {
  const store = await cookies();
  store.set(LANG_COOKIE, lang, {
    maxAge: 60 * 60 * 24 * 365,
    path: "/",
  });

  const referer = (await headers()).get("referer");
  redirect(referer || "/");
}
