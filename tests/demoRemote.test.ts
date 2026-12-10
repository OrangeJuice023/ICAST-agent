import { test, before, after } from "node:test";
import assert from "node:assert/strict";
import { createServer, type Server } from "node:http";
import { createDemoRemoteStore } from "../lib/db/demoRemote";

// Spins a real HTTP sidecar (same protocol as scripts/demo-state-server.ts)
// so the remote adapter is tested over the wire, including void methods.
let server: Server;
let url = "";
let snapshot: Record<string, unknown[]> = {
  calls: [],
  leads: [],
  conversations: [],
  kb: [],
  settings: [],
};

before(async () => {
  server = createServer((req, res) => {
    res.setHeader("Content-Type", "application/json");
    if (req.method === "GET" && req.url === "/snapshot") {
      res.end(JSON.stringify(snapshot));
      return;
    }
    if (req.method === "POST" && req.url === "/snapshot") {
      let data = "";
      req.on("data", (c: Buffer) => (data += c.toString("utf-8")));
      req.on("end", () => {
        snapshot = JSON.parse(data) as typeof snapshot;
        res.end(JSON.stringify({ ok: true }));
      });
      return;
    }
    res.statusCode = 404;
    res.end("{}");
  });
  await new Promise<void>((resolve) => {
    server.listen(0, "127.0.0.1", () => {
      const addr = server.address();
      const port = typeof addr === "object" && addr ? addr.port : 0;
      url = `http://127.0.0.1:${port}`;
      resolve();
    });
  });
  process.env.DEMO_STATE_URL = url;
});

after(async () => {
  delete process.env.DEMO_STATE_URL;
  await new Promise<void>((resolve, reject) =>
    server.close((err) => (err ? reject(err) : resolve()))
  );
});

test("void methods resolve without throwing", async () => {
  const store = createDemoRemoteStore();
  const now = new Date().toISOString();
  await store.upsertCall({
    id: "c1",
    callerPhone: "+10000000000",
    channel: "phone",
    startedAt: now,
    outcome: "in_progress",
    transcript: [],
    createdAt: now,
  });
  await store.setCallFollowUp("c1", true);
  await store.setCallStaffNote("c1", "note");
  const call = await store.getCall("c1");
  assert.equal(call?.followUpDone, true);
  assert.equal(call?.staffNote, "note");
});

test("lead lifecycle round-trips through the sidecar", async () => {
  const store = createDemoRemoteStore();
  const now = new Date().toISOString();
  await store.createLead({
    id: "l1",
    source: "chat",
    status: "new",
    notes: [],
    createdAt: now,
    updatedAt: now,
  });
  await store.updateLead("l1", { name: "Ada" });
  await store.setLeadStatus("l1", "contacted");
  await store.addLeadNote("l1", "called back");
  const lead = await store.getLead("l1");
  assert.equal(lead?.name, "Ada");
  assert.equal(lead?.status, "contacted");
  assert.equal(lead?.notes.length, 1);
});

test("kb and settings round-trip through the sidecar", async () => {
  const store = createDemoRemoteStore();
  const now = new Date().toISOString();
  await store.createKbEntry({ id: "k1", category: "faq", title: "T", content: "C", updatedAt: now });
  assert.equal((await store.listKbEntries()).length, 1);
  await store.updateKbEntry({ id: "k1", category: "faq", title: "T2", content: "C", updatedAt: now });
  assert.equal((await store.getKbEntry("k1"))?.title, "T2");
  await store.deleteKbEntry("k1");
  assert.equal((await store.listKbEntries()).length, 0);
  await store.setSetting("greeting", "Hello");
  assert.equal(await store.getSetting("greeting"), "Hello");
});

test("falls back to memory when the sidecar is unreachable", async () => {
  process.env.DEMO_STATE_URL = "http://127.0.0.1:1";
  const store = createDemoRemoteStore();
  const now = new Date().toISOString();
  // Memory fallback is seeded with demo content.
  assert.ok((await store.listCalls()).length > 0);
  await store.setSetting("x", "y");
  assert.equal(await store.getSetting("x"), "y");
  process.env.DEMO_STATE_URL = url;
});
