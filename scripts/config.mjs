import { readFileSync } from "node:fs";
const input = JSON.parse(
  readFileSync(new URL("../supabase-public.json", import.meta.url), "utf8"),
);
const url = input.url.trim().replace(/\/$/, "");
const key = input.publishableKey.trim();
const match = /^https:\/\/([a-z0-9]{20})\.supabase\.co$/.exec(url);
if (
  (key || url) &&
  (!match || !/^sb_publishable_[a-zA-Z0-9_-]{12,}$/.test(key))
) {
  throw new Error(
    "Check supabase-public.json. Use your https://PROJECT_REF.supabase.co URL and sb_publishable_ key only. Never use a service key.",
  );
}
export const projectRef = match?.[1];
export const config = { url, key };
