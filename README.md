# 静岡ケンミン集会Webサイト

## GitとGitHubの使い方

Wikiを参照。

- [Gitの操作](https://github.com/indexshooter-create/Sizuoka_kenminsyuukai/wiki/Git%E3%81%AE%E6%93%8D%E4%BD%9C): ブランチ、コミット、プッシュ、マージ、フェッチ、プル

## GitHubについて

### イシューについて

不具合、要望、やることなどを書いて、相談・管理する場所。

テンプレート: [Issueのテンプレート](https://github.com/indexshooter-create/Sizuoka_kenminsyuukai/wiki/Issue%E3%81%AE%E3%83%86%E3%83%B3%E3%83%97%E3%83%AC%E3%83%BC%E3%83%88)

```mermaid
flowchart LR
    A["READMEがないと<br>気づく"] --> B["イシュー作成<br>「READMEを追加したい」"]
    B --> C["コメントで<br>書く内容を相談"]
    C --> D["担当者が<br>README.mdを追加"]
    D --> E["イシューを閉じる"]
```

### プルリクエストについて

ブランチの変更を`main`に取り込んでもらうための依頼。マージ前に内容を確認可能。

テンプレート: [Pull-Requestのテンプレート](https://github.com/indexshooter-create/Sizuoka_kenminsyuukai/wiki/Pull-Request%E3%81%AE%E3%83%86%E3%83%B3%E3%83%97%E3%83%AC%E3%83%BC%E3%83%88)

```mermaid
sequenceDiagram
    participant W as 作業する人
    participant G as GitHub
    participant R as 確認する人
    W->>G: test/readmeをプッシュ
    W->>G: PR「テスト：空のREADMEを追加。」を作成
    R->>G: 追加されたREADME.mdを確認
    opt 修正が必要な場合
        R->>G: コメントで指摘
        W->>G: 修正してプッシュ
    end
    R->>G: mainにマージ
    Note over G: サイトを自動で再デプロイ
```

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

