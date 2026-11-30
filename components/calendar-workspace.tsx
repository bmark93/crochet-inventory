"use client";

import { useState } from "react";
import Link from "next/link";
import { CalendarHeart, ChevronLeft, ChevronRight, User } from "lucide-react";
import { StatusPill, statusDotTone } from "@/components/status-pill";
import { DeadlineBadge } from "@/components/deadline-badge";
import { statusLabels } from "@/lib/constants";
import { cn } from "@/lib/utils";
import type { Lang, getDictionary } from "@/lib/i18n/dictionaries";

export type CalendarProjectItem = {
  id: number;
  title: string | null;
  customerName: string | null;
  status: string | null;
  price: string | null;
  deadlineIso: string;
  day: number;
};

export function CalendarWorkspace({
  year,
  month,
  weeks,
  projects,
  prev,
  next,
  todayYear,
  todayMonth,
  todayDay,
  lang,
  t,
}: {
  year: number;
  month: number;
  weeks: (number | null)[][];
  projects: CalendarProjectItem[];
  prev: { year: number; month: number };
  next: { year: number; month: number };
  todayYear: number;
  todayMonth: number;
  todayDay: number;
  lang: Lang;
  t: ReturnType<typeof getDictionary>;
}) {
  const isCurrentMonth = year === todayYear && month === todayMonth;
  const [selectedDay, setSelectedDay] = useState<number | null>(
    isCurrentMonth ? todayDay : null
  );
  const STATUS_LABELS = statusLabels(lang);

  const byDay = new Map<number, CalendarProjectItem[]>();
  for (const p of projects) {
    if (!byDay.has(p.day)) byDay.set(p.day, []);
    byDay.get(p.day)!.push(p);
  }

  const isToday = (day: number) => isCurrentMonth && day === todayDay;

  const agendaList =
    selectedDay !== null ? (byDay.get(selectedDay) ?? []) : projects;

  return (
    <div className="mx-auto max-w-6xl space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight sm:text-3xl">
            {t.calendar.months[month - 1]} {year}
          </h1>
          <p className="mt-0.5 text-sm text-muted-foreground">
            {t.calendar.pageSubtitle}
          </p>
        </div>

        <div className="flex items-center gap-2">
          <Link
            href={`/calendar?year=${prev.year}&month=${prev.month}`}
            className="flex size-10 items-center justify-center rounded-xl border bg-card transition-colors hover:bg-accent"
          >
            <ChevronLeft className="size-4.5" />
          </Link>
          <Link
            href="/calendar"
            className="flex h-10 items-center rounded-xl border bg-card px-3.5 text-xs font-bold transition-colors hover:bg-accent"
          >
            {t.calendar.today}
          </Link>
          <Link
            href={`/calendar?year=${next.year}&month=${next.month}`}
            className="flex size-10 items-center justify-center rounded-xl border bg-card transition-colors hover:bg-accent"
          >
            <ChevronRight className="size-4.5" />
          </Link>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        {/* MONTH CALENDAR GRID */}
        <div className="rounded-3xl border bg-card p-3.5 shadow-2xs sm:p-5 lg:col-span-8">
          <div className="mb-2 grid grid-cols-7 gap-1">
            {t.calendar.weekdays.map((wd) => (
              <div
                key={wd}
                className="py-1 text-center text-[0.7rem] font-bold tracking-wider uppercase text-muted-foreground"
              >
                {wd}
              </div>
            ))}
          </div>

          <div className="grid grid-cols-7 gap-1 sm:gap-1.5">
            {weeks.flatMap((w, wi) =>
              w.map((day, di) => {
                if (day === null) {
                  return (
                    <div
                      key={`${wi}-${di}`}
                      className="min-h-12 rounded-xl sm:min-h-24"
                    />
                  );
                }

                const dayProjects = byDay.get(day) ?? [];
                const selected = selectedDay === day;
                const todayMatch = isToday(day);

                return (
                  <button
                    key={`${wi}-${di}`}
                    type="button"
                    onClick={() =>
                      setSelectedDay((cur) => (cur === day ? null : day))
                    }
                    className={cn(
                      "flex min-h-13 flex-col items-center rounded-2xl border p-1.5 text-left transition-all sm:min-h-24 sm:items-stretch sm:p-2",
                      selected
                        ? "border-berry bg-berry/8 ring-2 ring-berry/20"
                        : todayMatch
                          ? "border-teal/50 bg-teal/6"
                          : "border-border/70 bg-muted/20 hover:bg-accent/50"
                    )}
                  >
                    <div className="flex w-full items-center justify-center sm:justify-between">
                      <span
                        className={cn(
                          "flex size-6 items-center justify-center rounded-full font-mono text-xs font-bold",
                          todayMatch
                            ? "bg-teal text-white"
                            : selected
                              ? "text-berry"
                              : "text-foreground"
                        )}
                      >
                        {day}
                      </span>
                      {dayProjects.length > 0 && (
                        <span className="hidden font-mono text-[0.65rem] font-bold text-muted-foreground sm:inline">
                          {dayProjects.length}
                        </span>
                      )}
                    </div>

                    {/* Mobile dot indicators */}
                    {dayProjects.length > 0 && (
                      <div className="mt-1 flex items-center justify-center gap-1 sm:hidden">
                        {dayProjects.slice(0, 3).map((p) => (
                          <span
                            key={p.id}
                            className={cn(
                              "size-1.5 rounded-full",
                              statusDotTone(p.status)
                            )}
                          />
                        ))}
                      </div>
                    )}

                    {/* Desktop compact chips */}
                    <div className="mt-1 hidden flex-col gap-1 overflow-hidden sm:flex">
                      {dayProjects.slice(0, 2).map((p) => (
                        <span
                          key={p.id}
                          className="truncate rounded-md bg-card px-1.5 py-0.5 text-[0.68rem] font-semibold text-foreground shadow-2xs ring-1 ring-border"
                        >
                          {p.title || t.calendar.unnamed}
                        </span>
                      ))}
                      {dayProjects.length > 2 && (
                        <span className="px-1 text-[0.65rem] font-bold text-muted-foreground">
                          +{dayProjects.length - 2}
                        </span>
                      )}
                    </div>
                  </button>
                );
              })
            )}
          </div>
        </div>

        {/* MOBILE & DESKTOP AGENDA PANEL */}
        <div className="rounded-3xl border bg-card p-5 shadow-2xs lg:col-span-4">
          <div className="mb-3.5 flex items-center justify-between gap-2">
            <h2 className="text-sm font-extrabold tracking-tight">
              {selectedDay !== null
                ? `${t.calendar.months[month - 1]} ${selectedDay}.`
                : t.calendar.monthOverview}
            </h2>
            {selectedDay !== null && (
              <button
                type="button"
                onClick={() => setSelectedDay(null)}
                className="text-xs font-bold text-berry hover:underline"
              >
                {t.calendar.monthOverview}
              </button>
            )}
          </div>

          {agendaList.length === 0 ? (
            <div className="py-10 text-center">
              <div className="mx-auto mb-3 flex size-12 items-center justify-center rounded-2xl bg-berry/10 text-berry">
                <CalendarHeart className="size-6" />
              </div>
              <p className="text-sm font-medium text-muted-foreground">
                {selectedDay !== null
                  ? t.calendar.noProjectsOnDay
                  : t.calendar.noProjectsThisMonth}
              </p>
            </div>
          ) : (
            <div className="flex flex-col gap-2.5">
              {agendaList.map((p) => (
                <Link
                  key={p.id}
                  href={`/projects/${p.id}`}
                  className="flex flex-col gap-2 rounded-2xl border bg-muted/35 p-3.5 transition-colors hover:bg-accent/60"
                >
                  <div className="flex items-start justify-between gap-2">
                    <span className="font-bold leading-snug">
                      {p.title || t.calendar.unnamed}
                    </span>
                    <StatusPill
                      status={p.status}
                      label={STATUS_LABELS[p.status ?? "active"] ?? ""}
                    />
                  </div>
                  {p.customerName && (
                    <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
                      <User className="size-3.5" />
                      <span>{p.customerName}</span>
                    </div>
                  )}
                  <div className="flex items-center justify-between gap-2 pt-0.5">
                    <DeadlineBadge
                      deadline={p.deadlineIso}
                      lang={lang}
                      t={t}
                    />
                    {p.price && (
                      <span className="font-mono text-xs font-bold text-berry">
                        {p.price}
                      </span>
                    )}
                  </div>
                </Link>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
