"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { Check } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

const COST_FIELDS = [
  { key: "yarn_price", label: "Fonalár" },
  { key: "pattern_price", label: "Mintaár" },
  { key: "labor_cost", label: "Munkaidő (becsült)" },
  { key: "stuffing_cost", label: "Tömőanyag" },
  { key: "packaging_cost", label: "Csomagolás (doboz, boríték, selyempapír)" },
  {
    key: "extras_cost",
    label: "Kiegészítők ára (pl. biztonsági szem, virágdrót, ragasztó stb.)",
  },
  { key: "shipping_cost", label: "Szállítási költség (online vásárláskor, nekem)" },
  { key: "other_cost", label: "Egyéb költség" },
] as const;

export function CalculatorForm({
  action,
}: {
  action: (formData: FormData) => void;
}) {
  const [values, setValues] = useState<Record<string, string>>({});

  const total = useMemo(
    () =>
      COST_FIELDS.reduce((sum, f) => sum + (Number(values[f.key]) || 0), 0),
    [values]
  );

  return (
    <form action={action} className="flex flex-col gap-4">
      <div className="rounded-2xl border bg-card p-5 shadow-sm">
        <Label htmlFor="title" className="mb-1.5">
          Elnevezés
        </Label>
        <Input
          id="title"
          name="title"
          placeholder="pl. Amigurumi maci, kis méret"
        />
      </div>

      <div className="rounded-2xl border bg-card p-5 shadow-sm">
        <div className="mb-4 text-xs font-extrabold tracking-wider text-berry uppercase">
          Költségtételek
        </div>
        <div className="flex flex-col gap-3">
          {COST_FIELDS.map((f) => (
            <div key={f.key} className="flex items-center gap-3">
              <Label htmlFor={f.key} className="flex-1 text-sm font-normal">
                {f.label}
              </Label>
              <div className="relative w-32 shrink-0">
                <Input
                  id={f.key}
                  name={f.key}
                  type="number"
                  min="0"
                  step="1"
                  inputMode="numeric"
                  placeholder="0"
                  className="pr-9 text-right"
                  value={values[f.key] ?? ""}
                  onChange={(e) =>
                    setValues((v) => ({ ...v, [f.key]: e.target.value }))
                  }
                />
                <span className="pointer-events-none absolute inset-y-0 right-2.5 flex items-center text-xs text-muted-foreground">
                  Ft
                </span>
              </div>
            </div>
          ))}
        </div>

        <div className="mt-4 flex items-center justify-between rounded-xl bg-gradient-to-br from-berry to-plum-dark px-4 py-3 text-white">
          <span className="text-sm font-bold uppercase tracking-wide">
            Összesen
          </span>
          <span className="text-xl font-bold">
            {total.toLocaleString("hu-HU")} Ft
          </span>
        </div>
      </div>

      <div className="flex gap-2 pb-6">
        <Button type="submit" className="px-6">
          <Check /> Mentés
        </Button>
        <Button variant="outline" render={<Link href="/calculator" />}>
          Mégse
        </Button>
      </div>
    </form>
  );
}
