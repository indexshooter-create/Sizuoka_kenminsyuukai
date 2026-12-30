# 静岡ケンミン集会Webサイト

## Git操作について

図は、READMEを追加したプルリクエスト（#2）を例にしたもの。

### ブランチ

作業の流れを分ける機能。`main`に影響を与えずに、別の場所で編集可能。

```mermaid
%%{init: {"gitGraph": {"mainBranchName": "今までのコード：main"}}}%%
gitGraph
    commit id: "これまでの更新"
    branch "今までのコード+README：test/readme"
    commit id: "READMEを追加"
    checkout "今までのコード：main"
    commit id: "mainは影響なし"
```

### コミット

変更内容を、メッセージを付けて手元のPCに記録する操作。

```mermaid
flowchart LR
    A["README.mdを作成"] -->|"git add README.md"| B["ステージ"]
    B -->|"git commit -m 'テスト：空のREADMEを追加。'"| C["ローカルの<br>test/readme"]
```

### プッシュ

手元のPCのコミットを、GitHubに送る操作。

```mermaid
flowchart LR
    A["手元のPCの<br>test/readme"] -->|"git push -u origin test/readme"| B["GitHubの<br>test/readme"]
```

### マージ

別のブランチの変更を、今のブランチに取り込む操作。

```mermaid
gitGraph
    commit id: "これまでの更新"
    branch test/readme
    commit id: "READMEを追加"
    checkout main
    merge test/readme id: "PR #2 をマージ" tag: "今までのコード+README"
```

### フェッチ

GitHubと進度を合わせるために、最新の履歴を取得する操作。作業中のファイルは変化なし。

```mermaid
%%{init: {"gitGraph": {"mainBranchName": "手元のmain"}}}%%
gitGraph
    commit id: "これまでの更新"
    branch "GitHubのmain(origin/main)"
    commit id: "READMEを追加" tag: "fetchで更新をダウンロード"
```

### プル

GitHubの最新の内容を取得して、今のブランチに取り込む操作。基本はフェッチ＋マージ。

```mermaid
%%{init: {"gitGraph": {"mainBranchName": "手元のmain"}}}%%
gitGraph
    commit id: "これまでの更新"
    branch "GitHubのmain(origin/main)"
    commit id: "READMEを追加" tag: "fetchで更新をダウンロード"
    checkout "手元のmain"
    merge "GitHubのmain(origin/main)" id: "READMEを反映" tag: "pullで更新をインストール"
```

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

