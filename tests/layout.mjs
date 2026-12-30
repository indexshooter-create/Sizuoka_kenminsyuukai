// 画面の幅を変えて、レイアウトの崩れ（はみ出し）を調べる
import { add } from './static.mjs';

// スマホ、タブレット、PCの幅。480と481のように、指定が切り替わる前後も見る
const WIDTHS = [360, 402, 480, 481, 600, 768, 900, 1024, 1280, 1440, 1920];

// ブラウザの中で実行して、崩れている場所の一覧を返す
function findProblems() {
  const TOLERANCE = 2; // 小数点の端数によるずれは無視する
  const root = document.documentElement;
  const viewport = root.clientWidth;
  const problems = [];
  if (root.scrollWidth - viewport > TOLERANCE) problems.push('横スクロールが出る');

  const isPage = (el) => !el || el === document.body || el === root;
  const hasFrame = (style) =>
    style.backgroundColor !== 'rgba(0, 0, 0, 0)' ||
    style.backgroundImage !== 'none' ||
    parseFloat(style.borderLeftWidth) > 0 ||
    parseFloat(style.borderRightWidth) > 0;

  // 中身が収まるべき範囲。背景の色や枠線がある一番近い箱と、画面の内側
  const check = (rects, parent, label) => {
    let left = 0;
    let right = viewport;
    let clipLeft = -Infinity;
    let clipRight = Infinity;
    let framed = false;
    for (let el = parent; !isPage(el); el = el.parentElement) {
      const style = getComputedStyle(el);
      const box = el.getBoundingClientRect();
      // overflowで切り取られる部分は、見えないので数えない
      if (style.overflowX !== 'visible') {
        clipLeft = Math.max(clipLeft, box.left);
        clipRight = Math.min(clipRight, box.right);
      }
      if (!framed && hasFrame(style)) {
        framed = true;
        left = Math.max(left, box.left);
        right = Math.min(right, box.right);
      }
    }
    const sticksOut = rects.some(
      (r) =>
        r.width > 0 &&
        r.height > 0 &&
        (Math.max(r.left, clipLeft) < left - TOLERANCE || Math.min(r.right, clipRight) > right + TOLERANCE),
    );
    if (sticksOut) problems.push(`${label}がはみ出す`);
  };

  const visible = (el) => el.checkVisibility({ visibilityProperty: true });
  for (const el of document.body.querySelectorAll('img, table, iframe, video, input, textarea, button')) {
    if (!visible(el)) continue;
    const src = el.getAttribute('src')?.split('/').pop();
    const label = el.tagName === 'IMG' ? `画像 ${src}` : el.tagName === 'TABLE' ? '表' : el.tagName.toLowerCase();
    check([el.getBoundingClientRect()], el.parentElement, label);
  }

  const texts = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  for (let node = texts.nextNode(); node; node = texts.nextNode()) {
    const text = node.textContent.trim();
    const parent = node.parentElement;
    if (!text || parent.closest('script, style') || !visible(parent)) continue;
    // 文末の空白は見えないので、測る範囲から外す
    const range = document.createRange();
    range.setStart(node, node.textContent.length - node.textContent.trimStart().length);
    range.setEnd(node, node.textContent.trimEnd().length);
    check([...range.getClientRects()], parent, `文章「${text.slice(0, 20)}」`);
  }
  return problems;
}

// 崩れている場所を「ページ | 内容 | 幅」ごとに数える
export async function checkLayout(browser, url, pages) {
  const found = new Map();
  const context = await browser.newContext();
  const page = await context.newPage();
  for (const name of pages) {
    await page.goto(`${url}/${name}`, { waitUntil: 'networkidle' });
    // 画面の外に隠しているメニューと、拡大表示は対象にしない
    await page.addStyleTag({ content: '.menu, #modal { display: none !important; }' });
    for (const width of WIDTHS) {
      await page.setViewportSize({ width, height: 800 });
      for (const problem of await page.evaluate(findProblems)) {
        add(found, `${name} | ${problem} | ${width}`);
      }
    }
  }
  await context.close();
  return found;
}

// 同じ内容は、幅をまとめて1行にする
export function groupWidths(keys) {
  const groups = new Map();
  for (const key of keys) {
    const [name, problem, width] = [...key.match(/^(.+?) \| (.+) \| (\d+)$/s)].slice(1);
    const title = `${name}: ${problem.replace(/\s+/g, ' ')}`;
    groups.set(title, [...(groups.get(title) ?? []), Number(width)]);
  }
  return [...groups].map(([title, widths]) => `${title}（幅${widths.sort((a, b) => a - b).join(', ')}px）`);
}
