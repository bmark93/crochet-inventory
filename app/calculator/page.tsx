import Link from "next/link";
import { Calculator, ArrowRight } from "lucide-react";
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
    <div>
      <div className="mb-6 flex items-center gap-3">
        <span className="bg-berry/10 text-berry-dark flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold">
          <Calculator className="size-3.5" />
          {countLabel(calculations.length, lang, t.calculator.countUnit, "quote")}
        </span>
      </div>

      {calculations.length > 0 ? (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {calculations.map((c) => (
            <Link key={c.id} href={`/calculator/${c.id}`} className="block">
              <div className="flex h-full flex-col rounded-2xl bg-card p-5 shadow-sm transition-all hover:-translate-y-1 hover:shadow-lg">
                <div className="mb-2 flex items-start justify-between gap-2">
                  <div className="font-semibold">
                    {c.title || t.calculator.unnamed}
                  </div>
                  <ArrowRight className="size-4 shrink-0 text-muted-foreground" />
                </div>
                {c.project && (
                  <div className="mb-3 inline-flex w-fit items-center rounded-full bg-blue-100 px-2.5 py-0.5 text-xs font-bold text-blue-700">
                    {c.project.title || `#${c.project.id}`}
                  </div>
                )}
                <div className="mt-auto flex items-center justify-between rounded-xl bg-gradient-to-br from-berry to-plum-dark px-3 py-2 text-white">
                  <span className="text-xs font-bold uppercase tracking-wide">
                    {t.calculator.total}
                  </span>
                  <span className="text-lg font-bold">
                    {(c.total ?? 0).toLocaleString(dateLocale)} Ft
                  </span>
                </div>
              </div>
            </Link>
          ))}
        </div>
      ) : (
        <div className="py-16 text-center opacity-90">
          <div className="from-berry/20 to-plum/20 mx-auto mb-4 flex size-20 items-center justify-center rounded-full bg-gradient-to-br">
            <Calculator className="text-berry size-8" />
          </div>
          <h3 className="mb-1 text-lg font-bold">{t.calculator.noCalculationsYet}</h3>
          <p className="mb-3 text-sm text-muted-foreground">
            {t.calculator.addFirstHint}
          </p>
          <Link
            href="/calculator/add"
            className="inline-flex rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground"
          >
            {t.calculator.addCta}
          </Link>
        </div>
      )}
    </div>
  );
}
