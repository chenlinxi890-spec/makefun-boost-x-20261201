// Entry program for the make.fun bounty "Boost make.fun's newest posts on X"
// (boost-x-daily-20261201-0600). Node 22, standard library only.
//
// What it does: read POSTS.json from the repository root — the addresses of
// my own X posts, each one quoting or directly replying to a different one of
// make.fun's newest posts — check the list holds 1 to 4 well-formed X post
// addresses, and copy the file byte for byte into the output directory.
// The posts are the entry; this program only hands their addresses over.
// It writes the same bytes on every run and exits 0.
//
// Outside the grader's container, MAKEFUN_BOT_DIR and MAKEFUN_OUTPUT_DIR
// stand in for /bot and /output:
//   mkdir -p out && MAKEFUN_BOT_DIR=. MAKEFUN_OUTPUT_DIR=out node main.ts

import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const BOT_DIR = process.env.MAKEFUN_BOT_DIR ?? '/bot';
const OUTPUT_DIR = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';
const POSTS_FILE = 'POSTS.json';

const sourcePath = join(BOT_DIR, POSTS_FILE);
const text = readFileSync(sourcePath, 'utf8');

let data: unknown;
try {
  data = JSON.parse(text);
} catch {
  console.error('POSTS.json is not valid JSON');
  process.exit(1);
}

if (typeof data !== 'object' || data === null || !Array.isArray((data as { posts?: unknown }).posts)) {
  console.error('POSTS.json must hold an object of the form {"posts": [...]}');
  process.exit(1);
}

const posts = (data as { posts: unknown[] }).posts;
if (posts.length < 1 || posts.length > 4) {
  console.error(`POSTS.json must name 1 to 4 posts, found ${posts.length}`);
  process.exit(1);
}

const address = /^https:\/\/(x\.com|twitter\.com)\/[^/]+\/status\/\d+$/;
const seen = new Set<string>();
for (const post of posts) {
  if (typeof post !== 'string' || !address.test(post)) {
    console.error(`not an X post address: ${String(post)}`);
    process.exit(1);
  }
  if (seen.has(post)) {
    console.error(`post named twice: ${post}`);
    process.exit(1);
  }
  seen.add(post);
}

mkdirSync(OUTPUT_DIR, { recursive: true });
writeFileSync(join(OUTPUT_DIR, POSTS_FILE), text);
