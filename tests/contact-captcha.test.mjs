import test from "node:test";
import assert from "node:assert/strict";
import { validContactCaptchaResult, verifyContactCaptcha } from "../src/lib/contact-captcha.ts";

const hosts = ["bosichlegal.cl", "www.bosichlegal.cl"];

test("accepts only successful challenges from the production hosts", () => {
  assert.equal(validContactCaptchaResult({ success: true, hostname: hosts[1] }, hosts), true);
  assert.equal(validContactCaptchaResult({ success: true, hostname: hosts[0], "error-codes": [] }, hosts), true);
  for (const result of [
    null, { success: "true", hostname: hosts[0] }, { success: true },
    { success: false, hostname: hosts[0] },
    { success: true, hostname: "bosichlegal.cl.example.com" },
    { success: true, hostname: hosts[0], "error-codes": ["Over free quota."] },
  ]) assert.equal(validContactCaptchaResult(result, hosts), false);
});

test("checks tokens on the server and fails closed on provider errors", async (t) => {
  const mock = t.mock.method(globalThis, "fetch", async (url, options) => {
    assert.equal(url, "https://www.google.com/recaptcha/api/siteverify");
    assert.equal(options.method, "POST");
    assert.equal(options.body.get("response"), "example-token");
    return Response.json({ success: true, hostname: hosts[1] });
  });
  assert.equal(await verifyContactCaptcha("google", "secret-for-test", "", hosts), false);
  assert.equal(mock.mock.callCount(), 0);
  assert.equal(await verifyContactCaptcha("google", "secret-for-test", "example-token", hosts), true);
  mock.mock.mockImplementation(async () => { throw new Error("service unavailable"); });
  assert.equal(await verifyContactCaptcha("google", "secret-for-test", "example-token", hosts), false);
});
