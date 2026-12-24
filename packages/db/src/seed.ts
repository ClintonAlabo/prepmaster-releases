import dotenv from "dotenv";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { hash } from "@node-rs/argon2";
import { eq } from "drizzle-orm";
import { createDb } from "./client.js";
import { subjects, users } from "./schema.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
dotenv.config({ path: path.resolve(__dirname, "../../../.env") });

/**
 * Starter UTME subject list from SCHEMA.md §4 (verify against current JAMB brochure before launch).
 */
const STARTER_SUBJECTS: Array<{ name: string; code: string; is_compulsory: boolean }> = [
  { name: "English Language", code: "ENG", is_compulsory: true },
  { name: "Mathematics", code: "MTH", is_compulsory: false },
  { name: "Physics", code: "PHY", is_compulsory: false },
  { name: "Chemistry", code: "CHM", is_compulsory: false },
  { name: "Biology", code: "BIO", is_compulsory: false },
  { name: "Agricultural Science", code: "AGR", is_compulsory: false },
  { name: "Economics", code: "ECO", is_compulsory: false },
  { name: "Government", code: "GOV", is_compulsory: false },
  { name: "Literature in English", code: "LIT", is_compulsory: false },
  { name: "Christian Religious Studies", code: "CRS", is_compulsory: false },
  { name: "Islamic Studies", code: "IRS", is_compulsory: false },
  { name: "Geography", code: "GEO", is_compulsory: false },
  { name: "Commerce", code: "COM", is_compulsory: false },
  { name: "Principles of Accounts", code: "ACC", is_compulsory: false },
  { name: "History", code: "HIS", is_compulsory: false },
  { name: "Yoruba", code: "YOR", is_compulsory: false },
  { name: "Igbo", code: "IGB", is_compulsory: false },
  { name: "Hausa", code: "HAU", is_compulsory: false },
  { name: "Fine Arts", code: "ART", is_compulsory: false },
  { name: "Home Economics", code: "HEC", is_compulsory: false },
];

async function main() {
  const url = process.env.DATABASE_MIGRATION_URL ?? process.env.DATABASE_URL;
  if (!url) {
    throw new Error("DATABASE_MIGRATION_URL or DATABASE_URL must be set");
  }

  const { db, client } = createDb(url, 1);

  try {
    // 1. Idempotently seed starter UTME subjects.
    for (const subject of STARTER_SUBJECTS) {
      await db
        .insert(subjects)
        .values(subject)
        .onConflictDoNothing();
    }
    console.log(`Seeded ${STARTER_SUBJECTS.length} starter subjects (idempotent).`);

    // 2. Seed single Super Admin (BR-A11). Refuses to create a second Super Admin.
    const existing = await db
      .select({ id: users.id })
      .from(users)
      .where(eq(users.role, "super_admin"))
      .limit(1);

    if (existing.length > 0) {
      console.log("Super Admin already exists — skipping Super Admin seed (BR-A11).");
      return;
    }

    const email = process.env.SEED_SUPER_ADMIN_EMAIL;
    const username = process.env.SEED_SUPER_ADMIN_USERNAME;
    const password = process.env.SEED_SUPER_ADMIN_PASSWORD;
    const fullName = process.env.SEED_SUPER_ADMIN_NAME ?? "PrepMaster Super Admin";

    if (!email || !username || !password) {
      throw new Error(
        "SEED_SUPER_ADMIN_EMAIL, SEED_SUPER_ADMIN_USERNAME, and SEED_SUPER_ADMIN_PASSWORD are required when no Super Admin exists.",
      );
    }

    const memoryCost = Number(process.env.ARGON2_MEMORY_KIB ?? 19456);
    const timeCost = Number(process.env.ARGON2_TIME_COST ?? 2);
    const parallelism = Number(process.env.ARGON2_PARALLELISM ?? 1);

    const passwordHash = await hash(password, {
      memoryCost,
      timeCost,
      parallelism,
    });

    await db.insert(users).values({
      role: "super_admin",
      full_name: fullName,
      email,
      username,
      password_hash: passwordHash,
      email_verified_at: new Date(),
      must_change_password: false,
      is_active: true,
    });

    console.log("Super Admin seeded successfully (pre-verified, must_change_password=false).");
  } finally {
    await client.end();
  }
}

main().catch((err) => {
  console.error("Seed failed:", err);
  process.exit(1);
});
