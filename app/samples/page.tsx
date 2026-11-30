import Link from "next/link";
import { ImageOff, Images, Plus } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { SafeImage } from "@/components/safe-image";
import { getT } from "@/lib/i18n/lang";
import { countLabel } from "@/lib/i18n/format";

export const dynamic = "force-dynamic";

export default async function SamplesPage() {
  const [samples, { lang, t }] = await Promise.all([
    prisma.sample.findMany({ orderBy: { createdAt: "desc" } }),
    getT(),
  ]);

  return (
    <div className="space-y-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight sm:text-3xl">
            {t.samples.pageTitle}
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            {t.samples.pageSubtitle}
          </p>
        </div>

        <span className="w-fit rounded-full border bg-card px-3.5 py-1.5 text-xs font-bold text-muted-foreground shadow-2xs">
          {countLabel(samples.length, lang, t.samples.countUnit, "sample")}
        </span>
      </div>

      {samples.length > 0 ? (
        <div className="grid grid-cols-2 gap-3.5 sm:grid-cols-3 md:grid-cols-4 xl:grid-cols-5">
          {samples.map((s) => (
            <Link key={s.id} href={`/samples/${s.id}`} className="group block">
              <div className="overflow-hidden rounded-3xl border bg-card shadow-2xs transition-all hover:-translate-y-0.5 hover:border-foreground/20 hover:shadow-md">
                <div className="aspect-square overflow-hidden bg-muted">
                  <SafeImage
                    src={`/uploads/${s.filename}`}
                    alt={s.title ?? ""}
                    className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-103"
                    fallback={
                      <div className="flex h-full w-full items-center justify-center">
                        <ImageOff className="size-6 text-muted-foreground/50" />
                      </div>
                    }
                  />
                </div>
                <div className="px-3.5 py-2.5">
                  <div className="truncate text-sm font-bold group-hover:text-berry">
                    {s.title || t.samples.unnamedSample}
                  </div>
                  {s.notes && (
                    <div className="mt-0.5 truncate text-xs text-muted-foreground">
                      {s.notes}
                    </div>
                  )}
                </div>
              </div>
            </Link>
          ))}
        </div>
      ) : (
        <div className="rounded-3xl border border-dashed bg-card/60 px-6 py-16 text-center">
          <div className="mx-auto mb-4 flex size-16 items-center justify-center rounded-2xl bg-berry/10 text-berry">
            <Images className="size-7" />
          </div>
          <h3 className="text-lg font-bold">{t.samples.noSamplesYet}</h3>
          <p className="mx-auto mt-1 max-w-sm text-sm text-muted-foreground">
            {t.samples.addFirstSample}
          </p>
          <Link
            href="/samples/add"
            className="mt-4 inline-flex min-h-11 items-center gap-1.5 rounded-xl bg-primary px-5 text-sm font-bold text-primary-foreground"
          >
            <Plus className="size-4" /> {t.samples.addSampleCta}
          </Link>
        </div>
      )}
    </div>
  );
}

