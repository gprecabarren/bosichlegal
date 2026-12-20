import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { createRequire } from "node:module";
import test from "node:test";
import ts from "typescript";

test("logout expires the same cookie and path used by login", async () => {
  const writes = new Map();
  const cookieStore = { set(name, value, options) { writes.set(name, { value, options }); } };
  const require = createRequire(import.meta.url);
  const auth = { exports: {} };
  const source = readFileSync(new URL("../src/lib/auth.ts", import.meta.url), "utf8");
  const { outputText } = ts.transpileModule(source, { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 } });
  new Function("require", "module", "exports", outputText)(name => {
    if (name === "server-only") return {};
    if (name === "next/headers") return { cookies: async () => cookieStore };
    return require(name);
  }, auth, auth.exports);
  await auth.exports.clearSession();
  assert.equal(writes.size, 1);
  assert.deepEqual(writes.get("bosich_admin_session"), {
    value: "",
    options: { httpOnly: true, secure: process.env.NODE_ENV === "production", sameSite: "lax", path: "/", maxAge: 0 },
  });
});
