"use client";

import { useEffect, useState, useTransition } from "react";
import Link from "next/link";
import { ArrowUpRight, Square } from "lucide-react";
import { stopTimer } from "@/app/actions/projects";
import { formatClock } from "@/lib/money";

export function LiveTimerBanner({
  projectId,
  projectTitle,
  runningSinceMs,
  baseSeconds,
  runningLabel,
  openLabel,
  stopLabel,
}: {
  projectId: number | null;
  projectTitle: string;
  runningSinceMs: number;
  baseSeconds: number;
  runningLabel: string;
  openLabel: string;
  stopLabel: string;
}) {
  const [now, setNow] = useState(() => Date.now());
  const [isPending, startTransition] = useTransition();

  useEffect(() => {
    const id = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(id);
  }, []);

  const elapsed = baseSeconds + Math.max(0, Math.floor((now - runningSinceMs) / 1000));
  const clock = formatClock(elapsed);
  const targetHref = projectId !== null ? `/projects/${projectId}` : "/timer";

  return (
    <div className="sticky top-0 z-30 border-b border-teal/25 bg-foreground text-background shadow-sm">
      <div className="mx-auto flex max-w-[1440px] items-center gap-2.5 px-3 py-2 sm:px-6">
        <span className="relative flex size-2.5 shrink-0">
          <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-teal opacity-75" />
          <span className="relative inline-flex size-2.5 rounded-full bg-teal" />
        </span>

        <span className="hidden text-[0.68rem] font-bold tracking-wider uppercase opacity-70 sm:inline">
          {runningLabel}
        </span>

        <Link
          href={targetHref}
          className="min-w-0 flex-1 truncate text-xs font-semibold hover:underline sm:text-sm"
        >
          {projectTitle}
        </Link>

        <span className="rounded-md bg-background/12 px-2 py-0.5 font-mono text-xs font-bold tabular-nums sm:text-sm">
          {clock.full}
        </span>

        {projectId !== null ? (
          <button
            type="button"
            disabled={isPending}
            onClick={() => startTransition(() => stopTimer(projectId))}
            title={stopLabel}
            className="inline-flex h-7 items-center gap-1 rounded-lg bg-berry px-2.5 text-xs font-bold text-white transition-opacity hover:opacity-90 disabled:opacity-50"
          >
            <Square className="size-3 fill-current" />
            <span className="hidden sm:inline">{stopLabel}</span>
          </button>
        ) : (
          <Link
            href="/timer"
            className="inline-flex h-7 items-center gap-1 rounded-lg bg-berry px-2.5 text-xs font-bold text-white transition-opacity hover:opacity-90"
          >
            <Square className="size-3 fill-current" />
            <span className="hidden sm:inline">{stopLabel}</span>
          </Link>
        )}

        <Link
          href={targetHref}
          className="inline-flex h-7 items-center gap-0.5 rounded-lg border border-background/20 px-2 text-xs font-semibold transition-colors hover:bg-background/10"
        >
          <span className="hidden md:inline">{openLabel}</span>
          <ArrowUpRight className="size-3.5" />
        </Link>
      </div>
    </div>
  );
}
