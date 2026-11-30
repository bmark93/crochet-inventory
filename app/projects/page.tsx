import { prisma } from "@/lib/prisma";
import { ProjectsWorkspace } from "@/components/projects-workspace";
import { CLOSED_PROJECT_STATUSES, openStatusLabels } from "@/lib/constants";
import { toProjectCardItem } from "@/lib/project-mapper";
import { getT } from "@/lib/i18n/lang";

export const dynamic = "force-dynamic";

export default async function ProjectListPage() {
  const { lang, t } = await getT();

  const [openProjects, archiveCount] = await Promise.all([
    prisma.project.findMany({
      where: {
        OR: [
          { status: null },
          { status: { notIn: [...CLOSED_PROJECT_STATUSES] } },
        ],
      },
      include: {
        photos: true,
        timeEntries: true,
        yarnsUsed: {
          include: { yarn: { select: { colorHex: true } } },
        },
      },
      orderBy: [{ deadline: "asc" }, { createdAt: "desc" }],
    }),
    prisma.project.count({
      where: { status: { in: [...CLOSED_PROJECT_STATUSES] } },
    }),
  ]);

  // Sort projects with deadlines first, null deadlines last
  const sorted = [...openProjects].sort((a, b) => {
    if (a.deadline && b.deadline) return a.deadline.getTime() - b.deadline.getTime();
    if (a.deadline) return -1;
    if (b.deadline) return 1;
    return (b.createdAt?.getTime() ?? 0) - (a.createdAt?.getTime() ?? 0);
  });

  const items = sorted.map(toProjectCardItem);

  return (
    <ProjectsWorkspace
      mode="open"
      projects={items}
      statusFilterOptions={openStatusLabels(lang)}
      openCount={items.length}
      archiveCount={archiveCount}
      lang={lang}
      t={t}
    />
  );
}

