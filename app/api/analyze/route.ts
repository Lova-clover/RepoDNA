import {
  analyzeRepositoryUrl,
  buildRepoDNAPack,
} from "@/src/lib/repodna";
import {
  errorResponse,
  jsonResponse,
  readJsonBody,
  readRuntimeEnv,
  requireRecord,
} from "@/src/lib/repodna/http";

export const dynamic = "force-dynamic";

export async function POST(request: Request): Promise<Response> {
  if (readRuntimeEnv("NEXT_PUBLIC_REPODNA_ENABLE_LIVE_ANALYSIS") !== "true") {
    return jsonResponse(
      {
        error: "Live analysis is disabled in the public demo. Self-host RepoDNA and enable it with your own API key.",
      },
      403,
    );
  }

  try {
    const body = requireRecord(await readJsonBody(request, 8_192));
    const repositoryUrl = body.repositoryUrl ?? body.url;
    const analysis = await analyzeRepositoryUrl(repositoryUrl, {
      githubToken: readRuntimeEnv("GITHUB_TOKEN"),
      openaiApiKey: readRuntimeEnv("OPENAI_API_KEY"),
      openaiModel: "gpt-5.6",
      signal: request.signal,
    });
    const pack = buildRepoDNAPack(analysis);

    return jsonResponse({
      kind: "repodna.analysis.response",
      apiVersion: "v1",
      analysis,
      pack,
      capabilities: {
        evidenceRequiredForEveryRule: true,
        repositoryContentExecuted: false,
        promptInjectionBoundary: analysis.metadata.promptInjectionBoundary,
        exportFormats: ["application/zip"],
      },
      links: {
        repository: analysis.repository.htmlUrl,
        export: "/api/export",
      },
    });
  } catch (error) {
    return errorResponse(error);
  }
}
