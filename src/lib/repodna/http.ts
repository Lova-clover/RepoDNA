import { RepoDNAError, toRepoDNAError } from "./errors";

export async function readJsonBody(request: Request, maxBytes: number): Promise<unknown> {
  const mediaType = request.headers
    .get("content-type")
    ?.split(";", 1)[0]
    .trim()
    .toLowerCase();
  if (mediaType !== "application/json") {
    throw new RepoDNAError(
      "INVALID_REQUEST",
      "Content-Type must be application/json.",
      415,
    );
  }

  const declaredHeader = request.headers.get("content-length");
  if (declaredHeader !== null) {
    const normalizedLength = declaredHeader.trim();
    if (!/^\d+$/.test(normalizedLength)) {
      throw new RepoDNAError("INVALID_REQUEST", "Content-Length must be valid.", 400);
    }
    const declaredLength = Number(normalizedLength);
    if (!Number.isSafeInteger(declaredLength)) {
      throw new RepoDNAError("INVALID_REQUEST", "Content-Length must be valid.", 400);
    }
    if (declaredLength > maxBytes) {
      throw new RepoDNAError("INVALID_REQUEST", "Request body is too large.", 413);
    }
  }

  const text = await readBoundedRequestText(request, maxBytes);
  try {
    return JSON.parse(text) as unknown;
  } catch {
    throw new RepoDNAError("INVALID_REQUEST", "Request body must be valid JSON.", 400);
  }
}

async function readBoundedRequestText(request: Request, maxBytes: number): Promise<string> {
  if (!request.body) return "";

  const reader = request.body.getReader();
  const chunks: Uint8Array[] = [];
  let totalBytes = 0;
  try {
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      totalBytes += value.byteLength;
      if (totalBytes > maxBytes) {
        try {
          await reader.cancel("request body exceeded limit");
        } catch {
          // The size error below is authoritative even if cancellation fails.
        }
        throw new RepoDNAError("INVALID_REQUEST", "Request body is too large.", 413);
      }
      chunks.push(value);
    }
  } finally {
    reader.releaseLock();
  }

  const bytes = new Uint8Array(totalBytes);
  let offset = 0;
  for (const chunk of chunks) {
    bytes.set(chunk, offset);
    offset += chunk.byteLength;
  }
  try {
    return new TextDecoder("utf-8", { fatal: true }).decode(bytes);
  } catch {
    throw new RepoDNAError("INVALID_REQUEST", "Request body must be UTF-8 JSON.", 400);
  }
}

export function readRuntimeEnv(name: string): string | undefined {
  const runtime = globalThis as typeof globalThis & {
    process?: { env?: Record<string, string | undefined> };
  };
  const value = runtime.process?.env?.[name]?.trim();
  return value || undefined;
}

export function jsonResponse(payload: unknown, status = 200): Response {
  return Response.json(payload, {
    status,
    headers: {
      "Cache-Control": "no-store",
      "Content-Type": "application/json; charset=utf-8",
      "X-Content-Type-Options": "nosniff",
    },
  });
}

export function errorResponse(error: unknown): Response {
  const known = toRepoDNAError(error);
  return jsonResponse(
    {
      kind: "repodna.error",
      apiVersion: "v1",
      error: { code: known.code, message: known.message },
    },
    known.status,
  );
}

export function requireRecord(value: unknown): Record<string, unknown> {
  if (typeof value !== "object" || value === null || Array.isArray(value)) {
    throw new RepoDNAError("INVALID_REQUEST", "Request body must be a JSON object.", 400);
  }
  return value as Record<string, unknown>;
}
