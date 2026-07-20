import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";

async function render(pathname = "/") {
  const workerUrl = new URL("../dist/server/index.js", import.meta.url);
  workerUrl.searchParams.set("test", `${process.pid}-${Date.now()}`);
  const { default: worker } = await import(workerUrl.href);

  return worker.fetch(
    new Request(`http://localhost${pathname}`, {
      headers: { accept: "text/html" },
    }),
    {
      ASSETS: {
        fetch: async () => new Response("Not found", { status: 404 }),
      },
    },
    {
      waitUntil() {},
      passThroughOnException() {},
    },
  );
}

test("server-renders the RepoDNA product shell", async () => {
  const response = await render();
  assert.equal(response.status, 200);
  assert.match(response.headers.get("content-type") ?? "", /^text\/html\b/i);

  const html = await response.text();
  assert.match(html, /<title>RepoDNA [—-] Tested agent context from repository history<\/title>/i);
  assert.match(html, /Stop guessing what(?:<br\s*\/>|\s)+<span>your agent should know\.<\/span>/i);
  assert.match(html, /id="repository-url"/i);
  assert.match(html, /Reload reproducible demo/i);
  assert.match(html, /This public demo makes no hosted model calls/i);
  assert.match(html, /self-host with your own key for live analysis/i);
  assert.match(html, /id="evidence"/i);
  assert.match(html, /id="pack"/i);
  assert.match(html, /Loaded reproducible demo fixture/i);
  assert.match(html, /value="https:\/\/github\.com\/repodna-labs\/hidden-contract"/i);
  assert.match(html, /fixture rules/i);
  assert.match(html, /fixture evidence links/i);
  assert.match(html, /fixture score gain/i);
  assert.match(html, /Bundled reproducible RepoDNA demo/i);
  assert.match(html, /Explore a reproducible, source-linked RepoDNA Pack without an API key/i);
  assert.match(html, /<span>manifest\.json<\/span>/i);
  assert.match(html, /aria-label="Analyze a public GitHub repository"/i);
  assert.match(html, /aria-pressed="true"/i);
  assert.match(html, /property="og:image" content="https:\/\/repodna-build-week-2026\.woeg0219\.chatgpt\.site\/og\.png"/i);
  assert.match(html, /property="og:image:width" content="1672"/i);
  assert.match(html, /property="og:image:height" content="941"/i);
  assert.match(html, /property="og:url" content="https:\/\/repodna-build-week-2026\.woeg0219\.chatgpt\.site\/?"/i);
  assert.match(html, /name="twitter:image" content="https:\/\/repodna-build-week-2026\.woeg0219\.chatgpt\.site\/og\.png"/i);
  assert.match(html, /rel="icon" href="https:\/\/repodna-build-week-2026\.woeg0219\.chatgpt\.site\/favicon\.svg"/i);
  assert.match(html, /indexed 5 history snapshots before holdout boundary/i);
  assert.match(html, /class="delta-pill">\+<!-- -->65<\/div>/i);
  assert.match(html, /<span>VERIFIED PACK<\/span><strong>100<\/strong>/i);
  assert.doesNotMatch(html, /indexed 42 commits|class="delta-pill">\+<!-- -->54<\/div>/i);
  assert.doesNotMatch(html, /Your site is taking shape|Codex is working|react-loading-skeleton/i);
  assert.doesNotMatch(html, /Loaded signed demo fixture/i);
  assert.doesNotMatch(html, /repodna\.manifest\.json/i);
  assert.doesNotMatch(html, /eval-verified context|A verified RepoDNA Pack/i);
  assert.doesNotMatch(html, /href="https:\/\/github\.com"/i);
});

test("keeps product wiring free of starter-preview references", async () => {
  const [page, layout, packageJson, exportBuilder] = await Promise.all([
    readFile(new URL("../app/page.tsx", import.meta.url), "utf8"),
    readFile(new URL("../app/layout.tsx", import.meta.url), "utf8"),
    readFile(new URL("../package.json", import.meta.url), "utf8"),
    readFile(new URL("../app/components/createExportAnalysis.ts", import.meta.url), "utf8"),
  ]);

  assert.match(page, /RepoDNAApp/);
  assert.match(layout, /applicationName:\s*"RepoDNA"/);
  assert.match(layout, /themeColor:\s*"#0a0c0b"/);
  assert.doesNotMatch(`${page}\n${layout}`, /_sites-preview|SkeletonPreview|codex-preview/);
  assert.doesNotMatch(packageJson, /react-loading-skeleton/);
  assert.match(exportBuilder, /model:\s*analysis\.mode === "openai"\s*\?\s*\(analysis\.model \?\? "gpt-5\.6"\)\s*:\s*null/);
  assert.doesNotMatch(exportBuilder, /\bsigned\b/i);
});
