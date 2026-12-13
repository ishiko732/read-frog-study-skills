<div align="center">

<img src="../assets/icon.png" width="96" alt="Read Frog Study Skills" />

<h1>Read Frog Study Skills（課程學習技能包）</h1>

<p>
  <a href="../LICENSE"><img src="https://img.shields.io/badge/License-Apache--2.0-08C?style=flat" alt="License: Apache-2.0" /></a>
  <a href="https://readfrog.app/mcp"><img src="https://img.shields.io/badge/MCP-Read%20Frog-08C?style=flat" alt="MCP: Read Frog" /></a>
  <img src="https://img.shields.io/badge/FSRS--7-Spaced%20Repetition-08C?style=flat" alt="FSRS-7" />
  <img src="https://img.shields.io/badge/Agent%20Skills-SKILL.md-08C?style=flat" alt="Agent Skills: SKILL.md" />
  <a href="https://m8ven.ai/mcp/ishiko732-read-frog-study-skills-censpx?s=readme"><img src="https://m8ven.ai/badge/mcp/ishiko732-read-frog-study-skills-censpx" alt="M8ven Score" /></a>
</p>

[![English][english-shield]](../README.md) [![简体中文][chinese-shield]](./README.zh-CN.md) [![繁體中文][traditional-chinese-shield]](./README.zh-TW.md) [![日本語][japanese-shield]](./README.ja.md) [![한국어][korean-shield]](./README.ko.md)

<h2>在 Agent 中深度學懂，在 Read Frog 中長久記住。</h2>

<p>
  基於 <a href="https://readfrog.app/mcp">Read Frog MCP</a> 的 Agent 技能與多端外掛，涵蓋<strong>課程規劃</strong>、<strong>蘇格拉底式學習</strong>、<strong>原子閃卡</strong>與<strong>FSRS 弱點複習</strong>。<br />
  理解與練習在 Agent 工作區中完成；長期記憶排程交由 Read Frog 的 FSRS-7 引擎負責。
</p>

<h3><a href="#安裝"><ins>立即安裝</ins></a> &nbsp;·&nbsp; <a href="#運作原理"><ins>運作原理 →</ins></a></h3>

</div>

<p align="center">
  <a href="#安裝"><kbd>Claude Code</kbd></a> &nbsp;
  <a href="#安裝"><kbd>OpenAI Codex</kbd></a> &nbsp;
  <a href="#安裝"><kbd>Google Antigravity</kbd></a> &nbsp;
  <a href="#安裝"><kbd>Cursor</kbd></a> &nbsp;
  <a href="#安裝"><kbd>Orca</kbd></a> &nbsp;
  <a href="#安裝"><kbd>skills.sh</kbd></a> &nbsp;
  <kbd>+ any SKILL.md agent</kbd>
</p>

https://github.com/user-attachments/assets/e4fdc128-f938-4d7f-be1c-51ad711b209c

---

## 核心特色

<table>
<tr>
<td width="50%" valign="top">

### 課程規劃與優先級裁剪

圍繞學習目標、教材與每日有效學習時長（遵循少於 4 小時的專注上限，內容極少的單課直接豁免）進行摸底，預留 20–30% 複習緩衝評估時間可行性，並將大綱裁剪為 `P0` / `P1` / `P2`（含 PDF 頁碼範圍）。預設啟用聯網核查（離線時靜默降級本地），核對版次勘誤、將譯文回溯至原版原文，並檢索論文相關文獻與官方程式碼。

</td>
<td width="50%" valign="top">

### 蘇格拉底式伴學

優先遵循你的 `SOUL.md`，否則採用[溫柔耐心的預設人格](../skills/study-session/references/tutor-persona.md)，先具體肯定合理思路再修正。預設每輪僅問一題（僅於鞏固已教分組或定向專項訓練時允許閉卷批次練習），4 級提示逐級展開，依掌握度自適應調速，並在有效學習時長達到當日預算時主動詢問是否將後續內容留待下次再學（或調整時長安排）；學習中斷超過 3 天時自動開啟 2 分鐘暖身回顧。

</td>
</tr>
<tr>
<td width="50%" valign="top">

### 防作弊互動元件與程式實驗

依知識類型智慧路由至聊天內嵌 `<svg>` 元件，或於 `interactives/` 產生零文字 AI 教學場景（瀏覽器開啟的 HTML，附圖上標籤卡與 `?` 遮擋自測），並僅針對語言與聽力需求按學科啟用音訊（有真實錄音時於瀏覽器開啟的 HTML 播放原生 `<audio>`，否則使用 `window.speechSynthesis` 發音按鈕）。所有練習型頁面與 `experiments/` 程式實驗骨架嚴禁內建答案、雜湊或評分邏輯，作答結果一律交回 Agent 評閱診斷。

</td>
<td width="50%" valign="top">

### 知識點前置圖追溯

在 `graph.json` 中記錄 `requires` 與 `confused_with` 邊，處理 `mistakes/` 或高 lapse 卡片前先向上追溯 1–2 層找出根因。課外前置缺口標記為 `external` 節點：小缺口當堂 2–5 分鐘補齊，大缺口則提議插入前置課或另開課程。

</td>
</tr>
<tr>
<td width="50%" valign="top">

### 原子閃卡與 FSRS 零污染

採用含獨立 `Source` 欄的 7 欄結構、響應式 HTML+Liquid 黃金範本（附 `Rubric: ` / `判分要点：` 自評框、`<details>` 折疊、`--rf-*` 主題變數與 44px 觸控區）以及 `\(...\)` / `\[...\]` 公式；當具備 `image` 欄時，零文字原始場景底圖可透過 `upload_media` 上傳並重用 `rf://media/<id>` 建立圖片遮擋卡（`clozes[].region`）。新建閃卡預設先列出候選清單供你確認或裁剪（亦可在 `course.toml` 中顯式啟用 `auto_create_notes` 自動入庫）。複習資料預設唯讀，Agent 絕不擅自呼叫 `record_review`；僅在你明確要求後才提交逐張確認的評分（透過 HTML 或聊天先看正面再評，若已給出全部等級則直接核對清單）。刪改皆須先經確認。

</td>
<td width="50%" valign="top">

### 不滾雪球提醒與本地優先

提醒永遠從 `current_lesson`（或其 `checkpoint`）接續，絕不自行跳課。課程依循 `learning → consolidating → completed` 兩段式結課；工作區檔案與子目錄皆於首次實際寫入時按需建立，變更自動 `git add`（絕不擅自推送），離線時已獲批的未同步閃卡暫存於 `notes/readfrog-pending.md`。

</td>
</tr>
</table>

---

## 運作原理

每個技能的 `SKILL.md` 皆控制在 200 行以內，細節置於 `references/` 按需載入；各技能可單獨安裝（無跨技能連結），共用純檔案工作區格式。

| 技能 | 觸發情境 | 職責 |
| :- | :- | :- |
| [`study-plan`](../skills/study-plan/SKILL.md) | 「我想準備 JLPT N2」、「我想學線性代數」、帶來考綱或 PDF、有考試截止日期 | 摸底與每日有效學習時長規劃（`< 4h` 專注上限）、預留 20–30% 緩衝的可行性評估、`P0`/`P1`/`P2` 裁剪、初始化 Read Frog Notebase 與卡片範本（含 UI 預覽）、產生 `course.toml`、設定不跳課的提醒 |
| [`study-session`](../skills/study-session/SKILL.md) | 開始或繼續 `current_lesson`，或整理課後筆記 | 預設每輪一題（支援已教分組閉卷批次練習）、4 級提示、自適應調速與每日有效時長順延詢問、多模態防作弊 HTML（內嵌 `<svg>`、瀏覽器開啟的零文字場景標籤遮擋與學科門控音訊）、記錄概念性 `mistakes/`、經確認的原子閃卡（選填 `auto_create_notes`，支援重用零文字場景圖片遮擋） |
| [`study-review`](../skills/study-review/SKILL.md) | 課後、隔天、單元結束、考前，或明確要求卡片評分時 | 唯讀 Read Frog HTML 複習診斷 + `mistakes/`、同構變式練習、最小化改卡，並在你明確要求時提供互動式卡片複習與確認後評分（**絕不擅自代評**） |

---

## 安裝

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
git clone --depth 1 https://github.com/ishiko732/read-frog-study-skills.git
agy plugin install ./read-frog-study-skills
```

**Cursor**（技能 + MCP，MCP 設定來自 [`read-frog.mcp.json`](../read-frog.mcp.json)）：

```bash
git clone --depth 1 https://github.com/ishiko732/read-frog-study-skills.git ~/.cursor/plugins/local/read-frog-study-skills
```

其他用戶端手動新增 MCP：位址為 `https://api.readfrog.app/api/mcp`（Streamable HTTP）。在 Antigravity 的 `mcp_config.json` 中寫為 `{ "mcpServers": { "read-frog": { "serverUrl": "https://api.readfrog.app/api/mcp" } } }`。

---

## 連線 Read Frog MCP

使用 OAuth 2.1，無需 API Key。首次呼叫工具時會開啟 Read Frog 授權頁，權限分為五組：`account`、`notebases`、`notes`、`card_templates`、`study`。已授權的應用程式可在 [readfrog.app/mcp](https://readfrog.app/mcp) 管理。

建議授權：

- **讀取**：`notebases`、`notes`、`card_templates`、`study`。`list_cards` / `get_card` 需要同時具備 `notes:read` 和 `study:read`。
- **寫入**：製卡需要 `notes`；初始化時還需要 `notebases` 和 `card_templates`。
- **選填**：只有你明確要求並確認的操作才需要 `study:write`：在互動式複習後提交或撤回逐張確認的卡片評分（`record_review` / `undo_review`）、調整每日上限（`update_study_settings`）、暫停或擱置卡片、讓日誌庫休眠（`set_notebase_sleep`）。技能絕不擅自提交評分。只有需要 `whoami` 時才授予 `account`。

Free 帳號每天可呼叫 10 次 MCP 工具（Pro 為 50 次），技能會盡量減少呼叫次數。

---

## 課程工作區

```text
my-study-hub/
├── profile.md            # 共用學習者畫像（與目前對話衝突時以對話為準）
├── SOUL.md               # 選填的伴學人格（預設為溫柔伴學）
├── jlpt-n2/              # 語言學習課程（文法、詞彙、閱讀與聽力）
│   ├── course.toml       # 大綱、current_lesson、providers、Read Frog 欄位 ID
│   ├── materials/        # 教材、文法筆記、歷屆聽力音訊與 PDF（首次放入檔案時建立）
│   ├── notes/            # 課次複盤 + readfrog-pending.md（首次寫入時建立）
│   ├── mistakes/         # active / resolved 概念弱點紀錄（首次記錄時建立）
│   ├── graph.json        # 知識點依賴圖（requires / confused_with；首次寫入時建立）
│   └── interactives/     # 自包含互動 HTML（<lesson>-<topic>.html、assets/；首次寫入時建立）
└── linear-algebra/       # 理工科課程（同樣按需延遲建立目錄 + 選填 experiments/ 程式實驗）
    ├── course.toml
    └── experiments/      # 選填：論文／演算法的程式實驗骨架（首次實驗時建立）
```

單課目錄則把這些檔案直接放在根目錄。

---

## 儲存庫結構與本地驗證

```text
read-frog-study-skills/
├── skills/                       # 唯一事實來源
│   ├── study-plan/      （SKILL.md + references/：course-toml-schema、readfrog-notebase-setup、schedule-providers）
│   ├── study-session/   （SKILL.md + references/：flashcard-guide、interactive-visuals、storage-providers、tutor-persona、ux-guidelines）
│   └── study-review/    （SKILL.md）
├── .claude-plugin/               # Claude Code 外掛與 Marketplace
├── .codex-plugin/                # Codex 外掛
├── .antigravity-plugin/          # Antigravity 外掛
├── .cursor-plugin/               # Cursor 外掛
├── read-frog.mcp.json            # Claude Code、Codex 與 Cursor 的 MCP 設定
├── mcp_config.json               # Antigravity 的 MCP 設定
├── skills.sh.json                # skills.sh 分組
├── .github/                      # CI 驗證（scripts/validate.ts）
├── docs/                         # README.zh-CN.md、README.zh-TW.md、README.ja.md、README.ko.md
├── LICENSE                       # Apache-2.0
└── NOTICE
```

本地驗證（需使用 `pnpm` 與 Node 26）：

```bash
mkdir -p /tmp/validate-deps && pnpm add --dir /tmp/validate-deps yaml@2.6.1 && NODE_PATH=/tmp/validate-deps/node_modules node .github/scripts/validate.ts
```

---

## 授權條款

[Apache License 2.0](../LICENSE)。Copyright 2026 ishiko。

[english-shield]: https://img.shields.io/badge/English-gray?style=flat-square
[chinese-shield]: https://img.shields.io/badge/%E7%AE%80%E4%BD%93%E4%B8%AD%E6%96%87-gray?style=flat-square
[traditional-chinese-shield]: https://img.shields.io/badge/%E7%B9%81%E9%AB%94%E4%B8%AD%E6%96%87-gray?style=flat-square
[japanese-shield]: https://img.shields.io/badge/%E6%97%A5%E6%9C%AC%E8%AA%9E-gray?style=flat-square
[korean-shield]: https://img.shields.io/badge/%ED%95%9C%EA%B5%AD%EC%96%B4-gray?style=flat-square
