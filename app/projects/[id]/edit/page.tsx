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

  const [project, calculations, yarns, { lang, t }] = await Promise.all([
    prisma.project.findUnique({
      where: { id: projectId },
      include: {
        photos: true,
        attachments: true,
        yarnsUsed: {
          include: { yarn: { select: { colorHex: true } } },
        },
      },
    }),
    prisma.priceCalculation.findMany({ orderBy: { createdAt: "desc" } }),
    prisma.yarn.findMany({ orderBy: [{ brand: "asc" }, { colorName: "asc" }] }),
    getT(),
  ]);
  if (!project) notFound();

  const yarnRows: YarnRowData[] = project.yarnsUsed.map((y) => ({
    key: `row-${y.id}`,
    yarnId: y.yarnId ?? null,
    brand: y.brand ?? "",
    color: y.color ?? "",
    colorHex: y.colorHex ?? y.yarn?.colorHex ?? "#d6cfc7",
    amount: y.amount ?? "",
    weightGrams: y.weightGrams,
  }));

  return (
    <ProjectForm
      project={project}
      yarnRows={yarnRows}
      stockYarns={yarns.map((y) => ({
        id: y.id,
        brand: y.brand ?? "",
        colorName: y.colorName ?? "",
        colorHex: y.colorHex ?? "#cccccc",
        weightGrams: y.weightGrams,
        quantity: y.quantity ?? 0,
      }))}
      allCalculations={calculations}
      action={updateProject.bind(null, projectId)}
      lang={lang}
      t={t}
    />
  );
}
