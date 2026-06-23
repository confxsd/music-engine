// Zero-dependency static server for the live player. Serves the project root so
// the page can import the engine's ES modules directly.
//
//   npm run play   →  http://localhost:5176/player/
import http from "http";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const TYPES = {
  ".html": "text/html",
  ".mjs": "text/javascript",
  ".js": "text/javascript",
  ".css": "text/css",
  ".wav": "audio/wav",
  ".json": "application/json",
};

const server = http.createServer((req, res) => {
  let rel = decodeURIComponent(req.url.split("?")[0]);
  if (rel === "/") rel = "/player/index.html";
  if (rel.endsWith("/")) rel += "index.html"; // directory -> index.html
  const file = path.join(root, path.normalize(rel));
  if (!file.startsWith(root)) { res.writeHead(403).end(); return; }
  fs.readFile(file, (err, data) => {
    if (err) { res.writeHead(404).end("not found"); return; }
    res.writeHead(200, { "Content-Type": TYPES[path.extname(file)] || "application/octet-stream" });
    res.end(data);
  });
});

const PORT = process.env.PORT || 5176;
server.listen(PORT, () => console.log(`\n  🎵  player → http://localhost:${PORT}/player/\n`));
