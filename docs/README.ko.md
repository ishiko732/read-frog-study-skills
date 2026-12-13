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

<h2>에이전트에서 깊이 이해하고, Read Frog에서 오래 기억하세요.</h2>

<p>
  <a href="https://readfrog.app/mcp">Read Frog MCP</a> 기반의 <strong>커리큘럼 설계</strong>, <strong>소크라테스식 학습 세션</strong>, <strong>원자적 플래시카드</strong>, <strong>FSRS 기반 약점 복습</strong>을 위한 에이전트 스킬 및 멀티 호스트 플러그인.<br />
  이해와 연습은 에이전트 워크스페이스에서 진행하고, 장기 기억 스케줄링은 Read Frog의 FSRS-7 엔진에 맡깁니다.
</p>

<h3><a href="#설치"><ins>설치하기</ins></a> &nbsp;·&nbsp; <a href="#작동-방식"><ins>작동 방식 →</ins></a></h3>

</div>

<p align="center">
  <a href="#설치"><kbd>Claude Code</kbd></a> &nbsp;
  <a href="#설치"><kbd>OpenAI Codex</kbd></a> &nbsp;
  <a href="#설치"><kbd>Google Antigravity</kbd></a> &nbsp;
  <a href="#설치"><kbd>Cursor</kbd></a> &nbsp;
  <a href="#설치"><kbd>Orca</kbd></a> &nbsp;
  <a href="#설치"><kbd>skills.sh</kbd></a> &nbsp;
  <kbd>+ any SKILL.md agent</kbd>
</p>

https://github.com/user-attachments/assets/94f1dd86-7b57-43cd-9a43-a9493beac4b4

---

## 주요 기능

<table>
<tr>
<td width="50%" valign="top">

### 커리큘럼 설계 및 우선순위 분류

학습 목표, 교재, 일일 순수 학습 가능 시간(4시간 미만의 지속 집중 한도를 반영한 페이스 설계; 분량이 적은 단발성 1차시 주제는 면제)을 바탕으로 사전 진단을 진행하고, 20–30% 복습 버퍼를 둔 실현 가능성 점검과 `P0` / `P1` / `P2` 우선순위 분류(PDF 페이지 범위 지정 포함)를 수행합니다. 기본적으로 웹 검색을 활용해(오프라인 시 로컬로 자동 폴백) 판본 정오표 확인, 번역서 원문 대조, 논문의 관련 연구 및 공식 코드를 찾아냅니다.

</td>
<td width="50%" valign="top">

### 소크라테스식 튜터 동반자

`SOUL.md` 또는 [따뜻하고 인내심 있는 기본 페르소나](../skills/study-session/references/tutor-persona.md)를 따르며, 교정하기 전에 타당한 추론이나 자연스러운 표현을 구체적으로 긍정합니다. 기본적으로 한 턴에 한 문제씩 묻고(학습한 그룹의 정착 확인이나 표적 훈련에 한해 클로즈드북 일괄 점검 허용) 4단계 힌트를 한 단계씩 제공하며, 오답·숙달도에 따라 속도를 조절하고(순수 학습 시간이 일일 예산에 도달하면 남은 내용을 다음으로 미룰지 확인) 3일 이상 공백 후에는 2분 워밍업으로 시작합니다.

</td>
</tr>
<tr>
<td width="50%" valign="top">

### 부정행위 방지 인터랙티브 & 코드 랩

지식 유형에 따라 채팅 내 인라인 `<svg>` 위젯 또는 이미지 위 라벨 카드와 `?` 가림막 자가 테스트를 갖춘 `interactives/`의 무문자(zero-text) AI 장면(브라우저에서 여는 HTML)으로 자동 라우팅하며, 어학·리스닝 목표일 때만 과목 게이트 오디오를 추가합니다(실제 녹음이 있으면 브라우저에서 여는 HTML의 `<audio>`로 재생하고, 없으면 `window.speechSynthesis` 스피커 버튼 사용). 연습형 위젯과 `experiments/`의 코드 실험 골격에는 정답, 해시, 채점 로직을 절대 포함하지 않으며, 학습자의 답안은 항상 에이전트로 전송해 진단받습니다.

</td>
<td width="50%" valign="top">

### 선행 개념 의존성 그래프

`graph.json`에 `requires`와 `confused_with` 간선을 기록하고, `mistakes/`나 lapse가 잦은 카드를 훈련하기 전에 선행 개념을 1–2단계 거슬러 올라가 근본 원인을 찾습니다. 커리큘럼 밖의 공백은 `external` 노드로 기록해 작은 공백은 즉석에서 2–5분 보충하고, 큰 공백은 선행 차시 삽입이나 별도 과목 개설을 제안합니다.

</td>
</tr>
<tr>
<td width="50%" valign="top">

### 원자적 카드 & 무결점 FSRS

독립된 `Source` 열을 포함한 7열 스키마, 반응형 HTML+Liquid 골든 템플릿(`Rubric: ` / `判分要点：` 자가 평가 박스, `<details>`, `--rf-*` 테마 토큰, 44px 터치 영역), `\(...\)` / `\[...\]` 수식을 사용하며, `image` 열이 있으면 무문자 원본 장면 이미지를 `upload_media`로 업로드해 `rf://media/<id>` 이미지 가림막(`clozes[].region`) 카드로 재사용합니다. 새 플래시카드는 기본적으로 후보 목록을 먼저 보여 주어 확인·선별한 뒤 생성합니다(`course.toml`의 `auto_create_notes`로 자동 업로드 설정 가능). 복습 데이터는 기본적으로 읽기 전용으로 유지되어 임의로 `record_review`를 호출하지 않으며, 명시적으로 요청하고 카드별로 확인한 평가만 기록합니다(HTML 또는 채팅에서 앞면부터 복습하며, 이미 모든 평가를 지정했다면 목록만 확인). 삭제·상태 변경은 사용자 확인이 필수입니다.

</td>
<td width="50%" valign="top">

### 진도 눈덩이 방지 & 로컬 우선

리마인더는 항상 `current_lesson`(또는 해당 `checkpoint`)부터 재개하며 임의로 다음 차시로 건너뛰지 않습니다. 과목은 `learning → consolidating → completed` 2단계 완료 흐름을 따르며, 로컬 파일과 하위 폴더는 첫 실제 쓰기 시점에 필요에 따라 생성해 `git add`로 스테이징(무단 푸시 금지)하고 오프라인 시 승인된 미동기화 카드를 `notes/readfrog-pending.md`에 대기시킵니다.

</td>
</tr>
</table>

---

## 작동 방식

각 스킬의 `SKILL.md`는 200줄 이하로 유지하며 세부 내용은 `references/`에서 필요할 때만 불러옵니다. 스킬 간 링크 없이 단독 설치가 가능하며, 단일 일반 파일 워크스페이스 형식을 공유합니다.

| 스킬 | 사용 시점 | 주요 역할 |
| :- | :- | :- |
| [`study-plan`](../skills/study-plan/SKILL.md) | "JLPT N2를 준비하고 싶어요", "선형대수를 배우고 싶어요", 강의계획서나 PDF 제공, 시험 마감일 설정 | 사전 진단 + 일일 순수 학습 시간 설계(`< 4h` 집중 한도), 20–30% 여유 버퍼를 둔 실현 가능성 점검, `P0`/`P1`/`P2` 우선순위 분류, Read Frog Notebase 및 카드 템플릿 설정(UI 미리보기 포함), `course.toml` 생성, 건너뛰기 없는 리마인더 구성 |
| [`study-session`](../skills/study-session/SKILL.md) | `current_lesson` 시작/재개, 수업 후 노트 정리 | 기본 한 턴 한 문제(+ 학습한 그룹의 클로즈드북 일괄 훈련), 4단계 힌트, 적응형 속도 조절 + 일일 순수 학습 시간 도달 시 이월 확인, 멀티모달 부정행위 방지 HTML(인라인 `<svg>`, 브라우저에서 여는 무문자 장면 가림막 & 과목 게이트 오디오), 개념적 `mistakes/` 기록, 사용자 확인 기반 원자적 플래시카드(선택형 `auto_create_notes`, 무문자 장면 이미지 가림막 재사용 지원) |
| [`study-review`](../skills/study-review/SKILL.md) | 수업 직후, 다음 날, 단원 마무리, 시험 직전, 카드 평가 요청 시 | 읽기 전용 Read Frog HTML 복습 진단 + `mistakes/`, 동형 변형 문제 훈련, 최소한의 카드 수정, 명시적 요청 시 인터랙티브 카드 복습 및 확인된 평가 기록 (**무단 자동 채점 금지**) |

---

## 설치

**skills.sh CLI** (스킬만 설치; MCP 서버는 아래 안내에 따라 별도 연결):

```bash
npx skills add ishiko732/read-frog-study-skills
```

**Claude Code** (스킬 + MCP):

```text
/plugin marketplace add ishiko732/read-frog-study-skills
/plugin install read-frog-study-skills@read-frog-study-skills
```

**OpenAI Codex** (스킬 + MCP):

```bash
codex plugin marketplace add ishiko732/read-frog-study-skills
codex plugin add read-frog-study-skills@read-frog-study-skills
```

**Google Antigravity** (스킬 + [`mcp_config.json`](../mcp_config.json) 기반 MCP):

```bash
git clone --depth 1 https://github.com/ishiko732/read-frog-study-skills.git
agy plugin install ./read-frog-study-skills
```

**Cursor** (스킬 + [`read-frog.mcp.json`](../read-frog.mcp.json) 기반 MCP):

```bash
git clone --depth 1 https://github.com/ishiko732/read-frog-study-skills.git ~/.cursor/plugins/local/read-frog-study-skills
```

기타 클라이언트에서 수동으로 MCP를 추가할 때는 `https://api.readfrog.app/api/mcp`(Streamable HTTP)를 사용하세요. Antigravity의 `mcp_config.json`에는 `{ "mcpServers": { "read-frog": { "serverUrl": "https://api.readfrog.app/api/mcp" } } }` 형식으로 작성합니다.

---

## Read Frog MCP 설정

API 키 없이 OAuth 2.1로 인증합니다. 도구를 처음 호출하면 Read Frog 동의 화면이 열리며 `account`, `notebases`, `notes`, `card_templates`, `study` 다섯 가지 권한 그룹을 선택할 수 있습니다. 승인된 권한은 [readfrog.app/mcp](https://readfrog.app/mcp)에서 관리할 수 있습니다.

권장 권한:

- **읽기**: `notebases`, `notes`, `card_templates`, `study`. `list_cards` / `get_card`를 사용하려면 `notes:read`와 `study:read`가 모두 필요합니다.
- **쓰기**: 플래시카드 생성에 `notes`, 초기 설정 시 `notebases`와 `card_templates`가 필요합니다.
- **선택**: `study:write`는 사용자가 명시적으로 요청하고 확인한 작업, 즉 인터랙티브 복습 후 카드별로 확인한 FSRS 평가 제출·취소(`record_review` / `undo_review`), 일일 학습량 상한 변경(`update_study_settings`), 카드 일시 정지·숨김, 로그용 Notebase 휴면 설정(`set_notebase_sleep`)에만 필요합니다. 임의로 평가를 기록하는 일은 절대 없습니다. `whoami`가 필요한 경우에만 `account`를 허용하세요.

Free 계정은 하루 MCP 도구 호출이 10회(Pro는 50회)로 제한되므로 스킬이 호출 횟수를 최소한으로 유지합니다.

---

## 학습 워크스페이스

```text
my-study-hub/
├── profile.md            # 공유 학습자 프로필 (현재 대화와 충돌할 경우 대화 내용을 우선)
├── SOUL.md               # 선택형 튜터 페르소나 (기본값: 따뜻한 동반자)
├── jlpt-n2/              # 어학 과목 (문법, 어휘, 독해 및 청해)
│   ├── course.toml       # 커리큘럼, current_lesson, providers, Read Frog 필드 ID
│   ├── materials/        # 교재, 문법 노트, 기출 오디오 및 PDF (첫 파일 추가 시 생성)
│   ├── notes/            # 차시별 복습 요약 + readfrog-pending.md (첫 쓰기 시 생성)
│   ├── mistakes/         # active / resolved 개념 약점 기록 (첫 기록 시 생성)
│   ├── graph.json        # 개념 의존성 그래프 (requires / confused_with; 첫 쓰기 시 생성)
│   └── interactives/     # 자체 완결형 인터랙티브 HTML (<lesson>-<topic>.html, assets/; 첫 쓰기 시 생성)
└── linear-algebra/       # 이공계·STEM 과목 (동일한 지연 생성 구조 + 선택형 experiments/ 코드 랩)
    ├── course.toml
    └── experiments/      # 선택: 논문·알고리즘 코드 실험 골격 (첫 실습 시 생성)
```

단일 과목 폴더에서는 동일한 파일들을 루트 디렉터리에 바로 배치합니다.

---

## 저장소 구조 및 로컬 검증

```text
read-frog-study-skills/
├── skills/                       # 단일 진실 공급원 (Single Source of Truth)
│   ├── study-plan/      (SKILL.md + references/: course-toml-schema, readfrog-notebase-setup, schedule-providers)
│   ├── study-session/   (SKILL.md + references/: flashcard-guide, interactive-visuals, storage-providers, tutor-persona, ux-guidelines)
│   └── study-review/    (SKILL.md)
├── .claude-plugin/               # Claude Code 플러그인 + Marketplace
├── .codex-plugin/                # Codex 플러그인
├── .antigravity-plugin/          # Antigravity 플러그인
├── .cursor-plugin/               # Cursor 플러그인
├── read-frog.mcp.json            # Claude Code, Codex 및 Cursor용 MCP 설정
├── mcp_config.json               # Antigravity용 MCP 설정
├── skills.sh.json                # skills.sh 그룹 설정
├── .github/                      # CI 검증 (scripts/validate.ts)
├── docs/                         # README.zh-CN.md, README.zh-TW.md, README.ja.md, README.ko.md
├── LICENSE                       # Apache-2.0
└── NOTICE
```

로컬 검증 (`pnpm` 및 Node 26 필요):

```bash
mkdir -p /tmp/validate-deps && pnpm add --dir /tmp/validate-deps yaml@2.6.1 && NODE_PATH=/tmp/validate-deps/node_modules node .github/scripts/validate.ts
```

---

## 라이선스

[Apache License 2.0](../LICENSE). Copyright 2026 ishiko.

[english-shield]: https://img.shields.io/badge/English-gray?style=flat-square
[chinese-shield]: https://img.shields.io/badge/%E7%AE%80%E4%BD%93%E4%B8%AD%E6%96%87-gray?style=flat-square
[traditional-chinese-shield]: https://img.shields.io/badge/%E7%B9%81%E9%AB%94%E4%B8%AD%E6%96%87-gray?style=flat-square
[japanese-shield]: https://img.shields.io/badge/%E6%97%A5%E6%9C%AC%E8%AA%9E-gray?style=flat-square
[korean-shield]: https://img.shields.io/badge/%ED%95%9C%EA%B5%AD%EC%96%B4-gray?style=flat-square
