"use client";

import { useState } from "react";
import { Layers, Plus, X } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import type { getDictionary } from "@/lib/i18n/dictionaries";

export type StockYarnOption = {
  id: number;
  brand: string;
  colorName: string;
  colorHex: string;
  weightGrams: number | null;
  quantity: number;
};

export type YarnRowData = {
  key: string;
  yarnId: number | null;
  brand: string;
  color: string;
  colorHex: string | null;
  amount: string;
  weightGrams: number | null;
};

let rowCounter = 0;
function newKey() {
  rowCounter += 1;
  return `new-${rowCounter}`;
}

export function emptyYarnRow(): YarnRowData {
  return {
    key: newKey(),
    yarnId: null,
    brand: "",
    color: "",
    colorHex: "#d6cfc7",
    amount: "",
    weightGrams: null,
  };
}

export function ProjectYarnsEditor({
  initialRows,
  stockYarns = [],
  t,
}: {
  initialRows: YarnRowData[];
  stockYarns?: StockYarnOption[];
  t: ReturnType<typeof getDictionary>;
}) {
  const [rows, setRows] = useState<YarnRowData[]>(initialRows);
  const [pickerOpen, setPickerOpen] = useState(false);
  const [stockFilter, setStockFilter] = useState("");
  const r = t.yarnRows;

  const filteredStock = stockYarns.filter((y) => {
    const q = stockFilter.trim().toLowerCase();
    if (!q) return true;
    return `${y.brand} ${y.colorName}`.toLowerCase().includes(q);
  });

  function addFromStock(y: StockYarnOption) {
    setRows((rs) => [
      ...rs,
      {
        key: newKey(),
        yarnId: y.id,
        brand: y.brand,
        color: y.colorName,
        colorHex: y.colorHex,
        amount: "1 db",
        weightGrams: y.weightGrams,
      },
    ]);
    setPickerOpen(false);
    setStockFilter("");
  }

  return (
    <div className="flex flex-col gap-3">
      {rows.map((row) => (
        <div
          key={row.key}
          className="flex flex-wrap items-center gap-2 rounded-2xl border bg-muted/40 p-3"
        >
          <input type="hidden" name="yarn_id" value={row.yarnId ?? ""} />
          <input
            type="color"
            name="yarn_color_hex"
            defaultValue={row.colorHex || "#d6cfc7"}
            className="size-9 shrink-0 cursor-pointer rounded-xl border bg-card p-0.5"
          />
          <Input
            name="yarn_brand"
            placeholder={r.brand}
            defaultValue={row.brand}
            className="min-w-[120px] flex-1 bg-card"
          />
          <Input
            name="yarn_color"
            placeholder={r.color}
            defaultValue={row.color}
            className="min-w-[120px] flex-1 bg-card"
          />
          <Input
            name="yarn_amount"
            placeholder={r.amount}
            defaultValue={row.amount}
            className="w-36 bg-card"
          />
          <Input
            name="yarn_weight"
            type="number"
            min={0}
            inputMode="numeric"
            placeholder={r.weight}
            defaultValue={row.weightGrams ?? ""}
            className="w-24 bg-card"
          />
          <Button
            type="button"
            variant="outline"
            size="icon"
            className="shrink-0 rounded-xl"
            onClick={() => setRows((rs) => rs.filter((it) => it.key !== row.key))}
          >
            <X className="size-4" />
          </Button>
        </div>
      ))}

      <div className="flex flex-wrap items-center gap-2">
        {stockYarns.length > 0 && (
          <Button
            type="button"
            variant="outline"
            size="sm"
            className="min-h-10 rounded-xl border-teal/35 text-teal hover:bg-teal/10"
            onClick={() => setPickerOpen((v) => !v)}
          >
            <Layers className="size-4" />
            <span>{r.pickFromStock}</span>
          </Button>
        )}
        <Button
          type="button"
          variant="outline"
          size="sm"
          className="min-h-10 rounded-xl"
          onClick={() => setRows((rs) => [...rs, emptyYarnRow()])}
        >
          <Plus className="size-4" />
          <span>{r.add}</span>
        </Button>
      </div>

      {pickerOpen && stockYarns.length > 0 && (
        <div className="rounded-2xl border bg-muted/35 p-3">
          <Input
            type="search"
            value={stockFilter}
            onChange={(e) => setStockFilter(e.target.value)}
            placeholder={r.searchStock}
            className="mb-2.5 bg-card"
          />
          <div className="grid max-h-56 grid-cols-1 gap-1.5 overflow-y-auto sm:grid-cols-2">
            {filteredStock.map((y) => (
              <button
                key={y.id}
                type="button"
                onClick={() => addFromStock(y)}
                className="flex items-center gap-2.5 rounded-xl border bg-card px-3 py-2 text-left text-xs transition-colors hover:border-teal/50 hover:bg-accent"
              >
                <span
                  className="size-6 shrink-0 rounded-full border"
                  style={{ background: y.colorHex }}
                />
                <div className="min-w-0 flex-1">
                  <div className="truncate font-bold">{y.brand || "—"}</div>
                  <div className="truncate text-muted-foreground">
                    {y.colorName || "—"}
                  </div>
                </div>
                <span className="shrink-0 font-mono text-[0.68rem] font-bold text-muted-foreground">
                  {y.quantity} db
                </span>
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

