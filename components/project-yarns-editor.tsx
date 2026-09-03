"use client";

import { useState } from "react";
import { X } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import type { getDictionary } from "@/lib/i18n/dictionaries";

export type YarnRowData = {
  key: string;
  brand: string;
  color: string;
  amount: string;
  weightGrams: number | null;
};

let rowCounter = 0;
function newKey() {
  rowCounter += 1;
  return `new-${rowCounter}`;
}

export function emptyYarnRow(): YarnRowData {
  return { key: newKey(), brand: "", color: "", amount: "", weightGrams: null };
}

export function ProjectYarnsEditor({
  initialRows,
  t,
}: {
  initialRows: YarnRowData[];
  t: ReturnType<typeof getDictionary>;
}) {
  const [rows, setRows] = useState<YarnRowData[]>(initialRows);
  const r = t.yarnRows;

  return (
    <div className="flex flex-col gap-2">
      {rows.map((row) => (
        <div key={row.key} className="flex flex-wrap items-center gap-2 rounded-xl bg-muted p-3">
          <Input
            name="yarn_brand"
            placeholder={r.brand}
            defaultValue={row.brand}
            className="min-w-[100px] flex-1"
          />
          <Input
            name="yarn_color"
            placeholder={r.color}
            defaultValue={row.color}
            className="min-w-[100px] flex-1"
          />
          <Input
            name="yarn_amount"
            placeholder={r.amount}
            defaultValue={row.amount}
            className="w-28"
          />
          <Input
            name="yarn_weight"
            type="number"
            min={0}
            placeholder={r.weight}
            defaultValue={row.weightGrams ?? ""}
            className="w-24"
          />
          <Button
            type="button"
            variant="outline"
            size="icon"
            className="shrink-0"
            onClick={() => setRows((rs) => rs.filter((r) => r.key !== row.key))}
          >
            <X />
          </Button>
        </div>
      ))}
      <Button
        type="button"
        variant="outline"
        size="sm"
        className="self-start"
        onClick={() => setRows((rs) => [...rs, emptyYarnRow()])}
      >
        {r.add}
      </Button>
    </div>
  );
}
