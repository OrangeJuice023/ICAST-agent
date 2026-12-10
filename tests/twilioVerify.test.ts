import { test } from "node:test";
import assert from "node:assert/strict";
import { createHmac } from "node:crypto";
import {
  computeTwilioSignature,
  isValidTwilioSignature,
} from "../lib/twilioVerify";

// Cross-check the Web-Crypto implementation against Node's crypto module:
// both must produce Twilio's documented signature for the same inputs.
test("matches Node crypto HMAC-SHA1 reference", async () => {
  const url = "https://example.com/api/voice/incoming";
  const params = { CallSid: "CA123", From: "+15551234567" };
  const token = "test_auth_token";
  const data =
    url +
    Object.keys(params)
      .sort()
      .map((k) => k + params[k as keyof typeof params])
      .join("");
  const expected = createHmac("sha1", token).update(data).digest("base64");
  assert.equal(await computeTwilioSignature(url, params, token), expected);
});

test("accepts a matching signature", async () => {
  const url = "https://example.com/api/voice/respond";
  const params = { CallSid: "CA999", SpeechResult: "hello there" };
  const token = "s3cret";
  const sig = await computeTwilioSignature(url, params, token);
  assert.equal(await isValidTwilioSignature(url, params, sig, token), true);
});

test("rejects tampered params and wrong tokens", async () => {
  const url = "https://example.com/api/voice/respond";
  const params = { CallSid: "CA999" };
  const sig = await computeTwilioSignature(url, params, "right-token");
  assert.equal(
    await isValidTwilioSignature(url, { CallSid: "CA000" }, sig, "right-token"),
    false
  );
  assert.equal(
    await isValidTwilioSignature(url, params, sig, "wrong-token"),
    false
  );
  assert.equal(await isValidTwilioSignature(url, params, null, "right-token"), false);
});

test("skips validation when no token is configured (dev mode)", async () => {
  assert.equal(
    await isValidTwilioSignature("https://x.test/", {}, null, undefined),
    true
  );
});
