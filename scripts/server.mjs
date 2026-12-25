import { createServer } from "node:http";
import { readFileSync } from "node:fs";
import { extname } from "node:path";
import { assets } from "./build.mjs";
const port = Number(process.env.PORT || 3000);
const allowed = new Set([...assets, "config.js"]);
const mime = {
  ".mjs": "text/javascript",
  ".task": "application/octet-stream",
  ".wasm": "application/wasm",
  ".svg": "image/svg+xml",
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".jpg": "image/jpeg",
  ".webp": "image/webp",
  ".ttf": "font/ttf",
};
const server = createServer((req, res) => {
  const path = req.url.split("?")[0];
  const name = path === "/" || path === "/admin" ? "index.html" : path.slice(1);
  if (!allowed.has(name) || !["HEAD", "GET"].includes(req.method))
    return res.writeHead(404).end();
  const body = readFileSync(new URL("../dist/" + name, import.meta.url));
  res.writeHead(200, {
    "Content-Type": mime[extname(name)],
    "Cache-Control": "no-store",
    "X-Content-Type-Options": "nosniff",
    "X-Frame-Options": "DENY",
  });
  res.end(req.method === "HEAD" ? undefined : body);
});
server.on("error", (err) => {
  console.error(err.message);
  process.exitCode = 1;
});
server.listen(port, "127.0.0.1", () =>
  console.log("Open http://127.0.0.1:" + server.address().port),
);
