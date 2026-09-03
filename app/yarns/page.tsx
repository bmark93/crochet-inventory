import Link from "next/link";
import { Layers, XCircle } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { YarnCard } from "@/components/yarn-card";
import { SearchInput } from "@/components/search-input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

export const dynamic = "force-dynamic";

export default async function YarnListPage({
  searchParams,
}: PageProps<"/yarns">) {
  const sp = await searchParams;
  const q = typeof sp.q === "string" ? sp.q : "";
  const rawThickness = typeof sp.thickness === "string" ? sp.thickness : "";
  const thickness = rawThickness === "__all__" ? "" : rawThickness;

  const where = {
    AND: [
      q
        ? {
            OR: [
              { brand: { contains: q } },
              { material: { contains: q } },
              { colorName: { contains: q } },
              { thickness: { contains: q } },
              { notes: { contains: q } },
            ],
          }
        : {},
      thickness ? { thickness } : {},
    ],
  };

  const [yarns, thicknessRows] = await Promise.all([
    prisma.yarn.findMany({
      where,
      orderBy: [{ brand: "asc" }, { colorName: "asc" }],
    }),
    prisma.yarn.findMany({
      select: { thickness: true },
      distinct: ["thickness"],
    }),
  ]);

  const allThicknesses = thicknessRows
    .map((r) => r.thickness)
    .filter((t): t is string => !!t)
    .sort();

  return (
    <div>
      <form
        method="get"
        action="/yarns"
        className="mb-6 flex flex-wrap items-center gap-3"
      >
        <div className="w-full sm:max-w-sm">
          <SearchInput
            name="q"
            defaultValue={q}
            placeholder="Márka, szín, anyag…"
          />
        </div>
        <Select
          name="thickness"
          items={{ __all__: "Minden vastagság", ...Object.fromEntries(allThicknesses.map((t) => [t, t])) }}
          defaultValue={thickness || "__all__"}
        >
          <SelectTrigger className="w-[220px]">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="__all__">Minden vastagság</SelectItem>
            {allThicknesses.map((t) => (
              <SelectItem key={t} value={t}>
                {t}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        <button
          type="submit"
          className="rounded-lg border px-3 py-1.5 text-sm font-semibold hover:bg-accent"
        >
          Szűrés
        </button>
        <span className="bg-berry/10 text-berry-dark ml-auto flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold">
          <Layers className="size-3.5" />
          {yarns.length} fonal
        </span>
        {(q || thickness) && (
          <Link
            href="/yarns"
            className="text-muted-foreground hover:text-berry flex items-center gap-1 text-sm"
          >
            <XCircle className="size-4" /> Törlés
          </Link>
        )}
      </form>

      {yarns.length > 0 ? (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 md:grid-cols-3 xl:grid-cols-4">
          {yarns.map((yarn) => (
            <YarnCard key={yarn.id} yarn={yarn} />
          ))}
        </div>
      ) : (
        <div className="py-16 text-center opacity-90">
          <div className="from-berry/20 to-plum/20 mx-auto mb-4 flex size-20 items-center justify-center rounded-full bg-gradient-to-br">
            <Layers className="text-berry size-8" />
          </div>
          <h3 className="mb-1 text-lg font-bold">
            {q || thickness ? "Nincs találat" : "Még nincs fonal"}
          </h3>
          <p className="text-muted-foreground mb-3 text-sm">
            {q || thickness
              ? "Próbálj más keresési feltételt."
              : "Add hozzá az első fonalat!"}
          </p>
          {!q && !thickness && (
            <Link
              href="/yarns/add"
              className="bg-primary text-primary-foreground inline-flex rounded-lg px-4 py-2 text-sm font-semibold"
            >
              Fonal hozzáadása
            </Link>
          )}
        </div>
      )}
    </div>
  );
}
