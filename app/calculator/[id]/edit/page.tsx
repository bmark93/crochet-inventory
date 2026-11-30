import Link from "next/link";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { Button } from "@/components/ui/button";
import { CalculatorForm } from "@/components/calculator-form";
import { updateCalculation } from "@/app/actions/calculations";
import { getT } from "@/lib/i18n/lang";

export const dynamic = "force-dynamic";

export default async function EditCalculatorPage({
  params,
}: PageProps<"/calculator/[id]/edit">) {
  const { id } = await params;
  const calculationId = Number(id);

  const [calculation, { lang, t }] = await Promise.all([
    prisma.priceCalculation.findUnique({ where: { id: calculationId } }),
    getT(),
  ]);
  if (!calculation) notFound();

  return (
    <div className="mx-auto max-w-xl">
      <div className="mb-6 flex items-center gap-3">
        <Button
          variant="outline"
          size="icon"
          className="rounded-xl"
          render={<Link href={`/calculator/${calculation.id}`} />}
        >
          ←
        </Button>
        <h1 className="text-2xl font-extrabold tracking-tight">
          {t.calculator.formTitleEdit}
        </h1>
      </div>

      <CalculatorForm
        calculation={calculation}
        action={updateCalculation.bind(null, calculation.id)}
        lang={lang}
        t={t}
      />
    </div>
  );
}
