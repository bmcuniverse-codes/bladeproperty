import { PGlite } from "@electric-sql/pglite";
import fs from "node:fs";
import assert from "node:assert/strict";
let db = new PGlite();
let a = "00000000-0000-0000-0000-000000000001",
  b = a.replace("1", "2");
await db.exec(
  `create role anon;create role authenticated;create role service_role bypassrls;create schema auth;create schema storage;create table auth.users(id uuid primary key,email text,raw_app_meta_data jsonb);create function auth.uid() returns uuid language sql as $$select current_setting('test.uid')::uuid$$;create table storage.buckets(id text,name text,public bool,file_size_limit int,allowed_mime_types text[]);create table storage.objects(name text,bucket_id text);alter table storage.objects enable row level security;create function storage.foldername(text) returns text[] language sql as $$select string_to_array($1,'/')$$;grant usage on schema storage,auth to authenticated;grant select,insert,update,delete on storage.objects to authenticated;create policy other_buckets on storage.objects for all to authenticated using(true) with check(true);insert into storage.objects values('private','evidence');`,
);
await db.exec(
  fs.readFileSync("../supabase/migrations/20261201000000_rentals.sql", "utf8"),
);
for (let attempt = 0; attempt < 2; attempt++)
  await db.exec(
    fs.readFileSync(
      "../supabase/migrations/20261222000000_document_limits.sql",
      "utf8",
    ),
  );
const {
  rows: [bucket],
} = await db.query("select * from storage.buckets where id='evidence'");
assert.equal(bucket.public, false);
assert.equal(bucket.file_size_limit, 20971520);
assert(
  bucket.allowed_mime_types.includes("image/heic") &&
    bucket.allowed_mime_types.includes("application/pdf"),
);
await db.exec(
  `insert into public.rental_settings values (1,'{"organization":"Property Hub","logo":"old.svg","contact":"staff@example.org","open":true}');`,
);
for (let i = 0; i < 2; i++)
  await db.exec(
    fs.readFileSync(
      "../supabase/migrations/20261225000000_property_spot.sql",
      "utf8",
    ),
  );
assert.deepEqual(
  (await db.query("select settings from public.rental_settings")).rows[0]
    .settings,
  {
    organization: "Property Spot",
    logo: "",
    contact: "staff@example.org",
    open: true,
  },
);
await db.exec(
  `insert into auth.users values('${a}','a@example.org',null),('${b}','b@example.org','{"created_by_leasing":true}');insert into applications(id,owner,data) values('${a}','${a}','{}'),('${b}','${b}','{}');set role authenticated;set test.uid='${a}';`,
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
  "select * from spot_mail",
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
await db.exec("reset role");
assert.deepEqual(
  (await db.query("select kind from spot_mail order by kind")).rows.map(
    (x) => x.kind,
  ),
  ["receipt", "receipt", "welcome"],
);
await db.close();
