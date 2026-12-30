// 公開前チェック。変更前(base)と変更後(head)のサイトを比較する。
//   node tests/check.mjs <baseのフォルダ> <headのフォルダ> <出力先>
// 失敗にするもの: baseより増えたエラー、メニューや画像拡大が動かない
// 見た目の違いは失敗にせず、画像を出力する
import fs from 'node:fs';
import path from 'node:path';
import { chromium } from 'playwright';
import { capture, checkBehavior, serve } from './browser.mjs';
import { checkHtml, listFiles, pagesOf } from './static.mjs';
import { compareShots } from './visual.mjs';

const [baseDir, headDir, outDir] = process.argv.slice(2).map((p) => path.resolve(p));
if (!outDir) {
  console.error('使い方: node tests/check.mjs <base> <head> <出力先>');
  process.exit(2);
}

fs.mkdirSync(outDir, { recursive: true });
// BROWSER_CHANNEL=msedge などで、インストール済みのブラウザを使える
const browser = await chromium.launch({ channel: process.env.BROWSER_CHANNEL });

async function inspect(dir) {
  const files = listFiles(dir);
  const pages = pagesOf(files);
  const errors = new Map();
  await checkHtml(dir, files, errors);
  const { server, url } = await serve(dir, files);
  const shots = await capture(browser, url, pages, errors);
  return { errors, shots, pages, url, server };
}

const base = await inspect(baseDir);
const head = await inspect(headDir);
const broken = await checkBehavior(browser, head.url, head.pages);
await browser.close();
base.server.close();
head.server.close();

const increased = [...head.errors]
  .filter(([key, n]) => n > (base.errors.get(key) ?? 0))
  .map(([key, n]) => `${key}（${base.errors.get(key) ?? 0}件 → ${n}件）`);
const total = (map) => [...map.values()].reduce((sum, n) => sum + n, 0);
const changed = compareShots(base.shots, head.shots, outDir);
const list = (items) => (items.length ? items.map((i) => `- ${i}`).join('\n') : 'なし');

const summary = `## 公開前チェック

エラー件数: ${total(base.errors)}件 → ${total(head.errors)}件

### 増えたエラー（失敗）
${list(increased)}

### 動作の不具合（失敗）
${list(broken)}

### 見た目が変わったページ（要確認）
${list(changed)}
`;
console.log(summary);
fs.writeFileSync(path.join(outDir, 'summary.md'), summary);
if (process.env.GITHUB_STEP_SUMMARY) fs.appendFileSync(process.env.GITHUB_STEP_SUMMARY, summary);
process.exit(increased.length || broken.length ? 1 : 0);
