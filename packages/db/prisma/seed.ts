/**
 * Seed script (runs under Bun on your machine, NOT in the Worker).
 * Usage: bun run db:seed   (reads DATABASE_URL from packages/db/.env)
 *
 * Keep seeds idempotent (upsert by unique key) so they can be re-run safely.
 */
import "dotenv/config";
import { createDb } from "../src/client.ts";

const url = process.env.DATABASE_URL;
if (!url) throw new Error("DATABASE_URL is required to seed");

const db = createDb({ databaseUrl: url });

async function main() {
  // Example: await db.user.upsert({ where: { email: "..." }, create: {...}, update: {} });
  const users = await db.user.count();
  console.log(`Seed complete. users=${users}`);
}

main().catch((err: unknown) => {
  console.error(err);
  process.exit(1);
});
