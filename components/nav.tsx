"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Archive,
  Calculator,
  CalendarDays,
  Images,
  KanbanSquare,
  Layers,
  LayoutDashboard,
  Menu,
  Plus,
  Timer,
  X,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { LogoMark } from "@/components/logo-mark";
import { LanguageSwitcher } from "@/components/language-switcher";
import { ThemeToggle } from "@/components/theme-toggle";
import type { Lang, getDictionary } from "@/lib/i18n/dictionaries";

export function Nav({
  lang,
  t,
  counts,
}: {
  lang: Lang;
  t: ReturnType<typeof getDictionary>;
  counts: {
    openProjects: number;
    archivedProjects: number;
    lowStockYarns: number;
  };
}) {
  const pathname = usePathname();
  const [sheetOpen, setSheetOpen] = useState(false);

  const navItems = [
    {
      href: "/",
      label: t.nav.dashboard,
      icon: LayoutDashboard,
      exact: true,
    },
    {
      href: "/projects",
      label: t.nav.projects,
      icon: KanbanSquare,
      badge: counts.openProjects > 0 ? counts.openProjects : undefined,
      isActive: (p: string) => p === "/projects" || (p.startsWith("/projects/") && !p.startsWith("/projects/archive")),
    },
    {
      href: "/timer",
      label: t.nav.timer,
      icon: Timer,
    },
    {
      href: "/projects/archive",
      label: t.nav.archive,
      icon: Archive,
      badge: counts.archivedProjects > 0 ? counts.archivedProjects : undefined,
      mutedBadge: true,
      isActive: (p: string) => p.startsWith("/projects/archive"),
    },
    {
      href: "/yarns",
      label: t.nav.yarns,
      icon: Layers,
      alertDot: counts.lowStockYarns > 0,
    },
    {
      href: "/calculator",
      label: t.nav.calculator,
      icon: Calculator,
    },
    {
      href: "/calendar",
      label: t.nav.calendar,
      icon: CalendarDays,
    },
    {
      href: "/samples",
      label: t.nav.samples,
      icon: Images,
    },
  ];

  const isItemActive = (item: (typeof navItems)[number]) => {
    if (item.isActive) return item.isActive(pathname);
    if (item.exact) return pathname === item.href;
    return pathname === item.href || pathname.startsWith(`${item.href}/`);
  };

  let addHref = "/projects/add";
  let addLabel = t.nav.addProject;
  if (pathname.startsWith("/yarns")) {
    addHref = "/yarns/add";
    addLabel = t.nav.addYarn;
  } else if (pathname.startsWith("/samples")) {
    addHref = "/samples/add";
    addLabel = t.nav.addSample;
  } else if (pathname.startsWith("/calculator")) {
    addHref = "/calculator/add";
    addLabel = t.nav.addCalculation;
  }

  const mobilePrimary = [
    navItems[0], // Dashboard
    navItems[1], // Projects
    navItems[2], // Timer
    navItems[4], // Yarns
  ];

  const moreActive =
    pathname.startsWith("/projects/archive") ||
    pathname.startsWith("/calculator") ||
    pathname.startsWith("/calendar") ||
    pathname.startsWith("/samples");

  return (
    <>
      {/* DESKTOP SIDEBAR */}
      <aside className="hidden w-64 shrink-0 flex-col border-r bg-sidebar lg:sticky lg:top-0 lg:flex lg:h-screen">
        <div className="flex items-center gap-3 px-5 pt-5 pb-4">
          <Link href="/" className="flex items-center gap-3 group">
            <LogoMark className="size-13 transition-transform duration-200 group-hover:scale-105" />
            <div className="min-w-0">
              <div className="text-lg font-extrabold tracking-tight text-foreground leading-none">
                Horgoltkák
              </div>
              <div className="mt-1 truncate text-[0.68rem] font-medium text-muted-foreground">
                {t.nav.tagline}
              </div>
            </div>
          </Link>
        </div>

        <div className="px-4 pb-3">
          <Link
            href={addHref}
            className="flex h-10 w-full items-center justify-center gap-2 rounded-xl bg-primary px-4 text-sm font-semibold text-primary-foreground shadow-xs transition-all hover:opacity-92 active:scale-[0.99]"
          >
            <Plus className="size-4 stroke-[2.5]" />
            <span>{addLabel}</span>
          </Link>
        </div>

        <nav className="flex-1 space-y-1 overflow-y-auto px-3 py-2">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = isItemActive(item);
            return (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  "flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-colors",
                  active
                    ? "bg-accent font-semibold text-foreground shadow-2xs"
                    : "text-muted-foreground hover:bg-accent/60 hover:text-foreground"
                )}
              >
                <Icon
                  className={cn(
                    "size-4.5 shrink-0",
                    active ? "text-berry" : "text-muted-foreground"
                  )}
                />
                <span className="flex-1 truncate">{item.label}</span>
                {item.alertDot && (
                  <span
                    className="size-2 rounded-full bg-amber-500"
                    title={`${counts.lowStockYarns}`}
                  />
                )}
                {item.badge !== undefined && (
                  <span
                    className={cn(
                      "rounded-full px-2 py-0.5 text-[0.68rem] font-bold tabular-nums",
                      item.mutedBadge
                        ? "bg-muted text-muted-foreground"
                        : active
                          ? "bg-berry/15 text-berry"
                          : "bg-secondary text-secondary-foreground"
                    )}
                  >
                    {item.badge}
                  </span>
                )}
              </Link>
            );
          })}
        </nav>

        <div className="flex items-center justify-between gap-2 border-t px-4 py-3.5">
          <LanguageSwitcher lang={lang} />
          <ThemeToggle
            lightLabel={t.nav.themeLight}
            darkLabel={t.nav.themeDark}
            compact
          />
        </div>
      </aside>

      {/* MOBILE TOP HEADER */}
      <header className="sticky top-0 z-20 flex items-center justify-between gap-2 border-b bg-background/88 px-3.5 py-2.5 backdrop-blur-xl lg:hidden">
        <Link href="/" className="flex min-w-0 items-center gap-2.5">
          <LogoMark className="size-10" />
          <div className="min-w-0">
            <div className="truncate text-base font-extrabold tracking-tight leading-none">
              Horgoltkák
            </div>
            <div className="mt-0.5 truncate text-[0.65rem] font-medium text-muted-foreground">
              {t.nav.tagline}
            </div>
          </div>
        </Link>

        <div className="flex items-center gap-1.5">
          <LanguageSwitcher lang={lang} />
          <ThemeToggle
            lightLabel={t.nav.themeLight}
            darkLabel={t.nav.themeDark}
            compact
          />
          <Link
            href={addHref}
            className="inline-flex h-9 items-center gap-1 rounded-full bg-primary px-3 text-xs font-bold text-primary-foreground shadow-xs active:scale-95"
          >
            <Plus className="size-4 stroke-[2.5]" />
            <span className="hidden xs:inline sm:inline">{addLabel}</span>
          </Link>
        </div>
      </header>

      {/* MOBILE BOTTOM NAVIGATION DOCK */}
      <nav className="pb-safe fixed inset-x-0 bottom-0 z-30 border-t bg-card/92 backdrop-blur-xl lg:hidden">
        <div className="mx-auto grid h-16 max-w-lg grid-cols-5 items-center px-1">
          {mobilePrimary.map((item) => {
            const Icon = item.icon;
            const active = isItemActive(item);
            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setSheetOpen(false)}
                className={cn(
                  "relative flex h-full flex-col items-center justify-center gap-1 text-[0.68rem] font-semibold transition-colors",
                  active ? "text-berry" : "text-muted-foreground"
                )}
              >
                <span
                  className={cn(
                    "relative flex h-7 w-11 items-center justify-center rounded-full transition-colors",
                    active && "bg-berry/12"
                  )}
                >
                  <Icon className="size-4.5" />
                  {item.badge !== undefined && (
                    <span className="absolute -top-0.5 right-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-berry px-1 text-[0.6rem] font-bold text-white">
                      {item.badge}
                    </span>
                  )}
                  {item.alertDot && (
                    <span className="absolute top-0.5 right-2 size-2 rounded-full bg-amber-500" />
                  )}
                </span>
                <span className="max-w-full truncate px-1">{item.label}</span>
              </Link>
            );
          })}

          <button
            type="button"
            onClick={() => setSheetOpen((o) => !o)}
            className={cn(
              "flex h-full flex-col items-center justify-center gap-1 text-[0.68rem] font-semibold transition-colors",
              moreActive || sheetOpen ? "text-berry" : "text-muted-foreground"
            )}
          >
            <span
              className={cn(
                "flex h-7 w-11 items-center justify-center rounded-full transition-colors",
                (moreActive || sheetOpen) && "bg-berry/12"
              )}
            >
              {sheetOpen ? <X className="size-4.5" /> : <Menu className="size-4.5" />}
            </span>
            <span className="truncate px-1">{t.nav.more}</span>
          </button>
        </div>
      </nav>

      {/* MOBILE SLIDE-UP MORE SHEET */}
      {sheetOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/45 backdrop-blur-xs lg:hidden"
          onClick={() => setSheetOpen(false)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="pb-safe absolute inset-x-0 bottom-0 rounded-t-3xl border-t bg-card p-5 shadow-2xl"
          >
            <div className="mx-auto mb-4 h-1.5 w-10 rounded-full bg-border" />
            <div className="mb-3 flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <LogoMark className="size-9" />
                <span className="font-bold">Horgoltkák</span>
              </div>
              <button
                type="button"
                onClick={() => setSheetOpen(false)}
                className="flex size-8 items-center justify-center rounded-full bg-muted text-muted-foreground"
              >
                <X className="size-4" />
              </button>
            </div>

            <div className="grid grid-cols-1 gap-2 pb-4">
              {[navItems[2], navItems[5], navItems[6]].map((item) => {
                const Icon = item.icon;
                const active = isItemActive(item);
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={() => setSheetOpen(false)}
                    className={cn(
                      "flex min-h-12 items-center gap-3 rounded-2xl border px-4 py-3 text-sm font-semibold transition-colors",
                      active
                        ? "border-berry/30 bg-berry/10 text-berry"
                        : "bg-muted/50 text-foreground active:bg-accent"
                    )}
                  >
                    <Icon className="size-5 text-berry" />
                    <span className="flex-1">{item.label}</span>
                    {item.badge !== undefined && (
                      <span className="rounded-full bg-card px-2.5 py-0.5 text-xs font-bold text-muted-foreground">
                        {item.badge}
                      </span>
                    )}
                  </Link>
                );
              })}

              <div className="mt-2 grid grid-cols-2 gap-2">
                <Link
                  href="/projects/add"
                  onClick={() => setSheetOpen(false)}
                  className="flex min-h-11 items-center justify-center gap-1.5 rounded-xl bg-primary px-3 text-xs font-bold text-primary-foreground"
                >
                  <Plus className="size-4" /> {t.nav.addProject}
                </Link>
                <Link
                  href="/yarns/add"
                  onClick={() => setSheetOpen(false)}
                  className="flex min-h-11 items-center justify-center gap-1.5 rounded-xl border bg-card px-3 text-xs font-bold text-foreground"
                >
                  <Plus className="size-4" /> {t.nav.addYarn}
                </Link>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}

