-- Hand-written SQL migration prerequisites per SCHEMA.md §2.
-- Run before initial schema tables are created (or include in the first drizzle-kit custom migration).

CREATE EXTENSION IF NOT EXISTS citext;
CREATE EXTENSION IF NOT EXISTS pgcrypto;

CREATE SEQUENCE IF NOT EXISTS admin_code_seq START WITH 1 INCREMENT BY 1 NO CYCLE;
