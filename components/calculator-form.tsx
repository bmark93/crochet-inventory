"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { Check, Clock } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import type { Lang, getDictionary } from "@/lib/i18n/dictionaries";
import type { PriceCalculation } from "@/lib/generated/prisma/client";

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
  calculation = null,
  action,
  lang,
  t,
}: {
  calculation?: PriceCalculation | null;
  action: (formData: FormData) => void;
  lang: Lang;
  t: ReturnType<typeof getDictionary>;
}) {
  const [values, setValues] = useState<Record<string, string>>(() => ({
    yarn_price: calculation?.yarnPrice ? String(calculation.yarnPrice) : "",
    pattern_price: calculation?.patternPrice ? String(calculation.patternPrice) : "",
    labor_cost: calculation?.laborCost ? String(calculation.laborCost) : "",
    stuffing_cost: calculation?.stuffingCost ? String(calculation.stuffingCost) : "",
    packaging_cost: calculation?.packagingCost ? String(calculation.packagingCost) : "",
    extras_cost: calculation?.extrasCost ? String(calculation.extrasCost) : "",
    shipping_cost: calculation?.shippingCost ? String(calculation.shippingCost) : "",
    other_cost: calculation?.otherCost ? String(calculation.otherCost) : "",
  }));
  const [hours, setHours] = useState("");
  const [hourlyRate, setHourlyRate] = useState("2500");

  const fields = t.calculator.fields;
  const dateLocale = lang === "en" ? "en-GB" : "hu-HU";
  const cancelHref = calculation ? `/calculator/${calculation.id}` : "/calculator";

  const total = useMemo(
    () =>
      COST_KEYS.reduce((sum, key) => sum + (Number(values[key]) || 0), 0),
    [values]
  );

  function applyHourlyHelper() {
    const h = Number(hours);
    const rate = Number(hourlyRate);
    if (!Number.isFinite(h) || !Number.isFinite(rate) || h <= 0 || rate <= 0) return;
    setValues((v) => ({ ...v, labor_cost: String(Math.round(h * rate)) }));
  }

  return (
    <form action={action} className="flex flex-col gap-5 pb-6">
      <div className="rounded-3xl border bg-card p-5 shadow-2xs">
        <Label htmlFor="title" className="mb-1.5">
          {t.calculator.title}
        </Label>
        <Input
          id="title"
          name="title"
          defaultValue={calculation?.title ?? ""}
          placeholder={t.calculator.titlePlaceholder}
        />
      </div>

      {/* QUICK HOURLY LABOR HELPER */}
      <div className="rounded-3xl border border-teal/25 bg-teal/6 p-4 shadow-2xs sm:p-5">
        <div className="mb-3 flex items-center gap-2 text-xs font-bold tracking-wider uppercase text-teal">
          <Clock className="size-4" />
          <span>{t.calculator.hourlyHelper}</span>
        </div>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
          <div>
            <Label htmlFor="helper_hours" className="mb-1 text-xs">
              {t.calculator.hoursLabel}
            </Label>
            <Input
              id="helper_hours"
              type="number"
              min="0"
              step="0.25"
              inputMode="decimal"
              placeholder="3.5"
              value={hours}
              onChange={(e) => setHours(e.target.value)}
              className="bg-card"
            />
          </div>
          <div>
            <Label htmlFor="helper_rate" className="mb-1 text-xs">
              {t.calculator.hourlyRateLabel}
            </Label>
            <Input
              id="helper_rate"
              type="number"
              min="0"
              step="100"
              inputMode="numeric"
              value={hourlyRate}
              onChange={(e) => setHourlyRate(e.target.value)}
              className="bg-card"
            />
          </div>
          <div className="col-span-2 flex items-end sm:col-span-1">
            <button
              type="button"
              onClick={applyHourlyHelper}
              className="min-h-10 w-full rounded-xl bg-teal px-3 text-xs font-bold text-white transition-opacity hover:opacity-92"
            >
              {t.calculator.applyLabor}
            </button>
          </div>
        </div>
      </div>

      <div className="rounded-3xl border bg-card p-5 shadow-2xs">
        <div className="mb-4 text-xs font-bold tracking-wider uppercase text-muted-foreground">
          {t.calculator.costItems}
        </div>
        <div className="flex flex-col gap-3">
          {COST_KEYS.map((key) => (
            <div
              key={key}
              className="flex flex-col gap-1.5 rounded-2xl border bg-muted/30 p-3 sm:flex-row sm:items-center sm:justify-between"
            >
              <Label htmlFor={key} className="text-sm font-medium">
                {fields[key]}
              </Label>
              <div className="relative w-full sm:w-40 shrink-0">
                <Input
                  id={key}
                  name={key}
                  type="number"
                  min="0"
                  step="1"
                  inputMode="numeric"
                  placeholder="0"
                  className="bg-card pr-10 text-right font-mono font-semibold"
                  value={values[key] ?? ""}
                  onChange={(e) =>
                    setValues((v) => ({ ...v, [key]: e.target.value }))
                  }
                />
                <span className="pointer-events-none absolute inset-y-0 right-3 flex items-center text-xs font-semibold text-muted-foreground">
                  Ft
                </span>
              </div>
            </div>
          ))}
        </div>

        <div className="mt-5 flex items-center justify-between rounded-2xl bg-foreground px-4 py-3.5 text-background">
          <span className="text-xs font-bold tracking-wider uppercase opacity-80">
            {t.calculator.total}
          </span>
          <span className="font-mono text-2xl font-extrabold tabular-nums">
            {total.toLocaleString(dateLocale)} Ft
          </span>
        </div>
      </div>

      <div className="sticky bottom-18 z-10 flex items-center gap-2.5 rounded-2xl border bg-card/92 p-3 shadow-lg backdrop-blur-md lg:static lg:border-0 lg:bg-transparent lg:p-0 lg:shadow-none">
        <Button type="submit" className="min-h-11 flex-1 rounded-xl px-6 font-bold sm:flex-none">
          <Check className="size-4" /> {t.common.save}
        </Button>
        <Button
          variant="outline"
          className="min-h-11 rounded-xl px-5"
          render={<Link href={cancelHref} />}
        >
          {t.common.cancel}
        </Button>
      </div>
    </form>
  );
}

