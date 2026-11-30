import { cn } from "@/lib/utils";

export function LogoMark({ className }: { className?: string }) {
  return (
    <span
      className={cn(
        "relative inline-flex shrink-0 items-center justify-center overflow-hidden rounded-full bg-white shadow-xs ring-1 ring-black/10",
        className
      )}
    >
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src="/horgoltkak-logo.png"
        alt="Horgoltkák"
        className="h-full w-full object-contain"
        draggable={false}
      />
    </span>
  );
}

