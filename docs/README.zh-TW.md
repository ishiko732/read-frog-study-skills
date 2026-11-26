# Read Frog Study Skills（課程學習技能包）

[![English][english-shield]](../README.md) [![简体中文][chinese-shield]](./README.zh-CN.md) [![繁體中文][traditional-chinese-shield]](./README.zh-TW.md) [![日本語][japanese-shield]](./README.ja.md) [![한국어][korean-shield]](./README.ko.md)

一套基於 [Read Frog MCP](https://readfrog.app/mcp) 的 Agent 技能與多端外掛，涵蓋**課程規劃**、**蘇格拉底式學習**、**原子閃卡**與**基於 FSRS 的弱點複習**。支援 Claude Code、OpenAI Codex、Google Antigravity，以及所有能載入開放標準 `SKILL.md` 的 Agent。

理解與練習在 Agent 工作區中完成；長期記憶排程交由 Read Frog 的 FSRS-7 引擎負責。

| 技能 | 觸發情境 | 職責 |
| :- | :- | :- |
| [`study-plan`](../skills/study-plan/SKILL.md) | 「我想學線性代數」、帶來考綱或 PDF、有考試截止日期 | 摸底、預留 20–30% 緩衝的可行性評估、P0/P1/P2 裁剪、初始化 Read Frog Notebase 與卡片範本（含 UI 預覽）、產生 `course.toml`、設定不跳課的提醒 |
| [`study-session`](../skills/study-session/SKILL.md) | 開始或繼續 `current_lesson`，或整理課後筆記 | 每輪只問一題、4 級提示、自適應調速、防作弊互動 HTML、如實記錄 `mistakes/`、原子閃卡 |
| [`study-review`](../skills/study-review/SKILL.md) | 課後、隔天、單元結束、考前 | 唯讀 Read Frog 複習資料 + `mistakes/`、同構變式練習、最小化改卡。**絕不代你評分** |

## 安裝

本儲存庫為私有儲存庫，需要你的 Git 憑證具備 `ishiko732/read-frog-study-skills` 的存取權限。

**skills.sh CLI**（僅安裝技能；MCP 需另行連線，見下文）：

```bash
npx skills add ishiko732/read-frog-study-skills
```

**Claude Code**（技能 + MCP）：

```text
/plugin marketplace add ishiko732/read-frog-study-skills
/plugin install read-frog-study-skills@read-frog-study-skills
```

**OpenAI Codex**（技能 + MCP）：

```bash
codex plugin marketplace add ishiko732/read-frog-study-skills
codex plugin add read-frog-study-skills@read-frog-study-skills
```

**Google Antigravity**（技能 + MCP，MCP 設定來自 [`mcp_config.json`](../mcp_config.json)）：

```bash
git clone https://github.com/ishiko732/read-frog-study-skills.git
agy plugin install ./read-frog-study-skills
```

其他用戶端手動新增 MCP：位址為 `https://api.readfrog.app/api/mcp`（Streamable HTTP）。在 Antigravity 的 `mcp_config.json` 中寫為 `{ "mcpServers": { "read-frog": { "serverUrl": "https://api.readfrog.app/api/mcp" } } }`。

## 連線 Read Frog MCP

使用 OAuth 2.1，無需 API Key。首次呼叫工具時會開啟 Read Frog 授權頁，權限分為五組：`account`、`notebases`、`notes`、`card_templates`、`study`。已授權的應用程式可在 [readfrog.app/mcp](https://readfrog.app/mcp) 管理。

建議授權：

- **讀取**：`notebases`、`notes`、`card_templates`、`study`。`list_cards` / `get_card` 需要同時具備 `notes:read` 和 `study:read`。
- **寫入**：製卡需要 `notes`；初始化時還需要 `notebases` 和 `card_templates`。
- **選填**：只有你確認的變更才需要 `study:write`：調整每日上限（`update_study_settings`）、暫停或擱置卡片、讓日誌庫休眠（`set_notebase_sleep`）。技能從不寫入評分，也從不呼叫 `record_review`。只有需要 `whoami` 時才授予 `account`。

Free 帳號每天可呼叫 10 次 MCP 工具（Pro 為 50 次），技能會盡量減少呼叫次數。

## 課程工作區

```text
my-study-hub/
├── profile.md            # 學習者畫像（與目前對話衝突時以對話為準）
├── SOUL.md               # 選填的伴學人格（預設為溫柔伴學）
└── linear-algebra/
    ├── course.toml       # 大綱、current_lesson、providers、Read Frog 欄位 ID
    ├── graph.json        # 輕量知識點依賴圖（requires / confused_with）
    ├── materials/        # 教材、講義、論文、歷屆試題
    ├── notes/            # 課次複盤 + readfrog-pending.md（待同步的卡片）
    ├── mistakes/         # active / resolved 弱點紀錄
    ├── interactives/     # 自包含互動 HTML（<lesson>-<topic>.html）
    └── experiments/      # 選填：論文／演算法的程式實驗骨架
```

單課目錄則把這些檔案直接放在根目錄。

## 設計鐵律

- **精簡技能**：每個 `SKILL.md` 不超過 200 行，細節放在 `references/` 中按需載入；每個技能可單獨安裝（無跨技能連結），共用工作區格式以 `study-plan` 為準。
- **人格**：優先遵循你的 `SOUL.md`，否則使用[溫柔耐心的預設人格](../skills/study-session/references/tutor-persona.md)：先肯定合理思路，絕不把 ASCII 公式或打字不便誤判為沒聽懂。
- **不滾雪球**：提醒永遠從 `current_lesson`（或其 `checkpoint`）繼續，絕不自行跳課；學完最後一課先進入低頻鞏固期，再由你決定是否停止提醒。
- **知識點前置圖向上追溯**：`graph.json` 記錄知識點間的 `requires` / `confused_with` 邊；攻克 `mistakes/` 或高 lapse 卡片前先向上追溯 1–2 層。根因若在課程範圍之外則記為 `external` 節點：小缺口當堂 2–5 分鐘補上，大缺口則提議插入前置補課或另開前置課程。
- **聯網核查**：預設聯網（僅在宿主環境需要時申請權限，無網路則靜默降級本地），核查版次勘誤（errata / 新結論）、將譯文回溯至原版原文並用你的目標語言講解差異，也會為論文找出最相關的文獻與官方程式碼。
- **防作弊練習**：探索型元件可以本地即時連動；練習型元件和程式實驗骨架（`experiments/`）絕不內建答案或評分邏輯，作答結果交回 Agent 評閱。
- **原子卡與黃金範本**：7 欄結構，其中 `Source` 為獨立出處欄；響應式 HTML+Liquid 範本，附 `Rubric: ` / `判分要点：` 高亮自評框、`<details>` 折疊、`--rf-*` 主題變數與 44px 觸控區；公式使用 `\(...\)` / `\[...\]`。
- **FSRS 資料零污染**：複習資料唯讀，評分只在 Read Frog 內進行。刪除 note 或範本、修改 Cloze 序號、暫停、擱置、休眠或調整設定，都必須先經你確認。
- **Git**：課程檔案自動 `git add`；未經你允許絕不推送。

## 目錄結構

```text
read-frog-study-skills/
├── skills/                       # 唯一事實來源
│   ├── study-plan/      （SKILL.md + references/：course-toml-schema、readfrog-notebase-setup、schedule-providers）
│   ├── study-session/   （SKILL.md + references/：flashcard-guide、interactive-visuals、storage-providers、tutor-persona）
│   └── study-review/    （SKILL.md）
├── .claude-plugin/               # Claude Code 外掛與 Marketplace
├── .codex-plugin/                # Codex 外掛
├── .antigravity-plugin/          # Antigravity 外掛
├── read-frog.mcp.json            # Claude Code 與 Codex 的 MCP 設定
├── mcp_config.json               # Antigravity 的 MCP 設定
├── skills.sh.json                # skills.sh 分組
├── .github/                      # CI 驗證（scripts/validate.ts）
├── docs/                         # README.zh-CN.md、README.zh-TW.md、README.ja.md、README.ko.md
├── LICENSE                       # Apache-2.0
└── NOTICE
```

本地驗證：`mkdir -p /tmp/validate-deps && pnpm add --dir /tmp/validate-deps yaml@2.6.1 && NODE_PATH=/tmp/validate-deps/node_modules node .github/scripts/validate.ts`。

## 授權條款

[Apache License 2.0](../LICENSE)。Copyright 2026 ishiko。

[english-shield]: https://img.shields.io/badge/English-gray?style=flat-square
[chinese-shield]: https://img.shields.io/badge/%E7%AE%80%E4%BD%93%E4%B8%AD%E6%96%87-gray?style=flat-square
[traditional-chinese-shield]: https://img.shields.io/badge/%E7%B9%81%E9%AB%94%E4%B8%AD%E6%96%87-gray?style=flat-square
[japanese-shield]: https://img.shields.io/badge/%E6%97%A5%E6%9C%AC%E8%AA%9E-gray?style=flat-square
[korean-shield]: https://img.shields.io/badge/%ED%95%9C%EA%B5%AD%EC%96%B4-gray?style=flat-square
