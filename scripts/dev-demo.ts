// Runs the demo-state sidecar + Next.js together for credential-free local
// development with shared persistence across all routes.
// Usage: npm run dev:demo
import { spawn } from "node:child_process";

const DEMO_PORT = process.env.DEMO_STATE_PORT ?? "3101";
const WEB_PORT = process.env.PORT ?? "3100";

function run(cmd: string, args: string[], name: string) {
  const child = spawn(cmd, args, {
    stdio: "inherit",
    shell: process.platform === "win32",
    env: { ...process.env, DEMO_STATE_PORT: DEMO_PORT, PORT: WEB_PORT },
  });
  child.on("exit", (code) => {
    console.error(`[${name}] exited with code ${code}`);
    process.exit(code ?? 1);
  });
  return child;
}

const procs = [
  run("npx", ["tsx", "scripts/demo-state-server.ts", DEMO_PORT], "sidecar"),
  run("npx", ["next", "dev", "-p", WEB_PORT], "web"),
];

function shutdown() {
  for (const p of procs) p.kill();
  process.exit(0);
}
process.on("SIGINT", shutdown);
process.on("SIGTERM", shutdown);
