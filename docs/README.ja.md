# Read Frog Study Skills

[![English][english-shield]](../README.md) [![简体中文][chinese-shield]](./README.zh-CN.md) [![繁體中文][traditional-chinese-shield]](./README.zh-TW.md) [![日本語][japanese-shield]](./README.ja.md) [![한국어][korean-shield]](./README.ko.md)

[Read Frog MCP](https://readfrog.app/mcp) を活用した、**学習計画の設計**、**ソクラテス式対話学習**、**アトミックなフラッシュカード作成**、および **FSRS ベースの弱点復習**を行うためのエージェントスキル＆マルチホストプラグインです。Claude Code、OpenAI Codex、Google Antigravity をはじめ、オープン標準の `SKILL.md` を読み込めるあらゆるエージェントで動作します。

理解と演習はエージェントのワークスペースで行い、長期記憶のスケジューリングは Read Frog の FSRS-7 エンジンが担います。

| スキル | 利用シーン | 主な役割 |
| :- | :- | :- |
| [`study-plan`](../skills/study-plan/SKILL.md) | 「線形代数を学びたい」、シラバスや PDF の持ち込み、試験日の設定 | ヒアリング、20〜30% のバッファを見込んだ実現可能性チェック、P0/P1/P2 トリアージ、Read Frog Notebase とカードテンプレートのセットアップ（UI プレビュー付き）、`course.toml` 生成、レッスンを飛ばさないリマインダー設定 |
| [`study-session`](../skills/study-session/SKILL.md) | `current_lesson` の開始・再開、授業後ノートの整理 | 1ターン1問の原則、4段階ヒント、適応的なペース調整、カンニング防止のインタラクティブ HTML、`mistakes/` への正直な記録、アトミックカード生成 |
| [`study-review`](../skills/study-review/SKILL.md) | 授業後、翌日、単元末、試験前 | Read Frog の読み取り専用診断 + `mistakes/`、同型問題のドリル、最小限のカード修正。**あなたの代わりに採点することは決してありません** |

## インストール

本リポジトリはプライベートリポジトリです。`ishiko732/read-frog-study-skills` へのアクセス権を持つ Git 認証情報が必要です。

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
git clone https://github.com/ishiko732/read-frog-study-skills.git
agy plugin install ./read-frog-study-skills
```

その他のクライアントで手動設定する場合の MCP エンドポイントは `https://api.readfrog.app/api/mcp`（Streamable HTTP）です。Antigravity の `mcp_config.json` では `{ "mcpServers": { "read-frog": { "serverUrl": "https://api.readfrog.app/api/mcp" } } }` と記述します。

## Read Frog MCP のセットアップ

API キー不要の OAuth 2.1 を使用します。初回ツール呼び出し時に Read Frog の同意画面が開き、`account`、`notebases`、`notes`、`card_templates`、`study` の 5 つの権限グループを選択できます。付与済み権限は [readfrog.app/mcp](https://readfrog.app/mcp) で管理できます。

推奨される権限：

- **読み取り**：`notebases`、`notes`、`card_templates`、`study`。`list_cards` / `get_card` には `notes:read` と `study:read` の両方が必要です。
- **書き込み**：フラッシュカード作成に `notes`、初期セットアップ時に `notebases` と `card_templates` が必要です。
- **任意**：`study:write` は、確認済みの変更（1日の上限変更 `update_study_settings`、カードのサスペンド・埋没、ログ用 Notebase のスリープ設定 `set_notebase_sleep`）を行う場合のみ必要です。スキルは評価を書き込まず、`record_review` を決して呼び出しません。`whoami` を使う場合のみ `account` を許可してください。

Free アカウントでは MCP ツール呼び出しが 1日 10 回まで（Pro は 50 回）に制限されているため、スキルは呼び出し回数を最小限に抑えます。

## 学習ワークスペース

```text
my-study-hub/
├── profile.md            # 学習者プロフィール（現在の会話と競合する場合は会話を優先）
├── SOUL.md               # 任意のチューター人格（デフォルト：穏やかな伴走者）
└── linear-algebra/
    ├── course.toml       # シラバス、current_lesson、providers、Read Frog フィールド ID
    ├── graph.json        # 軽量な概念依存グラフ（requires / confused_with）
    ├── materials/        # 教科書、スライド、論文、過去問
    ├── notes/            # 各回の振り返り + readfrog-pending.md（同期待ちカード）
    ├── mistakes/         # active / resolved の弱点ログ
    ├── interactives/     # 自己完結型インタラクティブ HTML（<lesson>-<topic>.html）
    └── experiments/      # 任意：論文・アルゴリズムのコード実験スケルトン
```

単一コースのフォルダーでは、同じファイルをルート直下に配置します。

## ガードレール

- **スリムなスキル設計**：各 `SKILL.md` は 200 行以内に収め、詳細は `references/` からオンデマンドで読み込みます。各スキルは単体でインストールでき（スキル間リンクなし）、共有ワークスペースの形式は `study-plan` が定義します。
- **人格**：`SOUL.md` があればそれに従い、なければ[温かく忍耐強いデフォルト人格](../skills/study-session/references/tutor-persona.md)を用います。妥当な推論をまず肯定し、ASCII 数式や入力の手間を「理解不足」と誤認しません。
- **雪だるま式に遅らせない**：リマインダーは常に `current_lesson`（またはその `checkpoint`）から再開し、勝手に先のレッスンへスキップしません。最後のレッスン後は低頻度の定着フェーズに移り、リマインダーを止めるかどうかはあなたが決めます。
- **前提知識グラフによる遡り診断**：`graph.json` に概念間の `requires` / `confused_with` エッジを記録し、`mistakes/` や高 lapse カードに取り組む前に 1〜2 階層上の前提ノードを確認します。根本原因がシラバス外にあれば `external` ノードとして追加し、小さな欠落はその場で 2〜5 分の補習、大きな欠落は前提レッスンの挿入か別コースの開設を提案します。
- **Web による確認**：デフォルトで Web 検索を行い（ホストが承認を求める場合のみ許可を申請し、オフライン時は静かにローカルへフォールバック）、版の正誤表（errata・新知見）の確認、翻訳教材の原書原文への遡及（差異は学習言語で解説）、論文の関連研究と公式コードの探索を行います。
- **カンニング防止の演習**：探索型ウィジェットはローカルで即時連動しますが、演習型ウィジェットとコード実験スケルトン（`experiments/`）には解答や採点ロジックを埋め込まず、回答はエージェントに返して評価します。
- **アトミックカード＆ゴールデンテンプレート**：独立した `Source` 列を含む 7 列構成。`Rubric: ` / `判分要点：` の自己採点ハイライト枠、`<details>` 折りたたみ、`--rf-*` テーマ変数、44px タップ領域を備えたレスポンシブ HTML+Liquid テンプレートを採用し、数式には `\(...\)` / `\[...\]` を使用します。
- **FSRS データの保護**：復習データは読み取り専用とし、評価は Read Frog 内でのみ行います。ノートやテンプレートの削除、Cloze 番号の変更、サスペンド、埋没（bury）、スリープ、設定変更はすべて事前の確認が必須です。
- **Git**：コースファイルは `git add` でステージングし、ユーザーの許可なくプッシュすることはありません。

## リポジトリ構成

```text
read-frog-study-skills/
├── skills/                       # 単一の信頼できる情報源（Single Source of Truth）
│   ├── study-plan/      （SKILL.md + references/：course-toml-schema, readfrog-notebase-setup, schedule-providers）
│   ├── study-session/   （SKILL.md + references/：flashcard-guide, interactive-visuals, storage-providers, tutor-persona）
│   └── study-review/    （SKILL.md）
├── .claude-plugin/               # Claude Code プラグイン + Marketplace
├── .codex-plugin/                # Codex プラグイン
├── .antigravity-plugin/          # Antigravity プラグイン
├── read-frog.mcp.json            # Claude Code・Codex 用 MCP 設定
├── mcp_config.json               # Antigravity 用 MCP 設定
├── skills.sh.json                # skills.sh グルーピング
├── .github/                      # CI 検証（scripts/validate.ts）
├── docs/                         # README.zh-CN.md, README.zh-TW.md, README.ja.md, README.ko.md
├── LICENSE                       # Apache-2.0
└── NOTICE
```

ローカル検証：`mkdir -p /tmp/validate-deps && pnpm add --dir /tmp/validate-deps yaml@2.6.1 && NODE_PATH=/tmp/validate-deps/node_modules node .github/scripts/validate.ts`。

## ライセンス

[Apache License 2.0](../LICENSE)。Copyright 2026 ishiko。

[english-shield]: https://img.shields.io/badge/English-gray?style=flat-square
[chinese-shield]: https://img.shields.io/badge/%E7%AE%80%E4%BD%93%E4%B8%AD%E6%96%87-gray?style=flat-square
[traditional-chinese-shield]: https://img.shields.io/badge/%E7%B9%81%E9%AB%94%E4%B8%AD%E6%96%87-gray?style=flat-square
[japanese-shield]: https://img.shields.io/badge/%E6%97%A5%E6%9C%AC%E8%AA%9E-gray?style=flat-square
[korean-shield]: https://img.shields.io/badge/%ED%95%9C%EA%B5%AD%EC%96%B4-gray?style=flat-square
