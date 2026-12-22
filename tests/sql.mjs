import { PGlite } from "@electric-sql/pglite";
import fs from "node:fs";
import assert from "node:assert/strict";
let db = new PGlite();
let a = "00000000-0000-0000-0000-000000000001",
  b = a.replace("1", "2");
await db.exec(
  `create role anon;create role authenticated;create role service_role bypassrls;create schema auth;create schema storage;create table auth.users(id uuid primary key);create function auth.uid() returns uuid language sql as $$select current_setting('test.uid')::uuid$$;create table storage.buckets(id text,name text,public bool,file_size_limit int,allowed_mime_types text[]);create table storage.objects(name text,bucket_id text);alter table storage.objects enable row level security;create function storage.foldername(text) returns text[] language sql as $$select string_to_array($1,'/')$$;grant usage on schema storage,auth to authenticated;grant select,insert,update,delete on storage.objects to authenticated;create policy other_buckets on storage.objects for all to authenticated using(true) with check(true);insert into storage.objects values('private','evidence');`,
);
await db.exec(
  fs.readFileSync("../supabase/migrations/20261201000000_rentals.sql", "utf8"),
);
await db.exec(
  `insert into auth.users values('${a}'),('${b}');insert into applications(id,owner,data) values('${a}','${a}','{}'),('${b}','${b}','{}');set role authenticated;set test.uid='${a}';`,
);
assert.deepEqual((await db.query("select owner from applications")).rows, [
  { owner: a },
]);
assert.equal((await db.query("select * from storage.objects")).rows.length, 0);
await assert.rejects(
  db.exec(`insert into storage.objects values('${a}/${b}/0','evidence')`),
);
for (let cmd of [
  "update applications set status='Cleared'",
  "select * from rental_staff",
  "select ssn_box from applications",
  "select data from applications",
  "select * from rental_audit",
  "select * from rental_settings",
  `insert into storage.objects values('${b}/${a}/0','evidence')`,
])
  await assert.rejects(db.exec(cmd));
await db.exec("set role anon");
await assert.rejects(db.exec("select * from applications"));
console.log("Isolated RLS checks passed");
await db.close();
