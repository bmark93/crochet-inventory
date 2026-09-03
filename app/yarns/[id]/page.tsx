import Link from "next/link";
import { notFound } from "next/navigation";
import { Pencil, ScanBarcode, Store, Coins } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { Button } from "@/components/ui/button";
import { deleteYarn } from "@/app/actions/yarns";
import { DeleteButton } from "@/components/delete-button";
import { SafeImage } from "@/components/safe-image";
import { getT } from "@/lib/i18n/lang";

export const dynamic = "force-dynamic";

export default async function YarnDetailPage({
  params,
}: PageProps<"/yarns/[id]">) {
  const { id } = await params;
  const yarn = await prisma.yarn.findUnique({ where: { id: Number(id) } });
  if (!yarn) notFound();
  const { t } = await getT();

  const placeholder = (
    <div
      className="flex h-50 items-center justify-center"
      style={{ background: `${yarn.colorHex}22` }}
    >
      <span
        className="size-22 rounded-full border-5 border-white shadow-lg"
        style={{ background: yarn.colorHex ?? "#ccc" }}
      />
    </div>
  );

  return (
    <div className="mx-auto max-w-xl">
      <div className="mb-6 flex items-center gap-3">
        <Button variant="outline" size="icon" render={<Link href="/yarns" />}>
          ←
        </Button>
        <h1
          className="flex-1 text-2xl font-bold"
          style={{ fontFamily: "var(--font-playfair)" }}
        >
          {yarn.brand || t.yarns.unnamedYarn}
        </h1>
        <Button
          variant="outline"
          size="sm"
          render={<Link href={`/yarns/${yarn.id}/edit`} />}
        >
          <Pencil /> {t.common.edit}
        </Button>
        <DeleteButton
          action={deleteYarn.bind(null, yarn.id)}
          confirmText={t.yarns.confirmDelete}
        />
      </div>

      <div className="overflow-hidden rounded-2xl border bg-card shadow-sm">
        {yarn.photoFilename ? (
          <SafeImage
            src={`/uploads/${yarn.photoFilename}`}
            alt={yarn.brand ?? ""}
            className="max-h-105 w-full bg-muted object-contain"
            fallback={placeholder}
          />
        ) : (
          placeholder
        )}

        <div className="grid grid-cols-2 gap-4 p-5">
          <div>
            <div className="text-muted-foreground text-xs font-bold tracking-wide uppercase">
              {t.yarns.quantity}
            </div>
            <div className="text-berry text-base font-bold">
              {yarn.quantity ?? 1} {t.yarns.quantitySuffix}
            </div>
          </div>

          {yarn.weightGrams != null && (
            <div>
              <div className="text-muted-foreground text-xs font-bold tracking-wide uppercase">
                {t.yarns.weight}
              </div>
              <div className="text-base">{yarn.weightGrams} g</div>
            </div>
          )}

          <div className="col-span-2">
            <div className="text-muted-foreground text-xs font-bold tracking-wide uppercase">
              {t.yarns.colorLabel}
            </div>
            <div className="mt-1 flex items-center gap-2">
              <span
                className="size-6 rounded-full border"
                style={{ background: yarn.colorHex ?? "#ccc" }}
              />
              <span>{yarn.colorName || t.common.notSet}</span>
              <code className="text-muted-foreground text-xs">
                {yarn.colorHex}
              </code>
            </div>
          </div>

          {(yarn.material || yarn.thickness) && (
            <div className="col-span-2 flex flex-wrap gap-2">
              {yarn.material && (
                <span className="rounded-md border bg-secondary px-2 py-0.5 text-xs font-semibold text-secondary-foreground">
                  {yarn.material}
                </span>
              )}
              {yarn.thickness && (
                <span className="rounded-md bg-gradient-to-br from-berry to-plum px-2 py-0.5 text-xs font-semibold text-white">
                  {yarn.thickness}
                </span>
              )}
            </div>
          )}

          {yarn.notes && (
            <div className="col-span-2">
              <div className="text-muted-foreground text-xs font-bold tracking-wide uppercase">
                {t.projects.notes}
              </div>
              <div className="text-sm whitespace-pre-line">{yarn.notes}</div>
            </div>
          )}

          {(yarn.barcode || yarn.webshop || yarn.costPrice) && (
            <div className="col-span-2">
              <div className="text-muted-foreground mb-1 text-xs font-bold tracking-wide uppercase">
                {t.yarns.procurement}
              </div>
              <div className="flex flex-wrap gap-4 text-sm">
                {yarn.barcode && (
                  <span className="flex items-center gap-1">
                    <ScanBarcode className="text-berry size-4" />
                    {yarn.barcode}
                  </span>
                )}
                {yarn.webshop && (
                  <span className="flex items-center gap-1">
                    <Store className="text-berry size-4" />
                    {yarn.webshop}
                  </span>
                )}
                {yarn.costPrice && (
                  <span className="flex items-center gap-1">
                    <Coins className="text-berry size-4" />
                    {yarn.costPrice}
                  </span>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
