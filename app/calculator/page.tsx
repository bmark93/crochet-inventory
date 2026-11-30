import Link from "next/link";
import { ArrowRight, Calculator, FolderKanban, Plus } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { getT } from "@/lib/i18n/lang";
import { countLabel } from "@/lib/i18n/format";

export const dynamic = "force-dynamic";

export default async function CalculatorListPage() {
  const [calculations, { lang, t }] = await Promise.all([
    prisma.priceCalculation.findMany({
      orderBy: { createdAt: "desc" },
      include: { project: { select: { id: true, title: true } } },
    }),
    getT(),
  ]);
  const dateLocale = lang === "en" ? "en-GB" : "hu-HU";

  return (
    <div className="space-y-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight sm:text-3xl">
            {t.calculator.pageTitle}
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            {t.calculator.pageSubtitle}
          </p>
        </div>

        <span className="w-fit rounded-full border bg-card px-3.5 py-1.5 text-xs font-bold text-muted-foreground shadow-2xs">
          {countLabel(calculations.length, lang, t.calculator.countUnit, "quote")}
        </span>
      </div>

      {calculations.length > 0 ? (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {calculations.map((c) => {
            const labor = c.laborCost ?? 0;
            const total = c.total ?? 0;
            const mat = Math.max(0, total - labor);
            return (
              <Link key={c.id} href={`/calculator/${c.id}`} className="group block">
                <div className="flex h-full flex-col rounded-3xl border bg-card p-5 shadow-2xs transition-all hover:-translate-y-0.5 hover:border-foreground/20 hover:shadow-md">
                  <div className="mb-2 flex items-start justify-between gap-2">
                    <div className="text-base font-bold group-hover:text-berry">
                      {c.title || t.calculator.unnamed}
                    </div>
                    <ArrowRight className="size-4 shrink-0 text-muted-foreground transition-transform group-hover:translate-x-0.5" />
                  </div>

                  {c.project && (
                    <div className="mb-3 inline-flex w-fit items-center gap-1.5 rounded-full border border-teal/25 bg-teal/10 px-2.5 py-0.5 text-xs font-bold text-teal">
                      <FolderKanban className="size-3" />
                      <span className="truncate">
                        {c.project.title || `#${c.project.id}`}
                      </span>
                    </div>
                  )}

                  <div className="mt-auto space-y-2.5 pt-3">
                    <div className="flex justify-between text-xs text-muted-foreground">
                      <span>
                        {t.calculator.materialSubtotal}:{" "}
                        <strong className="font-mono text-foreground">
                          {mat.toLocaleString(dateLocale)} Ft
                        </strong>
                      </span>
                      <span>
                        {t.calculator.laborSubtotal}:{" "}
                        <strong className="font-mono text-foreground">
                          {labor.toLocaleString(dateLocale)} Ft
                        </strong>
                      </span>
                    </div>

                    <div className="flex items-center justify-between rounded-2xl bg-muted/65 px-3.5 py-2.5">
                      <span className="text-xs font-bold tracking-wider uppercase text-muted-foreground">
                        {t.calculator.total}
                      </span>
                      <span className="font-mono text-lg font-extrabold text-berry">
                        {total.toLocaleString(dateLocale)} Ft
                      </span>
                    </div>
                  </div>
                </div>
              </Link>
            );
          })}
        </div>
      ) : (
        <div className="rounded-3xl border border-dashed bg-card/60 px-6 py-16 text-center">
          <div className="mx-auto mb-4 flex size-16 items-center justify-center rounded-2xl bg-berry/10 text-berry">
            <Calculator className="size-7" />
          </div>
          <h3 className="text-lg font-bold">{t.calculator.noCalculationsYet}</h3>
          <p className="mx-auto mt-1 max-w-sm text-sm text-muted-foreground">
            {t.calculator.addFirstHint}
          </p>
          <Link
            href="/calculator/add"
            className="mt-4 inline-flex min-h-11 items-center gap-1.5 rounded-xl bg-primary px-5 text-sm font-bold text-primary-foreground"
          >
            <Plus className="size-4" /> {t.calculator.addCta}
          </Link>
        </div>
      )}
    </div>
  );
}

