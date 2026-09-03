import { readFile } from "node:fs/promises";
import path from "node:path";
import { prisma } from "@/lib/prisma";
import { attachDir } from "@/lib/files";

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ filename: string }> }
) {
  const { filename } = await params;
  const safeName = path.basename(filename);

  const attachment = await prisma.projectAttachment.findFirst({
    where: { filename: safeName },
  });
  if (!attachment) return new Response("Not found", { status: 404 });

  try {
    const data = await readFile(
      path.join(/*turbopackIgnore: true*/ attachDir(), safeName)
    );
    return new Response(new Uint8Array(data), {
      headers: {
        "Content-Type": "application/octet-stream",
        "Content-Disposition": `attachment; filename="${encodeURIComponent(
          attachment.originalName || safeName
        )}"`,
      },
    });
  } catch {
    return new Response("Not found", { status: 404 });
  }
}
