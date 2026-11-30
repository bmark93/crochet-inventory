"use client";

import { useTransition } from "react";
import Link from "next/link";
import { Minus, Plus } from "lucide-react";
import { adjustYarnQuantity } from "@/app/actions/yarns";
import { SafeImage } from "@/components/safe-image";
import { cn } from "@/lib/utils";
import type { getDictionary } from "@/lib/i18n/dictionaries";

export type YarnCardItem = {
  id: number;
  brand: string | null;
  material: string | null;
  thickness: string | null;
  colorName: string | null;
  colorHex: string | null;
  notes: string | null;
  photoFilename: string | null;
  quantity: number;
  weightGrams: number | null;
  barcode: string | null;
  webshop: string | null;
  costPrice: string | null;
};

export function YarnCard({
  yarn,
  t,
}: {
  yarn: YarnCardItem;
  t: ReturnType<typeof getDictionary>;
}) {
  const [isPending, startTransition] = useTransition();
  const qty = yarn.quantity ?? 0;
  const hex = yarn.colorHex || "#d6cfc7";

  const placeholder = (
    <div
      className="flex h-full w-full items-center justify-center"
      style={{ background: `${hex}1f` }}
    >
      <span
        className="size-16 rounded-full border-4 border-white shadow-md"
        style={{ background: hex }}
      />
    </div>
  );

  return (
    <div
      className={cn(
        "group flex flex-col overflow-hidden rounded-3xl border bg-card shadow-2xs transition-all hover:-translate-y-0.5 hover:border-foreground/20 hover:shadow-md",
        isPending && "opacity-60"
      )}
    >
      <Link href={`/yarns/${yarn.id}`} className="flex flex-1 flex-col">
        <div className="h-1.5 w-full" style={{ background: hex }} />
        <div className="relative aspect-[4/3] w-full overflow-hidden bg-muted">
          {yarn.photoFilename ? (
            <SafeImage
              src={`/uploads/${yarn.photoFilename}`}
              alt={yarn.brand ?? ""}
              className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-103"
              fallback={placeholder}
            />
          ) : (
            placeholder
          )}

          {qty <= 1 && (
            <span
              className={cn(
                "absolute top-2.5 right-2.5 rounded-full px-2.5 py-0.5 text-[0.68rem] font-bold backdrop-blur-md",
                qty === 0
                  ? "bg-destructive/90 text-white"
                  : "bg-amber-500/90 text-white"
              )}
            >
              {qty === 0 ? t.yarns.outOfStock : t.yarns.lowStock}
            </span>
          )}
        </div>

        <div className="flex flex-1 flex-col px-4 pt-3 pb-2.5">
          <div className="flex items-center gap-2">
            <span
              className="size-3.5 shrink-0 rounded-full border shadow-2xs"
              style={{ background: hex }}
            />
            <span className="truncate text-sm font-bold group-hover:text-berry">
              {yarn.brand || t.yarns.unnamedYarn}
            </span>
          </div>
          <div className="mt-0.5 truncate text-xs text-muted-foreground">
            {yarn.colorName || t.common.notSet}
          </div>

          <div className="mt-2.5 flex flex-wrap gap-1.5">
            {yarn.material && (
              <span className="rounded-lg bg-secondary px-2 py-0.5 text-[0.66rem] font-semibold text-secondary-foreground">
                {yarn.material}
              </span>
            )}
            {yarn.thickness && (
              <span className="rounded-lg bg-teal/12 px-2 py-0.5 text-[0.66rem] font-bold text-teal">
                {yarn.thickness.split(" / ")[0]}
              </span>
            )}
          </div>
        </div>
      </Link>

      {/* THUMB-FRIENDLY STOCK STEPPER */}
      <div className="flex items-center justify-between gap-2 border-t bg-muted/40 px-3.5 py-2">
        <span className="text-xs font-medium text-muted-foreground">
          {yarn.weightGrams ? `${yarn.weightGrams} g` : yarn.costPrice || ""}
        </span>

        <div className="flex items-center gap-1.5">
          <button
            type="button"
            disabled={isPending || qty <= 0}
            onClick={() => startTransition(() => adjustYarnQuantity(yarn.id, -1))}
            className="flex size-8 items-center justify-center rounded-xl border bg-card text-foreground transition-colors hover:bg-accent active:scale-95 disabled:opacity-35"
            aria-label="-1"
          >
            <Minus className="size-3.5" />
          </button>
          <span className="min-w-12 text-center font-mono text-xs font-extrabold tabular-nums">
            {qty} {t.yarns.quantitySuffix}
          </span>
          <button
            type="button"
            disabled={isPending}
            onClick={() => startTransition(() => adjustYarnQuantity(yarn.id, 1))}
            className="flex size-8 items-center justify-center rounded-xl border bg-card text-foreground transition-colors hover:bg-accent active:scale-95 disabled:opacity-35"
            aria-label="+1"
          >
            <Plus className="size-3.5" />
          </button>
        </div>
      </div>
    </div>
  );
}

