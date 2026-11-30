"use client";

import { useState } from "react";
import { Check, Copy, Receipt } from "lucide-react";
import { cn } from "@/lib/utils";

export function CopyBadge({
  value,
  copyLabel,
  copiedLabel,
  className,
}: {
  value: string;
  copyLabel: string;
  copiedLabel: string;
  className?: string;
}) {
  const [copied, setCopied] = useState(false);

  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(value);
      setCopied(true);
      setTimeout(() => setCopied(false), 1600);
    } catch {
      // ignore clipboard errors
    }
  }

  return (
    <button
      type="button"
      onClick={handleCopy}
      title={copyLabel}
      className={cn(
        "inline-flex items-center gap-1.5 rounded-lg border bg-card px-2.5 py-1 font-mono text-xs font-semibold text-foreground shadow-2xs transition-colors hover:border-teal/50 hover:bg-accent",
        className
      )}
    >
      <Receipt className="size-3.5 text-teal" />
      <span>{value}</span>
      {copied ? (
        <span className="inline-flex items-center gap-0.5 text-[0.68rem] font-sans font-bold text-emerald-600 dark:text-emerald-400">
          <Check className="size-3" /> {copiedLabel}
        </span>
      ) : (
        <Copy className="size-3 text-muted-foreground" />
      )}
    </button>
  );
}
