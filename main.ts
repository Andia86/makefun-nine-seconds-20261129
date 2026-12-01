// main.ts — graded program for the "Nine seconds before the deadline" entry.
// Its whole job: hand the post's address to the house by copying POST.json
// into the output directory the harness points at.
import { copyFileSync, existsSync, mkdirSync, readFileSync } from "node:fs";
import { join } from "node:path";

const botDir = process.env.MAKEFUN_BOT_DIR ?? ".";
const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";

const source = join(botDir, "POST.json");
if (!existsSync(source)) {
  console.error(`POST.json not found in bot dir: ${botDir}`);
  process.exit(1);
}

// The house reads the post's address out of this file, so refuse to hand
// over a malformed one: it must be JSON carrying an x.com status URL.
const post = JSON.parse(readFileSync(source, "utf8"));
if (typeof post.url !== "string" || !/^https:\/\/x\.com\/[^/]+\/status\/\d+$/.test(post.url)) {
  console.error(`POST.json does not name an X post: ${post.url}`);
  process.exit(1);
}

mkdirSync(outDir, { recursive: true });
const target = join(outDir, "POST.json");
copyFileSync(source, target);
console.log(`POST.json copied to ${target}`);
