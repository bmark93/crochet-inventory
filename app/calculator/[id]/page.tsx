import Link from "next/link";
import { notFound } from "next/navigation";
import { Copy, FolderPlus, Pencil } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { Button } from "@/components/ui/button";
import { DeleteButton } from "@/components/delete-button";
import {
  deleteCalculation,
  duplicateCalculation,
} from "@/app/actions/calculations";
import { getT } from "@/lib/i18n/lang";

export const dynamic = "force-dynamic";

const COST_ROWS = [
  { key: "yarnPrice", dictKey: "yarn_price" },
  { key: "patternPrice", dictKey: "pattern_price" },
  { key: "laborCost", dictKey: "labor_cost" },
  { key: "stuffingCost", dictKey: "stuffing_cost" },
  { key: "packagingCost", dictKey: "packaging_cost" },
  { key: "extrasCost", dictKey: "extras_cost" },
  { key: "shippingCost", dictKey: "shipping_cost" },
  { key: "otherCost", dictKey: "other_cost" },
] as const;

export default async function CalculatorDetailPage({
  params,
}: PageProps<"/calculator/[id]">) {
  const { id } = await params;
  const calculationId = Number(id);
  const { lang, t } = await getT();
  const dateLocale = lang === "en" ? "en-GB" : "hu-HU";

  const calculation = await prisma.priceCalculation.findUnique({
    where: { id: calculationId },
    include: { project: { select: { id: true, title: true } } },
  });
  if (!calculation) notFound();

  return (
    <div className="mx-auto max-w-xl space-y-5">
      <div className="flex flex-wrap items-center gap-3 rounded-3xl border bg-card p-4 shadow-2xs sm:p-5">
        <Button
          variant="outline"
          size="icon"
          className="rounded-xl"
          render={<Link href="/calculator" />}
        >
          ←
        </Button>
        <h1 className="min-w-0 flex-1 truncate text-xl font-extrabold tracking-tight sm:text-2xl">
          {calculation.title || t.calculator.unnamed}
        </h1>
        <div className="flex flex-wrap items-center gap-2">
          <Button
            variant="outline"
            size="sm"
            className="min-h-9 rounded-xl"
            render={<Link href={`/calculator/${calculation.id}/edit`} />}
          >
            <Pencil className="size-4" /> {t.common.edit}
          </Button>
          <form action={duplicateCalculation.bind(null, calculation.id)}>
            <Button
              type="submit"
              variant="outline"
              size="sm"
              className="min-h-9 rounded-xl"
            >
              <Copy className="size-4" /> {t.calculator.duplicate}
            </Button>
          </form>
          <DeleteButton
            action={deleteCalculation.bind(null, calculation.id)}
            confirmText={t.calculator.confirmDelete}
          />
        </div>
      </div>

      <div className="flex flex-col gap-4">
        <div className="rounded-3xl border bg-card p-5 shadow-2xs">
          <div className="mb-3.5 text-xs font-bold tracking-wider uppercase text-muted-foreground">
            {t.calculator.costItems}
          </div>
          <div className="flex flex-col gap-2.5">
            {COST_ROWS.map((row) => (
              <div
                key={row.key}
                className="flex items-center justify-between gap-3 rounded-xl bg-muted/35 px-3.5 py-2 text-sm"
              >
                <span className="text-muted-foreground">
                  {t.calculator.fields[row.dictKey]}
                </span>
                <span className="font-mono font-bold whitespace-nowrap">
                  {(calculation[row.key] ?? 0).toLocaleString(dateLocale)} Ft
                </span>
              </div>
            ))}
          </div>

          <div className="mt-4 flex items-center justify-between rounded-2xl bg-foreground px-4 py-3.5 text-background">
            <span className="text-xs font-bold tracking-wider uppercase opacity-80">
              {t.calculator.total}
            </span>
            <span className="font-mono text-2xl font-extrabold">
              {(calculation.total ?? 0).toLocaleString(dateLocale)} Ft
            </span>
          </div>
        </div>

        {calculation.project ? (
          <div className="rounded-3xl border bg-card p-5 shadow-2xs">
            <div className="mb-2 text-xs font-bold tracking-wider uppercase text-muted-foreground">
              {t.calculator.linkedProject}
            </div>
            <Link
              href={`/projects/${calculation.project.id}`}
              className="inline-flex items-center gap-2 text-sm font-bold text-teal hover:underline"
            >
              {calculation.project.title || `#${calculation.project.id}`} →
            </Link>
          </div>
        ) : (
          <Link
            href={`/projects/add?fromQuote=${calculation.id}`}
            className="flex min-h-12 items-center justify-center gap-2 rounded-2xl bg-berry px-5 text-sm font-bold text-white shadow-xs transition-opacity hover:opacity-92"
          >
            <FolderPlus className="size-4.5" />
            <span>{t.calculator.createProjectFromQuote}</span>
          </Link>
        )}
      </div>
    </div>
  );
}

