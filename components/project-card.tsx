"use client";

import { useTransition } from "react";
import Link from "next/link";
import {
  CheckCircle2,
  Clock,
  RotateCcw,
  Sparkles,
  User,
} from "lucide-react";
import { setProjectStatus } from "@/app/actions/projects";
import { StatusPill } from "@/components/status-pill";
import { DeadlineBadge } from "@/components/deadline-badge";
import { SafeImage } from "@/components/safe-image";
import { isClosedStatus, statusLabels } from "@/lib/constants";
import { formatDuration } from "@/lib/money";
import { cn } from "@/lib/utils";
import type { Lang, getDictionary } from "@/lib/i18n/dictionaries";

export type ProjectCardItem = {
  id: number;
  title: string | null;
  customerName: string | null;
  contactPlatform: string | null;
  price: string | null;
  deadline: string | null;
  status: string | null;
  notes: string | null;
  isAdvancePaid: boolean | null;
  isRemainingPaid: boolean | null;
  advanceAmount: string | null;
  coverPhoto: string | null;
  totalSeconds: number;
  isTimerRunning: boolean;
  yarnColors: { brand: string; color: string; colorHex: string | null }[];
};

export function ProjectCard({
  project,
  lang,
  t,
}: {
  project: ProjectCardItem;
  lang: Lang;
  t: ReturnType<typeof getDictionary>;
}) {
  const [isPending, startTransition] = useTransition();
  const STATUS_LABELS = statusLabels(lang);
  const closed = isClosedStatus(project.status);

  const paymentScore =
    project.isRemainingPaid
      ? 2
      : project.isAdvancePaid
        ? 1
        : 0;

  return (
    <div
      className={cn(
        "group relative flex flex-col overflow-hidden rounded-3xl border bg-card shadow-2xs transition-all hover:-translate-y-0.5 hover:border-foreground/20 hover:shadow-md",
        isPending && "opacity-55"
      )}
    >
      <Link href={`/projects/${project.id}`} className="flex flex-1 flex-col">
        {project.coverPhoto ? (
          <div className="relative aspect-[16/10] w-full overflow-hidden bg-muted">
            <SafeImage
              src={`/uploads/${project.coverPhoto}`}
              alt={project.title ?? ""}
              className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-103"
              fallback={
                <div className="flex h-full w-full items-center justify-center bg-muted">
                  <Sparkles className="size-6 text-muted-foreground/40" />
                </div>
              }
            />
            <div className="absolute top-3 left-3">
              <StatusPill
                status={project.status}
                label={
                  STATUS_LABELS[project.status ?? "active"] ??
                  project.status ??
                  ""
                }
                className="bg-card/90 backdrop-blur-md"
              />
            </div>
          </div>
        ) : (
          <div className="flex items-center justify-between gap-2 px-4 pt-4 pb-1">
            <StatusPill
              status={project.status}
              label={
                STATUS_LABELS[project.status ?? "active"] ??
                project.status ??
                ""
              }
            />
            {project.contactPlatform && (
              <span className="rounded-full bg-muted px-2 py-0.5 text-[0.65rem] font-semibold text-muted-foreground">
                {project.contactPlatform}
              </span>
            )}
          </div>
        )}

        <div className="flex flex-1 flex-col px-4 pt-3 pb-3">
          <h3 className="line-clamp-2 text-base font-bold tracking-tight text-foreground group-hover:text-berry">
            {project.title || t.projects.unnamedProject}
          </h3>

          {project.customerName && (
            <div className="mt-1 flex items-center gap-1.5 text-xs font-medium text-muted-foreground">
              <User className="size-3.5 shrink-0" />
              <span className="truncate">{project.customerName}</span>
              {project.coverPhoto && project.contactPlatform && (
                <span className="ml-auto shrink-0 rounded-md bg-muted px-1.5 py-0.5 text-[0.65rem]">
                  {project.contactPlatform}
                </span>
              )}
            </div>
          )}

          {/* Yarn swatches & tracked time */}
          {(project.yarnColors.length > 0 || project.totalSeconds > 0 || project.isTimerRunning) && (
            <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
              {project.yarnColors.length > 0 ? (
                <div className="flex items-center -space-x-1.5">
                  {project.yarnColors.slice(0, 5).map((y, idx) => (
                    <span
                      key={idx}
                      title={`${y.brand} ${y.color}`.trim()}
                      className="size-4.5 rounded-full border-2 border-card shadow-2xs"
                      style={{ background: y.colorHex || "#d6cfc7" }}
                    />
                  ))}
                  {project.yarnColors.length > 5 && (
                    <span className="pl-2 text-[0.65rem] font-bold text-muted-foreground">
                      +{project.yarnColors.length - 5}
                    </span>
                  )}
                </div>
              ) : (
                <span />
              )}

              {(project.totalSeconds > 0 || project.isTimerRunning) && (
                <span
                  className={cn(
                    "inline-flex items-center gap-1 rounded-full px-2 py-0.5 font-mono text-[0.68rem] font-semibold",
                    project.isTimerRunning
                      ? "bg-teal/15 text-teal"
                      : "bg-muted text-muted-foreground"
                  )}
                >
                  <Clock className="size-3" />
                  {formatDuration(project.totalSeconds, lang)}
                </span>
              )}
            </div>
          )}
        </div>
      </Link>

      {/* Card Footer with Deadline, Price & Quick Archive/Reopen */}
      <div className="flex items-center justify-between gap-2 border-t bg-muted/40 px-4 py-2.5">
        <DeadlineBadge
          deadline={project.deadline}
          lang={lang}
          t={t}
          isClosed={closed}
        />

        <div className="ml-auto flex items-center gap-2">
          {project.price && (
            <span className="flex items-center gap-1.5 font-mono text-sm font-bold text-foreground">
              <span
                className={cn(
                  "size-2 rounded-full",
                  paymentScore === 2
                    ? "bg-emerald-500"
                    : paymentScore === 1
                      ? "bg-amber-500"
                      : "bg-muted-foreground/35"
                )}
                title={
                  paymentScore === 2
                    ? t.projects.paid
                    : t.projects.notPaid
                }
              />
              {project.price}
            </span>
          )}

          {!closed ? (
            <button
              type="button"
              disabled={isPending}
              onClick={() =>
                startTransition(() => setProjectStatus(project.id, "completed"))
              }
              title={t.projects.markCompleted}
              aria-label={t.projects.markCompleted}
              className="flex size-7 items-center justify-center rounded-full border bg-card text-muted-foreground transition-colors hover:border-emerald-500/40 hover:bg-emerald-500/12 hover:text-emerald-600"
            >
              <CheckCircle2 className="size-4" />
            </button>
          ) : (
            <button
              type="button"
              disabled={isPending}
              onClick={() =>
                startTransition(() => setProjectStatus(project.id, "active"))
              }
              title={t.projects.reopenProject}
              aria-label={t.projects.reopenProject}
              className="flex size-7 items-center justify-center rounded-full border bg-card text-muted-foreground transition-colors hover:border-teal/40 hover:bg-teal/12 hover:text-teal"
            >
              <RotateCcw className="size-3.5" />
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

