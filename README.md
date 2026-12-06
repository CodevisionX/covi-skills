# 코드비전 사내 스킬

코드비전에서 쓰는 Claude Code 스킬을 모아 둔 레포예요. 마켓플레이스 이름은 `covi`이고, 필요한 스킬만 골라 설치해요.

## 스킬

| 스킬 | 하는 일 | 이렇게 말해요 |
| --- | --- | --- |
| `codevision-video` | 녹화본이나 내용만 주면 회사 색, Pretendard, Supertonic 내레이션으로 설명 영상을 만들어요. | "이 녹화본에 설명 입혀서 영상 만들어줘" |
| `codevision-frontend` | 새 프론트 프로젝트를 사내 디자인 시스템(covi-ui-kit) 위에서 시작해요. 화면을 만들 때는 있는 컴포넌트를 먼저 찾아 받고, ui-kit이 바뀌면 갱신해요. | "프론트 세팅해 줘" |

## 설치

Claude Code가 설치되어 있으면 돼요. 공개 레포라 GitHub 로그인이나 권한 요청은 필요 없어요.

```bash
claude plugin marketplace add https://github.com/CodevisionX/covi-skills.git
claude plugin install codevision-video@covi
claude plugin install codevision-frontend@covi
```

첫 줄은 PC마다 한 번만 치면 돼요. 이미 등록했다면 둘째 줄로 원하는 스킬만 설치해요.

예전 이름(`covi-video-skill`)으로 등록한 PC도 그대로 동작해요. GitHub가 옛 주소를 새 주소로 넘겨 줘요.

자동 업데이트는 기본으로 꺼져 있어요. 켜려면 Claude Code에서 `/plugin` → Marketplaces → `covi` → Enable auto-update를 선택해요.

## 프론트 세팅 스킬 쓰기

새 프론트 프로젝트를 빈 폴더에서 시작할 때 써요. "프론트 세팅해 줘" 한 줄이면 Vite + React + TypeScript + styled-components 프로젝트가 생기고, 사내 디자인 시스템의 토큰·기본 컴포넌트·작업 규칙·검사가 함께 깔려요. 토큰과 컴포넌트는 스킬에 들어 있지 않고, 세팅할 때마다 covi-ui-kit에서 최신 판을 받아요.

### 1. 준비하기

- Node.js 22.12 이상(또는 20.19 이상)과 git이 있어야 해요.
- GitHub 계정에 `CodevisionX/covi-ui-kit` 읽기 권한이 있어야 해요. 비공개 레포라서 권한이 없으면 조직 관리자에게 요청해요.
- 이 PC의 GitHub 로그인을 그대로 써요. 둘 중 하나만 되면 돼요.
  - SSH 키를 GitHub에 등록해 뒀다면 따로 할 일이 없어요.
  - 아니면 [GitHub CLI](https://cli.github.com)를 설치하고 `gh auth login`으로 로그인해요(GitHub.com → HTTPS → 브라우저 로그인).

> **참고**
> 회사 방화벽이 HTTPS를 가로채는 망에서는 HTTPS로 받지 못해요. 그런 곳에서는 SSH 키를 등록해 주세요. 스킬이 막힌 이유와 고치는 방법을 알려 줘요.

### 2. 설치하기

```bash
claude plugin marketplace add https://github.com/CodevisionX/covi-skills.git
claude plugin install codevision-frontend@covi
```

이미 `covi` 마켓을 등록했다면 첫 줄 대신 `claude plugin marketplace update covi`를 쳐요. 설치한 뒤 Claude Code를 다시 시작해요. 영상 스킬처럼 먼저 깐 스킬은 그대로예요.

### 3. 세팅하기

빈 폴더에서 Claude Code를 열고 이렇게 말해요.

```
프론트 세팅해 줘. 제품 이름은 covi-report, 화면 제목은 Covi 리포트야.
```

제품 이름은 다크 모드 설정을 저장하는 키(`covi.<제품 이름>.color-mode`)에 들어가요. 나중에 바꾸면 사람들이 고른 설정이 사라지니 처음에 정해 주세요. 말하지 않으면 폴더 이름을 써요.

끝나면 Claude가 검사 다섯 개(`check:tokens`, `check:kit`, `build`, `test`, `lint`)의 결과와 첫 화면의 라이트·다크 캡처를 보여 줘요. 직접 보려면 `npm run dev`를 쳐요.

### 4. 그다음

- 화면을 만들 때: "버튼·표·모달이 있는 목록 화면 만들어 줘"처럼 말하면 Claude가 ui-kit에 있는 컴포넌트를 먼저 찾아 받아서 써요. 없어서 새로 만든 컴포넌트는 "ui-kit에 올릴 후보"로 알려 줘요.
- ui-kit이 바뀌었을 때: "ui-kit 바뀐 거 반영해 줘"라고 하면 달라진 파일을 보여 주고, 받아들인 것만 반영해요.
- 작업 규칙은 프로젝트의 `AGENTS.md`에 깔려요. 이 스킬이 없는 에이전트(Codex 등)도 그 파일과 `node tools/covi-kit.mjs run -- <명령>`으로 같은 규칙을 따라요.

## 업데이트

```bash
claude plugin marketplace update covi
claude plugin update codevision-video@covi
```

Claude Code를 다시 시작하면 반영돼요.

레포에 새 스킬이 추가돼도 이미 설치한 스킬은 그대로예요. 새 스킬은 첫 줄로 목록을 갱신한 뒤 `claude plugin install <스킬>@covi`로 따로 설치해요.

## 스킬별 준비물

- `codevision-video`: Node.js 22 이상, Python(numpy 포함), uv, ffmpeg. 처음 쓰는 PC에서는 Claude가 점검하고 빠진 도구의 설치 명령을 알려 줘요. 내레이션과 첫 렌더 준비에는 인터넷 연결이 필요해요.
- `codevision-frontend`: Node.js 22.12 이상(또는 20.19 이상), git, 그리고 비공개 레포 `CodevisionX/covi-ui-kit`을 읽을 수 있는 GitHub 계정이에요. 위 "프론트 세팅 스킬 쓰기"를 봐요.

## 스킬 추가와 수정

- 스킬 하나가 `plugins/<스킬 이름>/` 폴더 하나예요. 새 스킬은 폴더를 만들고 `.claude-plugin/marketplace.json`의 `plugins`에 한 줄을 더해요.
- `version`을 적지 않아서 커밋마다 새 버전으로 배포돼요.
- 공개 레포예요. 고객사 정보, 원본 영상, 사내 서버 주소가 들어가지 않게 푸시 전에 꼭 확인해 주세요.

## 포함된 서드파티

Pretendard 폰트는 SIL Open Font License 1.1을 따라요. 전문은 `plugins/codevision-video/skills/codevision-video/assets/starter/assets/fonts/OFL.txt`에 있어요.
