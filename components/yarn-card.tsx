import Link from "next/link";
import type { Yarn } from "@/lib/generated/prisma/client";
import { SafeImage } from "@/components/safe-image";
import { getT } from "@/lib/i18n/lang";

export async function YarnCard({ yarn }: { yarn: Yarn }) {
  const { t } = await getT();
  const placeholder = (
    <div className="flex h-full w-full items-center justify-center bg-muted">
      <span
        className="size-18 rounded-full border-4 border-white shadow-md"
        style={{ background: yarn.colorHex ?? "#ccc" }}
      />
    </div>
  );

  return (
    <Link href={`/yarns/${yarn.id}`} className="block">
      <div className="overflow-hidden rounded-2xl bg-card shadow-sm transition-all hover:-translate-y-1.5 hover:shadow-lg">
        <div className="h-2 w-full" style={{ background: yarn.colorHex ?? "#ccc" }} />
        <div className="relative h-42 overflow-hidden">
          {yarn.photoFilename ? (
            <SafeImage
              src={`/uploads/${yarn.photoFilename}`}
              alt={yarn.brand ?? ""}
              className="h-full w-full object-cover"
              fallback={placeholder}
            />
          ) : (
            placeholder
          )}
        </div>
        <div className="px-3.5 pt-2.5 pb-1.5">
          <div className="truncate text-sm font-bold">
            {yarn.brand || t.yarns.unnamedYarn}
          </div>
          <div className="truncate text-xs text-muted-foreground">
            {yarn.colorName || t.common.notSet}
          </div>
          <div className="mt-1.5 flex flex-wrap gap-1">
            {yarn.material && (
              <span className="rounded-md border bg-secondary px-1.5 py-0.5 text-[0.68rem] font-semibold text-secondary-foreground">
                {yarn.material}
              </span>
            )}
            {yarn.thickness && (
              <span className="rounded-md bg-gradient-to-br from-berry to-plum px-1.5 py-0.5 text-[0.68rem] font-semibold text-white">
                {yarn.thickness.split(" / ")[0]}
              </span>
            )}
          </div>
        </div>
        <div className="border-t bg-muted px-3.5 py-1.5 text-right text-xs font-bold text-berry">
          {yarn.quantity ?? 1} {t.yarns.quantitySuffix}
          {yarn.weightGrams ? ` · ${yarn.weightGrams} g` : ""}
        </div>
      </div>
    </Link>
  );
}
