import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import ts from "typescript";
const source = fs.readFileSync(new URL("../src/routes/sitemap[.]xml.tsx", import.meta.url), "utf8");
const js = ts.transpileModule(source, {
  compilerOptions: { module: ts.ModuleKind.CommonJS },
}).outputText;
let route: any;
const db: any = new Proxy(
  {},
  {
    get: (_, name) =>
      name === "then" ? (resolve: any) => resolve({ data: [], error: null }) : () => db,
  },
);
const requireStub = (name: string) => {
  if (name === "@tanstack/react-router")
    return { createFileRoute: () => (value: any) => (route = value) };
  if (name.includes("client.server")) return { supabaseAdmin: db };
  if (name.includes("use-cases")) return { USE_CASES: [] };
  if (name.includes("comparisons")) return { COMPARISONS: [] };
  throw new Error(name);
};
Function("require", "exports", js)(requireStub, {});
test("public sitemap excludes intentional noindex and authenticated routes", async () => {
  const response = await route.server.handlers.GET();
  assert.equal(response.status, 200);
  const xml = await response.text();
  for (const path of ["/signup", "/skillforge", "/login", "/account"])
    assert.ok(!xml.includes(`<loc>https://superagentskill.com${path}</loc>`), path);
  assert.ok(xml.includes("<loc>https://superagentskill.com/marketplace</loc>"));
  assert.ok(xml.includes("<loc>https://superagentskill.com/docs/mcp</loc>"));
});
