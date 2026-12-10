import { createDb } from "./client";
import { createDemoRemoteStore } from "./demoRemote";
import { createPgStore } from "./pg";
import type { Store } from "./store";

// Demo mode = no DATABASE_URL. Explicitly labeled in the dashboard and the
// health endpoint; data is realistic sample content that resets on restart.
export function isDemoMode(): boolean {
  return !process.env.DATABASE_URL;
}

let demoStore: Store | null = null;
let pgStore: Store | null = null;

export function getStore(): Store {
  const url = process.env.DATABASE_URL;
  if (url) {
    if (!pgStore) pgStore = createPgStore(createDb(url));
    return pgStore;
  }
  if (!demoStore) demoStore = createDemoRemoteStore();
  return demoStore;
}

// Test hook: reset cached adapters between tests.
export function __resetStores() {
  demoStore = null;
  pgStore = null;
}
