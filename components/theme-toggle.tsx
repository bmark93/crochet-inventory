"use client";

import { useSyncExternalStore } from "react";
import { Moon, Sun } from "lucide-react";
import { cn } from "@/lib/utils";

const listeners = new Set<() => void>();

function subscribe(cb: () => void) {
  listeners.add(cb);
  return () => listeners.delete(cb);
}

function getSnapshot() {
  return document.documentElement.classList.contains("dark");
}

function getServerSnapshot() {
  return false;
}

export function ThemeToggle({
  lightLabel,
  darkLabel,
  compact = false,
}: {
  lightLabel: string;
  darkLabel: string;
  compact?: boolean;
}) {
  const dark = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);

  function toggle() {
    const next = !dark;
    document.documentElement.classList.toggle("dark", next);
    try {
      localStorage.setItem("horgoltkak-theme", next ? "dark" : "light");
    } catch {
      // ignore storage errors
    }
    listeners.forEach((fn) => fn());
  }

  return (
    <button
      type="button"
      onClick={toggle}
      title={dark ? lightLabel : darkLabel}
      aria-label={dark ? lightLabel : darkLabel}
      className={cn(
        "inline-flex items-center justify-center gap-1.5 rounded-full border bg-muted text-xs font-semibold text-muted-foreground transition-colors hover:bg-accent hover:text-foreground",
        compact ? "size-8" : "h-8 px-2.5"
      )}
    >
      {dark ? <Sun className="size-3.5 text-amber-400" /> : <Moon className="size-3.5" />}
      {!compact && <span>{dark ? lightLabel : darkLabel}</span>}
    </button>
  );
}
