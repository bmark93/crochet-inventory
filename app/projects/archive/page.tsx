import { prisma } from "@/lib/prisma";
import { ProjectsWorkspace } from "@/components/projects-workspace";
import { CLOSED_PROJECT_STATUSES, closedStatusLabels } from "@/lib/constants";
import { parseMoney } from "@/lib/money";
import { toProjectCardItem } from "@/lib/project-mapper";
import { getT } from "@/lib/i18n/lang";

export const dynamic = "force-dynamic";

export default async function ArchivedProjectsPage() {
  const { lang, t } = await getT();

  const [archivedProjects, openCount] = await Promise.all([
    prisma.project.findMany({
      where: {
        status: { in: [...CLOSED_PROJECT_STATUSES] },
      },
      include: {
        photos: true,
        timeEntries: true,
        yarnsUsed: {
          include: { yarn: { select: { colorHex: true } } },
        },
      },
      orderBy: [{ createdAt: "desc" }],
    }),
    prisma.project.count({
      where: {
        OR: [
          { status: null },
          { status: { notIn: [...CLOSED_PROJECT_STATUSES] } },
        ],
      },
    }),
  ]);

  const archiveTotalHuf = archivedProjects
    .filter((p) => p.status === "completed")
    .reduce((sum, p) => sum + (parseMoney(p.price) ?? 0), 0);

  const items = archivedProjects.map(toProjectCardItem);

  return (
    <ProjectsWorkspace
      mode="archive"
      projects={items}
      statusFilterOptions={closedStatusLabels(lang)}
      openCount={openCount}
      archiveCount={items.length}
      archiveTotalHuf={archiveTotalHuf}
      lang={lang}
      t={t}
    />
  );
}
