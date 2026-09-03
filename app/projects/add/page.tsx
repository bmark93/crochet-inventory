import { prisma } from "@/lib/prisma";
import { ProjectForm } from "@/components/project-form";
import { createProject } from "@/app/actions/projects";

export const dynamic = "force-dynamic";

export default async function AddProjectPage() {
  const calculations = await prisma.priceCalculation.findMany({
    orderBy: { createdAt: "desc" },
  });

  return (
    <ProjectForm
      project={null}
      yarnRows={[]}
      allCalculations={calculations}
      action={createProject}
    />
  );
}
