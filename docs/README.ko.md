# Read Frog Study Skills

[![English][english-shield]](../README.md) [![简体中文][chinese-shield]](./README.zh-CN.md) [![繁體中文][traditional-chinese-shield]](./README.zh-TW.md) [![日本語][japanese-shield]](./README.ja.md) [![한국어][korean-shield]](./README.ko.md)

[Read Frog MCP](https://readfrog.app/mcp) 기반의 **커리큘럼 설계**, **소크라테스식 학습 세션**, **원자적 플래시카드(atomic flashcards)**, **FSRS 기반 약점 복습**을 위한 에이전트 스킬 및 멀티 호스트 플러그인입니다. Claude Code, OpenAI Codex, Google Antigravity를 비롯해 오픈 표준 `SKILL.md`를 지원하는 모든 에이전트에서 사용할 수 있습니다.

이해와 연습은 에이전트 워크스페이스에서 진행하고, 장기 기억 스케줄링은 Read Frog의 FSRS-7 엔진에 맡깁니다.

| 스킬 | 사용 시점 | 주요 역할 |
| :- | :- | :- |
| [`study-plan`](../skills/study-plan/SKILL.md) | "선형대수를 배우고 싶어요", 강의계획서나 PDF 제공, 시험 마감일 설정 | 사전 진단, 20–30% 여유 버퍼를 둔 실현 가능성 점검, P0/P1/P2 우선순위 분류, Read Frog Notebase 및 카드 템플릿 설정(UI 미리보기 포함), `course.toml` 생성, 건너뛰기 없는 리마인더 구성 |
| [`study-session`](../skills/study-session/SKILL.md) | `current_lesson` 시작/재개, 수업 후 노트 정리 | 한 턴에 한 문제 원칙, 4단계 힌트, 적응형 속도 조절, 부정행위 방지 인터랙티브 HTML, `mistakes/` 정직한 기록, 원자적 플래시카드 생성 |
| [`study-review`](../skills/study-review/SKILL.md) | 수업 직후, 다음 날, 단원 마무리, 시험 직전 | 읽기 전용 Read Frog 복습 진단 + `mistakes/`, 동형 변형 문제 훈련, 최소한의 카드 수정. **학습자 대신 카드를 채점하지 않습니다** |

## 설치

이 저장소는 비공개(private) 저장소이므로 `ishiko732/read-frog-study-skills`에 접근할 수 있는 Git 자격 증명이 필요합니다.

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
git clone https://github.com/ishiko732/read-frog-study-skills.git
agy plugin install ./read-frog-study-skills
```

기타 클라이언트에서 수동으로 MCP를 추가할 때는 `https://api.readfrog.app/api/mcp`(Streamable HTTP)를 사용하세요. Antigravity의 `mcp_config.json`에는 `{ "mcpServers": { "read-frog": { "serverUrl": "https://api.readfrog.app/api/mcp" } } }` 형식으로 작성합니다.

## Read Frog MCP 설정

API 키 없이 OAuth 2.1로 인증합니다. 도구를 처음 호출하면 Read Frog 동의 화면이 열리며 `account`, `notebases`, `notes`, `card_templates`, `study` 다섯 가지 권한 그룹을 선택할 수 있습니다. 승인된 권한은 [readfrog.app/mcp](https://readfrog.app/mcp)에서 관리할 수 있습니다.

권장 권한:

- **읽기**: `notebases`, `notes`, `card_templates`, `study`. `list_cards` / `get_card`를 사용하려면 `notes:read`와 `study:read`가 모두 필요합니다.
- **쓰기**: 플래시카드 생성에 `notes`, 초기 설정 시 `notebases`와 `card_templates`가 필요합니다.
- **선택**: `study:write`는 사용자가 확인한 변경, 즉 일일 학습량 상한 변경(`update_study_settings`), 카드 일시 정지·숨김, 로그용 Notebase 휴면 설정(`set_notebase_sleep`)에만 필요합니다. 스킬은 평가 점수를 기록하지 않으며 `record_review`를 절대 호출하지 않습니다. `whoami`가 필요한 경우에만 `account`를 허용하세요.

Free 계정은 하루 MCP 도구 호출이 10회(Pro는 50회)로 제한되므로 스킬이 호출 횟수를 최소한으로 유지합니다.

## 학습 워크스페이스

```text
my-study-hub/
├── profile.md            # 학습자 프로필 (현재 대화와 충돌할 경우 대화 내용을 우선)
├── SOUL.md               # 선택형 튜터 페르소나 (기본값: 따뜻한 동반자)
└── linear-algebra/
    ├── course.toml       # 커리큘럼, current_lesson, providers, Read Frog 필드 ID
    ├── graph.json        # 경량 개념 의존성 그래프 (requires / confused_with)
    ├── materials/        # 교재, 강의 자료, 논문, 기출문제
    ├── notes/            # 차시별 복습 요약 + readfrog-pending.md (동기화 대기 카드)
    ├── mistakes/         # active / resolved 약점 기록
    ├── interactives/     # 자체 완결형 인터랙티브 HTML (<lesson>-<topic>.html)
    └── experiments/      # 선택: 논문·알고리즘 코드 실험 골격
```

단일 과목 폴더에서는 동일한 파일들을 루트 디렉터리에 바로 배치합니다.

## 가드레일

- **경량 스킬 구조**: 각 `SKILL.md`는 200줄 이하로 유지하며, 세부 내용은 `references/`에서 필요할 때만 불러옵니다. 각 스킬은 단독으로 설치할 수 있으며(스킬 간 링크 없음), 공유 워크스페이스 형식은 `study-plan`이 정의합니다.
- **페르소나**: `SOUL.md`가 있으면 이를 따르고, 없으면 [따뜻하고 인내심 있는 기본 페르소나](../skills/study-session/references/tutor-persona.md)를 적용합니다. 타당한 추론을 먼저 긍정하며, ASCII 수식이나 타이핑 불편을 개념 미숙으로 오판하지 않습니다.
- **진도 눈덩이 방지**: 리마인더는 항상 `current_lesson`(또는 해당 `checkpoint`)부터 이어서 진행하며, 임의로 다음 차시로 건너뛰지 않습니다. 마지막 차시 이후에는 저빈도 정착 복습 단계를 거친 뒤, 리마인더 중지 여부를 사용자가 결정합니다.
- **선행 개념 역추적**: `graph.json`에 개념 간 `requires` / `confused_with` 간선을 기록하고, `mistakes/` 또는 lapse가 잦은 카드를 다루기 전에 선행 노드를 1–2단계 거슬러 올라가 점검합니다. 근본 원인이 커리큘럼 밖에 있으면 `external` 노드로 추가하고, 작은 공백은 그 자리에서 2–5분 보충 설명으로, 큰 공백은 선행 차시 삽입이나 별도 선행 과목 개설을 제안합니다.
- **웹 검증**: 기본적으로 웹 검색을 수행해(호스트 승인이 필요한 경우에만 권한 요청, 오프라인 시 로컬로 자동 폴백) 판본 정오표(errata·최신 결과)를 확인하고, 번역서를 원서 원문과 대조해 학습 언어로 설명하며, 논문의 관련 연구와 공식 코드를 찾습니다.
- **부정행위 방지 연습**: 탐색형 위젯은 로컬에서 실시간으로 반응하지만, 연습형 위젯과 코드 실험 골격(`experiments/`)에는 정답이나 채점 로직을 내장하지 않으며 학습자의 답안을 에이전트로 보내 평가받습니다.
- **원자적 카드 & 골든 템플릿**: 독립된 `Source` 열을 포함한 7열 스키마를 사용합니다. `Rubric: ` / `判分要点：` 자가 평가 강조 박스, `<details>` 접기, `--rf-*` 테마 토큰, 44px 터치 영역을 갖춘 반응형 HTML+Liquid 템플릿과 `\(...\)` / `\[...\]` 수식 표기를 적용합니다.
- **FSRS 데이터 무결성**: 복습 데이터는 읽기 전용이며 실제 평가는 Read Frog 앱 내에서만 이루어집니다. 노트나 템플릿 삭제, Cloze 번호 변경, 일시 정지(suspend), 숨김(bury), 휴면(sleep), 설정 변경은 모두 사용자 확인이 필수입니다.
- **Git**: 학습 파일은 `git add`로 스테이징하며, 사용자 허가 없이 절대 푸시하지 않습니다.

## 저장소 구조

```text
read-frog-study-skills/
├── skills/                       # 단일 진실 공급원 (Single Source of Truth)
│   ├── study-plan/      (SKILL.md + references/: course-toml-schema, readfrog-notebase-setup, schedule-providers)
│   ├── study-session/   (SKILL.md + references/: flashcard-guide, interactive-visuals, storage-providers, tutor-persona)
│   └── study-review/    (SKILL.md)
├── .claude-plugin/               # Claude Code 플러그인 + Marketplace
├── .codex-plugin/                # Codex 플러그인
├── .antigravity-plugin/          # Antigravity 플러그인
├── read-frog.mcp.json            # Claude Code 및 Codex용 MCP 설정
├── mcp_config.json               # Antigravity용 MCP 설정
├── skills.sh.json                # skills.sh 그룹 설정
├── .github/                      # CI 검증 (scripts/validate.ts)
├── docs/                         # README.zh-CN.md, README.zh-TW.md, README.ja.md, README.ko.md
├── LICENSE                       # Apache-2.0
└── NOTICE
```

로컬 검증: `mkdir -p /tmp/validate-deps && pnpm add --dir /tmp/validate-deps yaml@2.6.1 && NODE_PATH=/tmp/validate-deps/node_modules node .github/scripts/validate.ts`.

## 라이선스

[Apache License 2.0](../LICENSE). Copyright 2026 ishiko.

[english-shield]: https://img.shields.io/badge/English-gray?style=flat-square
[chinese-shield]: https://img.shields.io/badge/%E7%AE%80%E4%BD%93%E4%B8%AD%E6%96%87-gray?style=flat-square
[traditional-chinese-shield]: https://img.shields.io/badge/%E7%B9%81%E9%AB%94%E4%B8%AD%E6%96%87-gray?style=flat-square
[japanese-shield]: https://img.shields.io/badge/%E6%97%A5%E6%9C%AC%E8%AA%9E-gray?style=flat-square
[korean-shield]: https://img.shields.io/badge/%ED%95%9C%EA%B5%AD%EC%96%B4-gray?style=flat-square
