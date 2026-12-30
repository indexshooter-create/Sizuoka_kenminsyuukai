# AI向けの説明

静岡ケンミン集会のWebサイト。

## 公開の仕組み

- **`main`ブランチの内容は、GitHub Pagesでそのまま公開される。**
- 公開サイト: https://indexshooter-create.github.io/Sizuoka_kenminsyuukai/
- `main`が更新されると、数十秒〜数分で反映される。
- ページは、公開するときにGitHub PagesのJekyllが組み立てる。手元でのビルドは不要。

### `_config.yml`

GitHub Pagesの設定ファイル。`exclude`に書いたファイルは、サイトに公開されない。

- サイトで見せないファイルを追加したら、`exclude`にも追加する。
- 除外しても、GitHubのリポジトリでは誰でも読める。
- `.nojekyll`は追加しない（`_config.yml`の設定が効かなくなる）。

## ファイル構成

| HTML | ページ |
|---|---|
| `index.html` | トップ |
| `about.html` | イベント概要 |
| `activities.html` | 活動記録 |
| `join.html` | 参加方法 |
| `staff.html` | スタッフ紹介 |
| `message.html` | 主催より |
| `contact.html` | お問い合わせ |

`gaiyou.html`などの古い名前のファイルは、新しいページへ転送するだけのページ。古いURLのために残す。

### 共通部分

ヘッダー、メニュー、フッターは`_includes`のファイルにまとめている。直すときは、そのファイルだけを直す。

| ファイル | 中身 |
|---|---|
| `_includes/header.html` | ヘッダー |
| `_includes/menu.html` | メニューとハンバーガーボタン |
| `_includes/footer.html` | フッター |

- 各ページは、`{% include header.html %}`のように読み込む。先頭の`---`の2行は消さない（消すと組み立てられない）。
- HTMLファイルを直接開くと、共通部分は表示されない。表示を見るときは`npm run preview`で組み立て、`_site`のファイルを開く。
- 手元の組み立てで使えるのは`include`だけ。ほかのJekyllの書き方を使うときは`tests/build.mjs`も直す。

### CSS

各ページは、`css/common.css`と、ページ名と同じ名前のCSSを読み込む。

- `common.css`: 複数のページで使う指定（全体、ヘッダー、メニュー、フッター、表）
- `about.css`などのページ名のCSS: そのページだけの指定

画面の幅で大きさだけを変えるときは、`clamp(最小, 可変値, 最大)`を使う。並び方などの形を変えるときは`@media`を使う。

## 作業の進め方

- `main`に直接pushしない。ブランチを切って、プルリクエストを作る。
- マージは人が行う。AIはマージしない。
- 表示を変えたら、PCとスマホの両方の幅で確認する。
- 変更を行ったら、変更元のブランチと比べてデグレードが発生していないかを確認する。確認には[公開前チェック](#公開前チェック)を使い、比較先は変更元のブランチにする。
- 見た目が変わった場合は、プルリクエストに変更前と変更後のスクリーンショットを比較する表を入れる（[比較表の作り方](#比較表の作り方)）。
- コミットメッセージは日本語で書く。
- プルリクエストは「目的・変更内容・設計者チェック」で書く（[テンプレート](https://github.com/indexshooter-create/Sizuoka_kenminsyuukai/wiki/Pull-Request%E3%81%AE%E3%83%86%E3%83%B3%E3%83%97%E3%83%AC%E3%83%BC%E3%83%88)）。
- イシューは「問題（目的）・解決方法」で書く（[テンプレート](https://github.com/indexshooter-create/Sizuoka_kenminsyuukai/wiki/Issue%E3%81%AE%E3%83%86%E3%83%B3%E3%83%97%E3%83%AC%E3%83%BC%E3%83%88)）。

## 公開前チェック

プルリクエストを作ると、GitHub Actionsが向き先のブランチと比較して確認する（`.github/workflows/check.yml`、`tests/`）。

- **失敗になる:** 向き先よりエラーが増えた。レイアウトの崩れが増えた。ハンバーガーメニューや画像の拡大表示が動かない。転送ページから移動しない。
- **レイアウトの崩れ:** 幅360px〜1920pxで、画像、表、文章が画面や背景の箱（色や枠線がある箱）からはみ出していないか、横スクロールが出ないかを調べる（`tests/layout.mjs`）。左右の釣り合いや重なりは調べないので、画像を人が確認する。
- **ページの名前を変えるとき:** 古い名前で転送ページを残すと、変更前の同じページと比較する。
- **失敗にならない:** 見た目の違い。実行結果の`report`にある画像を人が確認する。

手元で実行する場合:

```sh
npm ci
npx playwright install chromium
git worktree add ../base origin/main
node tests/check.mjs ../base . report
```

### 比較表の作り方

画像は`report`の`*_base.png`（変更前）と`*_head.png`（変更後）を使う。プルリクエストの本文を`report/body.md`に書き、表を入れる。

```md
| ページ・画面幅 | 変更前 | 変更後 |
|---|---|---|
| about 402px | ![変更前](./about_402_base.png) | ![変更後](./about_402_head.png) |
```

`--attach`で画像をアップロードする（新規作成の場合は`gh pr create`で同じ指定をする）。

```sh
gh pr edit <番号> --body-file report/body.md --attach report/about_402_base.png --attach report/about_402_head.png
```

## 入れてはいけない情報

公開リポジトリのため、パスワードや個人情報は入れない。

## GitHub Pagesの禁止事項

次の使い方や内容につながる変更はしない。

- オンラインビジネスやeコマースサイトの運営
- 商取引の円滑化や、商用SaaSの提供を主な目的とする使い方
- パスワードやクレジットカード番号などの機密情報のやりとり
- 一獲千金を狙った計画
- わいせつなコンテンツ
- 暴力的・脅迫的なコンテンツや活動

GitHub利用規約も適用される。詳細: [GitHub Pagesの制限](https://docs.github.com/ja/pages/getting-started-with-github-pages/github-pages-limits)
