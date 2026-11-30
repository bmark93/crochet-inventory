import Link from "next/link";
import { notFound } from "next/navigation";
import { Coins, Pencil, ScanBarcode, Store } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { Button } from "@/components/ui/button";
import { deleteYarn } from "@/app/actions/yarns";
import { DeleteButton } from "@/components/delete-button";
import { PhotoLightbox } from "@/components/photo-lightbox";
import { cleanLegacyNone } from "@/lib/money";
import { getT } from "@/lib/i18n/lang";

export const dynamic = "force-dynamic";

export default async function YarnDetailPage({
  params,
}: PageProps<"/yarns/[id]">) {
  const { id } = await params;
  const yarn = await prisma.yarn.findUnique({
    where: { id: Number(id) },
    include: {
      projectYarns: {
        include: { project: { select: { id: true, title: true } } },
      },
    },
  });
  if (!yarn) notFound();
  const { t } = await getT();
  const hex = yarn.colorHex ?? "#cccccc";

  return (
    <div className="mx-auto max-w-2xl space-y-5">
      <div className="flex flex-wrap items-center gap-3 rounded-3xl border bg-card p-4 shadow-2xs sm:p-5">
        <Button
          variant="outline"
          size="icon"
          className="rounded-xl"
          render={<Link href="/yarns" />}
        >
          ←
        </Button>
        <div className="min-w-0 flex-1">
          <h1 className="truncate text-2xl font-extrabold tracking-tight">
            {cleanLegacyNone(yarn.brand) || t.yarns.unnamedYarn}
          </h1>
          <div className="mt-0.5 flex items-center gap-2 text-xs text-muted-foreground">
            <span
              className="size-3.5 rounded-full border"
              style={{ background: hex }}
            />
            <span>{cleanLegacyNone(yarn.colorName) || t.common.notSet}</span>
          </div>
        </div>
        <Button
          variant="outline"
          size="sm"
          className="min-h-9 rounded-xl"
          render={<Link href={`/yarns/${yarn.id}/edit`} />}
        >
          <Pencil className="size-4" /> {t.common.edit}
        </Button>
        <DeleteButton
          action={deleteYarn.bind(null, yarn.id)}
          confirmText={t.yarns.confirmDelete}
        />
      </div>

      <div className="overflow-hidden rounded-3xl border bg-card shadow-2xs">
        <div className="h-2 w-full" style={{ background: hex }} />
        {yarn.photoFilename ? (
          <div className="p-5 pb-0">
            <PhotoLightbox
              photos={[
                {
                  id: yarn.id,
                  src: `/uploads/${yarn.photoFilename}`,
                  alt: yarn.brand ?? "",
                },
              ]}
              gridClassName="grid-cols-1 sm:grid-cols-1"
              thumbClassName="aspect-[16/10] max-h-80 w-full"
            />
          </div>
        ) : (
          <div
            className="flex h-44 items-center justify-center"
            style={{ background: `${hex}22` }}
          >
            <span
              className="size-20 rounded-full border-4 border-white shadow-lg"
              style={{ background: hex }}
            />
          </div>
        )}

        <div className="grid grid-cols-2 gap-4 p-5">
          <div className="rounded-2xl bg-muted/45 p-3.5">
            <div className="text-xs font-bold tracking-wide uppercase text-muted-foreground">
              {t.yarns.quantity}
            </div>
            <div className="mt-1 font-mono text-xl font-extrabold text-berry">
              {yarn.quantity ?? 0} {t.yarns.quantitySuffix}
            </div>
          </div>

          <div className="rounded-2xl bg-muted/45 p-3.5">
            <div className="text-xs font-bold tracking-wide uppercase text-muted-foreground">
              {t.yarns.weight}
            </div>
            <div className="mt-1 font-mono text-xl font-extrabold">
              {yarn.weightGrams != null ? `${yarn.weightGrams} g` : t.common.notSet}
            </div>
          </div>

          <div className="col-span-2 flex flex-wrap items-center justify-between gap-2 rounded-2xl border bg-muted/30 px-4 py-3">
            <div className="flex items-center gap-2.5">
              <span
                className="size-7 rounded-full border-2 border-white shadow-xs"
                style={{ background: hex }}
              />
              <div>
                <div className="text-xs font-bold text-muted-foreground">
                  {t.yarns.colorLabel}
                </div>
                <div className="text-sm font-semibold">
                  {cleanLegacyNone(yarn.colorName) || t.common.notSet}
                </div>
              </div>
            </div>
            <code className="rounded-lg bg-card px-2.5 py-1 font-mono text-xs font-semibold text-muted-foreground">
              {hex}
            </code>
          </div>

          {(cleanLegacyNone(yarn.material) || cleanLegacyNone(yarn.thickness)) && (
            <div className="col-span-2 flex flex-wrap gap-2">
              {cleanLegacyNone(yarn.material) && (
                <span className="rounded-xl border bg-secondary px-3 py-1 text-xs font-semibold text-secondary-foreground">
                  {yarn.material}
                </span>
              )}
              {cleanLegacyNone(yarn.thickness) && (
                <span className="rounded-xl bg-teal/12 px-3 py-1 text-xs font-bold text-teal">
                  {yarn.thickness}
                </span>
              )}
            </div>
          )}

          {cleanLegacyNone(yarn.notes) && (
            <div className="col-span-2 rounded-2xl bg-muted/35 p-4">
              <div className="mb-1 text-xs font-bold tracking-wide uppercase text-muted-foreground">
                {t.projects.notes}
              </div>
              <div className="text-sm whitespace-pre-line">{yarn.notes}</div>
            </div>
          )}

          {(cleanLegacyNone(yarn.barcode) ||
            cleanLegacyNone(yarn.webshop) ||
            cleanLegacyNone(yarn.costPrice)) && (
            <div className="col-span-2 rounded-2xl border bg-muted/25 p-4">
              <div className="mb-2 text-xs font-bold tracking-wide uppercase text-muted-foreground">
                {t.yarns.procurement}
              </div>
              <div className="flex flex-wrap gap-4 text-sm font-medium">
                {cleanLegacyNone(yarn.barcode) && (
                  <span className="flex items-center gap-1.5 font-mono">
                    <ScanBarcode className="size-4 text-teal" />
                    {yarn.barcode}
                  </span>
                )}
                {cleanLegacyNone(yarn.webshop) && (
                  <span className="flex items-center gap-1.5">
                    <Store className="size-4 text-teal" />
                    {yarn.webshop}
                  </span>
                )}
                {cleanLegacyNone(yarn.costPrice) && (
                  <span className="flex items-center gap-1.5 font-mono font-bold">
                    <Coins className="size-4 text-berry" />
                    {yarn.costPrice}
                  </span>
                )}
              </div>
            </div>
          )}

          {yarn.projectYarns.length > 0 && (
            <div className="col-span-2 border-t pt-3">
              <div className="mb-2 text-xs font-bold tracking-wide uppercase text-muted-foreground">
                {t.yarns.usedInProjects}
              </div>
              <div className="flex flex-wrap gap-2">
                {yarn.projectYarns
                  .filter((py) => py.project !== null)
                  .map((py) => (
                    <Link
                      key={py.id}
                      href={`/projects/${py.project!.id}`}
                      className="rounded-xl border bg-muted/40 px-3 py-1.5 text-xs font-semibold hover:bg-accent"
                    >
                      {py.project!.title || `#${py.project!.id}`}
                    </Link>
                  ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

