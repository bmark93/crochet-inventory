import { prisma } from "@/lib/prisma";
import { ProjectForm } from "@/components/project-form";
import { createProject } from "@/app/actions/projects";
import { getT } from "@/lib/i18n/lang";

export const dynamic = "force-dynamic";

export default async function AddProjectPage() {
  const [calculations, { lang, t }] = await Promise.all([
    prisma.priceCalculation.findMany({ orderBy: { createdAt: "desc" } }),
    getT(),
  ]);

  return (
    <ProjectForm
      project={null}
      yarnRows={[]}
      allCalculations={calculations}
      action={createProject}
      lang={lang}
      t={t}
    />
  );
}
