// HTMLの文法と、参照しているファイルの有無を調べる
import fs from 'node:fs';
import path from 'node:path';
import { HtmlValidate } from 'html-validate';

const SKIP_DIRS = new Set(['.git', '.github', 'node_modules', 'tests', 'report', '_site']);

// サイトのファイル一覧（大文字・小文字を区別して照合するため）
export function listFiles(dir, prefix = '') {
  return fs.readdirSync(path.join(dir, prefix), { withFileTypes: true }).flatMap((e) => {
    const rel = prefix ? `${prefix}/${e.name}` : e.name;
    if (e.isDirectory()) return SKIP_DIRS.has(e.name) ? [] : listFiles(dir, rel);
    return [rel];
  });
}

export const pagesOf = (files) => files.filter((f) => f.endsWith('.html') && !f.includes('/')).sort();

// 名前を変えたページの、古い名前から転送するだけのページ（古い名前 → 新しい名前）
export function redirectsOf(dir, files) {
  const redirects = new Map();
  for (const page of pagesOf(files)) {
    const html = fs.readFileSync(path.join(dir, page), 'utf8');
    const m = html.match(/<meta http-equiv="refresh" content="0; url=\.\/([^"]+)">/);
    if (m) redirects.set(page, m[1]);
  }
  return redirects;
}

// エラーは「ページ | 内容」ごとに件数を数える（行番号は変わるので使わない）
export function add(map, key) {
  map.set(key, (map.get(key) ?? 0) + 1);
}

export async function checkHtml(dir, files, errors) {
  const validator = new HtmlValidate({
    root: true,
    extends: ['html-validate:standard'],
    rules: { 'wcag/h37': 'error' }, // imgのalt
  });
  const exists = new Set(files);
  for (const page of pagesOf(files)) {
    const file = path.join(dir, page);
    const report = await validator.validateFile(file);
    for (const result of report.results) {
      for (const m of result.messages) add(errors, `${page} | HTML ${m.ruleId}: ${m.message}`);
    }
    const html = fs.readFileSync(file, 'utf8').replace(/<!--[\s\S]*?-->/g, '');
    for (const [, url] of html.matchAll(/\s(?:href|src)\s*=\s*["']([^"']*)["']/g)) {
      if (!url || /^(?:[a-z]+:|\/\/|#)/i.test(url)) continue;
      const target = path.posix.normalize(decodeURIComponent(url.split(/[?#]/)[0]));
      if (!exists.has(target)) add(errors, `${page} | ファイルがない: ${url}`);
    }
  }
}
