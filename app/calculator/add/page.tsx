import Link from "next/link";
import { Button } from "@/components/ui/button";
import { CalculatorForm } from "@/components/calculator-form";
import { createCalculation } from "@/app/actions/calculations";

export default function AddCalculatorPage() {
  return (
    <div className="mx-auto max-w-xl">
      <div className="mb-6 flex items-center gap-3">
        <Button variant="outline" size="icon" render={<Link href="/calculator" />}>
          ←
        </Button>
        <h1 className="text-2xl font-bold" style={{ fontFamily: "var(--font-playfair)" }}>
          Új árkalkuláció
        </h1>
      </div>

      <CalculatorForm action={createCalculation} />
    </div>
  );
}
