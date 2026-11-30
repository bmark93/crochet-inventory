import { prisma } from "@/lib/prisma";
import { CalendarWorkspace } from "@/components/calendar-workspace";
import { CLOSED_PROJECT_STATUSES } from "@/lib/constants";
import { cleanLegacyNone } from "@/lib/money";
import { getT } from "@/lib/i18n/lang";

export const dynamic = "force-dynamic";

function daysInMonth(year: number, month: number): number {
  return new Date(Date.UTC(year, month, 0)).getUTCDate();
}

export default async function CalendarPage({
  searchParams,
}: PageProps<"/calendar">) {
  const sp = await searchParams;
  const { lang, t } = await getT();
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
      AND: [
        {
          OR: [
            { status: null },
            { status: { notIn: [...CLOSED_PROJECT_STATUSES] } },
          ],
        },
        { deadline: { gte: firstDay, lte: lastDay } },
      ],
    },
    orderBy: { deadline: "asc" },
  });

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

  const prev =
    month === 1 ? { year: year - 1, month: 12 } : { year, month: month - 1 };
  const next =
    month === 12 ? { year: year + 1, month: 1 } : { year, month: month + 1 };

  const items = projects
    .filter((p): p is typeof p & { deadline: Date } => p.deadline !== null)
    .map((p) => ({
      id: p.id,
      title: cleanLegacyNone(p.title) || null,
      customerName: cleanLegacyNone(p.customerName) || null,
      status: p.status || "active",
      price: cleanLegacyNone(p.price) || null,
      deadlineIso: p.deadline.toISOString(),
      day: p.deadline.getUTCDate(),
    }));

  return (
    <CalendarWorkspace
      year={year}
      month={month}
      weeks={weeks}
      projects={items}
      prev={prev}
      next={next}
      todayYear={today.getFullYear()}
      todayMonth={today.getMonth() + 1}
      todayDay={today.getDate()}
      lang={lang}
      t={t}
    />
  );
}

