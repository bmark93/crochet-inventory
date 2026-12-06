"use client";

import { useEffect, useState, useTransition } from "react";
import { Check, Clock, Pencil, Play, Plus, Square, Trash2, X } from "lucide-react";
import {
  addManualTimeEntry,
  deleteTimeEntry,
  startTimer,
  stopTimer,
  updateTimeEntry,
} from "@/app/actions/projects";
import { Input } from "@/components/ui/input";
import { formatClock, formatDuration } from "@/lib/money";
import { cn } from "@/lib/utils";
import type { Lang, getDictionary } from "@/lib/i18n/dictionaries";

export type TimerSessionItem = {
  id: number;
  startedAt: string;
  stoppedAt: string | null;
  seconds: number;
  note: string | null;
};

export function TimerWidget({
  projectId,
  baseSeconds,
  runningSinceMs,
  sessions,
  lang,
  t,
}: {
  projectId: number;
  baseSeconds: number;
  runningSinceMs: number | null;
  sessions: TimerSessionItem[];
  lang: Lang;
  t: ReturnType<typeof getDictionary>;
}) {
  const [now, setNow] = useState(() => Date.now());
  const [isPending, startTransition] = useTransition();
  const [deletingId, setDeletingId] = useState<number | null>(null);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [editMinutes, setEditMinutes] = useState("");
  const [editNote, setEditNote] = useState("");
  const [sessionNote, setSessionNote] = useState("");
  const [manualMinutes, setManualMinutes] = useState("");
  const [manualNote, setManualNote] = useState("");
  const [showManual, setShowManual] = useState(false);

  const isRunning = runningSinceMs !== null;

  useEffect(() => {
    if (!isRunning) return;
    const timer = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(timer);
  }, [isRunning]);

  const currentRunSeconds =
    runningSinceMs !== null
      ? Math.max(0, Math.floor((now - runningSinceMs) / 1000))
      : 0;
  const totalLiveSeconds = baseSeconds + currentRunSeconds;
  const mainClock = formatClock(totalLiveSeconds);
  const currentClock = formatClock(currentRunSeconds);
  const dateLocale = lang === "en" ? "en-GB" : "hu-HU";

  function handleStart() {
    startTransition(async () => {
      await startTimer(projectId);
    });
  }

  function handleStop() {
    const noteToSave = sessionNote;
    setSessionNote("");
    startTransition(async () => {
      await stopTimer(projectId, noteToSave);
    });
  }

  function handleDeleteEntry(entryId: number) {
    setDeletingId(entryId);
    startTransition(async () => {
      await deleteTimeEntry(entryId);
      setDeletingId(null);
    });
  }

  function startEditing(s: TimerSessionItem) {
    setEditingId(s.id);
    setEditMinutes(String(Math.max(1, Math.round(s.seconds / 60))));
    setEditNote(s.note || "");
  }

  function handleSaveEdit(e: React.FormEvent, entryId: number) {
    e.preventDefault();
    const mins = Number(editMinutes);
    if (!Number.isFinite(mins) || mins < 1) return;
    const noteToSave = editNote;
    setEditingId(null);
    startTransition(async () => {
      await updateTimeEntry(entryId, mins, noteToSave);
    });
  }

  function handleQuickMinutes(mins: number) {
    const note = manualNote;
    setManualNote("");
    startTransition(async () => {
      await addManualTimeEntry(projectId, mins, note);
    });
  }

  function handleCustomManualSubmit(e: React.FormEvent) {
    e.preventDefault();
    const mins = Number(manualMinutes);
    if (!Number.isFinite(mins) || mins <= 0) return;
    const note = manualNote;
    setManualMinutes("");
    setManualNote("");
    startTransition(async () => {
      await addManualTimeEntry(projectId, mins, note);
    });
  }

  return (
    <div className="overflow-hidden rounded-3xl border bg-card shadow-xs">
      {/* STUDIO STOPWATCH DISPLAY */}
      <div
        className={cn(
          "relative overflow-hidden p-5 transition-colors",
          isRunning
            ? "bg-gradient-to-br from-[#16131c] via-[#1d2730] to-[#14353b] text-white"
            : "bg-gradient-to-br from-[#1a1720] to-[#26212e] text-white"
        )}
      >
        <div className="mb-3 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <span className="relative flex size-2.5">
              {isRunning && (
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-teal opacity-80" />
              )}
              <span
                className={cn(
                  "relative inline-flex size-2.5 rounded-full",
                  isRunning ? "bg-teal" : "bg-white/35"
                )}
              />
            </span>
            <span className="text-[0.7rem] font-bold tracking-widest uppercase text-white/75">
              {t.timer.label}
            </span>
          </div>
          <span
            className={cn(
              "rounded-full px-2.5 py-0.5 text-[0.68rem] font-bold",
              isRunning
                ? "bg-teal/20 text-teal-200 ring-1 ring-teal/40"
                : "bg-white/10 text-white/60"
            )}
          >
            {isRunning ? t.timer.running : t.timer.idle}
          </span>
        </div>

        <div className="my-2 flex items-baseline justify-between gap-3">
          <div className="font-mono text-4xl font-bold tracking-tight tabular-nums sm:text-[2.6rem]">
            <span>{mainClock.hours}</span>
            <span className="mx-0.5 opacity-55">:</span>
            <span>{mainClock.minutes}</span>
            <span className="mx-0.5 opacity-55">:</span>
            <span className={cn(isRunning ? "text-teal" : "text-white/75")}>
              {mainClock.seconds}
            </span>
          </div>

          {isRunning && (
            <div className="text-right">
              <div className="text-[0.65rem] tracking-wider uppercase text-white/55">
                {t.timer.liveSession}
              </div>
              <div className="font-mono text-sm font-bold text-teal tabular-nums">
                +{currentClock.full}
              </div>
            </div>
          )}
        </div>

        {isRunning && (
          <div className="mt-3">
            <input
              type="text"
              value={sessionNote}
              onChange={(e) => setSessionNote(e.target.value)}
              placeholder={t.timer.notePlaceholder}
              className="h-10 w-full rounded-xl border border-white/15 bg-white/10 px-3 text-sm text-white placeholder:text-white/45 focus:border-teal focus:outline-none"
            />
          </div>
        )}

        <div className="mt-4">
          {!isRunning ? (
            <button
              type="button"
              disabled={isPending}
              onClick={handleStart}
              className="flex min-h-12 w-full items-center justify-center gap-2 rounded-2xl bg-teal px-4 text-sm font-bold text-white shadow-md transition-all hover:opacity-95 active:scale-[0.99] disabled:opacity-50"
            >
              <Play className="size-4 fill-current" />
              <span>{t.timer.start}</span>
            </button>
          ) : (
            <button
              type="button"
              disabled={isPending}
              onClick={handleStop}
              className="flex min-h-12 w-full items-center justify-center gap-2 rounded-2xl bg-berry px-4 text-sm font-bold text-white shadow-md transition-all hover:opacity-95 active:scale-[0.99] disabled:opacity-50"
            >
              <Square className="size-4 fill-current" />
              <span>{t.timer.stop}</span>
            </button>
          )}
        </div>
      </div>

      {/* QUICK MANUAL ADD */}
      <div className="border-b bg-muted/40 px-4 py-3">
        <div className="flex items-center justify-between gap-2">
          <span className="text-xs font-bold text-muted-foreground">
            {t.timer.quickAdd}
          </span>
          <div className="flex items-center gap-1.5">
            {[15, 30, 60].map((m) => (
              <button
                key={m}
                type="button"
                disabled={isPending}
                onClick={() => handleQuickMinutes(m)}
                className="min-h-8 rounded-xl border bg-card px-2.5 py-1 font-mono text-xs font-bold text-foreground transition-colors hover:border-teal/50 hover:bg-accent active:scale-95 disabled:opacity-50"
              >
                +{m === 60 ? (lang === "en" ? "1h" : "1ó") : `${m}${lang === "en" ? "m" : "p"}`}
              </button>
            ))}
            <button
              type="button"
              onClick={() => setShowManual((v) => !v)}
              className={cn(
                "flex size-8 items-center justify-center rounded-xl border transition-colors",
                showManual
                  ? "border-berry bg-berry text-white"
                  : "bg-card text-muted-foreground hover:text-foreground"
              )}
              title={t.timer.addManual}
            >
              <Plus className="size-4" />
            </button>
          </div>
        </div>

        {showManual && (
          <form
            onSubmit={handleCustomManualSubmit}
            className="mt-2.5 flex flex-col gap-2 sm:flex-row"
          >
            <Input
              type="number"
              min={1}
              max={1440}
              inputMode="numeric"
              value={manualMinutes}
              onChange={(e) => setManualMinutes(e.target.value)}
              placeholder={t.timer.customMinutes}
              className="h-10 sm:w-24"
            />
            <Input
              type="text"
              value={manualNote}
              onChange={(e) => setManualNote(e.target.value)}
              placeholder={t.timer.notePlaceholder}
              className="h-10 flex-1"
            />
            <button
              type="submit"
              disabled={isPending || !manualMinutes}
              className="min-h-10 rounded-xl bg-primary px-3.5 text-xs font-bold text-primary-foreground disabled:opacity-40"
            >
              {t.timer.addManual}
            </button>
          </form>
        )}
      </div>

      {/* GRANULAR SESSION LIST WITH PER-ENTRY DELETE */}
      <div className="p-4">
        <div className="mb-2.5 flex items-center justify-between">
          <span className="flex items-center gap-1.5 text-xs font-bold tracking-wider uppercase text-muted-foreground">
            <Clock className="size-3.5" />
            {t.timer.sessionsTitle} ({sessions.length})
          </span>
        </div>

        {sessions.length === 0 ? (
          <p className="py-2 text-xs text-muted-foreground">
            {t.timer.noSessions}
          </p>
        ) : (
          <div className="flex max-h-68 flex-col gap-1.5 overflow-y-auto pr-0.5">
            {sessions.map((s) => {
              const activeSession = s.stoppedAt === null;
              const sessionSec = activeSession ? currentRunSeconds : s.seconds;
              const isDeleting = deletingId === s.id;
              const isEditing = editingId === s.id;

              if (isEditing && !activeSession) {
                return (
                  <form
                    key={s.id}
                    onSubmit={(e) => handleSaveEdit(e, s.id)}
                    className="flex flex-col gap-2 rounded-xl border border-teal/50 bg-teal/5 p-2.5 text-xs"
                  >
                    <div className="flex items-center gap-2">
                      <Input
                        type="number"
                        min={1}
                        max={1440}
                        inputMode="numeric"
                        value={editMinutes}
                        onChange={(e) => setEditMinutes(e.target.value)}
                        placeholder={t.timer.customMinutes}
                        className="h-8 w-20 text-xs"
                      />
                      <span className="text-[0.7rem] text-muted-foreground">
                        {t.timer.customMinutes}
                      </span>
                      <Input
                        type="text"
                        value={editNote}
                        onChange={(e) => setEditNote(e.target.value)}
                        placeholder={t.timer.notePlaceholder}
                        className="h-8 flex-1 text-xs"
                      />
                    </div>
                    <div className="flex justify-end gap-1.5">
                      <button
                        type="button"
                        onClick={() => setEditingId(null)}
                        className="inline-flex h-7 items-center gap-1 rounded-lg border bg-card px-2.5 text-[0.7rem] font-semibold text-muted-foreground hover:text-foreground"
                      >
                        <X className="size-3" />
                        {t.common.cancel}
                      </button>
                      <button
                        type="submit"
                        disabled={isPending}
                        className="inline-flex h-7 items-center gap-1 rounded-lg bg-teal px-2.5 text-[0.7rem] font-bold text-white hover:opacity-90 disabled:opacity-40"
                      >
                        <Check className="size-3" />
                        {t.common.save}
                      </button>
                    </div>
                  </form>
                );
              }

              return (
                <div
                  key={s.id}
                  className={cn(
                    "flex items-center justify-between gap-2 rounded-xl border px-3 py-2 text-xs transition-opacity",
                    activeSession
                      ? "border-teal/40 bg-teal/8"
                      : "bg-muted/45",
                    isDeleting && "opacity-40"
                  )}
                >
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-1.5 font-medium text-foreground">
                      <span>
                        {new Date(s.startedAt).toLocaleString(dateLocale, {
                          month: "short",
                          day: "numeric",
                          hour: "2-digit",
                          minute: "2-digit",
                        })}
                      </span>
                      {activeSession && (
                        <span className="rounded-full bg-teal/20 px-1.5 py-0.2 text-[0.65rem] font-bold text-teal">
                          {t.timer.running}
                        </span>
                      )}
                    </div>
                    {s.note && (
                      <div className="mt-0.5 truncate text-[0.7rem] text-muted-foreground">
                        {s.note}
                      </div>
                    )}
                  </div>

                  <span className="shrink-0 font-mono text-xs font-bold tabular-nums text-foreground">
                    {activeSession
                      ? formatClock(sessionSec).full
                      : formatDuration(sessionSec, lang)}
                  </span>

                  {!activeSession && (
                    <button
                      type="button"
                      disabled={isPending}
                      onClick={() => startEditing(s)}
                      title={t.timer.editSession}
                      aria-label={t.timer.editSession}
                      className="flex size-8 shrink-0 items-center justify-center rounded-lg text-muted-foreground transition-colors hover:bg-teal/15 hover:text-teal active:scale-95 disabled:opacity-40"
                    >
                      <Pencil className="size-3.5" />
                    </button>
                  )}

                  <button
                    type="button"
                    disabled={isPending}
                    onClick={() => handleDeleteEntry(s.id)}
                    title={t.timer.deleteSession}
                    aria-label={t.timer.deleteSession}
                    className="flex size-8 shrink-0 items-center justify-center rounded-lg text-muted-foreground transition-colors hover:bg-destructive/12 hover:text-destructive active:scale-95 disabled:opacity-40"
                  >
                    <Trash2 className="size-3.5" />
                  </button>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}

