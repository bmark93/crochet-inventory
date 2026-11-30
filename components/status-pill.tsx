import { cn } from "@/lib/utils";

export function statusTone(status: string | null | undefined): string {
  switch (status) {
    case "waiting":
      return "border-amber-500/25 bg-amber-500/12 text-amber-800 dark:text-amber-300";
    case "active":
      return "border-teal/30 bg-teal/12 text-teal dark:text-teal";
    case "ready":
      return "border-berry/30 bg-berry/12 text-berry dark:text-berry";
    case "completed":
      return "border-emerald-500/25 bg-emerald-500/12 text-emerald-800 dark:text-emerald-300";
    case "cancelled":
      return "border-border bg-muted text-muted-foreground";
    default:
      return "border-teal/30 bg-teal/12 text-teal";
  }
}

export function statusDotTone(status: string | null | undefined): string {
  switch (status) {
    case "waiting":
      return "bg-amber-500";
    case "active":
      return "bg-teal";
    case "ready":
      return "bg-berry";
    case "completed":
      return "bg-emerald-500";
    case "cancelled":
      return "bg-muted-foreground";
    default:
      return "bg-teal";
  }
}

export function StatusPill({
  status,
  label,
  className,
}: {
  status: string | null | undefined;
  label: string;
  className?: string;
}) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[0.7rem] font-bold tracking-wide",
        statusTone(status),
        className
      )}
    >
      <span className={cn("size-1.5 rounded-full", statusDotTone(status))} />
      {label}
    </span>
  );
}
