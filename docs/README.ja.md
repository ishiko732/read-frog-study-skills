<div align="center">

<img src="../assets/icon.png" width="96" alt="Read Frog Study Skills" />

<h1>Read Frog Study Skills</h1>

<p>
  <a href="../LICENSE"><img src="https://img.shields.io/badge/License-Apache--2.0-08C?style=flat" alt="License: Apache-2.0" /></a>
  <a href="https://readfrog.app/mcp"><img src="https://img.shields.io/badge/MCP-Read%20Frog-08C?style=flat" alt="MCP: Read Frog" /></a>
  <img src="https://img.shields.io/badge/FSRS--7-Spaced%20Repetition-08C?style=flat" alt="FSRS-7" />
  <img src="https://img.shields.io/badge/Agent%20Skills-SKILL.md-08C?style=flat" alt="Agent Skills: SKILL.md" />
  <a href="https://m8ven.ai/mcp/ishiko732-read-frog-study-skills-censpx?s=readme"><img src="https://m8ven.ai/badge/mcp/ishiko732-read-frog-study-skills-censpx" alt="M8ven Score" /></a>
</p>

[![English][english-shield]](../README.md) [![简体中文][chinese-shield]](./README.zh-CN.md) [![繁體中文][traditional-chinese-shield]](./README.zh-TW.md) [![日本語][japanese-shield]](./README.ja.md) [![한국어][korean-shield]](./README.ko.md)

<h2>エージェントで本質を理解し、Read Frog で長く記憶する。</h2>

<p>
  <a href="https://readfrog.app/mcp">Read Frog MCP</a> を活用した、<strong>学習計画の設計</strong>・<strong>ソクラテス式対話学習</strong>・<strong>アトミックカード</strong>・<strong>FSRS ベースの弱点復習</strong>のためのエージェントスキル＆マルチホストプラグイン。<br />
  理解と演習はエージェントのワークスペースで行い、長期記憶のスケジューリングは Read Frog の FSRS-7 エンジンが担います。
</p>

<h3><a href="#インストール"><ins>インストール</ins></a> &nbsp;·&nbsp; <a href="#仕組み"><ins>仕組みを見る →</ins></a></h3>

</div>

<p align="center">
  <a href="#インストール"><kbd>Claude Code</kbd></a> &nbsp;
  <a href="#インストール"><kbd>OpenAI Codex</kbd></a> &nbsp;
  <a href="#インストール"><kbd>Google Antigravity</kbd></a> &nbsp;
  <a href="#インストール"><kbd>Cursor</kbd></a> &nbsp;
  <a href="#インストール"><kbd>Orca</kbd></a> &nbsp;
  <a href="#インストール"><kbd>skills.sh</kbd></a> &nbsp;
  <kbd>+ any SKILL.md agent</kbd>
</p>

https://github.com/user-attachments/assets/94f1dd86-7b57-43cd-9a43-a9493beac4b4

---

## 主な特徴

<table>
<tr>
<td width="50%" valign="top">

### 学習計画とトリアージ

目標や教材、1日の実質学習時間（4時間未満の持続的集中上限に基づくペース設計。ごく短時間で終わる1回完結トピックは対象外）をヒアリングし、20〜30% の復習バッファを見込んだ実現可能性チェックと `P0` / `P1` / `P2` トリアージ（PDF ページ範囲指定対応）を実行。デフォルトの Web 検索（オフライン時はローカルへ静かにフォールバック）で版ごとの正誤表確認、翻訳書の原書照合、関連論文・公式コードの特定まで行います。

</td>
<td width="50%" valign="top">

### ソクラテス式の伴走チューター

`SOUL.md` または[温かく忍耐強いデフォルト人格](../skills/study-session/references/tutor-persona.md)に従い、誤りを正す前に妥当な推論や自然な表現を具体的に肯定します。原則 1 ターン 1 問（学習済みグループの定着確認や対象を絞ったドリルに限りクローズドブックの一括チェックに対応）、4 段階ヒントを 1 段ずつ提示し、理解度に応じてペースを調整（実質学習時間が 1 日の目安に達した際は残りを次回に回すか確認）。学習間隔が 3 日を超えた場合は 2 分間のウォームアップから再開します。

</td>
</tr>
<tr>
<td width="50%" valign="top">

### カンニング防止インタラクティブ＆コード実験

知識タイプに応じてチャット内のインライン `<svg>` ウィジェット、または画像上ラベルカードと `?` 遮蔽セルフテストを備えた `interactives/` のゼロテキスト AI シーン（ブラウザで開く HTML）へ最適にルーティングし、語学・リスニング用途に限り教科ゲート付き音声を追加（実音声がある場合はブラウザで開く HTML でネイティブ `<audio>` を再生し、それ以外は `window.speechSynthesis` スピーカーボタンを使用）。演習用ウィジェットや `experiments/` のコード実験スケルトンには解答・ハッシュ・採点ロジックを一切埋め込まず、回答は必ずエージェントへ返して診断します。

</td>
<td width="50%" valign="top">

### 前提知識グラフの遡り診断

`graph.json` に `requires` と `confused_with` エッジを記録し、`mistakes/` や高 lapse カードを扱う前に 1〜2 階層上流へ遡って根本原因を特定します。シラバス外の不足は `external` ノードとして記録し、小さな欠落はその場で 2〜5 分補習、大きな欠落は前提レッスン追加や別コース開設を提案します。

</td>
</tr>
<tr>
<td width="50%" valign="top">

### アトミックカード＆クリーンな FSRS

独立した `Source` 列を含む 7 列構成、レスポンシブな HTML+Liquid ゴールデンテンプレート（`Rubric: ` / `判分要点：` 枠、`<details>`、`--rf-*` トークン、44px タップ領域）、`\(...\)` / `\[...\]` 数式を採用し、`image` 列がある場合はゼロテキストの元画像を `upload_media` でアップロードして `rf://media/<id>` の画像遮蔽（穴埋め、`clozes[].region`）に再利用可能。新規カードはデフォルトで候補リストを提示し、確認・取捨選択後に作成します（`course.toml` の `auto_create_notes` で自動作成への切り替えも可能）。復習データはデフォルトで読み取り専用（無断で `record_review` を呼ばず、明示的な依頼時のみカードごとに確認した評価を記録。HTML またはチャットで表面から復習し、全評価が指定済みなら一覧で確認）とし、削除や状態変更は必ず事前確認します。

</td>
<td width="50%" valign="top">

### 雪だるま防止リマインダー＆ローカルファースト

リマインダーは常に `current_lesson`（または `checkpoint`）から再開し、勝手に先へスキップしません。コースは `learning → consolidating → completed` の二段階完了モデルで進み、ローカルのファイルやサブディレクトリは初回書き込み時にオンデマンドで作成して `git add`（無断プッシュ厳禁）、オフライン時は承認済みの未同期カードを `notes/readfrog-pending.md` へ退避します。

</td>
</tr>
</table>

---

## 仕組み

各スキルの `SKILL.md` は 200 行以内に保ち、詳細は `references/` からオンデマンドで読み込みます。スキル間リンクを持たず単体でインストールでき、共通のプレーンファイル形式で状態を共有します。

| スキル | 利用シーン | 主な役割 |
| :- | :- | :- |
| [`study-plan`](../skills/study-plan/SKILL.md) | 「JLPT N2 の対策をしたい」「線形代数を学びたい」、シラバスや PDF の持ち込み、試験日の設定 | ヒアリング + 1日の実質学習時間設計（`< 4h` 集中上限）、20〜30% のバッファを見込んだ実現可能性チェック、`P0`/`P1`/`P2` トリアージ、Read Frog Notebase とカードテンプレートのセットアップ（UI プレビュー付き）、`course.toml` 生成、レッスンを飛ばさないリマインダー設定 |
| [`study-session`](../skills/study-session/SKILL.md) | `current_lesson` の開始・再開、授業後ノートの整理 | 原則 1 ターン 1 問（学習済みグループのクローズドブック一括ドリル対応）、4 段階ヒント、適応的なペース調整 + 1日の実質学習時間到達時の繰り越し確認、マルチモーダルなカンニング防止 HTML（インライン `<svg>`、ブラウザで開くゼロテキストシーン遮蔽＆教科ゲート付き音声）、概念的な `mistakes/` の記録、確認済みアトミックカード生成（任意の `auto_create_notes`、ゼロテキスト画像の遮蔽カード再利用対応） |
| [`study-review`](../skills/study-review/SKILL.md) | 授業後、翌日、単元末、試験前、明示的なカード評価依頼時 | Read Frog の読み取り専用 HTML 診断 + `mistakes/`、同型問題のドリル、最小限のカード修正、明示的依頼時のインタラクティブ復習＆確認済み評価の記録（**無断での自動採点は厳禁**） |

---

## インストール

**skills.sh CLI**（スキルのみ。MCP サーバーは別途接続してください。手順は下記参照）：

```bash
npx skills add ishiko732/read-frog-study-skills
```

**Claude Code**（スキル + MCP）：

```text
/plugin marketplace add ishiko732/read-frog-study-skills
/plugin install read-frog-study-skills@read-frog-study-skills
```

**OpenAI Codex**（スキル + MCP）：

```bash
codex plugin marketplace add ishiko732/read-frog-study-skills
codex plugin add read-frog-study-skills@read-frog-study-skills
```

**Google Antigravity**（スキル + [`mcp_config.json`](../mcp_config.json) による MCP）：

```bash
git clone --depth 1 https://github.com/ishiko732/read-frog-study-skills.git
agy plugin install ./read-frog-study-skills
```

**Cursor**（スキル + [`read-frog.mcp.json`](../read-frog.mcp.json) による MCP）：

```bash
git clone --depth 1 https://github.com/ishiko732/read-frog-study-skills.git ~/.cursor/plugins/local/read-frog-study-skills
```

その他のクライアントで手動設定する場合の MCP エンドポイントは `https://api.readfrog.app/api/mcp`（Streamable HTTP）です。Antigravity の `mcp_config.json` では `{ "mcpServers": { "read-frog": { "serverUrl": "https://api.readfrog.app/api/mcp" } } }` と記述します。

---

## Read Frog MCP のセットアップ

API キー不要の OAuth 2.1 を使用します。初回ツール呼び出し時に Read Frog の同意画面が開き、`account`、`notebases`、`notes`、`card_templates`、`study` の 5 つの権限グループを選択できます。付与済み権限は [readfrog.app/mcp](https://readfrog.app/mcp) で管理できます。

推奨される権限：

- **読み取り**：`notebases`、`notes`、`card_templates`、`study`。`list_cards` / `get_card` には `notes:read` と `study:read` の両方が必要です。
- **書き込み**：フラッシュカード作成に `notes`、初期セットアップ時に `notebases` と `card_templates` が必要です。
- **任意**：`study:write` は、明示的に依頼・確認した操作（インタラクティブ復習後にカードごと確認した FSRS 評価の送信・取り消し `record_review` / `undo_review`、1日の上限変更 `update_study_settings`、カードのサスペンド・埋没、ログ用 Notebase のスリープ設定 `set_notebase_sleep`）を行う場合のみ必要です。無断で評価を送信することは決してありません。`whoami` を使う場合のみ `account` を許可してください。

Free アカウントでは MCP ツール呼び出しが 1日 10 回まで（Pro は 50 回）に制限されているため、スキルは呼び出し回数を最小限に抑えます。

---

## 学習ワークスペース

```text
my-study-hub/
├── profile.md            # 共有の学習者プロフィール（現在の会話と競合する場合は会話を優先）
├── SOUL.md               # 任意のチューター人格（デフォルト：穏やかな伴走者）
├── jlpt-n2/              # 語学コース（文法・語彙・読解・リスニング）
│   ├── course.toml       # シラバス、current_lesson、providers、Read Frog フィールド ID
│   ├── materials/        # 教科書、文法ノート、過去問音声・PDF（初回ファイル配置時に作成）
│   ├── notes/            # 各回の振り返り + readfrog-pending.md（初回書き込み時に作成）
│   ├── mistakes/         # active / resolved の概念的弱点ログ（初回記録時に作成）
│   ├── graph.json        # 概念依存グラフ（requires / confused_with；初回書き込み時に作成）
│   └── interactives/     # 自己完結型インタラクティブ HTML（<lesson>-<topic>.html, assets/；初回書き込み時に作成）
└── linear-algebra/       # 理系・STEM コース（同じオンデマンド構成 + 任意の experiments/ コード実験）
    ├── course.toml
    └── experiments/      # 任意：論文・アルゴリズムのコード実験スケルトン（初回実験時に作成）
```

単一コースのフォルダーでは、同じファイルをルート直下に配置します。

---

## リポジトリ構成とローカル検証

```text
read-frog-study-skills/
├── skills/                       # 単一の信頼できる情報源（Single Source of Truth）
│   ├── study-plan/      （SKILL.md + references/：course-toml-schema, readfrog-notebase-setup, schedule-providers）
│   ├── study-session/   （SKILL.md + references/：flashcard-guide, interactive-visuals, storage-providers, tutor-persona, ux-guidelines）
│   └── study-review/    （SKILL.md）
├── .claude-plugin/               # Claude Code プラグイン + Marketplace
├── .codex-plugin/                # Codex プラグイン
├── .antigravity-plugin/          # Antigravity プラグイン
├── .cursor-plugin/               # Cursor プラグイン
├── read-frog.mcp.json            # Claude Code・Codex・Cursor 用 MCP 設定
├── mcp_config.json               # Antigravity 用 MCP 設定
├── skills.sh.json                # skills.sh グルーピング
├── .github/                      # CI 検証（scripts/validate.ts）
├── docs/                         # README.zh-CN.md, README.zh-TW.md, README.ja.md, README.ko.md
├── LICENSE                       # Apache-2.0
└── NOTICE
```

ローカル検証（`pnpm` と Node 26 が必要）：

```bash
mkdir -p /tmp/validate-deps && pnpm add --dir /tmp/validate-deps yaml@2.6.1 && NODE_PATH=/tmp/validate-deps/node_modules node .github/scripts/validate.ts
```

---

## ライセンス

[Apache License 2.0](../LICENSE)。Copyright 2026 ishiko。

[english-shield]: https://img.shields.io/badge/English-gray?style=flat-square
[chinese-shield]: https://img.shields.io/badge/%E7%AE%80%E4%BD%93%E4%B8%AD%E6%96%87-gray?style=flat-square
[traditional-chinese-shield]: https://img.shields.io/badge/%E7%B9%81%E9%AB%94%E4%B8%AD%E6%96%87-gray?style=flat-square
[japanese-shield]: https://img.shields.io/badge/%E6%97%A5%E6%9C%AC%E8%AA%9E-gray?style=flat-square
[korean-shield]: https://img.shields.io/badge/%ED%95%9C%EA%B5%AD%EC%96%B4-gray?style=flat-square
