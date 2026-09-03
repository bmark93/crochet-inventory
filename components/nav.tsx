"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { KanbanSquare, Layers, CalendarDays, Images, Calculator, Plus } from "lucide-react";
import { cn } from "@/lib/utils";
import { LogoMark } from "@/components/logo-mark";

const tabs = [
  { href: "/projects", label: "Projektek", icon: KanbanSquare },
  { href: "/yarns", label: "Fonalkészlet", icon: Layers },
  { href: "/calendar", label: "Naptár", icon: CalendarDays },
  { href: "/samples", label: "Minták", icon: Images },
  { href: "/calculator", label: "Árkalkulátor", icon: Calculator },
];

const ADD_HREF: Record<string, string> = {
  "/yarns": "/yarns/add",
  "/samples": "/samples/add",
  "/calculator": "/calculator/add",
};
const ADD_LABEL: Record<string, string> = {
  "/yarns": "Új fonal",
  "/samples": "Új minta",
  "/calculator": "Új kalkuláció",
};

export function Nav() {
  const pathname = usePathname();
  const activeTab = tabs.find((t) => pathname.startsWith(t.href));
  const addHref = (activeTab && ADD_HREF[activeTab.href]) || "/projects/add";
  const addLabel = (activeTab && ADD_LABEL[activeTab.href]) || "Új projekt";

  return (
    <nav className="bg-gradient-to-br from-berry to-plum-dark shadow-lg">
      <div className="mx-auto flex max-w-[1600px] items-center gap-4 px-4 py-3 md:px-8">
        <Link href="/projects" className="flex shrink-0 items-center gap-2.5">
          <LogoMark className="size-11 shrink-0 rounded-full bg-white shadow-sm ring-1 ring-white/40" />
          <span className="flex flex-col leading-none">
            <span
              className="text-3xl leading-[0.9] text-white"
              style={{ fontFamily: "var(--font-script)" }}
            >
              Horgoltkák
            </span>
            <span className="mt-1 text-[0.62rem] font-semibold tracking-[0.18em] text-white/55 uppercase">
              Készítői Leltár
            </span>
          </span>
        </Link>

        <div className="mx-auto hidden gap-1 rounded-lg bg-black/15 p-1 md:flex">
          {tabs.map((tab) => {
            const Icon = tab.icon;
            return (
              <Link
                key={tab.href}
                href={tab.href}
                className={cn(
                  "flex items-center gap-1.5 rounded-md px-3.5 py-1.5 text-sm font-semibold whitespace-nowrap text-white/70 transition-colors hover:bg-white/10 hover:text-white",
                  activeTab?.href === tab.href && "bg-white/20 text-white"
                )}
              >
                <Icon className="size-4" />
                {tab.label}
              </Link>
            );
          })}
        </div>

        <Link
          href={addHref}
          className="ml-auto flex items-center gap-1.5 rounded-lg border border-white/35 bg-white/15 px-3.5 py-1.5 text-sm font-semibold text-white backdrop-blur-sm transition-colors hover:bg-white/25 md:ml-0"
        >
          <Plus className="size-4" />
          {addLabel}
        </Link>
      </div>

      <div className="flex gap-2 overflow-x-auto px-4 pb-3 md:hidden">
        {tabs.map((tab) => {
          const Icon = tab.icon;
          return (
            <Link
              key={tab.href}
              href={tab.href}
              className={cn(
                "flex flex-1 items-center justify-center gap-1.5 rounded-md py-1.5 text-sm font-semibold whitespace-nowrap text-white/70 transition-colors",
                activeTab?.href === tab.href && "bg-white/20 text-white"
              )}
            >
              <Icon className="size-4" />
              {tab.label}
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
