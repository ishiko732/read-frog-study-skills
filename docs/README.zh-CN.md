# Read Frog Study Skills（课程学习技能包）

[![English][english-shield]](../README.md) [![简体中文][chinese-shield]](./README.zh-CN.md) [![繁體中文][traditional-chinese-shield]](./README.zh-TW.md) [![日本語][japanese-shield]](./README.ja.md) [![한국어][korean-shield]](./README.ko.md)

一套基于 [Read Frog MCP](https://readfrog.app/mcp) 的 Agent 技能与多端插件，覆盖**课程规划**、**苏格拉底式学习**、**原子闪卡**和**基于 FSRS 的薄弱点复习**。支持 Claude Code、OpenAI Codex、Google Antigravity，以及所有能加载开放标准 `SKILL.md` 的 Agent。

理解与练习在 Agent 工作区里完成；长期记忆调度交给 Read Frog 的 FSRS-7 引擎。

| 技能 | 触发场景 | 职责 |
| :- | :- | :- |
| [`study-plan`](../skills/study-plan/SKILL.md) | 「我想学线性代数」、带来考纲或 PDF、有考试截止日期 | 摸底、预留 20–30% 缓冲的可行性评估、P0/P1/P2 裁剪、初始化 Read Frog Notebase 与卡片模板（含 UI 预览）、生成 `course.toml`、设置不跳课的提醒 |
| [`study-session`](../skills/study-session/SKILL.md) | 开始或继续 `current_lesson`，或整理课后笔记 | 每轮只问一题、4 级提示、自适应变速、防作弊交互 HTML、如实记录 `mistakes/`、原子闪卡 |
| [`study-review`](../skills/study-review/SKILL.md) | 课后、隔天、单元结束、考前 | 只读 Read Frog 复习数据 + `mistakes/`、同构变式练习、最小化改卡。**绝不代你评分** |

## 安装

本仓库为私有仓库，需要你的 Git 凭据有 `ishiko732/read-frog-study-skills` 的访问权限。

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
git clone https://github.com/ishiko732/read-frog-study-skills.git
agy plugin install ./read-frog-study-skills
```

其他客户端手动添加 MCP：地址为 `https://api.readfrog.app/api/mcp`（Streamable HTTP）。在 Antigravity 的 `mcp_config.json` 中写作 `{ "mcpServers": { "read-frog": { "serverUrl": "https://api.readfrog.app/api/mcp" } } }`。

## 连接 Read Frog MCP

使用 OAuth 2.1，无需 API Key。首次调用工具时会打开 Read Frog 授权页，权限分为五组：`account`、`notebases`、`notes`、`card_templates`、`study`。已授权的应用可在 [readfrog.app/mcp](https://readfrog.app/mcp) 管理。

推荐授权：

- **读取**：`notebases`、`notes`、`card_templates`、`study`。`list_cards` / `get_card` 需要同时有 `notes:read` 和 `study:read`。
- **写入**：制卡需要 `notes`；初始化时还需要 `notebases` 和 `card_templates`。
- **可选**：只有你确认的变更才需要 `study:write`：调整每日上限（`update_study_settings`）、挂起或搁置卡片、让日志库休眠（`set_notebase_sleep`）。技能从不写入评分，也从不调用 `record_review`。只有需要 `whoami` 时才授予 `account`。

Free 账号每天可调用 10 次 MCP 工具（Pro 为 50 次），技能会尽量少用调用次数。

## 课程工作区

```text
my-study-hub/
├── profile.md            # 学习者画像（与当前对话冲突时以对话为准）
├── SOUL.md               # 可选的伴学人格（默认温柔伴学）
└── linear-algebra/
    ├── course.toml       # 大纲、current_lesson、providers、Read Frog 字段 ID
    ├── graph.json        # 轻量知识点依赖图（requires / confused_with）
    ├── materials/        # 教材、讲义、论文、真题
    ├── notes/            # 课次复盘 + readfrog-pending.md（待同步的卡片）
    ├── mistakes/         # active / resolved 薄弱点
    ├── interactives/     # 自包含交互 HTML（<lesson>-<topic>.html）
    └── experiments/      # 可选：论文/算法的代码实验骨架
```

单课目录则把这些文件直接放在根目录。

## 设计铁律

- **精简技能**：每个 `SKILL.md` 不超过 200 行，细节放在 `references/` 中按需加载；每个技能可单独安装（无跨技能链接），共享工作区格式以 `study-plan` 为准。
- **人格**：优先遵循你的 `SOUL.md`，否则使用[温柔耐心的默认人格](../skills/study-session/references/tutor-persona.md)：先肯定合理思路，绝不把 ASCII 公式或打字不便误判为没听懂。
- **不滚雪球**：提醒永远从 `current_lesson`（或其 `checkpoint`）继续，绝不自行跳课；学完最后一课先进入低频巩固期，再由你决定是否停止提醒。
- **知识点前置图向上追溯**：`graph.json` 记录知识点间的 `requires` / `confused_with` 边；攻克 `mistakes/` 或高 lapse 卡片前先向上追溯 1–2 层。根因若在课程范围之外则记为 `external` 节点：小缺口当堂 2–5 分钟补上，大缺口则提议插入前置补课或另开前置课程。
- **联网核查**：默认联网（仅在宿主环境需要时申请权限，无网络则静默降级本地），核查版次勘误（errata / 新结论）、把译文回溯至原版原文并用你的目标语言讲解差异，还会为论文找出最相关的文献与官方代码。
- **防作弊练习**：探索型组件可以本地实时联动；练习型组件和代码实验骨架（`experiments/`）绝不内置答案或判分逻辑，作答结果交回 Agent 评阅。
- **原子卡与黄金模板**：7 列结构，其中 `Source` 为独立出处列；响应式 HTML+Liquid 模板，带 `Rubric: ` / `判分要点：` 高亮自评框、`<details>` 折叠、`--rf-*` 主题变量和 44px 触控区；公式用 `\(...\)` / `\[...\]`。
- **FSRS 数据零污染**：复习数据只读，评分只在 Read Frog 内进行。删除 note 或模板、修改 Cloze 序号、挂起、搁置、休眠或调整设置，都必须先经你确认。
- **Git**：课程文件自动 `git add`；未经你允许绝不推送。

## 目录结构

```text
read-frog-study-skills/
├── skills/                       # 唯一事实来源
│   ├── study-plan/      （SKILL.md + references/：course-toml-schema、readfrog-notebase-setup、schedule-providers）
│   ├── study-session/   （SKILL.md + references/：flashcard-guide、interactive-visuals、storage-providers、tutor-persona）
│   └── study-review/    （SKILL.md）
├── .claude-plugin/               # Claude Code 插件与 Marketplace
├── .codex-plugin/                # Codex 插件
├── .antigravity-plugin/          # Antigravity 插件
├── read-frog.mcp.json            # Claude Code 与 Codex 的 MCP 配置
├── mcp_config.json               # Antigravity 的 MCP 配置
├── skills.sh.json                # skills.sh 分组
├── .github/                      # CI 校验（scripts/validate.ts）
├── docs/                         # README.zh-CN.md、README.zh-TW.md、README.ja.md、README.ko.md
├── LICENSE                       # Apache-2.0
└── NOTICE
```

本地校验：`mkdir -p /tmp/validate-deps && pnpm add --dir /tmp/validate-deps yaml@2.6.1 && NODE_PATH=/tmp/validate-deps/node_modules node .github/scripts/validate.ts`。

## 开源协议

[Apache License 2.0](../LICENSE)。Copyright 2026 ishiko。

[english-shield]: https://img.shields.io/badge/English-gray?style=flat-square
[chinese-shield]: https://img.shields.io/badge/%E7%AE%80%E4%BD%93%E4%B8%AD%E6%96%87-gray?style=flat-square
[traditional-chinese-shield]: https://img.shields.io/badge/%E7%B9%81%E9%AB%94%E4%B8%AD%E6%96%87-gray?style=flat-square
[japanese-shield]: https://img.shields.io/badge/%E6%97%A5%E6%9C%AC%E8%AA%9E-gray?style=flat-square
[korean-shield]: https://img.shields.io/badge/%ED%95%9C%EA%B5%AD%EC%96%B4-gray?style=flat-square
