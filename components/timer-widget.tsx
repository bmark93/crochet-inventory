"use client";

import { useEffect, useState } from "react";
import { Play, Square, History } from "lucide-react";
import { Button } from "@/components/ui/button";
import { formatDuration } from "@/lib/money";

export function TimerWidget({
  baseSeconds,
  runningSinceMs,
  startAction,
  stopAction,
  sessions,
}: {
  baseSeconds: number;
  runningSinceMs: number | null;
  startAction: (formData: FormData) => void;
  stopAction: (formData: FormData) => void;
  sessions: { startedAt: string; stoppedAt: string | null; seconds: number }[];
}) {
  const [now, setNow] = useState(() => Date.now());

  useEffect(() => {
    if (runningSinceMs === null) return;
    const t = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(t);
  }, [runningSinceMs]);

  const liveSeconds =
    runningSinceMs !== null
      ? baseSeconds + Math.floor((now - runningSinceMs) / 1000)
      : baseSeconds;

  return (
    <div className="rounded-2xl border bg-card p-5 shadow-sm">
      <div className="mb-3 text-xs font-extrabold tracking-wider text-berry uppercase">
        Munkaidő
      </div>
      <div className="mb-4 font-mono text-3xl font-bold tabular-nums">
        {formatDuration(liveSeconds)}
      </div>

      {runningSinceMs === null ? (
        <form action={startAction}>
          <Button type="submit" className="w-full">
            <Play /> Indítás
          </Button>
        </form>
      ) : (
        <form action={stopAction}>
          <Button type="submit" variant="destructive" className="w-full">
            <Square /> Leállítás
          </Button>
        </form>
      )}

      {sessions.length > 0 && (
        <details className="mt-4">
          <summary className="flex cursor-pointer items-center gap-1.5 text-sm font-semibold text-muted-foreground">
            <History className="size-4" /> Napló ({sessions.length})
          </summary>
          <div className="mt-2 flex flex-col gap-1.5 text-xs text-muted-foreground">
            {sessions.map((s, i) => (
              <div key={i} className="flex justify-between border-b pb-1">
                <span>
                  {new Date(s.startedAt).toLocaleString("hu-HU", {
                    month: "short",
                    day: "numeric",
                    hour: "2-digit",
                    minute: "2-digit",
                  })}
                  {s.stoppedAt ? "" : " – fut…"}
                </span>
                <span className="font-semibold">{formatDuration(s.seconds)}</span>
              </div>
            ))}
          </div>
        </details>
      )}
    </div>
  );
}
