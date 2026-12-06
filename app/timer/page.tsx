import { prisma } from "@/lib/prisma";
import { CLOSED_PROJECT_STATUSES } from "@/lib/constants";
import { getT } from "@/lib/i18n/lang";
import { StandaloneTimer } from "@/components/standalone-timer";

export const dynamic = "force-dynamic";

export default async function TimerPage() {
  const [{ lang, t }, runningStandalone, allProjects, recentEntries] =
    await Promise.all([
      getT(),
      prisma.projectTimeEntry.findFirst({
        where: { projectId: null, stoppedAt: null, startedAt: { not: null } },
        orderBy: { startedAt: "desc" },
      }),
      prisma.project.findMany({
        orderBy: [{ createdAt: "desc" }],
        select: {
          id: true,
          title: true,
          customerName: true,
          status: true,
        },
      }),
      prisma.projectTimeEntry.findMany({
        where: {
          projectId: { not: null },
          startedAt: { not: null },
          stoppedAt: { not: null },
        },
        include: { project: { select: { id: true, title: true } } },
        orderBy: { startedAt: "desc" },
        take: 25,
      }),
    ]);

  const closedSet = new Set<string>(CLOSED_PROJECT_STATUSES);
  const sortedProjects = allProjects
    .map((p) => ({
      id: p.id,
      title: p.title || `#${p.id}`,
      customerName: p.customerName,
      status: p.status,
      isClosed: p.status ? closedSet.has(p.status) : false,
    }))
    .sort((a, b) => Number(a.isClosed) - Number(b.isClosed));

  const recentSessions = recentEntries
    .filter((e) => e.project && e.startedAt && e.stoppedAt)
    .map((e) => ({
      id: e.id,
      projectId: e.project!.id,
      projectTitle: e.project!.title || `#${e.project!.id}`,
      startedAt: e.startedAt!.toISOString(),
      seconds: Math.max(
        0,
        Math.floor((e.stoppedAt!.getTime() - e.startedAt!.getTime()) / 1000)
      ),
      note: e.note,
    }));

  return (
    <div className="mx-auto flex w-full max-w-3xl flex-col gap-6">
      <div>
        <h1 className="text-2xl font-extrabold tracking-tight text-foreground sm:text-3xl">
          {t.timer.standaloneTitle}
        </h1>
        <p className="mt-1 text-sm text-muted-foreground">
          {t.timer.standaloneDesc}
        </p>
      </div>

      <StandaloneTimer
        runningEntryId={runningStandalone?.id ?? null}
        runningSinceMs={runningStandalone?.startedAt?.getTime() ?? null}
        projects={sortedProjects}
        recentSessions={recentSessions}
        lang={lang}
        t={t}
      />
    </div>
  );
}
