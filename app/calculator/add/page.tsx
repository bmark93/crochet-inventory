import Link from "next/link";
import { Button } from "@/components/ui/button";
import { CalculatorForm } from "@/components/calculator-form";
import { createCalculation } from "@/app/actions/calculations";
import { getT } from "@/lib/i18n/lang";

export default async function AddCalculatorPage() {
  const { lang, t } = await getT();

  return (
    <div className="mx-auto max-w-xl">
      <div className="mb-6 flex items-center gap-3">
        <Button
          variant="outline"
          size="icon"
          className="rounded-xl"
          render={<Link href="/calculator" />}
        >
          ←
        </Button>
        <h1 className="text-2xl font-extrabold tracking-tight">
          {t.calculator.formTitle}
        </h1>
      </div>

      <CalculatorForm action={createCalculation} lang={lang} t={t} />
    </div>
  );
}
