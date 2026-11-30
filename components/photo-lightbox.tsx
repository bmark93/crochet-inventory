"use client";

import { useEffect, useState } from "react";
import { ChevronLeft, ChevronRight, ImageOff, X, ZoomIn } from "lucide-react";
import { cn } from "@/lib/utils";

export function PhotoLightbox({
  photos,
  thumbClassName,
  gridClassName,
}: {
  photos: { id: number; src: string; alt?: string }[];
  thumbClassName?: string;
  gridClassName?: string;
}) {
  const [openIndex, setOpenIndex] = useState<number | null>(null);
  const [broken, setBroken] = useState<Record<number, boolean>>({});

  useEffect(() => {
    if (openIndex === null) return;
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") setOpenIndex(null);
      if (e.key === "ArrowRight") {
        setOpenIndex((i) => (i === null ? null : (i + 1) % photos.length));
      }
      if (e.key === "ArrowLeft") {
        setOpenIndex((i) =>
          i === null ? null : (i - 1 + photos.length) % photos.length
        );
      }
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [openIndex, photos.length]);

  if (photos.length === 0) return null;

  const active = openIndex !== null ? photos[openIndex] : null;

  return (
    <>
      <div
        className={cn(
          "grid grid-cols-3 gap-2.5 sm:grid-cols-4",
          gridClassName
        )}
      >
        {photos.map((photo, idx) => (
          <button
            key={photo.id}
            type="button"
            onClick={() => !broken[photo.id] && setOpenIndex(idx)}
            className={cn(
              "group relative aspect-square overflow-hidden rounded-xl border bg-muted focus-visible:ring-2 focus-visible:ring-ring",
              thumbClassName
            )}
          >
            {broken[photo.id] ? (
              <div className="flex h-full w-full items-center justify-center">
                <ImageOff className="size-5 text-muted-foreground/50" />
              </div>
            ) : (
              <>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={photo.src}
                  alt={photo.alt ?? ""}
                  onError={() =>
                    setBroken((b) => ({ ...b, [photo.id]: true }))
                  }
                  className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                />
                <span className="pointer-events-none absolute right-1.5 bottom-1.5 flex size-6 items-center justify-center rounded-full bg-black/55 text-white opacity-0 backdrop-blur-xs transition-opacity group-hover:opacity-100">
                  <ZoomIn className="size-3.5" />
                </span>
              </>
            )}
          </button>
        ))}
      </div>

      {active && openIndex !== null && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/88 p-4 backdrop-blur-md"
          onClick={() => setOpenIndex(null)}
        >
          <button
            type="button"
            onClick={() => setOpenIndex(null)}
            className="absolute top-4 right-4 z-10 flex size-11 items-center justify-center rounded-full bg-white/12 text-white transition-colors hover:bg-white/25"
            aria-label="Close"
          >
            <X className="size-5" />
          </button>

          {photos.length > 1 && (
            <>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  setOpenIndex((openIndex - 1 + photos.length) % photos.length);
                }}
                className="absolute left-3 z-10 flex size-11 items-center justify-center rounded-full bg-white/12 text-white transition-colors hover:bg-white/25 sm:left-6"
                aria-label="Previous"
              >
                <ChevronLeft className="size-6" />
              </button>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  setOpenIndex((openIndex + 1) % photos.length);
                }}
                className="absolute right-3 z-10 flex size-11 items-center justify-center rounded-full bg-white/12 text-white transition-colors hover:bg-white/25 sm:right-6"
                aria-label="Next"
              >
                <ChevronRight className="size-6" />
              </button>
            </>
          )}

          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={active.src}
            alt={active.alt ?? ""}
            onClick={(e) => e.stopPropagation()}
            className="max-h-[85vh] max-w-[92vw] rounded-2xl object-contain shadow-2xl"
          />

          {photos.length > 1 && (
            <div className="absolute bottom-5 left-1/2 -translate-x-1/2 rounded-full bg-white/15 px-3 py-1 font-mono text-xs font-semibold text-white backdrop-blur-sm">
              {openIndex + 1} / {photos.length}
            </div>
          )}
        </div>
      )}
    </>
  );
}
