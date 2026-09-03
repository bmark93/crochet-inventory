import Link from "next/link";
import { ChevronLeft, ChevronRight, CalendarHeart } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { HUN_MONTHS, HUN_WEEKDAYS, STATUS_LABELS } from "@/lib/constants";
import { cn } from "@/lib/utils";

export const dynamic = "force-dynamic";

function daysInMonth(year: number, month: number): number {
  return new Date(Date.UTC(year, month, 0)).getUTCDate();
}

export default async function CalendarPage({
  searchParams,
}: PageProps<"/calendar">) {
  const sp = await searchParams;
  const today = new Date();
  let year = Number(sp.year) || today.getFullYear();
  let month = Number(sp.month) || today.getMonth() + 1;

  if (month < 1) {
    month = 12;
    year -= 1;
  } else if (month > 12) {
    month = 1;
    year += 1;
  }

  const numDays = daysInMonth(year, month);
  const firstDay = new Date(Date.UTC(year, month - 1, 1));
  const lastDay = new Date(Date.UTC(year, month - 1, numDays, 23, 59, 59));

  const projects = await prisma.project.findMany({
    where: {
      status: "active",
      deadline: { gte: firstDay, lte: lastDay },
    },
    orderBy: { deadline: "asc" },
  });

  const byDay = new Map<number, typeof projects>();
  for (const p of projects) {
    if (!p.deadline) continue;
    const day = p.deadline.getUTCDate();
    if (!byDay.has(day)) byDay.set(day, []);
    byDay.get(day)!.push(p);
  }

  // Monday = 0 ... Sunday = 6
  const leading = (firstDay.getUTCDay() + 6) % 7;
  const weeks: (number | null)[][] = [];
  let week: (number | null)[] = new Array(leading).fill(null);
  for (let day = 1; day <= numDays; day++) {
    week.push(day);
    if (week.length === 7) {
      weeks.push(week);
      week = [];
    }
  }
  if (week.length) {
    while (week.length < 7) week.push(null);
    weeks.push(week);
  }

  const prev = month === 1 ? { year: year - 1, month: 12 } : { year, month: month - 1 };
  const next = month === 12 ? { year: year + 1, month: 1 } : { year, month: month + 1 };

  const isToday = (day: number) =>
    year === today.getFullYear() &&
    month === today.getMonth() + 1 &&
    day === today.getDate();

  return (
    <div className="mx-auto max-w-5xl">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-2">
        <h1 className="text-2xl font-bold" style={{ fontFamily: "var(--font-playfair)" }}>
          {HUN_MONTHS[month - 1]} {year}
        </h1>
        <div className="flex gap-2">
          <Link
            href={`/calendar?year=${prev.year}&month=${prev.month}`}
            className="flex size-8 items-center justify-center rounded-lg border hover:bg-accent"
          >
            <ChevronLeft className="size-4" />
          </Link>
          <Link
            href="/calendar"
            className="rounded-lg border px-3 py-1.5 text-sm hover:bg-accent"
          >
            Ma
          </Link>
          <Link
            href={`/calendar?year=${next.year}&month=${next.month}`}
            className="flex size-8 items-center justify-center rounded-lg border hover:bg-accent"
          >
            <ChevronRight className="size-4" />
          </Link>
        </div>
      </div>

      <div className="grid grid-cols-7 gap-1.5">
        {HUN_WEEKDAYS.map((wd) => (
          <div
            key={wd}
            className="pb-1 text-center text-xs font-bold tracking-wide text-muted-foreground uppercase"
          >
            {wd}
          </div>
        ))}

        {weeks.flatMap((w, wi) =>
          w.map((day, di) => (
            <div
              key={`${wi}-${di}`}
              className={cn(
                "flex min-h-24 flex-col gap-0.5 overflow-hidden rounded-xl p-1.5",
                day === null
                  ? "bg-transparent"
                  : "border bg-card",
                day !== null && isToday(day) && "border-berry ring-2 ring-berry/15"
              )}
            >
              {day !== null && (
                <>
                  <div
                    className={cn(
                      "text-xs font-bold text-muted-foreground",
                      isToday(day) && "text-berry"
                    )}
                  >
                    {day}
                  </div>
                  {(byDay.get(day) ?? []).map((p) => (
                    <Link
                      key={p.id}
                      href={`/projects/${p.id}`}
                      title={p.title ?? undefined}
                      className="truncate rounded-md bg-blue-100 px-1.5 py-0.5 text-xs font-semibold text-blue-700"
                    >
                      {p.title || "Névtelen"}
                    </Link>
                  ))}
                </>
              )}
            </div>
          ))
        )}
      </div>

      {projects.length === 0 && (
        <div className="py-16 text-center opacity-90">
          <div className="from-berry/20 to-plum/20 mx-auto mb-4 flex size-20 items-center justify-center rounded-full bg-gradient-to-br">
            <CalendarHeart className="text-berry size-8" />
          </div>
          <h3 className="mb-1 text-lg font-bold">
            Nincs határidős, futó projekt ebben a hónapban
          </h3>
          <p className="text-sm text-muted-foreground">
            A {STATUS_LABELS.active} státuszú projektek határideje jelenik meg itt.
          </p>
        </div>
      )}
    </div>
  );
}
