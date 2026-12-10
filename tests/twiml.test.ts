import { test } from "node:test";
import assert from "node:assert/strict";
import {
  sayAndGather,
  sayAndHangup,
  sayAndTransfer,
  twimlResponse,
  xmlHeaders,
} from "../lib/twiml";

test("wraps content in a TwiML Response envelope", () => {
  assert.equal(
    twimlResponse("<Say>hello</Say>"),
    `<?xml version="1.0" encoding="UTF-8"?><Response><Say>hello</Say></Response>`
  );
});

test("escapes XML-hostile caller content", () => {
  const xml = sayAndHangup(`Tom & Jerry <script>"quotes"`);
  assert.ok(xml.includes("Tom &amp; Jerry"));
  assert.ok(xml.includes("&lt;script&gt;"));
  assert.ok(xml.includes("&quot;quotes&quot;"));
  assert.ok(!xml.includes("<script>"));
});

test("gather uses the en-US locale and Joanna voice", () => {
  const xml = sayAndGather("Hello", "/api/voice/respond");
  assert.ok(xml.includes(`language="en-US"`));
  assert.ok(xml.includes("Polly.Joanna"));
  assert.ok(xml.includes(`action="/api/voice/respond"`));
});

test("gather includes a silence redirect fallback", () => {
  const xml = sayAndGather("Hello?", "/next");
  assert.ok(xml.includes("<Redirect"));
});

test("transfer dials the given human number", () => {
  const xml = sayAndTransfer("Connecting you now.", "+15551234567");
  assert.ok(xml.includes("<Dial>+15551234567</Dial>"));
});

test("xml headers declare text/xml", () => {
  assert.equal(xmlHeaders()["Content-Type"], "text/xml");
});
