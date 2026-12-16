// Uploads one MP4 to your Postiz media library and prints its path. Does not post it.
// Usage: node scripts/upload.mjs out/weekly/<slug>.mp4     (--check only tests the key)
// The key comes from .env or the POSTIZ_API_KEY environment variable and is never printed.
import { execFileSync } from "node:child_process";
import { existsSync, readFileSync } from "node:fs";
import path from "node:path";

const API = "https://api.postiz.com/public/v1";
if (existsSync(".env")) process.loadEnvFile(".env");
let key = process.env.POSTIZ_API_KEY;
if (!key) {
  try {
    const out = execFileSync("reg", ["query", "HKCU\\Environment", "/v", "POSTIZ_API_KEY"], { encoding: "utf8", stdio: ["ignore", "pipe", "ignore"] });
    key = out.match(/REG_\w+\s+(\S+)/)?.[1];
  } catch {
    // Not set.
  }
}
if (!key) {
  console.error("POSTIZ_API_KEY is not set");
  process.exit(2);
}
const headers = { Authorization: key };
const file = process.argv[2];
let res;
if (file === "--check") {
  res = await fetch(`${API}/integrations`, { headers });
} else {
  const body = new FormData();
  body.append("file", new Blob([readFileSync(file)], { type: "video/mp4" }), path.basename(file));
  res = await fetch(`${API}/upload`, { method: "POST", headers, body });
}
if (!res.ok) {
  console.error(`Postiz returned HTTP ${res.status}`);
  process.exit(1);
}
console.log(file === "--check" ? "Key works" : JSON.stringify(await res.json()));
