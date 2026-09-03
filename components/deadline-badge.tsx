import { AlertTriangle, Clock, CalendarDays, Minus } from "lucide-react";

function daysUntil(deadline: Date): number {
  const today = new Date();
  const d0 = Date.UTC(today.getFullYear(), today.getMonth(), today.getDate());
  const d1 = Date.UTC(deadline.getUTCFullYear(), deadline.getUTCMonth(), deadline.getUTCDate());
  return Math.round((d1 - d0) / 86400000);
}

export function DeadlineBadge({ deadline }: { deadline: Date | null }) {
  if (!deadline) {
    return (
      <span className="inline-flex items-center gap-1 rounded-full bg-gray-100 px-2.5 py-1 text-xs font-bold text-gray-400">
        <Minus className="size-3.5" /> Nincs határidő
      </span>
    );
  }

  const delta = daysUntil(deadline);

  if (delta < 0) {
    return (
      <span className="inline-flex items-center gap-1 rounded-full bg-red-50 px-2.5 py-1 text-xs font-bold text-red-700">
        <AlertTriangle className="size-3.5" /> Lejárt {-delta} napja
      </span>
    );
  }
  if (delta === 0) {
    return (
      <span className="inline-flex items-center gap-1 rounded-full bg-red-50 px-2.5 py-1 text-xs font-bold text-red-700">
        <Clock className="size-3.5" /> Ma!
      </span>
    );
  }
  if (delta <= 7) {
    return (
      <span className="inline-flex items-center gap-1 rounded-full bg-amber-50 px-2.5 py-1 text-xs font-bold text-amber-700">
        <Clock className="size-3.5" /> {delta} nap múlva
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1 rounded-full bg-green-50 px-2.5 py-1 text-xs font-bold text-green-700">
      <CalendarDays className="size-3.5" /> {delta} nap múlva
    </span>
  );
}
