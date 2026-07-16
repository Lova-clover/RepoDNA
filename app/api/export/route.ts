import { strToU8, zipSync } from "fflate";
import {
  assertValidAnalysis,
  buildArchiveManifest,
  buildRepoDNAPack,
} from "@/src/lib/repodna";
import {
  errorResponse,
  readJsonBody,
  requireRecord,
} from "@/src/lib/repodna/http";

export const dynamic = "force-dynamic";

export async function POST(request: Request): Promise<Response> {
  try {
    const body = requireRecord(await readJsonBody(request, 2_000_000));
    const analysis = body.analysis ?? body;
    assertValidAnalysis(analysis);
    const pack = buildRepoDNAPack(analysis);
    const manifest = buildArchiveManifest(analysis, pack);
    const files = Object.fromEntries([
      ...pack.files.map((file) => [file.path, strToU8(file.content)] as const),
      ["manifest.json", strToU8(manifest)] as const,
    ]);
    const archive = zipSync(files, { level: 6 });
    const filename = `${safeFilename(analysis.repository.name)}-repodna.zip`;

    return new Response(archive, {
      status: 200,
      headers: {
        "Cache-Control": "no-store",
        "Content-Disposition": `attachment; filename="${filename}"`,
        "Content-Length": String(archive.byteLength),
        "Content-Type": "application/zip",
        "X-Content-Type-Options": "nosniff",
      },
    });
  } catch (error) {
    return errorResponse(error);
  }
}

function safeFilename(value: string): string {
  return value.replace(/[^A-Za-z0-9._-]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 80) || "repository";
}
