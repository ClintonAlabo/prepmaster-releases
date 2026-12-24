import { drizzle } from "drizzle-orm/postgres-js";
import postgres from "postgres";
import * as schema from "./schema.js";

export type Database = ReturnType<typeof createDb>["db"];

export function createDb(connectionString: string, max = 10) {
  const client = postgres(connectionString, {
    max,
    // Required for Supabase transaction pooler (port 6543) per ARCHITECTURE.md §4.
    prepare: false,
  });
  const db = drizzle(client, { schema });
  return { db, client };
}
