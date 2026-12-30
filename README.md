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

