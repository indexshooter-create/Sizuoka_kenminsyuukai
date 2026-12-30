// 撮影した画面を比較して、違いがあれば画像を出力する
import fs from 'node:fs';
import path from 'node:path';
import pixelmatch from 'pixelmatch';
import { PNG } from 'pngjs';

function pad(png, width, height) {
  const out = new PNG({ width, height });
  PNG.bitblt(png, out, 0, 0, png.width, png.height, 0, 0);
  return out;
}

export function compareShots(base, head, outDir) {
  const changed = [];
  for (const [key, headShot] of head) {
    const baseShot = base.get(key);
    if (!baseShot) {
      changed.push(`${key}（新しいページ）`);
      continue;
    }
    const a = PNG.sync.read(baseShot);
    const b = PNG.sync.read(headShot);
    const width = Math.max(a.width, b.width);
    const height = Math.max(a.height, b.height);
    const [pa, pb] = [pad(a, width, height), pad(b, width, height)];
    const diff = new PNG({ width, height });
    const pixels = pixelmatch(pa.data, pb.data, diff.data, width, height, { threshold: 0.1 });
    if (pixels === 0 && a.width === b.width && a.height === b.height) continue;
    changed.push(`${key}（${pixels}px、高さ ${a.height} → ${b.height}）`);
    const stem = path.join(outDir, key.replace('.html@', '_'));
    fs.writeFileSync(`${stem}_base.png`, baseShot);
    fs.writeFileSync(`${stem}_head.png`, headShot);
    fs.writeFileSync(`${stem}_diff.png`, PNG.sync.write(diff));
  }
  for (const key of base.keys()) {
    if (!head.has(key)) changed.push(`${key}（削除されたページ）`);
  }
  return changed;
}
