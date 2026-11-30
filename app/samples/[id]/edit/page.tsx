import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { SampleForm } from "@/components/sample-form";
import { updateSample } from "@/app/actions/samples";
import { getT } from "@/lib/i18n/lang";

export const dynamic = "force-dynamic";

export default async function EditSamplePage({
  params,
}: PageProps<"/samples/[id]/edit">) {
  const { id } = await params;
  const sampleId = Number(id);

  const [sample, { t }] = await Promise.all([
    prisma.sample.findUnique({ where: { id: sampleId } }),
    getT(),
  ]);
  if (!sample) notFound();

  return (
    <SampleForm
      sample={sample}
      action={updateSample.bind(null, sample.id)}
      t={t}
    />
  );
}
