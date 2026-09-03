import Link from "next/link";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { Button } from "@/components/ui/button";
import { DeleteButton } from "@/components/delete-button";
import { deleteCalculation } from "@/app/actions/calculations";

export const dynamic = "force-dynamic";

const COST_ROWS = [
  { key: "yarnPrice", label: "Fonalár" },
  { key: "patternPrice", label: "Mintaár" },
  { key: "laborCost", label: "Munkaidő (becsült)" },
  { key: "stuffingCost", label: "Tömőanyag" },
  { key: "packagingCost", label: "Csomagolás (doboz, boríték, selyempapír)" },
  {
    key: "extrasCost",
    label: "Kiegészítők ára (pl. biztonsági szem, virágdrót, ragasztó stb.)",
  },
  { key: "shippingCost", label: "Szállítási költség (online vásárláskor, nekem)" },
  { key: "otherCost", label: "Egyéb költség" },
] as const;

export default async function CalculatorDetailPage({
  params,
}: PageProps<"/calculator/[id]">) {
  const { id } = await params;
  const calculationId = Number(id);

  const calculation = await prisma.priceCalculation.findUnique({
    where: { id: calculationId },
    include: { project: { select: { id: true, title: true } } },
  });
  if (!calculation) notFound();

  return (
    <div className="mx-auto max-w-xl">
      <div className="mb-6 flex items-center gap-3">
        <Button variant="outline" size="icon" render={<Link href="/calculator" />}>
          ←
        </Button>
        <h1 className="flex-1 text-2xl font-bold" style={{ fontFamily: "var(--font-playfair)" }}>
          {calculation.title || "Kalkuláció"}
        </h1>
        <DeleteButton
          action={deleteCalculation.bind(null, calculation.id)}
          confirmText="Biztosan törlöd ezt a kalkulációt?"
        />
      </div>

      <div className="flex flex-col gap-4">
        <div className="rounded-2xl border bg-card p-5 shadow-sm">
          <div className="mb-3 text-xs font-extrabold tracking-wider text-berry uppercase">
            Költségtételek
          </div>
          <div className="flex flex-col gap-2">
            {COST_ROWS.map((row) => (
              <div key={row.key} className="flex items-center justify-between gap-3 text-sm">
                <span className="text-muted-foreground">{row.label}</span>
                <span className="font-medium whitespace-nowrap">
                  {(calculation[row.key] ?? 0).toLocaleString("hu-HU")} Ft
                </span>
              </div>
            ))}
          </div>

          <div className="mt-4 flex items-center justify-between rounded-xl bg-gradient-to-br from-berry to-plum-dark px-4 py-3 text-white">
            <span className="text-sm font-bold uppercase tracking-wide">Összesen</span>
            <span className="text-xl font-bold">
              {(calculation.total ?? 0).toLocaleString("hu-HU")} Ft
            </span>
          </div>
        </div>

        {calculation.project && (
          <div className="rounded-2xl border bg-card p-5 shadow-sm">
            <div className="mb-2 text-xs font-extrabold tracking-wider text-berry uppercase">
              Hozzárendelt projekt
            </div>
            <Link
              href={`/projects/${calculation.project.id}`}
              className="text-sm font-semibold text-berry underline"
            >
              {calculation.project.title || `#${calculation.project.id} projekt`}
            </Link>
          </div>
        )}
      </div>
    </div>
  );
}
