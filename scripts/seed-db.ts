// Seeds a Postgres database with the CAST knowledge base and settings.
// Usage: DATABASE_URL=... npx tsx scripts/seed-db.ts
import { createDb } from "../lib/db/client";
import { kbEntries, settings } from "../lib/db/schema";
import { seedKbEntries, seedSettings } from "../lib/db/castSeed";

async function main() {
  const url = process.env.DATABASE_URL;
  if (!url) {
    console.error("DATABASE_URL is required to seed the database.");
    process.exit(1);
  }
  const db = createDb(url);
  for (const entry of seedKbEntries) {
    await db
      .insert(kbEntries)
      .values(entry)
      .onConflictDoUpdate({
        target: kbEntries.id,
        set: {
          category: entry.category,
          title: entry.title,
          content: entry.content,
          updatedAt: entry.updatedAt,
        },
      });
  }
  for (const setting of seedSettings) {
    await db
      .insert(settings)
      .values(setting)
      .onConflictDoUpdate({
        target: settings.key,
        set: { value: setting.value, updatedAt: setting.updatedAt },
      });
  }
  console.log(
    `Seeded ${seedKbEntries.length} KB entries and ${seedSettings.length} settings.`
  );
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
