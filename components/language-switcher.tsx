import { setLanguage } from "@/app/actions/language";
import { LANGUAGES, type Lang } from "@/lib/i18n/dictionaries";
import { cn } from "@/lib/utils";

export function LanguageSwitcher({ lang }: { lang: Lang }) {
  return (
    <div className="inline-flex items-center gap-0.5 rounded-full border bg-muted p-0.5">
      {LANGUAGES.map((l) => (
        <form key={l.value} action={setLanguage.bind(null, l.value)}>
          <button
            type="submit"
            className={cn(
              "rounded-full px-2.5 py-1 text-[0.7rem] font-bold tracking-wider transition-all",
              lang === l.value
                ? "bg-card text-foreground shadow-xs"
                : "text-muted-foreground hover:text-foreground"
            )}
          >
            {l.label}
          </button>
        </form>
      ))}
    </div>
  );
}

