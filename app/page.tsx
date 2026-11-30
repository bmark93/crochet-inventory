import Link from "next/link";
import {
  Archive,
  ArrowRight,
  Calculator,
  CalendarClock,
  KanbanSquare,
  Layers,
  Plus,
  TrendingUp,
  Wallet,
} from "lucide-react";
import { prisma } from "@/lib/prisma";
import { LogoMark } from "@/components/logo-mark";
import { StatusPill } from "@/components/status-pill";
import { DeadlineBadge, daysUntilDeadline } from "@/components/deadline-badge";
import { CLOSED_PROJECT_STATUSES, statusLabels } from "@/lib/constants";
import { parseMoney } from "@/lib/money";
import { getT } from "@/lib/i18n/lang";

export const dynamic = "force-dynamic";

export default async function DashboardPage() {
  const { lang, t } = await getT();
  const locale = lang === "en" ? "en-GB" : "hu-HU";
  const STATUS_LABELS = statusLabels(lang);

  const [allProjects, yarns] = await Promise.all([
    prisma.project.findMany({
      orderBy: [{ deadline: "asc" }, { createdAt: "desc" }],
    }),
    prisma.yarn.findMany({
      orderBy: [{ quantity: "asc" }, { brand: "asc" }],
    }),
  ]);

  const openProjects = allProjects.filter(
    (p) => !CLOSED_PROJECT_STATUSES.includes((p.status ?? "active") as "completed" | "cancelled")
  );
  const completedProjects = allProjects.filter((p) => p.status === "completed");

  const dueSoonProjects = openProjects
    .filter((p) => p.deadline !== null)
    .sort((a, b) => a.deadline!.getTime() - b.deadline!.getTime());

  const urgentCount = dueSoonProjects.filter(
    (p) => daysUntilDeadline(p.deadline!) <= 7
  ).length;

  // Open unpaid receivables
  let unpaidTotal = 0;
  for (const p of openProjects) {
    const price = parseMoney(p.price) ?? 0;
    const advance = parseMoney(p.advanceAmount) ?? 0;
    if (price > 0) {
      const paidSoFar =
        (p.isAdvancePaid ? advance : 0) +
        (p.isRemainingPaid ? Math.max(0, price - advance) : 0);
      unpaidTotal += Math.max(0, price - paidSoFar);
    }
  }

  // Completed revenue & net profit
  let closedRevenue = 0;
  let closedProfit = 0;
  for (const p of completedProjects) {
    const price = parseMoney(p.price) ?? 0;
    const mat = parseMoney(p.materialCost) ?? 0;
    closedRevenue += price;
    closedProfit += price - mat;
  }

  const totalSkeins = yarns.reduce((sum, y) => sum + (y.quantity ?? 0), 0);
  const lowStockYarns = yarns.filter((y) => (y.quantity ?? 0) <= 1);

  return (
    <div className="space-y-6">
      {/* STUDIO HERO BAR */}
      <div className="flex flex-col gap-4 rounded-3xl border bg-card p-5 shadow-2xs sm:flex-row sm:items-center sm:justify-between sm:p-6">
        <div className="flex items-center gap-4">
          <LogoMark className="size-15 sm:size-17" />
          <div>
            <h1 className="text-2xl font-extrabold tracking-tight sm:text-3xl">
              {t.dashboard.greeting}
            </h1>
            <p className="mt-0.5 text-sm text-muted-foreground">
              {t.dashboard.subtitle}
            </p>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-2 sm:flex sm:flex-wrap">
          <Link
            href="/projects/add"
            className="inline-flex min-h-11 items-center justify-center gap-1.5 rounded-2xl bg-primary px-4 text-xs font-bold text-primary-foreground shadow-xs transition-opacity hover:opacity-92 sm:text-sm"
          >
            <Plus className="size-4" />
            <span>{t.nav.addProject}</span>
          </Link>
          <Link
            href="/calculator/add"
            className="inline-flex min-h-11 items-center justify-center gap-1.5 rounded-2xl border bg-muted/60 px-4 text-xs font-bold text-foreground transition-colors hover:bg-accent sm:text-sm"
          >
            <Calculator className="size-4 text-teal" />
            <span>{t.nav.addCalculation}</span>
          </Link>
        </div>
      </div>

      {/* 4 KPI CARDS */}
      <div className="grid grid-cols-2 gap-3.5 lg:grid-cols-4">
        <Link
          href="/projects"
          className="group rounded-3xl border bg-card p-4 shadow-2xs transition-all hover:border-berry/40 hover:shadow-sm sm:p-5"
        >
          <div className="flex items-center justify-between text-muted-foreground">
            <span className="text-xs font-semibold">{t.dashboard.activeProjects}</span>
            <span className="flex size-8 items-center justify-center rounded-xl bg-berry/10 text-berry">
              <KanbanSquare className="size-4" />
            </span>
          </div>
          <div className="mt-3 font-mono text-2xl font-extrabold sm:text-3xl">
            {openProjects.length}
          </div>
          <div className="mt-1 text-xs text-muted-foreground">
            <span className={urgentCount > 0 ? "font-bold text-berry" : ""}>
              {urgentCount}
            </span>{" "}
            {t.dashboard.dueSoonCount}
          </div>
        </Link>

        <Link
          href="/projects"
          className="group rounded-3xl border bg-card p-4 shadow-2xs transition-all hover:border-teal/40 hover:shadow-sm sm:p-5"
        >
          <div className="flex items-center justify-between text-muted-foreground">
            <span className="text-xs font-semibold">{t.dashboard.unpaidBalance}</span>
            <span className="flex size-8 items-center justify-center rounded-xl bg-teal/12 text-teal">
              <Wallet className="size-4" />
            </span>
          </div>
          <div className="mt-3 font-mono text-xl font-extrabold sm:text-2xl">
            {unpaidTotal.toLocaleString(locale)} Ft
          </div>
          <div className="mt-1 truncate text-xs text-muted-foreground">
            {t.dashboard.unpaidHint}
          </div>
        </Link>

        <Link
          href="/projects/archive"
          className="group rounded-3xl border bg-card p-4 shadow-2xs transition-all hover:border-emerald-500/40 hover:shadow-sm sm:p-5"
        >
          <div className="flex items-center justify-between text-muted-foreground">
            <span className="text-xs font-semibold">{t.dashboard.closedRevenue}</span>
            <span className="flex size-8 items-center justify-center rounded-xl bg-emerald-500/12 text-emerald-600 dark:text-emerald-400">
              <TrendingUp className="size-4" />
            </span>
          </div>
          <div className="mt-3 font-mono text-xl font-extrabold sm:text-2xl">
            {closedRevenue.toLocaleString(locale)} Ft
          </div>
          <div className="mt-1 truncate text-xs text-emerald-700 dark:text-emerald-400">
            {t.dashboard.estimatedProfit}: {closedProfit.toLocaleString(locale)} Ft
          </div>
        </Link>

        <Link
          href="/yarns"
          className="group rounded-3xl border bg-card p-4 shadow-2xs transition-all hover:border-amber-500/40 hover:shadow-sm sm:p-5"
        >
          <div className="flex items-center justify-between text-muted-foreground">
            <span className="text-xs font-semibold">{t.dashboard.yarnStock}</span>
            <span className="flex size-8 items-center justify-center rounded-xl bg-amber-500/12 text-amber-600 dark:text-amber-400">
              <Layers className="size-4" />
            </span>
          </div>
          <div className="mt-3 font-mono text-2xl font-extrabold sm:text-3xl">
            {totalSkeins} <span className="text-sm font-semibold text-muted-foreground">{t.yarns.quantitySuffix}</span>
          </div>
          <div className="mt-1 text-xs text-muted-foreground">
            <span className={lowStockYarns.length > 0 ? "font-bold text-amber-600 dark:text-amber-400" : ""}>
              {lowStockYarns.length}
            </span>{" "}
            {t.dashboard.lowStockCount}
          </div>
        </Link>
      </div>

      {/* MAIN TWO-COLUMN STUDIO PANELS */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        {/* UPCOMING DEADLINES */}
        <section className="rounded-3xl border bg-card p-5 shadow-2xs lg:col-span-7">
          <div className="mb-4 flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <CalendarClock className="size-4.5 text-berry" />
              <h2 className="text-base font-bold">{t.dashboard.urgentDeadlines}</h2>
            </div>
            <Link
              href="/projects"
              className="inline-flex items-center gap-1 text-xs font-bold text-berry hover:underline"
            >
              {t.dashboard.viewAllProjects}
              <ArrowRight className="size-3.5" />
            </Link>
          </div>

          {dueSoonProjects.length === 0 ? (
            <div className="rounded-2xl bg-muted/50 px-4 py-8 text-center text-sm text-muted-foreground">
              {t.dashboard.noUrgentDeadlines}
            </div>
          ) : (
            <div className="flex flex-col gap-2.5">
              {dueSoonProjects.slice(0, 6).map((p) => (
                <Link
                  key={p.id}
                  href={`/projects/${p.id}`}
                  className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border bg-muted/30 px-4 py-3 transition-colors hover:bg-accent/60"
                >
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2">
                      <span className="truncate text-sm font-bold">
                        {p.title || t.projects.unnamedProject}
                      </span>
                      <StatusPill
                        status={p.status}
                        label={STATUS_LABELS[p.status ?? "active"] ?? p.status ?? ""}
                      />
                    </div>
                    {p.customerName && (
                      <div className="mt-0.5 truncate text-xs text-muted-foreground">
                        {p.customerName}
                      </div>
                    )}
                  </div>
                  <DeadlineBadge deadline={p.deadline} lang={lang} t={t} />
                </Link>
              ))}
            </div>
          )}
        </section>

        {/* RIGHT: LOW STOCK YARNS & RECENT ARCHIVE */}
        <div className="flex flex-col gap-5 lg:col-span-5">
          <section className="rounded-3xl border bg-card p-5 shadow-2xs">
            <div className="mb-4 flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <Layers className="size-4.5 text-teal" />
                <h2 className="text-base font-bold">{t.dashboard.lowStockTitle}</h2>
              </div>
              <Link
                href="/yarns"
                className="inline-flex items-center gap-1 text-xs font-bold text-teal hover:underline"
              >
                {t.dashboard.viewAllYarns}
                <ArrowRight className="size-3.5" />
              </Link>
            </div>

            {lowStockYarns.length === 0 ? (
              <div className="rounded-2xl bg-muted/50 px-4 py-6 text-center text-sm text-muted-foreground">
                {t.dashboard.allStockHealthy}
              </div>
            ) : (
              <div className="flex flex-col gap-2">
                {lowStockYarns.slice(0, 5).map((y) => (
                  <Link
                    key={y.id}
                    href={`/yarns/${y.id}`}
                    className="flex items-center gap-3 rounded-2xl border bg-muted/30 px-3.5 py-2.5 transition-colors hover:bg-accent/60"
                  >
                    <span
                      className="size-7 shrink-0 rounded-full border-2 border-white shadow-xs"
                      style={{ background: y.colorHex ?? "#ccc" }}
                    />
                    <div className="min-w-0 flex-1">
                      <div className="truncate text-sm font-bold">
                        {y.brand || t.yarns.unnamedYarn}
                      </div>
                      <div className="truncate text-xs text-muted-foreground">
                        {y.colorName || t.common.notSet}
                      </div>
                    </div>
                    <span className="rounded-full bg-amber-500/15 px-2.5 py-0.5 font-mono text-xs font-bold text-amber-700 dark:text-amber-300">
                      {y.quantity ?? 0} {t.yarns.quantitySuffix}
                    </span>
                  </Link>
                ))}
              </div>
            )}
          </section>

          {completedProjects.length > 0 && (
            <section className="rounded-3xl border bg-card p-5 shadow-2xs">
              <div className="mb-3 flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <Archive className="size-4.5 text-muted-foreground" />
                  <h2 className="text-sm font-bold">{t.dashboard.recentArchive}</h2>
                </div>
                <Link
                  href="/projects/archive"
                  className="inline-flex items-center gap-1 text-xs font-bold text-muted-foreground hover:text-foreground"
                >
                  {t.dashboard.viewArchive}
                  <ArrowRight className="size-3.5" />
                </Link>
              </div>
              <div className="flex flex-col gap-2">
                {completedProjects.slice(0, 3).map((p) => (
                  <Link
                    key={p.id}
                    href={`/projects/${p.id}`}
                    className="flex items-center justify-between gap-2 rounded-xl border bg-muted/25 px-3 py-2 text-xs hover:bg-accent/50"
                  >
                    <span className="truncate font-semibold">
                      {p.title || t.projects.unnamedProject}
                    </span>
                    {p.price && (
                      <span className="shrink-0 font-mono font-bold text-emerald-700 dark:text-emerald-400">
                        {p.price}
                      </span>
                    )}
                  </Link>
                ))}
              </div>
            </section>
          )}
        </div>
      </div>
    </div>
  );
}

