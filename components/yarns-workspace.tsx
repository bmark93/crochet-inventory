"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { AlertTriangle, Layers, Plus, Search, X } from "lucide-react";
import { YarnCard, type YarnCardItem } from "@/components/yarn-card";
import { Input } from "@/components/ui/input";
import { countLabel } from "@/lib/i18n/format";
import { cn } from "@/lib/utils";
import type { Lang, getDictionary } from "@/lib/i18n/dictionaries";

export function YarnsWorkspace({
  yarns,
  allThicknesses,
  totalStockValueHuf,
  lang,
  t,
}: {
  yarns: YarnCardItem[];
  allThicknesses: string[];
  totalStockValueHuf: number;
  lang: Lang;
  t: ReturnType<typeof getDictionary>;
}) {
  const [query, setQuery] = useState("");
  const [thickness, setThickness] = useState<string>("__all__");
  const [lowOnly, setLowOnly] = useState(false);
  const locale = lang === "en" ? "en-GB" : "hu-HU";

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return yarns.filter((y) => {
      if (thickness !== "__all__" && y.thickness !== thickness) return false;
      if (lowOnly && y.quantity > 1) return false;
      if (!q) return true;
      const hay = `${y.brand ?? ""} ${y.colorName ?? ""} ${y.material ?? ""} ${y.thickness ?? ""} ${y.barcode ?? ""} ${y.notes ?? ""}`.toLowerCase();
      return hay.includes(q);
    });
  }, [yarns, query, thickness, lowOnly]);

  const totalSkeins = filtered.reduce((sum, y) => sum + y.quantity, 0);
  const hasFilters = query.trim() !== "" || thickness !== "__all__" || lowOnly;

  return (
    <div className="space-y-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight sm:text-3xl">
            {t.yarns.pageTitle}
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            {t.yarns.pageSubtitle}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 text-xs font-bold">
          <span className="rounded-2xl border bg-card px-3.5 py-2 shadow-2xs">
            <span className="font-mono text-sm font-extrabold text-foreground">
              {totalSkeins}
            </span>{" "}
            <span className="text-muted-foreground">{t.yarns.totalSkeins}</span>
          </span>
          {totalStockValueHuf > 0 && (
            <span className="rounded-2xl border bg-card px-3.5 py-2 shadow-2xs">
              <span className="text-muted-foreground">{t.yarns.stockValue}: </span>
              <span className="font-mono text-sm font-extrabold text-teal">
                {totalStockValueHuf.toLocaleString(locale)} Ft
              </span>
            </span>
          )}
        </div>
      </div>

      {/* INSTANT SEARCH & CHIPS */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
        <div className="relative flex-1 sm:max-w-md">
          <Search className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={t.yarns.searchPlaceholder}
            className="h-11 rounded-2xl bg-card pl-10 pr-9"
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery("")}
              className="absolute top-1/2 right-3 -translate-y-1/2 text-muted-foreground hover:text-foreground"
            >
              <X className="size-4" />
            </button>
          )}
        </div>

        <div className="no-scrollbar flex items-center gap-1.5 overflow-x-auto pb-0.5">
          <button
            type="button"
            onClick={() => setLowOnly((v) => !v)}
            className={cn(
              "inline-flex min-h-9 shrink-0 items-center gap-1.5 rounded-full border px-3.5 text-xs font-bold transition-colors",
              lowOnly
                ? "border-amber-500 bg-amber-500 text-white"
                : "bg-card text-muted-foreground hover:bg-accent hover:text-foreground"
            )}
          >
            <AlertTriangle className="size-3.5" />
            {t.yarns.lowStockOnly}
          </button>

          <button
            type="button"
            onClick={() => setThickness("__all__")}
            className={cn(
              "min-h-9 shrink-0 rounded-full border px-3.5 text-xs font-bold transition-colors",
              thickness === "__all__"
                ? "border-primary bg-primary text-primary-foreground"
                : "bg-card text-muted-foreground hover:bg-accent hover:text-foreground"
            )}
          >
            {t.yarns.allThickness}
          </button>

          {allThicknesses.map((th) => (
            <button
              key={th}
              type="button"
              onClick={() => setThickness(thickness === th ? "__all__" : th)}
              className={cn(
                "min-h-9 shrink-0 rounded-full border px-3.5 text-xs font-bold transition-colors",
                thickness === th
                  ? "border-teal bg-teal text-white"
                  : "bg-card text-muted-foreground hover:bg-accent hover:text-foreground"
              )}
            >
              {th.split(" / ")[0]}
            </button>
          ))}
        </div>

        <span className="hidden shrink-0 rounded-full bg-muted px-3 py-1 text-xs font-bold text-muted-foreground xl:ml-auto xl:inline-flex">
          {countLabel(filtered.length, lang, t.yarns.countUnit, "yarn")}
        </span>
      </div>

      {filtered.length === 0 ? (
        <div className="rounded-3xl border border-dashed bg-card/60 px-6 py-16 text-center">
          <div className="mx-auto mb-4 flex size-16 items-center justify-center rounded-2xl bg-teal/12 text-teal">
            <Layers className="size-7" />
          </div>
          <h3 className="text-lg font-bold">
            {hasFilters ? t.common.noResults : t.yarns.noYarnsYet}
          </h3>
          <p className="mx-auto mt-1 max-w-sm text-sm text-muted-foreground">
            {hasFilters ? t.common.tryDifferentSearch : t.yarns.addFirstYarn}
          </p>
          {hasFilters ? (
            <button
              type="button"
              onClick={() => {
                setQuery("");
                setThickness("__all__");
                setLowOnly(false);
              }}
              className="mt-4 inline-flex min-h-10 items-center gap-1.5 rounded-xl border bg-card px-4 text-xs font-bold hover:bg-accent"
            >
              <X className="size-3.5" /> {t.common.clear}
            </button>
          ) : (
            <Link
              href="/yarns/add"
              className="mt-4 inline-flex min-h-11 items-center gap-1.5 rounded-xl bg-primary px-5 text-sm font-bold text-primary-foreground"
            >
              <Plus className="size-4" /> {t.yarns.addYarnCta}
            </Link>
          )}
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 md:grid-cols-3 xl:grid-cols-4">
          {filtered.map((yarn) => (
            <YarnCard key={yarn.id} yarn={yarn} t={t} />
          ))}
        </div>
      )}
    </div>
  );
}
