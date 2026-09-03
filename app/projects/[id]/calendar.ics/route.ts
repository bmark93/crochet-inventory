import { prisma } from "@/lib/prisma";
import { generateIcs } from "@/lib/ics";
import { getLang } from "@/lib/i18n/lang";

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const [project, lang] = await Promise.all([
    prisma.project.findUnique({ where: { id: Number(id) } }),
    getLang(),
  ]);
  if (!project) return new Response("Not found", { status: 404 });

  const ics = generateIcs(project, lang);
  const safeTitle = (project.title || "projekt")
    .split("")
    .map((c) => (/[a-zA-Z0-9À-ž\-_ ]/.test(c) ? c : "_"))
    .join("")
    .trim()
    .replace(/ /g, "-");

  return new Response(ics, {
    headers: {
      "Content-Type": "text/calendar; charset=utf-8",
      "Content-Disposition": `attachment; filename="${safeTitle}.ics"`,
    },
  });
}
