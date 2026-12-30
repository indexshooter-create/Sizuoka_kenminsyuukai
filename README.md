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

