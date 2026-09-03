import Link from "next/link";
import { KanbanSquare, XCircle } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { ProjectCard } from "@/components/project-card";
import { SearchInput } from "@/components/search-input";
import { statusLabels } from "@/lib/constants";
import { cn } from "@/lib/utils";
import { getT } from "@/lib/i18n/lang";
import { countLabel } from "@/lib/i18n/format";

export const dynamic = "force-dynamic";

export default async function ProjectListPage({
  searchParams,
}: PageProps<"/projects">) {
  const sp = await searchParams;
  const { lang, t } = await getT();
  const STATUS_LABELS = statusLabels(lang);
  const q = typeof sp.q === "string" ? sp.q : "";
  const status = typeof sp.status === "string" ? sp.status : "";

  const where = {
    AND: [
      q
        ? {
            OR: [
              { title: { contains: q } },
              { customerName: { contains: q } },
              { notes: { contains: q } },
            ],
          }
        : {},
      status ? { status } : {},
    ],
  };

  const projects = await prisma.project.findMany({
    where,
    include: { photos: true },
    orderBy: [{ deadline: "asc" }, { createdAt: "desc" }],
  });

  const statusHref = (key: string) => {
    const params = new URLSearchParams();
    if (q) params.set("q", q);
    if (key) params.set("status", key);
    const qs = params.toString();
    return `/projects${qs ? `?${qs}` : ""}`;
  };

  return (
    <div>
      <div className="mb-6 flex flex-wrap items-center gap-3">
        <form method="get" action="/projects" className="w-full sm:max-w-sm">
          {status && <input type="hidden" name="status" value={status} />}
          <SearchInput name="q" defaultValue={q} placeholder={t.projects.searchPlaceholder} />
        </form>

        <div className="flex flex-wrap gap-1.5">
          {Object.entries(STATUS_LABELS).map(([key, label]) => (
            <Link
              key={key}
              href={statusHref(key)}
              className={cn(
                "rounded-full border px-3 py-1 text-xs font-semibold",
                status === key
                  ? "border-berry bg-berry text-white"
                  : "border-border text-muted-foreground hover:bg-accent"
              )}
            >
              {label}
            </Link>
          ))}
        </div>

        <span className="bg-berry/10 text-berry-dark ml-auto flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold">
          <KanbanSquare className="size-3.5" />
          {countLabel(projects.length, lang, t.projects.countUnit, "project")}
        </span>
        {(q || status) && (
          <Link
            href="/projects"
            className="flex items-center gap-1 text-sm text-muted-foreground hover:text-berry"
          >
            <XCircle className="size-4" /> {t.common.clear}
          </Link>
        )}
      </div>

      {projects.length > 0 ? (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 md:grid-cols-3 xl:grid-cols-4">
          {projects.map((project) => (
            <ProjectCard key={project.id} project={project} />
          ))}
        </div>
      ) : (
        <div className="py-16 text-center opacity-90">
          <div className="from-berry/20 to-plum/20 mx-auto mb-4 flex size-20 items-center justify-center rounded-full bg-gradient-to-br">
            <KanbanSquare className="text-berry size-8" />
          </div>
          <h3 className="mb-1 text-lg font-bold">
            {q || status ? t.common.noResults : t.projects.noProjectsYet}
          </h3>
          <p className="mb-3 text-sm text-muted-foreground">
            {q || status ? t.common.tryDifferentSearch : t.projects.addFirstProject}
          </p>
          {!q && !status && (
            <Link
              href="/projects/add"
              className="inline-flex rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground"
            >
              {t.projects.addProjectCta}
            </Link>
          )}
        </div>
      )}
    </div>
  );
}
