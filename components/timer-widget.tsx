"use client";

import { useEffect, useState } from "react";
import { Play, Square, History } from "lucide-react";
import { Button } from "@/components/ui/button";
import { formatDuration } from "@/lib/money";
import type { Lang, getDictionary } from "@/lib/i18n/dictionaries";
import { logLabel } from "@/lib/i18n/format";

export function TimerWidget({
  baseSeconds,
  runningSinceMs,
  startAction,
  stopAction,
  sessions,
  lang,
  t,
}: {
  baseSeconds: number;
  runningSinceMs: number | null;
  startAction: (formData: FormData) => void;
  stopAction: (formData: FormData) => void;
  sessions: { startedAt: string; stoppedAt: string | null; seconds: number }[];
  lang: Lang;
  t: ReturnType<typeof getDictionary>;
}) {
  const [now, setNow] = useState(() => Date.now());

  useEffect(() => {
    if (runningSinceMs === null) return;
    const timer = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(timer);
  }, [runningSinceMs]);

  const liveSeconds =
    runningSinceMs !== null
      ? baseSeconds + Math.floor((now - runningSinceMs) / 1000)
      : baseSeconds;

  const dateLocale = lang === "en" ? "en-GB" : "hu-HU";

  return (
    <div className="rounded-2xl border bg-card p-5 shadow-sm">
      <div className="mb-3 text-xs font-extrabold tracking-wider text-berry uppercase">
        {t.timer.label}
      </div>
      <div className="mb-4 font-mono text-3xl font-bold tabular-nums">
        {formatDuration(liveSeconds, lang)}
      </div>

      {runningSinceMs === null ? (
        <form action={startAction}>
          <Button type="submit" className="w-full">
            <Play /> {t.timer.start}
          </Button>
        </form>
      ) : (
        <form action={stopAction}>
          <Button type="submit" variant="destructive" className="w-full">
            <Square /> {t.timer.stop}
          </Button>
        </form>
      )}

      {sessions.length > 0 && (
        <details className="mt-4">
          <summary className="flex cursor-pointer items-center gap-1.5 text-sm font-semibold text-muted-foreground">
            <History className="size-4" /> {logLabel(sessions.length, lang)}
          </summary>
          <div className="mt-2 flex flex-col gap-1.5 text-xs text-muted-foreground">
            {sessions.map((s, i) => (
              <div key={i} className="flex justify-between border-b pb-1">
                <span>
                  {new Date(s.startedAt).toLocaleString(dateLocale, {
                    month: "short",
                    day: "numeric",
                    hour: "2-digit",
                    minute: "2-digit",
                  })}
                  {s.stoppedAt ? "" : ` – ${t.timer.running}`}
                </span>
                <span className="font-semibold">{formatDuration(s.seconds, lang)}</span>
              </div>
            ))}
          </div>
        </details>
      )}
    </div>
  );
}
