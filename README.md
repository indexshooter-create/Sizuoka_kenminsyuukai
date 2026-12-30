# 静岡ケンミン集会Webサイト

## GitHub Pagesについて

このサイトは、GitHubの無料Web公開機能「GitHub Pages」で公開。

- 公開サイト: https://indexshooter-create.github.io/Sizuoka_kenminsyuukai/
- `main`ブランチが更新されると、自動でサイトに反映（数十秒〜数分）。FTPなどでのアップロードは不要。
- トップページは`index.html`。

### サイトに公開されないファイル

| 対象 | 例 | 理由 |
|---|---|---|
| `.`や`_`で始まるファイル・フォルダ | `.gitignore`、`.github/`、`_config.yml` | GitHub Pagesの標準で除外 |
| `_config.yml`の`exclude`に書いたもの | `README.md`、`AGENTS.md`、`tests/`、`package.json` | 設定で除外 |

- サイトで見せないファイルを追加したら、`_config.yml`の`exclude`にも追加。
- `.nojekyll`は追加しない（上の除外が効かなくなる）。
- 除外しても、GitHubのリポジトリでは誰でも閲覧可能。

### 注意

- `main`に入れた内容は即公開される。作業は別ブランチで行い、完成後に`main`へマージ。
- リポジトリは公開されているため、パスワードや個人情報は入れない。

