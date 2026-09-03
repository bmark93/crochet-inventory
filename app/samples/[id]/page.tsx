import Link from "next/link";
import { notFound } from "next/navigation";
import { ImageOff } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { Button } from "@/components/ui/button";
import { DeleteButton } from "@/components/delete-button";
import { SafeImage } from "@/components/safe-image";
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
    <div className="mx-auto max-w-xl">
      <div className="mb-6 flex items-center gap-3">
        <Button variant="outline" size="icon" render={<Link href="/samples" />}>
          ←
        </Button>
        <h1 className="flex-1 text-2xl font-bold" style={{ fontFamily: "var(--font-playfair)" }}>
          {sample.title || t.samples.unnamedSample}
        </h1>
        <DeleteButton
          action={deleteSample.bind(null, sample.id)}
          confirmText={t.samples.confirmDelete}
        />
      </div>

      <div className="overflow-hidden rounded-2xl border bg-card shadow-sm">
        <SafeImage
          src={`/uploads/${sample.filename}`}
          alt={sample.title ?? ""}
          className="max-h-125 w-full bg-muted object-contain"
          fallback={
            <div className="flex h-64 w-full items-center justify-center bg-muted">
              <ImageOff className="size-8 text-muted-foreground/50" />
            </div>
          }
        />
        {sample.notes && (
          <div className="p-5 text-sm whitespace-pre-line">{sample.notes}</div>
        )}
      </div>
    </div>
  );
}
