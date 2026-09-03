import Link from "next/link";
import { Images, ImageOff } from "lucide-react";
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
    <div>
      <div className="mb-6 flex items-center gap-3">
        <span className="bg-berry/10 text-berry-dark flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold">
          <Images className="size-3.5" />
          {countLabel(samples.length, lang, t.samples.countUnit, "sample")}
        </span>
      </div>

      {samples.length > 0 ? (
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 xl:grid-cols-5">
          {samples.map((s) => (
            <Link key={s.id} href={`/samples/${s.id}`} className="block">
              <div className="overflow-hidden rounded-2xl bg-card shadow-sm transition-all hover:-translate-y-1.5 hover:shadow-lg">
                <div className="aspect-square overflow-hidden bg-muted">
                  <SafeImage
                    src={`/uploads/${s.filename}`}
                    alt={s.title ?? ""}
                    className="h-full w-full object-cover"
                    fallback={
                      <div className="flex h-full w-full items-center justify-center">
                        <ImageOff className="size-6 text-muted-foreground/50" />
                      </div>
                    }
                  />
                </div>
                {s.title && (
                  <div className="truncate px-3 py-2 text-sm font-semibold">
                    {s.title}
                  </div>
                )}
              </div>
            </Link>
          ))}
        </div>
      ) : (
        <div className="py-16 text-center opacity-90">
          <div className="from-berry/20 to-plum/20 mx-auto mb-4 flex size-20 items-center justify-center rounded-full bg-gradient-to-br">
            <Images className="text-berry size-8" />
          </div>
          <h3 className="mb-1 text-lg font-bold">{t.samples.noSamplesYet}</h3>
          <p className="mb-3 text-sm text-muted-foreground">
            {t.samples.addFirstSample}
          </p>
          <Link
            href="/samples/add"
            className="inline-flex rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground"
          >
            {t.samples.addSampleCta}
          </Link>
        </div>
      )}
    </div>
  );
}
