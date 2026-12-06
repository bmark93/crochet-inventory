export const dynamic = "force-dynamic";

const ERROR_MESSAGES: Record<string, string> = {
  forbidden_email:
    "Ez a Google-fiók nem szerepel az engedélyezett felhasználók listáján.",
  not_configured:
    "A Google belépés még nincs beállítva a szerveren (GOOGLE_CLIENT_ID / SECRET).",
  invalid_state: "Lejárt vagy érvénytelen bejelentkezési kísérlet. Próbáld újra!",
  token_failed: "Sikertelen Google hitelesítés. Próbáld újra!",
  callback_exception: "Váratlan hiba történt a belépés során.",
};

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>;
}) {
  const params = await searchParams;
  const errMsg = params.error
    ? ERROR_MESSAGES[params.error] || "Sikertelen bejelentkezés."
    : null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#f7f4ee] px-4">
      <div className="w-full max-w-sm rounded-3xl border border-[#d6c8b6] bg-white p-8 text-center shadow-xl">
        <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-[#1f6b48] text-3xl shadow-md">
          🧶
        </div>
        <h1 className="text-2xl font-extrabold tracking-tight text-[#2c1e14]">
          Horgoltkák
        </h1>
        <p className="mt-1 text-sm text-[#6e5540]">
          Privát kézműves műhely &amp; fonalkészlet
        </p>

        {errMsg && (
          <div className="mt-5 rounded-xl border border-rose-300 bg-rose-50 px-4 py-3 text-xs font-semibold text-rose-800">
            {errMsg}
          </div>
        )}

        <a
          href="/api/auth/google"
          className="mt-6 flex w-full items-center justify-center gap-3 rounded-2xl bg-[#1f6b48] px-5 py-3.5 text-sm font-bold text-white shadow-md transition hover:bg-[#18573a]"
        >
          <span className="flex h-6 w-6 items-center justify-center rounded-full bg-white text-xs font-black text-[#1f6b48]">
            G
          </span>
          Belépés Google-fiókkal
        </a>

        <p className="mt-4 text-[11px] text-[#8c735b]">
          Csak engedélyezett Google-fiókkal érhető el.
        </p>
      </div>
    </div>
  );
}
