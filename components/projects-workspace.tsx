"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import {
  Archive,
  KanbanSquare,
  LayoutGrid,
  Columns3,
  Plus,
  Search,
  X,
} from "lucide-react";
import { ProjectCard, type ProjectCardItem } from "@/components/project-card";
import { StatusPill } from "@/components/status-pill";
import { Input } from "@/components/ui/input";
import { countLabel } from "@/lib/i18n/format";
import { cn } from "@/lib/utils";
import type { Lang, getDictionary } from "@/lib/i18n/dictionaries";

export function ProjectsWorkspace({
  mode,
  projects,
  statusFilterOptions,
  openCount,
  archiveCount,
  archiveTotalHuf,
  lang,
  t,
}: {
  mode: "open" | "archive";
  projects: ProjectCardItem[];
  statusFilterOptions: Record<string, string>;
  openCount: number;
  archiveCount: number;
  archiveTotalHuf?: number;
  lang: Lang;
  t: ReturnType<typeof getDictionary>;
}) {
  const [query, setQuery] = useState("");
  const [status, setStatus] = useState<string>("__all__");
  const [view, setView] = useState<"grid" | "board">("grid");
  const locale = lang === "en" ? "en-GB" : "hu-HU";

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return projects.filter((p) => {
      if (status !== "__all__" && (p.status || "active") !== status) {
        return false;
      }
      if (!q) return true;
      const hay = `${p.title ?? ""} ${p.customerName ?? ""} ${p.notes ?? ""} ${p.contactPlatform ?? ""}`.toLowerCase();
      return hay.includes(q);
    });
  }, [projects, query, status]);

  const hasFilters = query.trim() !== "" || status !== "__all__";

  return (
    <div className="space-y-5">
      {/* HEADER + ACTIVE/ARCHIVE SEGMENTED SWITCH */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight sm:text-3xl">
            {mode === "open" ? t.projects.pageTitle : t.projects.archiveTitle}
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            {mode === "open"
              ? t.projects.pageSubtitle
              : t.projects.archiveSubtitle}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="inline-flex rounded-2xl border bg-muted p-1">
            <Link
              href="/projects"
              className={cn(
                "inline-flex min-h-9 items-center gap-1.5 rounded-xl px-3.5 text-xs font-bold transition-all",
                mode === "open"
                  ? "bg-card text-foreground shadow-xs"
                  : "text-muted-foreground hover:text-foreground"
              )}
            >
              <KanbanSquare className="size-3.5" />
              <span>{t.projects.openTab}</span>
              <span className="rounded-full bg-berry/12 px-1.5 py-0.5 text-[0.65rem] text-berry">
                {openCount}
              </span>
            </Link>
            <Link
              href="/projects/archive"
              className={cn(
                "inline-flex min-h-9 items-center gap-1.5 rounded-xl px-3.5 text-xs font-bold transition-all",
                mode === "archive"
                  ? "bg-card text-foreground shadow-xs"
                  : "text-muted-foreground hover:text-foreground"
              )}
            >
              <Archive className="size-3.5" />
              <span>{t.projects.archiveTab}</span>
              <span className="rounded-full bg-muted-foreground/15 px-1.5 py-0.5 text-[0.65rem] text-muted-foreground">
                {archiveCount}
              </span>
            </Link>
          </div>

          {mode === "open" && (
            <div className="hidden rounded-2xl border bg-muted p-1 md:inline-flex">
              <button
                type="button"
                onClick={() => setView("grid")}
                className={cn(
                  "inline-flex h-9 items-center gap-1.5 rounded-xl px-3 text-xs font-bold transition-all",
                  view === "grid"
                    ? "bg-card text-foreground shadow-xs"
                    : "text-muted-foreground hover:text-foreground"
                )}
              >
                <LayoutGrid className="size-3.5" />
                {t.projects.viewGrid}
              </button>
              <button
                type="button"
                onClick={() => setView("board")}
                className={cn(
                  "inline-flex h-9 items-center gap-1.5 rounded-xl px-3 text-xs font-bold transition-all",
                  view === "board"
                    ? "bg-card text-foreground shadow-xs"
                    : "text-muted-foreground hover:text-foreground"
                )}
              >
                <Columns3 className="size-3.5" />
                {t.projects.viewBoard}
              </button>
            </div>
          )}
        </div>
      </div>

      {/* ARCHIVE SUMMARY STRIP */}
      {mode === "archive" && archiveTotalHuf !== undefined && archiveCount > 0 && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border bg-card px-4 py-3.5 shadow-2xs">
          <div className="flex items-center gap-2.5 text-sm font-medium text-muted-foreground">
            <Archive className="size-4 text-emerald-600" />
            <span>{t.projects.archiveRevenueTotal}</span>
          </div>
          <div className="font-mono text-lg font-extrabold text-foreground">
            {archiveTotalHuf.toLocaleString(locale)} Ft
          </div>
        </div>
      )}

      {/* INSTANT SEARCH & STATUS CHIPS */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
        <div className="relative flex-1 sm:max-w-md">
          <Search className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={t.projects.searchPlaceholder}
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
            onClick={() => setStatus("__all__")}
            className={cn(
              "min-h-9 shrink-0 rounded-full border px-3.5 text-xs font-bold transition-colors",
              status === "__all__"
                ? "border-primary bg-primary text-primary-foreground"
                : "bg-card text-muted-foreground hover:bg-accent hover:text-foreground"
            )}
          >
            {t.common.all}
          </button>
          {Object.entries(statusFilterOptions).map(([key, label]) => (
            <button
              key={key}
              type="button"
              onClick={() => setStatus(status === key ? "__all__" : key)}
              className={cn(
                "min-h-9 shrink-0 rounded-full border px-3.5 text-xs font-bold transition-colors",
                status === key
                  ? "border-berry bg-berry text-white"
                  : "bg-card text-muted-foreground hover:bg-accent hover:text-foreground"
              )}
            >
              {label}
            </button>
          ))}
        </div>

        <span className="hidden shrink-0 rounded-full bg-muted px-3 py-1 text-xs font-bold text-muted-foreground lg:ml-auto lg:inline-flex">
          {countLabel(filtered.length, lang, t.projects.countUnit, "project")}
        </span>
      </div>

      {/* CONTENT */}
      {filtered.length === 0 ? (
        <div className="rounded-3xl border border-dashed bg-card/60 px-6 py-16 text-center">
          <div className="mx-auto mb-4 flex size-16 items-center justify-center rounded-2xl bg-berry/10 text-berry">
            {mode === "open" ? (
              <KanbanSquare className="size-7" />
            ) : (
              <Archive className="size-7" />
            )}
          </div>
          <h3 className="text-lg font-bold">
            {hasFilters
              ? t.common.noResults
              : mode === "open"
                ? t.projects.noProjectsYet
                : t.projects.noArchivedProjects}
          </h3>
          <p className="mx-auto mt-1 max-w-sm text-sm text-muted-foreground">
            {hasFilters
              ? t.common.tryDifferentSearch
              : mode === "open"
                ? t.projects.addFirstProject
                : t.projects.noArchivedHint}
          </p>
          {hasFilters ? (
            <button
              type="button"
              onClick={() => {
                setQuery("");
                setStatus("__all__");
              }}
              className="mt-4 inline-flex min-h-10 items-center gap-1.5 rounded-xl border bg-card px-4 text-xs font-bold hover:bg-accent"
            >
              <X className="size-3.5" /> {t.common.clear}
            </button>
          ) : (
            mode === "open" && (
              <Link
                href="/projects/add"
                className="mt-4 inline-flex min-h-11 items-center gap-1.5 rounded-xl bg-primary px-5 text-sm font-bold text-primary-foreground"
              >
                <Plus className="size-4" /> {t.projects.addProjectCta}
              </Link>
            )
          )}
        </div>
      ) : mode === "open" && view === "board" ? (
        <div className="hidden gap-4 md:grid md:grid-cols-3">
          {Object.entries(statusFilterOptions).map(([colKey, colLabel]) => {
            const colItems = filtered.filter(
              (p) => (p.status || "active") === colKey
            );
            return (
              <div
                key={colKey}
                className="flex flex-col gap-3 rounded-3xl border bg-muted/45 p-3.5"
              >
                <div className="flex items-center justify-between px-1">
                  <StatusPill status={colKey} label={colLabel} />
                  <span className="font-mono text-xs font-bold text-muted-foreground">
                    {colItems.length}
                  </span>
                </div>
                <div className="flex flex-col gap-3">
                  {colItems.map((project) => (
                    <ProjectCard
                      key={project.id}
                      project={project}
                      lang={lang}
                      t={t}
                    />
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      ) : null}

      {filtered.length > 0 && (mode === "archive" || view === "grid") && (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-4">
          {filtered.map((project) => (
            <ProjectCard
              key={project.id}
              project={project}
              lang={lang}
              t={t}
            />
          ))}
        </div>
      )}

      {/* Mobile fallback when desktop board mode is toggled then resized */}
      {filtered.length > 0 && mode === "open" && view === "board" && (
        <div className="grid grid-cols-1 gap-4 md:hidden">
          {filtered.map((project) => (
            <ProjectCard
              key={project.id}
              project={project}
              lang={lang}
              t={t}
            />
          ))}
        </div>
      )}
    </div>
  );
}
