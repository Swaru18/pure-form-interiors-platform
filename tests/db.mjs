// Real Postgres (PGlite) with the minimum of Supabase's auth and storage schemas, then our migrations and seed.
import { PGlite } from "@electric-sql/pglite";
import fs from "node:fs";

export async function createDb() {
  const db = new PGlite();
  await db.exec(`
    create role anon nologin; create role authenticated nologin; create role service_role nologin bypassrls;
    create schema auth; grant usage on schema auth to anon, authenticated, service_role;
    create function auth.uid() returns uuid language sql stable as $$ select nullif(current_setting('request.jwt.claim.sub', true), '')::uuid $$;
    create table auth.users (id uuid primary key default gen_random_uuid(), email text unique, password text,
      raw_user_meta_data jsonb not null default '{}', email_confirmed_at timestamptz, created_at timestamptz default now());
    create schema storage; grant usage on schema storage to anon, authenticated, service_role;
    create table storage.buckets (id text primary key, name text, public boolean, file_size_limit bigint, allowed_mime_types text[]);
    create table storage.objects (id uuid primary key default gen_random_uuid(), bucket_id text references storage.buckets, name text, unique (bucket_id, name));
    alter table storage.objects enable row level security;
    grant select, insert, delete on storage.objects to anon, authenticated;
    -- Supabase's permissive default grants, so the tests prove our revokes work.
    alter default privileges in schema public grant all on tables to anon, authenticated, service_role;
    alter default privileges in schema public grant execute on functions to anon, authenticated, service_role;
  `);
  for (const f of fs.readdirSync("supabase/migrations").sort()) await db.exec(fs.readFileSync(`supabase/migrations/${f}`, "utf8"));
  await db.exec(fs.readFileSync("supabase/seed.sql", "utf8"));
  return db;
}

export const asUser = (db, uid, fn) => db.transaction(async (tx) => {
  await tx.query("select set_config('request.jwt.claim.sub', $1, true)", [uid ?? ""]);
  await tx.exec(`set local role ${uid ? "authenticated" : "anon"}`);
  return fn(tx);
});
