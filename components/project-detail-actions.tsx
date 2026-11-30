"use client";

import { useTransition } from "react";
import { BadgeCheck, CheckCircle2, Circle, RotateCcw } from "lucide-react";
import { setProjectStatus, toggleProjectPayment } from "@/app/actions/projects";
import { cn } from "@/lib/utils";

export function ProjectStatusActionButton({
  projectId,
  isClosed,
  closeLabel,
  reopenLabel,
}: {
  projectId: number;
  isClosed: boolean;
  closeLabel: string;
  reopenLabel: string;
}) {
  const [isPending, startTransition] = useTransition();

  return (
    <button
      type="button"
      disabled={isPending}
      onClick={() =>
        startTransition(() =>
          setProjectStatus(projectId, isClosed ? "active" : "completed")
        )
      }
      className={cn(
        "inline-flex min-h-9 items-center gap-1.5 rounded-xl border px-3.5 text-xs font-bold transition-colors disabled:opacity-50",
        isClosed
          ? "border-teal/35 bg-teal/12 text-teal hover:bg-teal/20"
          : "border-emerald-500/35 bg-emerald-500/12 text-emerald-700 hover:bg-emerald-500/20 dark:text-emerald-300"
      )}
    >
      {isClosed ? (
        <>
          <RotateCcw className="size-3.5" />
          <span>{reopenLabel}</span>
        </>
      ) : (
        <>
          <CheckCircle2 className="size-4" />
          <span>{closeLabel}</span>
        </>
      )}
    </button>
  );
}

export function PaymentTogglePill({
  projectId,
  kind,
  paid,
  paidLabel,
  unpaidLabel,
  toggleHint,
}: {
  projectId: number;
  kind: "advance" | "remaining";
  paid: boolean;
  paidLabel: string;
  unpaidLabel: string;
  toggleHint: string;
}) {
  const [isPending, startTransition] = useTransition();

  return (
    <button
      type="button"
      disabled={isPending}
      title={toggleHint}
      onClick={() =>
        startTransition(() => toggleProjectPayment(projectId, kind))
      }
      className={cn(
        "inline-flex min-h-7 items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-bold transition-all active:scale-95 disabled:opacity-50",
        paid
          ? "border-emerald-500/30 bg-emerald-500/12 text-emerald-700 dark:text-emerald-300"
          : "border-amber-500/30 bg-amber-500/12 text-amber-800 dark:text-amber-300"
      )}
    >
      {paid ? <BadgeCheck className="size-3.5" /> : <Circle className="size-3" />}
      <span>{paid ? paidLabel : unpaidLabel}</span>
    </button>
  );
}
