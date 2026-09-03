import { setLanguage } from "@/app/actions/language";
import { LANGUAGES, type Lang } from "@/lib/i18n/dictionaries";
import { cn } from "@/lib/utils";

export function LanguageSwitcher({ lang }: { lang: Lang }) {
  return (
    <div className="flex items-center gap-0.5 rounded-full bg-black/15 p-0.5">
      {LANGUAGES.map((l) => (
        <form key={l.value} action={setLanguage.bind(null, l.value)}>
          <button
            type="submit"
            className={cn(
              "rounded-full px-2 py-1 text-[0.7rem] font-bold tracking-wide text-white/70 transition-colors hover:text-white",
              lang === l.value && "bg-white/25 text-white"
            )}
          >
            {l.label}
          </button>
        </form>
      ))}
    </div>
  );
}
