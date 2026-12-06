"use client";

import { useEffect, useState, useTransition } from "react";
import Link from "next/link";
import { Check, Clock, Pencil, Play, Square, Trash2, X } from "lucide-react";
import {
  deleteTimeEntry,
  discardStandaloneTimer,
  startStandaloneTimer,
  stopStandaloneTimer,
  updateTimeEntry,
} from "@/app/actions/projects";
import { Input } from "@/components/ui/input";
import { formatClock, formatDuration } from "@/lib/money";
import { cn } from "@/lib/utils";
import type { Lang, getDictionary } from "@/lib/i18n/dictionaries";

export type ProjectOption = {
  id: number;
  title: string;
  customerName: string | null;
  status: string | null;
  isClosed: boolean;
};

export type RecentSessionRow = {
  id: number;
  projectId: number;
  projectTitle: string;
  startedAt: string;
  seconds: number;
  note: string | null;
};

export function StandaloneTimer({
  runningEntryId,
  runningSinceMs,
  projects,
  recentSessions,
  lang,
  t,
}: {
  runningEntryId: number | null;
  runningSinceMs: number | null;
  projects: ProjectOption[];
  recentSessions: RecentSessionRow[];
  lang: Lang;
  t: ReturnType<typeof getDictionary>;
}) {
  const [now, setNow] = useState(() => Date.now());
  const [isPending, startTransition] = useTransition();

  // Assign modal state shown when user clicks Stop
  const [assignModalOpen, setAssignModalOpen] = useState(false);
  const [pausedElapsedSec, setPausedElapsedSec] = useState(0);
  const [selectedProjectId, setSelectedProjectId] = useState<string>(
    projects[0] ? String(projects[0].id) : ""
  );
  const [assignNote, setAssignNote] = useState("");
  const [overrideMinutes, setOverrideMinutes] = useState("");

  // Inline edit state for recent sessions
  const [editingId, setEditingId] = useState<number | null>(null);
  const [editMinutes, setEditMinutes] = useState("");
  const [editNote, setEditNote] = useState("");

  const isRunning = runningEntryId !== null && runningSinceMs !== null;

  useEffect(() => {
    if (!isRunning || assignModalOpen) return;
    const id = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(id);
  }, [isRunning, assignModalOpen]);

  const elapsedSeconds = assignModalOpen
    ? pausedElapsedSec
    : runningSinceMs !== null
      ? Math.max(0, Math.floor((now - runningSinceMs) / 1000))
      : 0;

  const clock = formatClock(elapsedSeconds);
  const dateLocale = lang === "en" ? "en-GB" : "hu-HU";

  function handleStart() {
    startTransition(async () => {
      await startStandaloneTimer();
    });
  }

  function handleOpenStopModal() {
    const secs =
      runningSinceMs !== null
        ? Math.max(0, Math.floor((Date.now() - runningSinceMs) / 1000))
        : 0;
    setPausedElapsedSec(secs);
    setOverrideMinutes(String(Math.max(1, Math.round(secs / 60))));
    if (!selectedProjectId && projects[0]) {
      setSelectedProjectId(String(projects[0].id));
    }
    setAssignModalOpen(true);
  }

  function handleConfirmAssign(e: React.FormEvent) {
    e.preventDefault();
    if (!runningEntryId || !selectedProjectId) return;
    const pid = Number(selectedProjectId);
    const mins = Number(overrideMinutes);
    const noteToSave = assignNote;
    setAssignModalOpen(false);
    setAssignNote("");
    startTransition(async () => {
      await stopStandaloneTimer(
        runningEntryId,
        pid,
        noteToSave,
        Number.isFinite(mins) && mins >= 1 ? mins : undefined
      );
    });
  }

  function handleDiscard() {
    if (!runningEntryId) return;
    setAssignModalOpen(false);
    setAssignNote("");
    startTransition(async () => {
      await discardStandaloneTimer(runningEntryId);
    });
  }

  function startEditing(s: RecentSessionRow) {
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

  function handleDeleteEntry(entryId: number) {
    startTransition(async () => {
      await deleteTimeEntry(entryId);
    });
  }

  return (
    <div className="mx-auto flex w-full max-w-2xl flex-col gap-6">
      {/* MAIN STOPWATCH CARD */}
      <div className="overflow-hidden rounded-3xl border bg-card shadow-sm">
        <div
          className={cn(
            "relative overflow-hidden p-7 text-center transition-colors sm:p-10",
            isRunning
              ? "bg-gradient-to-br from-[#16131c] via-[#1d2730] to-[#14353b] text-white"
              : "bg-gradient-to-br from-[#1a1720] to-[#26212e] text-white"
          )}
        >
          <div className="mb-4 flex items-center justify-center gap-2">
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
            <span className="text-xs font-bold tracking-widest uppercase text-white/75">
              {isRunning ? t.timer.running : t.timer.idle}
            </span>
          </div>

          <div className="my-4 font-mono text-6xl font-bold tracking-tight tabular-nums sm:text-7xl">
            <span>{clock.hours}</span>
            <span className="mx-1 opacity-55">:</span>
            <span>{clock.minutes}</span>
            <span className="mx-1 opacity-55">:</span>
            <span className={cn(isRunning ? "text-teal" : "text-white/75")}>
              {clock.seconds}
            </span>
          </div>

          <div className="mt-6 flex flex-col items-center gap-3 sm:flex-row sm:justify-center">
            {!isRunning ? (
              <button
                type="button"
                disabled={isPending}
                onClick={handleStart}
                className="flex min-h-13 w-full max-w-xs items-center justify-center gap-2.5 rounded-2xl bg-teal px-6 py-3.5 text-base font-bold text-white shadow-lg transition-all hover:opacity-95 active:scale-[0.98] disabled:opacity-50"
              >
                <Play className="size-5 fill-current" />
                <span>{t.timer.start}</span>
              </button>
            ) : (
              <button
                type="button"
                disabled={isPending}
                onClick={handleOpenStopModal}
                className="flex min-h-13 w-full max-w-xs items-center justify-center gap-2.5 rounded-2xl bg-berry px-6 py-3.5 text-base font-bold text-white shadow-lg transition-all hover:opacity-95 active:scale-[0.98] disabled:opacity-50"
              >
                <Square className="size-5 fill-current" />
                <span>{t.timer.stopAndChoose}</span>
              </button>
            )}
          </div>
        </div>
      </div>

      {/* ASSIGN PROJECT & COMMENT MODAL AFTER STOP */}
      {assignModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/65 p-4 backdrop-blur-xs">
          <form
            onSubmit={handleConfirmAssign}
            className="w-full max-w-md rounded-3xl border bg-card p-6 shadow-2xl"
          >
            <div className="flex items-center justify-between gap-2">
              <h2 className="text-lg font-extrabold text-foreground">
                {t.timer.assignTitle}
              </h2>
              <button
                type="button"
                onClick={() => setAssignModalOpen(false)}
                className="rounded-xl p-1.5 text-muted-foreground hover:bg-muted hover:text-foreground"
              >
                <X className="size-5" />
              </button>
            </div>

            <div className="mt-3 rounded-2xl bg-muted/60 px-4 py-3 text-center font-mono text-2xl font-bold tabular-nums text-foreground">
              {clock.full}
            </div>

            {projects.length === 0 ? (
              <p className="mt-4 text-sm text-destructive">{t.timer.noProjects}</p>
            ) : (
              <div className="mt-4 flex flex-col gap-3.5">
                <label className="flex flex-col gap-1.5 text-xs font-bold text-muted-foreground">
                  <span>{t.timer.selectProject}</span>
                  <select
                    required
                    value={selectedProjectId}
                    onChange={(e) => setSelectedProjectId(e.target.value)}
                    className="h-11 w-full rounded-xl border bg-background px-3 text-sm font-semibold text-foreground focus:border-teal focus:outline-none"
                  >
                    {projects.map((p) => (
                      <option key={p.id} value={p.id}>
                        {p.title}
                        {p.customerName ? ` (${p.customerName})` : ""}
                        {p.isClosed ? " [Lezárt]" : ""}
                      </option>
                    ))}
                  </select>
                </label>

                <label className="flex flex-col gap-1.5 text-xs font-bold text-muted-foreground">
                  <span>{t.timer.customMinutes}</span>
                  <Input
                    type="number"
                    min={1}
                    max={1440}
                    inputMode="numeric"
                    value={overrideMinutes}
                    onChange={(e) => setOverrideMinutes(e.target.value)}
                    className="h-10"
                  />
                </label>

                <label className="flex flex-col gap-1.5 text-xs font-bold text-muted-foreground">
                  <span>{t.timer.notePlaceholder}</span>
                  <Input
                    type="text"
                    value={assignNote}
                    onChange={(e) => setAssignNote(e.target.value)}
                    placeholder={t.timer.notePlaceholder}
                    className="h-10"
                    autoFocus
                  />
                </label>
              </div>
            )}

            <div className="mt-6 flex flex-col gap-2 sm:flex-row">
              <button
                type="submit"
                disabled={isPending || projects.length === 0}
                className="flex min-h-11 flex-1 items-center justify-center gap-2 rounded-xl bg-teal px-4 text-sm font-bold text-white shadow-sm hover:opacity-95 disabled:opacity-40"
              >
                <Check className="size-4" />
                {t.timer.assignAndSave}
              </button>
              <button
                type="button"
                disabled={isPending}
                onClick={handleDiscard}
                className="min-h-11 rounded-xl border border-destructive/30 px-4 text-xs font-bold text-destructive hover:bg-destructive/10"
              >
                {t.timer.discard}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* RECENT SESSIONS LIST WITH INLINE EDIT & DELETE */}
      <div className="rounded-3xl border bg-card p-5 shadow-xs">
        <div className="mb-3 flex items-center gap-2 text-xs font-bold tracking-wider uppercase text-muted-foreground">
          <Clock className="size-4" />
          {t.timer.recentSessions} ({recentSessions.length})
        </div>

        {recentSessions.length === 0 ? (
          <p className="py-3 text-xs text-muted-foreground">{t.timer.noSessions}</p>
        ) : (
          <div className="flex flex-col gap-2">
            {recentSessions.map((s) => {
              const isEditing = editingId === s.id;
              if (isEditing) {
                return (
                  <form
                    key={s.id}
                    onSubmit={(e) => handleSaveEdit(e, s.id)}
                    className="flex flex-col gap-2 rounded-xl border border-teal/50 bg-teal/5 p-3 text-xs"
                  >
                    <div className="font-bold text-foreground">{s.projectTitle}</div>
                    <div className="flex flex-wrap items-center gap-2">
                      <Input
                        type="number"
                        min={1}
                        max={1440}
                        inputMode="numeric"
                        value={editMinutes}
                        onChange={(e) => setEditMinutes(e.target.value)}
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
                        className="inline-flex h-7 items-center gap-1 rounded-lg border bg-card px-2.5 text-[0.7rem] font-semibold text-muted-foreground"
                      >
                        <X className="size-3" /> {t.common.cancel}
                      </button>
                      <button
                        type="submit"
                        disabled={isPending}
                        className="inline-flex h-7 items-center gap-1 rounded-lg bg-teal px-2.5 text-[0.7rem] font-bold text-white"
                      >
                        <Check className="size-3" /> {t.common.save}
                      </button>
                    </div>
                  </form>
                );
              }

              return (
                <div
                  key={s.id}
                  className="flex items-center justify-between gap-2 rounded-xl border bg-muted/40 px-3.5 py-2.5 text-xs"
                >
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <Link
                        href={`/projects/${s.projectId}`}
                        className="font-bold text-foreground hover:underline"
                      >
                        {s.projectTitle}
                      </Link>
                      <span className="text-[0.7rem] text-muted-foreground">
                        {new Date(s.startedAt).toLocaleString(dateLocale, {
                          month: "short",
                          day: "numeric",
                          hour: "2-digit",
                          minute: "2-digit",
                        })}
                      </span>
                    </div>
                    {s.note && (
                      <div className="mt-0.5 truncate text-[0.72rem] text-muted-foreground">
                        {s.note}
                      </div>
                    )}
                  </div>

                  <span className="shrink-0 font-mono text-xs font-bold tabular-nums text-foreground">
                    {formatDuration(s.seconds, lang)}
                  </span>

                  <button
                    type="button"
                    disabled={isPending}
                    onClick={() => startEditing(s)}
                    title={t.timer.editSession}
                    className="flex size-8 shrink-0 items-center justify-center rounded-lg text-muted-foreground hover:bg-teal/15 hover:text-teal"
                  >
                    <Pencil className="size-3.5" />
                  </button>

                  <button
                    type="button"
                    disabled={isPending}
                    onClick={() => handleDeleteEntry(s.id)}
                    title={t.timer.deleteSession}
                    className="flex size-8 shrink-0 items-center justify-center rounded-lg text-muted-foreground hover:bg-destructive/12 hover:text-destructive"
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
