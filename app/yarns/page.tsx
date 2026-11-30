import { prisma } from "@/lib/prisma";
import { YarnsWorkspace } from "@/components/yarns-workspace";
import { cleanLegacyNone, parseMoney } from "@/lib/money";
import { getT } from "@/lib/i18n/lang";

export const dynamic = "force-dynamic";

export default async function YarnListPage() {
  const [{ lang, t }, yarns] = await Promise.all([
    getT(),
    prisma.yarn.findMany({
      orderBy: [{ brand: "asc" }, { colorName: "asc" }],
    }),
  ]);

  const allThicknesses = Array.from(
    new Set(yarns.map((y) => cleanLegacyNone(y.thickness)).filter(Boolean))
  ).sort();

  const totalStockValueHuf = yarns.reduce((sum, y) => {
    const unit = parseMoney(y.costPrice) ?? 0;
    return sum + unit * (y.quantity ?? 0);
  }, 0);

  return (
    <YarnsWorkspace
      yarns={yarns.map((y) => ({
        id: y.id,
        brand: cleanLegacyNone(y.brand) || null,
        material: cleanLegacyNone(y.material) || null,
        thickness: cleanLegacyNone(y.thickness) || null,
        colorName: cleanLegacyNone(y.colorName) || null,
        colorHex: y.colorHex || "#cccccc",
        notes: cleanLegacyNone(y.notes) || null,
        photoFilename: y.photoFilename,
        quantity: y.quantity ?? 0,
        weightGrams: y.weightGrams,
        barcode: cleanLegacyNone(y.barcode) || null,
        webshop: cleanLegacyNone(y.webshop) || null,
        costPrice: cleanLegacyNone(y.costPrice) || null,
      }))}
      allThicknesses={allThicknesses}
      totalStockValueHuf={totalStockValueHuf}
      lang={lang}
      t={t}
    />
  );
}

