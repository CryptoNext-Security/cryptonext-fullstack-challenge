import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import postgres from "postgres";
import { drizzle } from "drizzle-orm/postgres-js";
import * as schema from "./schema.js";

const __dirname = dirname(fileURLToPath(import.meta.url));

export function createDb(connectionString: string) {
  const client = postgres(connectionString, { max: 10 });
  const db = drizzle(client, { schema });
  return { db, client };
}

export type Database = ReturnType<typeof createDb>["db"];

export async function runMigrations(connectionString: string): Promise<void> {
  const client = postgres(connectionString, { max: 1 });
  const migrationPath = join(
    __dirname,
    "../../../../../migrations/001-add-indexes.sql",
  );
  const sql = readFileSync(migrationPath, "utf-8");
  await client.unsafe(sql);
  await client.end();
}
