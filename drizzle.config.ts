import type { Config } from "drizzle-kit";

export default {
  schema: "./lib/db/schema.ts",
  out: "./drizzle",
  dialect: "postgresql",
  dbCredentials: {
    // Only needed for push/studio against a live DB; `generate` is offline.
    url: process.env.DATABASE_URL ?? "postgresql://localhost:5432/cast",
  },
} satisfies Config;
