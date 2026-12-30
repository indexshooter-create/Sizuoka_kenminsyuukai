# 静岡ケンミン集会Webサイト

## GitとGitHubの使い方

Wikiを参照。

- [Gitの操作](https://github.com/indexshooter-create/Sizuoka_kenminsyuukai/wiki/Git%E3%81%AE%E6%93%8D%E4%BD%9C): ブランチ、コミット、プッシュ、マージ、フェッチ、プル
- [GitHubの使い方](https://github.com/indexshooter-create/Sizuoka_kenminsyuukai/wiki/GitHub%E3%81%AE%E4%BD%BF%E3%81%84%E6%96%B9): イシュー、プルリクエストとテンプレート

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

