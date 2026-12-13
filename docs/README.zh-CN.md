<div align="center">

<img src="../assets/icon.png" width="96" alt="Read Frog Study Skills" />

<h1>Read Frog Study Skills（课程学习技能包）</h1>

<p>
  <a href="../LICENSE"><img src="https://img.shields.io/badge/License-Apache--2.0-08C?style=flat" alt="License: Apache-2.0" /></a>
  <a href="https://readfrog.app/mcp"><img src="https://img.shields.io/badge/MCP-Read%20Frog-08C?style=flat" alt="MCP: Read Frog" /></a>
  <img src="https://img.shields.io/badge/FSRS--7-Spaced%20Repetition-08C?style=flat" alt="FSRS-7" />
  <img src="https://img.shields.io/badge/Agent%20Skills-SKILL.md-08C?style=flat" alt="Agent Skills: SKILL.md" />
  <a href="https://m8ven.ai/mcp/ishiko732-read-frog-study-skills-censpx?s=readme"><img src="https://m8ven.ai/badge/mcp/ishiko732-read-frog-study-skills-censpx" alt="M8ven Score" /></a>
</p>

[![English][english-shield]](../README.md) [![简体中文][chinese-shield]](./README.zh-CN.md) [![繁體中文][traditional-chinese-shield]](./README.zh-TW.md) [![日本語][japanese-shield]](./README.ja.md) [![한국어][korean-shield]](./README.ko.md)

<h2>在 Agent 中深度学懂，在 Read Frog 中长久记住。</h2>

<p>
  基于 <a href="https://readfrog.app/mcp">Read Frog MCP</a> 的 Agent 技能与多端插件，覆盖<strong>课程规划</strong>、<strong>苏格拉底式学习</strong>、<strong>原子闪卡</strong>与<strong>FSRS 薄弱点复习</strong>。<br />
  理解与练习在 Agent 工作区里完成；长期记忆调度交给 Read Frog 的 FSRS-7 引擎。
</p>

<h3><a href="#安装"><ins>立即安装</ins></a> &nbsp;·&nbsp; <a href="#工作原理"><ins>工作原理 →</ins></a></h3>

</div>

<p align="center">
  <a href="#安装"><kbd>Claude Code</kbd></a> &nbsp;
  <a href="#安装"><kbd>OpenAI Codex</kbd></a> &nbsp;
  <a href="#安装"><kbd>Google Antigravity</kbd></a> &nbsp;
  <a href="#安装"><kbd>Cursor</kbd></a> &nbsp;
  <a href="#安装"><kbd>Orca</kbd></a> &nbsp;
  <a href="#安装"><kbd>skills.sh</kbd></a> &nbsp;
  <kbd>+ any SKILL.md agent</kbd>
</p>

https://github.com/user-attachments/assets/e4fdc128-f938-4d7f-be1c-51ad711b209c

---

## 核心特性

<table>
<tr>
<td width="50%" valign="top">

### 课程规划与优先级裁剪

围绕目标、教材与每日有效学习时长（遵循少于 4 小时的专注上限，内容极少的单课直接豁免）开展摸底，按 20–30% 复习缓冲评估时间可行性，并将大纲裁剪为 `P0` / `P1` / `P2`（含 PDF 页码范围）。默认开启联网核查（无网时静默降级本地），用于核对版次勘误、回溯译文原版原文，并检索论文关联工作与官方代码。

</td>
<td width="50%" valign="top">

### 苏格拉底式伴学

优先遵循你的 `SOUL.md`，默认使用[温柔耐心的伴学人格](../skills/study-session/references/tutor-persona.md)，先具体肯定合理思路再纠偏。默认每轮只问一题（仅在巩固已教内容或定向专项训练时允许使用闭卷批量练习），4 级提示逐级递进，依据掌握度动态变速，并在有效学习时长达到当日预算时主动询问是否将后续内容留到下次再学（或调整时长安排）；学习间隔超过 3 天时自动开启 2 分钟热身回顾。

</td>
</tr>
<tr>
<td width="50%" valign="top">

### 防作弊交互实验与代码骨架

按知识类型智能路由至聊天内联 `<svg>` 组件，或在 `interactives/` 生成零文字 AI 教学场景（浏览器打开的 HTML，配图上标签卡与 `?` 遮挡自测），并仅在语言与听力场景按学科按需启用音频（在有真实录音时通过浏览器打开的 HTML 播放原生 `<audio>`，否则使用 `window.speechSynthesis` 发音按钮）。所有练习型页面和 `experiments/` 代码实验骨架严禁内置答案、哈希或判分逻辑，作答统一交回 Agent 评阅诊断。

</td>
<td width="50%" valign="top">

### 知识点前置图追溯

在 `graph.json` 中记录 `requires` 与 `confused_with` 边，攻克 `mistakes/` 或高 lapse 卡片前向上追溯 1–2 层定位根因。课外前置缺口记为 `external` 节点：小缺口当堂 2–5 分钟补齐，大缺口则提议插入前置课或另开课程。

</td>
</tr>
<tr>
<td width="50%" valign="top">

### 原子闪卡与 FSRS 零污染

采用含独立 `Source` 列的 7 列结构、响应式 HTML+Liquid 黄金模板（带 `Rubric: ` / `判分要点：` 自评框、`<details>` 折叠、`--rf-*` 主题变量与 44px 触控区）及 `\(...\)` / `\[...\]` 公式；当存在 `image` 列时，零文字原始场景底图可通过 `upload_media` 上传并复用 `rf://media/<id>` 生成图片遮挡卡（`clozes[].region`）。新建闪卡默认先列出候选清单供你确认或裁剪（也可在 `course.toml` 中显式开启 `auto_create_notes` 自动入库）。复习数据默认只读，Agent 绝不擅自调用 `record_review`；仅在你明确要求后才提交逐张确认的评分（通过 HTML 或聊天先看正面再评，已给出全部等级时直接核对清单）。删改均需先经确认。

</td>
<td width="50%" valign="top">

### 不滚雪球提醒与本地优先

提醒永远从 `current_lesson`（或其 `checkpoint`）继续，绝不擅自跳课。课程遵循 `learning → consolidating → completed` 两段式结课；工作区文件与目录均在首次实际写入时按需创建，变更自动 `git add`（绝不私自推送），离线时已获批卡片暂存 `notes/readfrog-pending.md` 待同步。

</td>
</tr>
</table>

---

## 工作原理

每个技能的 `SKILL.md` 均控制在 200 行以内，细节放在 `references/` 按需加载；各技能可独立安装（无跨技能链接），共享纯文件工作区状态。

| 技能 | 触发场景 | 职责 |
| :- | :- | :- |
| [`study-plan`](../skills/study-plan/SKILL.md) | 「我想备考 JLPT N2」、「我想学线性代数」、带来考纲或 PDF、有考试截止日期 | 摸底与每日有效学习时长规划（`< 4h` 专注上限）、预留 20–30% 缓冲的可行性评估、`P0`/`P1`/`P2` 裁剪、初始化 Read Frog Notebase 与卡片模板（含 UI 预览）、生成 `course.toml`、设置不跳课的提醒 |
| [`study-session`](../skills/study-session/SKILL.md) | 开始或继续 `current_lesson`，或整理课后笔记 | 默认每轮一题（支持已教分组闭卷批量练习）、4 级提示、自适应变速与每日有效时长顺延询问、多模态防作弊 HTML（内联 `<svg>`、浏览器打开的零文字场景标签遮挡与学科门控音频）、记录概念性 `mistakes/`、经确认的原子闪卡（可选 `auto_create_notes`，支持复用零文字场景图片遮挡） |
| [`study-review`](../skills/study-review/SKILL.md) | 课后、隔天、单元结束、考前，或明确要求卡片评分时 | 只读 Read Frog HTML 复习诊断 + `mistakes/`、同构变式练习、最小化改卡，并在你明确要求时提供交互式卡片复习与确认后评分（**绝不擅自代评**） |

---

## 安装

**skills.sh CLI**（只装技能；MCP 需另行连接，见下文）：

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

**Google Antigravity**（技能 + MCP，MCP 配置来自 [`mcp_config.json`](../mcp_config.json)）：

```bash
git clone --depth 1 https://github.com/ishiko732/read-frog-study-skills.git
agy plugin install ./read-frog-study-skills
```

**Cursor**（技能 + MCP，MCP 配置来自 [`read-frog.mcp.json`](../read-frog.mcp.json)）：

```bash
git clone --depth 1 https://github.com/ishiko732/read-frog-study-skills.git ~/.cursor/plugins/local/read-frog-study-skills
```

其他客户端手动添加 MCP：地址为 `https://api.readfrog.app/api/mcp`（Streamable HTTP）。在 Antigravity 的 `mcp_config.json` 中写作 `{ "mcpServers": { "read-frog": { "serverUrl": "https://api.readfrog.app/api/mcp" } } }`。

---

## 连接 Read Frog MCP

使用 OAuth 2.1，无需 API Key。首次调用工具时会打开 Read Frog 授权页，权限分为五组：`account`、`notebases`、`notes`、`card_templates`、`study`。已授权的应用可在 [readfrog.app/mcp](https://readfrog.app/mcp) 管理。

推荐授权：

- **读取**：`notebases`、`notes`、`card_templates`、`study`。`list_cards` / `get_card` 需要同时有 `notes:read` 和 `study:read`。
- **写入**：制卡需要 `notes`；初始化时还需要 `notebases` 和 `card_templates`。
- **可选**：只有你明确要求并确认的操作才需要 `study:write`：在交互式复习后提交或撤回逐张确认的卡片评分（`record_review` / `undo_review`）、调整每日上限（`update_study_settings`）、挂起或搁置卡片、让日志库休眠（`set_notebase_sleep`）。技能绝不擅自提交评分。只有需要 `whoami` 时才授予 `account`。

Free 账号每天可调用 10 次 MCP 工具（Pro 为 50 次），技能会尽量少用调用次数。

---

## 课程工作区

```text
my-study-hub/
├── profile.md            # 共享学习者画像（与当前对话冲突时以对话为准）
├── SOUL.md               # 可选的伴学人格（默认温柔伴学）
├── jlpt-n2/              # 语言学习课程（语法、词汇、阅读与听力）
│   ├── course.toml       # 大纲、current_lesson、providers、Read Frog 字段 ID
│   ├── materials/        # 教材、语法笔记、真题音频与 PDF（首次放入文件时创建）
│   ├── notes/            # 课次复盘 + readfrog-pending.md（首次写入时创建）
│   ├── mistakes/         # active / resolved 概念薄弱点（首次记录时创建）
│   ├── graph.json        # 知识点依赖图（requires / confused_with；首次写入时创建）
│   └── interactives/     # 自包含交互 HTML（<lesson>-<topic>.html、assets/；首次写入时创建）
└── linear-algebra/       # 理工科课程（同样按需延迟创建目录 + 可选 experiments/ 代码实验）
    ├── course.toml
    └── experiments/      # 可选：论文/算法的代码实验骨架（首次实验时创建）
```

单课目录则把这些文件直接放在根目录。

---

## 仓库结构与本地校验

```text
read-frog-study-skills/
├── skills/                       # 唯一事实来源
│   ├── study-plan/      （SKILL.md + references/：course-toml-schema、readfrog-notebase-setup、schedule-providers）
│   ├── study-session/   （SKILL.md + references/：flashcard-guide、interactive-visuals、storage-providers、tutor-persona、ux-guidelines）
│   └── study-review/    （SKILL.md）
├── .claude-plugin/               # Claude Code 插件与 Marketplace
├── .codex-plugin/                # Codex 插件
├── .antigravity-plugin/          # Antigravity 插件
├── .cursor-plugin/               # Cursor 插件
├── read-frog.mcp.json            # Claude Code、Codex 与 Cursor 的 MCP 配置
├── mcp_config.json               # Antigravity 的 MCP 配置
├── skills.sh.json                # skills.sh 分组
├── .github/                      # CI 校验（scripts/validate.ts）
├── docs/                         # README.zh-CN.md、README.zh-TW.md、README.ja.md、README.ko.md
├── LICENSE                       # Apache-2.0
└── NOTICE
```

本地校验（需使用 `pnpm` 与 Node 26）：

```bash
mkdir -p /tmp/validate-deps && pnpm add --dir /tmp/validate-deps yaml@2.6.1 && NODE_PATH=/tmp/validate-deps/node_modules node .github/scripts/validate.ts
```

---

## 开源协议

[Apache License 2.0](../LICENSE)。Copyright 2026 ishiko。

[english-shield]: https://img.shields.io/badge/English-gray?style=flat-square
[chinese-shield]: https://img.shields.io/badge/%E7%AE%80%E4%BD%93%E4%B8%AD%E6%96%87-gray?style=flat-square
[traditional-chinese-shield]: https://img.shields.io/badge/%E7%B9%81%E9%AB%94%E4%B8%AD%E6%96%87-gray?style=flat-square
[japanese-shield]: https://img.shields.io/badge/%E6%97%A5%E6%9C%AC%E8%AA%9E-gray?style=flat-square
[korean-shield]: https://img.shields.io/badge/%ED%95%9C%EA%B5%AD%EC%96%B4-gray?style=flat-square
