import { readFileSync } from "node:fs";
import { copyFileSync, mkdirSync, rmSync, writeFileSync } from "node:fs";
import { config } from "./config.mjs";
import { fileURLToPath } from "node:url";
const output = fileURLToPath(new URL("../dist/", import.meta.url));
rmSync(output, { recursive: true, force: true });
mkdirSync(output);
export const assets = [
  "index.html",
  "third-party.txt",
  "app.js",
  "spot.svg",
  "camera.js",
  "face.task",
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

// Use one format detector for browser selection and private server verification.
const detection = readFileSync(
  new URL("./documents.js", import.meta.url),
  "utf8",
);
writeFileSync(
  output + "app.js",
  detection.replace(/^export /gm, "") +
    "\n" +
    readFileSync(output + "app.js", "utf8"),
);
const vision = new URL(
  "../node_modules/@mediapipe/tasks-vision/",
  import.meta.url,
);
for (const path of [
  "vision_bundle.mjs",
  "wasm/vision_wasm_internal.js",
  "wasm/vision_wasm_internal.wasm",
  "wasm/vision_wasm_nosimd_internal.js",
  "wasm/vision_wasm_nosimd_internal.wasm",
]) {
  const name = path.split("/").pop();
  assets.push(name);
  copyFileSync(new URL(path, vision), output + name);
}
