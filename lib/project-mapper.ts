import type {
  Project,
  ProjectPhoto,
  ProjectTimeEntry,
  ProjectYarn,
} from "@/lib/generated/prisma/client";
import type { ProjectCardItem } from "@/components/project-card";
import { cleanLegacyNone } from "@/lib/money";

export type ProjectWithListRelations = Project & {
  photos: ProjectPhoto[];
  timeEntries: ProjectTimeEntry[];
  yarnsUsed: (ProjectYarn & {
    yarn?: { colorHex: string | null } | null;
  })[];
};

export function toProjectCardItem(
  p: ProjectWithListRelations
): ProjectCardItem {
  const now = Date.now();
  let totalSeconds = 0;
  let isTimerRunning = false;

  for (const e of p.timeEntries) {
    if (!e.startedAt) continue;
    if (!e.stoppedAt) {
      isTimerRunning = true;
      totalSeconds += Math.max(
        0,
        Math.floor((now - e.startedAt.getTime()) / 1000)
      );
    } else {
      totalSeconds += Math.max(
        0,
        Math.floor((e.stoppedAt.getTime() - e.startedAt.getTime()) / 1000)
      );
    }
  }

  return {
    id: p.id,
    title: cleanLegacyNone(p.title) || null,
    customerName: cleanLegacyNone(p.customerName) || null,
    contactPlatform: cleanLegacyNone(p.contactPlatform) || null,
    price: cleanLegacyNone(p.price) || null,
    deadline: p.deadline ? p.deadline.toISOString() : null,
    status: p.status || "active",
    notes: cleanLegacyNone(p.notes) || null,
    isAdvancePaid: p.isAdvancePaid ?? false,
    isRemainingPaid: p.isRemainingPaid ?? false,
    advanceAmount: cleanLegacyNone(p.advanceAmount) || null,
    coverPhoto: p.photos[0]?.filename ?? null,
    totalSeconds,
    isTimerRunning,
    yarnColors: p.yarnsUsed.map((y) => ({
      brand: y.brand ?? "",
      color: y.color ?? "",
      colorHex: y.colorHex ?? y.yarn?.colorHex ?? null,
    })),
  };
}
