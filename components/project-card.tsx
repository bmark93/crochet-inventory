import Link from "next/link";
import { ImageIcon, User } from "lucide-react";
import type { Project, ProjectPhoto } from "@/lib/generated/prisma/client";
import { statusLabels } from "@/lib/constants";
import { DeadlineBadge } from "@/components/deadline-badge";
import { SafeImage } from "@/components/safe-image";
import { getT } from "@/lib/i18n/lang";

export async function ProjectCard({
  project,
}: {
  project: Project & { photos: ProjectPhoto[] };
}) {
  const { lang, t } = await getT();
  const STATUS_LABELS = statusLabels(lang);
  const placeholder = (
    <div className="flex h-full w-full items-center justify-center">
      <ImageIcon className="size-8 text-white/40" />
    </div>
  );

  return (
    <Link href={`/projects/${project.id}`} className="block">
      <div className="overflow-hidden rounded-2xl bg-card shadow-sm transition-all hover:-translate-y-1.5 hover:shadow-lg">
        <div className="relative h-50 overflow-hidden bg-gradient-to-br from-[#c7517a] to-[#8b3da8]">
          {project.photos[0] ? (
            <SafeImage
              src={`/uploads/${project.photos[0].filename}`}
              alt={project.title ?? ""}
              className="h-full w-full object-cover"
              fallback={placeholder}
            />
          ) : (
            placeholder
          )}
          <span
            className={`absolute top-2.5 right-2.5 rounded-full px-2.5 py-1 text-[0.7rem] font-bold tracking-wide ${statusBadgeClass(project.status)}`}
          >
            {STATUS_LABELS[project.status ?? ""] ?? project.status}
          </span>
        </div>

        <div className="px-3.5 pt-2.5 pb-1">
          <h3
            className="line-clamp-2 text-base leading-tight font-bold"
            style={{ fontFamily: "var(--font-playfair)" }}
          >
            {project.title || t.projects.unnamedProject}
          </h3>
          {project.customerName && (
            <div className="mt-0.5 flex items-center gap-1 text-sm text-muted-foreground">
              <User className="size-3.5" />
              {project.customerName}
            </div>
          )}
        </div>

        <div className="flex items-center justify-between gap-2 border-t bg-muted px-3.5 py-2">
          <DeadlineBadge deadline={project.deadline} />
          {project.price && (
            <span className="ml-auto text-sm font-bold text-berry">
              {project.price}
            </span>
          )}
        </div>
      </div>
    </Link>
  );
}

function statusBadgeClass(status: string | null) {
  switch (status) {
    case "active":
      return "bg-blue-100 text-blue-700";
    case "waiting":
      return "bg-amber-100 text-amber-700";
    case "completed":
      return "bg-green-100 text-green-700";
    case "cancelled":
      return "bg-gray-100 text-gray-500";
    default:
      return "bg-gray-100 text-gray-500";
  }
}
