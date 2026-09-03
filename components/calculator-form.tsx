"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { Check } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import type { Lang, getDictionary } from "@/lib/i18n/dictionaries";

const COST_KEYS = [
  "yarn_price",
  "pattern_price",
  "labor_cost",
  "stuffing_cost",
  "packaging_cost",
  "extras_cost",
  "shipping_cost",
  "other_cost",
] as const;

export function CalculatorForm({
  action,
  lang,
  t,
}: {
  action: (formData: FormData) => void;
  lang: Lang;
  t: ReturnType<typeof getDictionary>;
}) {
  const [values, setValues] = useState<Record<string, string>>({});
  const fields = t.calculator.fields;
  const dateLocale = lang === "en" ? "en-GB" : "hu-HU";

  const total = useMemo(
    () =>
      COST_KEYS.reduce((sum, key) => sum + (Number(values[key]) || 0), 0),
    [values]
  );

  return (
    <form action={action} className="flex flex-col gap-4">
      <div className="rounded-2xl border bg-card p-5 shadow-sm">
        <Label htmlFor="title" className="mb-1.5">
          {t.calculator.title}
        </Label>
        <Input
          id="title"
          name="title"
          placeholder={t.calculator.titlePlaceholder}
        />
      </div>

      <div className="rounded-2xl border bg-card p-5 shadow-sm">
        <div className="mb-4 text-xs font-extrabold tracking-wider text-berry uppercase">
          {t.calculator.costItems}
        </div>
        <div className="flex flex-col gap-3">
          {COST_KEYS.map((key) => (
            <div key={key} className="flex items-center gap-3">
              <Label htmlFor={key} className="flex-1 text-sm font-normal">
                {fields[key]}
              </Label>
              <div className="relative w-32 shrink-0">
                <Input
                  id={key}
                  name={key}
                  type="number"
                  min="0"
                  step="1"
                  inputMode="numeric"
                  placeholder="0"
                  className="pr-9 text-right"
                  value={values[key] ?? ""}
                  onChange={(e) =>
                    setValues((v) => ({ ...v, [key]: e.target.value }))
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
            {t.calculator.total}
          </span>
          <span className="text-xl font-bold">
            {total.toLocaleString(dateLocale)} Ft
          </span>
        </div>
      </div>

      <div className="flex gap-2 pb-6">
        <Button type="submit" className="px-6">
          <Check /> {t.common.save}
        </Button>
        <Button variant="outline" render={<Link href="/calculator" />}>
          {t.common.cancel}
        </Button>
      </div>
    </form>
  );
}
