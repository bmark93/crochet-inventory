import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { ProjectForm } from "@/components/project-form";
import { updateProject } from "@/app/actions/projects";
import type { YarnRowData } from "@/components/project-yarns-editor";
import { getT } from "@/lib/i18n/lang";

export const dynamic = "force-dynamic";

export default async function EditProjectPage({
  params,
}: PageProps<"/projects/[id]/edit">) {
  const { id } = await params;
  const projectId = Number(id);

  const [project, calculations, { lang, t }] = await Promise.all([
    prisma.project.findUnique({
      where: { id: projectId },
      include: {
        photos: true,
        attachments: true,
        yarnsUsed: true,
      },
    }),
    prisma.priceCalculation.findMany({ orderBy: { createdAt: "desc" } }),
    getT(),
  ]);
  if (!project) notFound();

  const yarnRows: YarnRowData[] = project.yarnsUsed.map((y) => ({
    key: `row-${y.id}`,
    brand: y.brand ?? "",
    color: y.color ?? "",
    amount: y.amount ?? "",
    weightGrams: y.weightGrams,
  }));

  return (
    <ProjectForm
      project={project}
      yarnRows={yarnRows}
      allCalculations={calculations}
      action={updateProject.bind(null, projectId)}
      lang={lang}
      t={t}
    />
  );
}
