import { NextResponse } from "next/server";
import crypto from "crypto";
import fs from "fs";
import path from "path";
import { execFile } from "child_process";
import { promisify } from "util";

const execFileAsync = promisify(execFile);

export const dynamic = "force-dynamic";

function timingSafeMatch(a: string, b: string): boolean {
  const bufA = Buffer.from(a);
  const bufB = Buffer.from(b);
  if (bufA.length !== bufB.length) return false;
  return crypto.timingSafeEqual(bufA, bufB);
}

export async function POST(req: Request) {
  const expectedToken = process.env.BACKUP_TOKEN?.trim();
  if (!expectedToken) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  const provided = req.headers.get("x-backup-token")?.trim() || "";
  if (!provided || !timingSafeMatch(provided, expectedToken)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const targetRoot = fs.existsSync("/storage") ? "/storage" : "/";
  const tmpFile = path.join("/tmp", `restore-${Date.now()}.tar.gz`);

  try {
    const buf = Buffer.from(await req.arrayBuffer());
    if (buf.length < 20 || buf.length > 50 * 1024 * 1024) {
      return NextResponse.json({ error: "Invalid archive size" }, { status: 400 });
    }

    fs.writeFileSync(tmpFile, buf);

    // Validate archive entries strictly stay inside data/, uploads/, or attachments/
    const { stdout: listing } = await execFileAsync("tar", ["-tzf", tmpFile]);
    const entries = listing
      .split("\n")
      .map((l) => l.trim())
      .filter(Boolean);

    for (const entry of entries) {
      const clean = entry.replace(/^\.\//, "");
      if (
        clean.includes("..") ||
        clean.startsWith("/") ||
        !(
          clean === "data" ||
          clean.startsWith("data/") ||
          clean === "uploads" ||
          clean.startsWith("uploads/") ||
          clean === "attachments" ||
          clean.startsWith("attachments/")
        )
      ) {
        return NextResponse.json(
          { error: `Disallowed archive path: ${entry}` },
          { status: 400 }
        );
      }
    }

    await execFileAsync("tar", ["-xzf", tmpFile, "-C", targetRoot]);

    // Remove stale SQLite WAL/SHM files if present so the restored DB opens cleanly
    for (const suffix of ["-wal", "-shm"]) {
      const walPath = path.join(targetRoot, "data", `yarn.db${suffix}`);
      if (fs.existsSync(walPath)) fs.unlinkSync(walPath);
    }

    return NextResponse.json({
      ok: true,
      targetRoot,
      restoredEntries: entries.length,
    });
  } catch (err) {
    const msg = err instanceof Error ? err.message : "Restore failed";
    return NextResponse.json({ error: msg }, { status: 500 });
  } finally {
    if (fs.existsSync(tmpFile)) {
      fs.unlinkSync(tmpFile);
    }
  }
}
