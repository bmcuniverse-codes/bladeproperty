import { spawnSync } from "node:child_process";
import { projectRef } from "./config.mjs";
if (!projectRef) throw Error("Fill in supabase-public.json first.");
const run = (...args) => {
  const result = spawnSync(
    process.execPath,
    [
      process.env.npm_execpath,
      "exec",
      "--yes",
      "--",
      "supabase@3.7.0",
      ...args,
    ],
    { stdio: "inherit" },
  );
  if (result.error) throw result.error;
  if (result.status !== 0) process.exit(result.status || 1);
};
if (!process.env.SUPABASE_ACCESS_TOKEN) run("login");
run(
  "functions",
  "deploy",
  "rentals",
  "--remote=" + projectRef,
  "--use-api",
  "--no-verify-jwt",
);
