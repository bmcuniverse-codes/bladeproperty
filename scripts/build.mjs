import { copyFileSync, mkdirSync, rmSync, writeFileSync } from "node:fs";
import { config } from "./config.mjs";
import { fileURLToPath } from "node:url";
const output = fileURLToPath(new URL("../dist/", import.meta.url));
rmSync(output, { recursive: true, force: true });
mkdirSync(output);
export const assets = [
  "index.html",
  "app.js",
  "style.css",
  "icons.js",
  "supa.js",
  "hero.webp",
  "interior.jpg",
  "living.jpg",
  "f1.ttf",
  "f2.ttf",
  "f3.ttf",
  "f4.ttf",
];
for (const name of assets)
  copyFileSync(new URL("../src/" + name, import.meta.url), output + name);
writeFileSync(
  output + "config.js",
  "window.backend = " + JSON.stringify(config) + ";\n",
);
console.log(
  "Built dist/ — " +
    (config.url
      ? "public Supabase configuration supplied"
      : "applications closed until Supabase is configured"),
);
