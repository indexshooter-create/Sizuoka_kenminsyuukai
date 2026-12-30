// ブラウザでの確認（エラーの収集、撮影、動作）
import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import { add } from './static.mjs';

const WIDTHS = [1280, 600, 480, 402, 360];
const TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css',
  '.js': 'text/javascript',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.svg': 'image/svg+xml',
};

export function serve(dir, files) {
  const exists = new Set(files);
  const server = http.createServer((req, res) => {
    const name = decodeURIComponent(new URL(req.url, 'http://localhost').pathname).slice(1) || 'index.html';
    if (!exists.has(name)) {
      res.writeHead(404).end();
      return;
    }
    res.writeHead(200, { 'Content-Type': TYPES[path.extname(name)] ?? 'application/octet-stream' });
    fs.createReadStream(path.join(dir, name)).pipe(res);
  });
  return new Promise((resolve) => {
    server.listen(0, '127.0.0.1', () => resolve({ server, url: `http://127.0.0.1:${server.address().port}` }));
  });
}

// 全ページを開いて、JavaScriptのエラーと404を集め、画面を撮影する
export async function capture(browser, url, pages, errors) {
  const shots = new Map();
  const found = new Set();
  for (const width of WIDTHS) {
    const context = await browser.newContext({ viewport: { width, height: 800 } });
    for (const name of pages) {
      const page = await context.newPage();
      page.on('pageerror', (e) => found.add(`${name} | JavaScript: ${e.message}`));
      page.on('response', (r) => {
        if (r.url().startsWith(url) && r.status() >= 400 && !r.url().endsWith('/favicon.ico')) {
          found.add(`${name} | 404: ${decodeURIComponent(r.url().slice(url.length))}`);
        }
      });
      await page.goto(`${url}/${name}`, { waitUntil: 'networkidle' });
      // 埋め込みの外部コンテンツ（Googleフォームなど）は毎回描画が変わるので塗りつぶす
      const options = { fullPage: true, animations: 'disabled', mask: [page.locator('iframe')], maskColor: '#888888' };
      shots.set(`${name}@${width}`, await page.screenshot(options));
      await page.close();
    }
    await context.close();
  }
  for (const key of found) add(errors, key);
  return shots;
}

// 古い名前のページを開いたら、新しいページに移動するか
export async function checkRedirects(browser, url, pages, redirects) {
  const failures = [];
  const page = await browser.newPage();
  page.setDefaultTimeout(5000);
  for (const [from, to] of redirects) {
    try {
      if (!pages.includes(to)) throw new Error(`${to}がない`);
      await page.goto(`${url}/${from}`, { waitUntil: 'commit' });
      await page.waitForURL(`${url}/${to}`);
    } catch (e) {
      failures.push(`${from}: ${to}に転送されない（${e.message.split('\n')[0]}）`);
    }
  }
  await page.close();
  return failures;
}

// ハンバーガーメニューと画像の拡大表示が動くか
export async function checkBehavior(browser, url, pages) {
  const failures = [];
  const context = await browser.newContext({ viewport: { width: 402, height: 800 } });
  const page = await context.newPage();
  page.setDefaultTimeout(5000);
  for (const name of pages) {
    try {
      await page.goto(`${url}/${name}`, { waitUntil: 'networkidle' });
      if (await page.locator('.hamburger').count()) {
        await page.click('.hamburger');
        await page.waitForSelector('.menu.open', { state: 'attached' });
        await page.click('.hamburger');
        await page.waitForSelector('.menu.open', { state: 'detached' });
      } else {
        failures.push(`${name}: ハンバーガーメニューがない`);
      }
    } catch (e) {
      failures.push(`${name}: ハンバーガーメニューが開閉できない（${e.message.split('\n')[0]}）`);
    }
    try {
      if (await page.locator('.thumbnail').count()) {
        await page.locator('.thumbnail').first().click();
        await page.waitForSelector('#modal', { state: 'visible' });
        await page.click('#modal');
        await page.waitForSelector('#modal', { state: 'hidden' });
      }
    } catch (e) {
      failures.push(`${name}: 画像の拡大表示が動かない（${e.message.split('\n')[0]}）`);
    }
  }
  await context.close();
  return failures;
}
