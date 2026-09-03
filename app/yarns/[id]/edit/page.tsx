import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { YarnForm } from "@/components/yarn-form";
import { updateYarn } from "@/app/actions/yarns";
import { getT } from "@/lib/i18n/lang";

export const dynamic = "force-dynamic";

export default async function EditYarnPage({
  params,
}: PageProps<"/yarns/[id]/edit">) {
  const { id } = await params;
  const yarnId = Number(id);

  const [yarn, brands, materials, { t }] = await Promise.all([
    prisma.yarn.findUnique({ where: { id: yarnId } }),
    prisma.yarn.findMany({ select: { brand: true }, distinct: ["brand"] }),
    prisma.yarn.findMany({
      select: { material: true },
      distinct: ["material"],
    }),
    getT(),
  ]);

  if (!yarn) notFound();

  return (
    <YarnForm
      yarn={yarn}
      allBrands={brands.map((b) => b.brand).filter((b): b is string => !!b).sort()}
      allMaterials={materials
        .map((m) => m.material)
        .filter((m): m is string => !!m)
        .sort()}
      action={updateYarn.bind(null, yarnId)}
      t={t}
    />
  );
}
