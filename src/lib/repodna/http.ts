import { RepoDNAError, toRepoDNAError } from "./errors";

export async function readJsonBody(request: Request, maxBytes: number): Promise<unknown> {
  const declaredLength = Number(request.headers.get("content-length") ?? "0");
  if (Number.isFinite(declaredLength) && declaredLength > maxBytes) {
    throw new RepoDNAError("INVALID_REQUEST", "Request body is too large.", 413);
  }
  const text = await request.text();
  if (new TextEncoder().encode(text).byteLength > maxBytes) {
    throw new RepoDNAError("INVALID_REQUEST", "Request body is too large.", 413);
  }
  try {
    return JSON.parse(text) as unknown;
  } catch {
    throw new RepoDNAError("INVALID_REQUEST", "Request body must be valid JSON.", 400);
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
