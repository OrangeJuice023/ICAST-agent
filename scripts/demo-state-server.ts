// Local demo-state sidecar: a tiny file-backed JSON store shared by every
// route bundle during credential-free local development.
// Usage: npx tsx scripts/demo-state-server.ts [port]
// The demo DB adapter talks to it over HTTP (edge-safe fetch); when the
// sidecar isn't running, the adapter falls back to per-bundle memory.
import { createServer, type IncomingMessage, type ServerResponse } from "node:http";
import { promises as fs } from "node:fs";
import path from "node:path";
import { seedKbEntries, seedSettings } from "../lib/db/castSeed";
import { demoCalls, demoConversations, demoLeads } from "../lib/db/demoSeed";

const PORT = Number(process.env.DEMO_STATE_PORT ?? process.argv[2] ?? 3101);
const FILE = path.join(process.cwd(), "data", "demo-store.json");

interface Snapshot {
  calls: unknown[];
  leads: unknown[];
  conversations: unknown[];
  kb: unknown[];
  settings: unknown[];
}

function seed(): Snapshot {
  return {
    calls: JSON.parse(JSON.stringify(demoCalls)),
    leads: JSON.parse(JSON.stringify(demoLeads)),
    conversations: JSON.parse(JSON.stringify(demoConversations)),
    kb: JSON.parse(JSON.stringify(seedKbEntries)),
    settings: JSON.parse(JSON.stringify(seedSettings)),
  };
}

async function load(): Promise<Snapshot> {
  try {
    return JSON.parse(await fs.readFile(FILE, "utf-8")) as Snapshot;
  } catch {
    const fresh = seed();
    await save(fresh);
    return fresh;
  }
}

async function save(snap: Snapshot): Promise<void> {
  await fs.mkdir(path.dirname(FILE), { recursive: true });
  await fs.writeFile(FILE, JSON.stringify(snap, null, 2), "utf-8");
}

function readBody(req: IncomingMessage): Promise<string> {
  return new Promise((resolve, reject) => {
    let data = "";
    req.on("data", (chunk: Buffer) => {
      data += chunk.toString("utf-8");
      if (data.length > 5_000_000) reject(new Error("body too large"));
    });
    req.on("end", () => resolve(data));
    req.on("error", reject);
  });
}

async function handle(req: IncomingMessage, res: ServerResponse) {
  res.setHeader("Content-Type", "application/json");
  if (req.method === "GET" && req.url === "/") {
    res.end(JSON.stringify({ ok: true, service: "cast-demo-state" }));
    return;
  }
  if (req.method === "GET" && req.url === "/snapshot") {
    res.end(JSON.stringify(await load()));
    return;
  }
  if (req.method === "POST" && req.url === "/snapshot") {
    const snap = JSON.parse(await readBody(req)) as Snapshot;
    if (!snap || !Array.isArray(snap.calls) || !Array.isArray(snap.leads)) {
      res.statusCode = 400;
      res.end(JSON.stringify({ error: "Invalid snapshot." }));
      return;
    }
    await save(snap);
    res.end(JSON.stringify({ ok: true }));
    return;
  }
  if (req.method === "POST" && req.url === "/reset") {
    const fresh = seed();
    await save(fresh);
    res.end(JSON.stringify({ ok: true }));
    return;
  }
  res.statusCode = 404;
  res.end(JSON.stringify({ error: "Not found." }));
}

createServer((req, res) => {
  handle(req, res).catch((err: unknown) => {
    console.error(err);
    res.statusCode = 500;
    res.end(JSON.stringify({ error: "Internal error." }));
  });
}).listen(PORT, "127.0.0.1", () => {
  console.log(`CAST demo-state sidecar on http://127.0.0.1:${PORT} (file: data/demo-store.json)`);
});
