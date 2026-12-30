// 手元で確認するために、Jekyllの代わりに_includesを差し込んでページを組み立てる
// GitHub Actionsでは、公開時と同じJekyllで組み立てたものを確認する
//   node tests/build.mjs <出力先>   （手元で表示を見るとき）
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { listFiles, pagesOf } from './static.mjs';

const FRONT_MATTER = /^---\r?\n([\s\S]*?\r?\n)?---\r?\n/;

// 組み立てが必要なページがなければ、元のフォルダをそのまま返す
export function build(dir, out) {
  const files = listFiles(dir);
  const read = (file) => fs.readFileSync(path.join(dir, file), 'utf8');
  const pages = pagesOf(files).filter((page) => FRONT_MATTER.test(read(page)));
  if (!pages.length && !out) return dir;

  const site = out ?? fs.mkdtempSync(path.join(os.tmpdir(), 'site-'));
  for (const file of files.filter((f) => !f.startsWith('_'))) {
    fs.mkdirSync(path.dirname(path.join(site, file)), { recursive: true });
    fs.copyFileSync(path.join(dir, file), path.join(site, file));
  }
  for (const page of pages) {
    const html = read(page)
      .replace(FRONT_MATTER, '')
      .replace(/\{%\s*include\s+([\w.-]+)\s*%\}/g, (_, name) => read(`_includes/${name}`));
    // includeのほかの書き方を使うときは、この組み立てを直す
    if (/\{%|\{\{/.test(html)) throw new Error(`${page}: include以外のLiquidは手元で組み立てられない`);
    fs.writeFileSync(path.join(site, page), html);
  }
  return site;
}

if (import.meta.url === pathToFileURL(process.argv[1]).href) {
  console.log(build(process.cwd(), path.resolve(process.argv[2] ?? '_site')));
}
