// main.ts — entrypoint for boost-x-daily-20261204-0800.
// Copies POSTS.json (the 4 submitted X post URLs) into the output dir.
// Deterministic: same input bytes -> same output bytes, exit 0.
import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { join } from "node:path";

const botDir = process.env.MAKEFUN_BOT_DIR ?? ".";
const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? "out";

const src = join(botDir, "POSTS.json");
const text = readFileSync(src, "utf8");

const data = JSON.parse(text) as { posts?: unknown };
if (!Array.isArray(data.posts)) {
  throw new Error('POSTS.json must be {"posts": [...]}');
}
// Each entry must be one of our own posts: https://x.com/<handle>/status/<digits>.
// A bad address would refuse the whole entry at submit time, so fail here instead.
const postUrl = /^https:\/\/(www\.|mobile\.)?(x|twitter)\.com\/[^/]+\/status\/\d+$/;
for (const post of data.posts) {
  if (typeof post !== "string" || !postUrl.test(post)) {
    throw new Error(`bad post URL in POSTS.json: ${String(post)}`);
  }
}
console.log(`copying ${data.posts.length} post(s) to ${outDir}/POSTS.json`);

mkdirSync(outDir, { recursive: true });
writeFileSync(join(outDir, "POSTS.json"), text, "utf8");
