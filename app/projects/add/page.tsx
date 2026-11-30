import { prisma } from "@/lib/prisma";
import { ProjectForm, type ProjectPrefill } from "@/components/project-form";
import { createProject } from "@/app/actions/projects";
import { getT } from "@/lib/i18n/lang";

export const dynamic = "force-dynamic";

export default async function AddProjectPage({
  searchParams,
}: PageProps<"/projects/add">) {
  const sp = await searchParams;
  const fromQuoteId = sp.fromQuote ? Number(sp.fromQuote) : null;

  const [calculations, yarns, { lang, t }] = await Promise.all([
    prisma.priceCalculation.findMany({ orderBy: { createdAt: "desc" } }),
    prisma.yarn.findMany({ orderBy: [{ brand: "asc" }, { colorName: "asc" }] }),
    getT(),
  ]);

  let prefill: ProjectPrefill | undefined;
  if (fromQuoteId) {
    const q = calculations.find((c) => c.id === fromQuoteId);
    if (q) {
      const locale = lang === "en" ? "en-GB" : "hu-HU";
      const materialSum =
        (q.yarnPrice ?? 0) +
        (q.patternPrice ?? 0) +
        (q.stuffingCost ?? 0) +
        (q.packagingCost ?? 0) +
        (q.extrasCost ?? 0) +
        (q.shippingCost ?? 0);
      prefill = {
        title: q.title ?? undefined,
        price: q.total ? `${q.total.toLocaleString(locale)} Ft` : undefined,
        materialCost:
          materialSum > 0
            ? `${materialSum.toLocaleString(locale)} Ft`
            : undefined,
        linkedCalculationId: q.id,
      };
    }
  }

  return (
    <ProjectForm
      project={null}
      yarnRows={[]}
      stockYarns={yarns.map((y) => ({
        id: y.id,
        brand: y.brand ?? "",
        colorName: y.colorName ?? "",
        colorHex: y.colorHex ?? "#cccccc",
        weightGrams: y.weightGrams,
        quantity: y.quantity ?? 0,
      }))}
      allCalculations={calculations}
      prefill={prefill}
      action={createProject}
      lang={lang}
      t={t}
    />
  );
}

