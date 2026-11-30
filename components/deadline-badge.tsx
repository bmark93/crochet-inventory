import { AlertTriangle, Clock, CalendarDays, Minus } from "lucide-react";
import { overdueLabel, inDaysLabel } from "@/lib/i18n/format";
import type { Lang, getDictionary } from "@/lib/i18n/dictionaries";

export function daysUntilDeadline(deadline: Date | string): number {
  const d = typeof deadline === "string" ? new Date(deadline) : deadline;
  const today = new Date();
  const d0 = Date.UTC(today.getFullYear(), today.getMonth(), today.getDate());
  const d1 = Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate());
  return Math.round((d1 - d0) / 86400000);
}

export function DeadlineBadge({
  deadline,
  lang,
  t,
  isClosed = false,
}: {
  deadline: Date | string | null;
  lang: Lang;
  t: ReturnType<typeof getDictionary>;
  isClosed?: boolean;
}) {
  if (!deadline) {
    return (
      <span className="inline-flex items-center gap-1 rounded-full border bg-muted px-2.5 py-0.5 text-[0.7rem] font-semibold text-muted-foreground">
        <Minus className="size-3" /> {t.deadlineBadge.noDeadline}
      </span>
    );
  }

  if (isClosed) {
    const d = typeof deadline === "string" ? new Date(deadline) : deadline;
    const locale = lang === "en" ? "en-GB" : "hu-HU";
    return (
      <span className="inline-flex items-center gap-1 rounded-full border bg-muted px-2.5 py-0.5 text-[0.7rem] font-semibold text-muted-foreground">
        <CalendarDays className="size-3" /> {d.toLocaleDateString(locale)}
      </span>
    );
  }

  const delta = daysUntilDeadline(deadline);

  if (delta < 0) {
    return (
      <span className="inline-flex items-center gap-1 rounded-full border border-destructive/25 bg-destructive/10 px-2.5 py-0.5 text-[0.7rem] font-bold text-destructive">
        <AlertTriangle className="size-3" /> {overdueLabel(-delta, lang)}
      </span>
    );
  }
  if (delta === 0) {
    return (
      <span className="inline-flex items-center gap-1 rounded-full border border-destructive/25 bg-destructive/10 px-2.5 py-0.5 text-[0.7rem] font-bold text-destructive">
        <Clock className="size-3" /> {t.deadlineBadge.today}
      </span>
    );
  }
  if (delta <= 7) {
    return (
      <span className="inline-flex items-center gap-1 rounded-full border border-amber-500/25 bg-amber-500/12 px-2.5 py-0.5 text-[0.7rem] font-bold text-amber-800 dark:text-amber-300">
        <Clock className="size-3" /> {inDaysLabel(delta, lang)}
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1 rounded-full border border-emerald-500/25 bg-emerald-500/10 px-2.5 py-0.5 text-[0.7rem] font-bold text-emerald-800 dark:text-emerald-300">
      <CalendarDays className="size-3" /> {inDaysLabel(delta, lang)}
    </span>
  );
}

