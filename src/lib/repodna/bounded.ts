export class BoundedTextError extends Error {
  readonly reason: "too-large" | "invalid-utf8";

  constructor(reason: "too-large" | "invalid-utf8") {
    super(reason === "too-large" ? "Response exceeded its byte limit." : "Response was not valid UTF-8.");
    this.name = "BoundedTextError";
    this.reason = reason;
  }
}

/** Read a fetch response without allowing an unbounded text()/json() allocation. */
export async function readBoundedResponseText(
  response: Response,
  maxBytes: number,
): Promise<string> {
  const declaredLength = Number(response.headers.get("content-length") ?? "0");
  if (Number.isFinite(declaredLength) && declaredLength > maxBytes) {
    throw new BoundedTextError("too-large");
  }
  if (!response.body) return "";

  const reader = response.body.getReader();
  const decoder = new TextDecoder("utf-8", { fatal: true });
  const chunks: string[] = [];
  let totalBytes = 0;
  try {
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      totalBytes += value.byteLength;
      if (totalBytes > maxBytes) {
        try {
          await reader.cancel("response exceeded limit");
        } catch {
          // The bounded-response error below remains authoritative.
        }
        throw new BoundedTextError("too-large");
      }
      chunks.push(decoder.decode(value, { stream: true }));
    }
    chunks.push(decoder.decode());
    return chunks.join("");
  } catch (error) {
    if (error instanceof BoundedTextError) throw error;
    throw new BoundedTextError("invalid-utf8");
  } finally {
    reader.releaseLock();
  }
}
