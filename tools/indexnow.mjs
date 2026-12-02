#!/usr/bin/env node
/**
 * Notify IndexNow (Bing, Yandex, ...) about the pages touched by the last commit.
 *   node tools/indexnow.mjs [--dry-run]
 * The key is the name of the public/<key>.txt file (IndexNow verifies it at keyLocation).
 */
import { execFileSync } from 'node:child_process';
import { readdirSync, readFileSync } from 'node:fs';

const HOST = 'eljoujat.github.io';
const ENDPOINT = 'https://api.indexnow.org/indexnow';
const KEY_FILE = /^[a-f0-9]{32}\.txt$/;
const POST_FILE = /^src\/content\/posts\/(\d{4})-(\d{2})-(\d{2})-(.+)\.md$/;
const dryRun = process.argv.includes('--dry-run');

const keyFile = readdirSync('public').find((f) => KEY_FILE.test(f));
if (!keyFile) throw new Error('No IndexNow key file (public/<32 hex>.txt) found');
const key = keyFile.replace('.txt', '');
if (readFileSync(`public/${keyFile}`, 'utf8').trim() !== key) throw new Error('IndexNow key file content must equal its name');

const changed = execFileSync('git', ['diff', '--name-only', '--diff-filter=AM', 'HEAD~1', 'HEAD', '--', 'src/content/posts'], { encoding: 'utf8' })
  .split('\n')
  .filter(Boolean);

const postUrls = changed.flatMap((file) => {
  const m = POST_FILE.exec(file);
  return m ? [`https://${HOST}/${m[1]}/${m[2]}/${m[3]}/${m[4]}.html`] : [];
});
if (postUrls.length === 0) {
  console.log('IndexNow: no article added or modified in the last commit, nothing to submit.');
  process.exit(0);
}
// The home page, the topic pages and the feed list the articles too.
const urlList = [...postUrls, `https://${HOST}/`, `https://${HOST}/atom.xml`];
const body = { host: HOST, key, keyLocation: `https://${HOST}/${keyFile}`, urlList };

if (dryRun) {
  console.log(JSON.stringify(body, null, 2));
  process.exit(0);
}
const res = await fetch(ENDPOINT, { method: 'POST', headers: { 'Content-Type': 'application/json; charset=utf-8' }, body: JSON.stringify(body) });
console.log(`IndexNow: HTTP ${res.status} for ${urlList.length} URL(s)`);
if (res.status !== 200 && res.status !== 202) {
  throw new Error(`IndexNow rejected the submission: HTTP ${res.status} ${await res.text()}`);
}
