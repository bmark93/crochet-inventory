import Link from "next/link";
import { notFound } from "next/navigation";
import { Pencil } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { Button } from "@/components/ui/button";
import { DeleteButton } from "@/components/delete-button";
import { PhotoLightbox } from "@/components/photo-lightbox";
import { deleteSample } from "@/app/actions/samples";
import { getT } from "@/lib/i18n/lang";

export const dynamic = "force-dynamic";

export default async function SampleDetailPage({
  params,
}: PageProps<"/samples/[id]">) {
  const { id } = await params;
  const sample = await prisma.sample.findUnique({ where: { id: Number(id) } });
  if (!sample) notFound();
  const { t } = await getT();

  return (
    <div className="mx-auto max-w-xl space-y-5">
      <div className="flex flex-wrap items-center gap-3 rounded-3xl border bg-card p-4 shadow-2xs sm:p-5">
        <Button
          variant="outline"
          size="icon"
          className="rounded-xl"
          render={<Link href="/samples" />}
        >
          ←
        </Button>
        <h1 className="min-w-0 flex-1 truncate text-xl font-extrabold tracking-tight sm:text-2xl">
          {sample.title || t.samples.unnamedSample}
        </h1>
        <Button
          variant="outline"
          size="sm"
          className="min-h-9 rounded-xl"
          render={<Link href={`/samples/${sample.id}/edit`} />}
        >
          <Pencil className="size-4" /> {t.common.edit}
        </Button>
        <DeleteButton
          action={deleteSample.bind(null, sample.id)}
          confirmText={t.samples.confirmDelete}
        />
      </div>

      <div className="overflow-hidden rounded-3xl border bg-card p-5 shadow-2xs">
        <PhotoLightbox
          photos={[
            {
              id: sample.id,
              src: `/uploads/${sample.filename}`,
              alt: sample.title ?? "",
            },
          ]}
          gridClassName="grid-cols-1 sm:grid-cols-1"
          thumbClassName="aspect-square max-h-110 w-full"
        />
        {sample.notes && (
          <div className="mt-4 rounded-2xl bg-muted/40 p-4 text-sm leading-relaxed whitespace-pre-line">
            {sample.notes}
          </div>
        )}
      </div>
    </div>
  );
}

