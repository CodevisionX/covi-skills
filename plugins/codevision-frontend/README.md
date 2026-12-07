# codevision-frontend

새 프론트 프로젝트를 사내 디자인 시스템(covi-ui-kit) 위에서 시작하는 스킬입니다. 빈 폴더에서 "프론트 세팅해 줘"라고 하면 Vite + React + TypeScript + styled-components 프로젝트를 만들고, 사내 토큰·기본 컴포넌트·작업 규칙·검사를 함께 깝니다. 화면을 만들 때는 ui-kit 에 있는 컴포넌트를 먼저 받아 쓰고, ui-kit 이 바뀌면 달라진 것을 보여 주고 갱신합니다.

[← 스킬 목록으로](../../README.md)

## 준비물

| 항목 | 기준 |
| --- | --- |
| Node.js | 22.12 이상, 또는 20.19 이상 |
| npm, git | 설치되어 있으면 됩니다 |
| GitHub 계정 | `CodevisionX/covi-ui-kit` 읽기 권한. 비공개 레포라 권한이 없으면 조직 관리자에게 요청합니다 |
| GitHub 접속 | SSH 키 등록, 또는 GitHub CLI 로그인 중 하나 |

스킬은 SSH 로 먼저 받아 보고, 안 되면 GitHub CLI 로그인으로 HTTPS 를 씁니다. 둘 중 하나만 되면 됩니다.

```bash
# SSH 키 등록
ssh-keygen -t ed25519
gh ssh-key add ~/.ssh/id_ed25519.pub   # 또는 GitHub 웹 Settings → SSH and GPG keys
ssh -T git@github.com                  # 처음 한 번 yes

# 또는 GitHub CLI 로그인 (GitHub.com → HTTPS → 브라우저 로그인)
gh auth login
```

> **참고**
> 회사 방화벽이 HTTPS 를 가로채는 망에서는 HTTPS 로 받지 못합니다. 그런 곳에서는 SSH 키를 등록합니다.

세팅을 시작하면 Claude 가 이 PC 를 먼저 점검합니다. 빠진 것이 있으면 고치는 명령을 보여 주고 멈춥니다. 설치와 로그인은 사람이 합니다.

## 설치

```bash
claude plugin marketplace add https://github.com/CodevisionX/covi-skills.git
claude plugin install codevision-frontend@covi
```

`covi` 마켓을 이미 등록했다면 첫 줄 대신 `claude plugin marketplace update covi` 를 칩니다. 설치한 뒤 Claude Code 를 다시 시작합니다.

## 쓰는 법

### 새 프로젝트 세팅하기

빈 폴더에서 Claude Code 를 열고 이렇게 말합니다. `README.md`, `.git`, `.gitignore` 정도는 있어도 됩니다.

```
프론트 세팅해 줘. 제품 이름은 covi-report, 화면 제목은 Covi 리포트야.
```

- 제품 이름은 다크 모드 설정을 저장하는 키(`covi.<제품 이름>.color-mode`)에 들어갑니다. 나중에 바꾸면 사람들이 고른 설정이 사라지니 처음에 정합니다. 말하지 않으면 폴더 이름을 씁니다.
- 처음에는 ui-kit 받기와 `npm install` 로 몇 분 걸립니다.
- 끝나면 검사 다섯 개(`check:tokens`, `check:kit`, `build`, `test`, `lint`)의 결과와 첫 화면의 라이트·다크 캡처를 보여 줍니다. 직접 보려면 `npm run dev` 를 칩니다.
- `git init` 까지만 하고 커밋은 하지 않습니다.

`package.json` 이 이미 있는 프로젝트에는 뼈대를 덮지 않고 필요한 것을 하나씩 붙입니다.

### 화면 만들기

"버튼·표·모달이 있는 목록 화면 만들어 줘"처럼 말합니다. Claude 가 ui-kit 에 있는 컴포넌트를 먼저 찾아 받습니다. ui-kit 에 없어서 새로 만든 것은 토큰 규칙대로 만들고, 다른 제품에도 쓸 만하면 "ui-kit 에 올릴 후보"로 알려 줍니다.

### ui-kit 변경 반영하기

"ui-kit 바뀐 거 반영해 줘"라고 합니다. 달라진 파일과 차이를 보여 주고, 받아들인 항목만 다시 받습니다.

받은 파일은 제품 레포에서 고치지 않습니다. 고칠 것은 ui-kit PR 로 올리고, 머지된 뒤 다시 받습니다.

### 스킬 없이 쓰기

세팅된 프로젝트는 작업 규칙(`AGENTS.md`)과 레지스트리 스크립트(`tools/covi-kit.mjs`)를 갖고 있습니다. 그래서 이 스킬이 없는 에이전트(Codex 등)나 사람도 같은 명령을 씁니다.

```bash
node tools/covi-kit.mjs run -- npx shadcn@4.23.1 search @covi      # 컴포넌트 목록
node tools/covi-kit.mjs run -- npx shadcn@4.23.1 add @covi/table   # 받기
node tools/covi-kit.mjs run -- npm run check:kit                   # ui-kit 판과 비교
```

## 동작 방식

스킬에는 토큰과 컴포넌트가 들어 있지 않습니다. 사본을 두면 ui-kit 과 갈라져 낡기 때문입니다. 필요할 때마다 covi-ui-kit 원본에서 받습니다.

```mermaid
flowchart LR
  subgraph net["인터넷"]
    skills["covi-skills<br/>공개"]
    kit["covi-ui-kit<br/>비공개"]
    npm["npm 레지스트리"]
  end
  subgraph pc["이 PC"]
    plugin["스킬 설치본"]
    cache["ui-kit 클론<br/>캐시 폴더"]
    reg["임시 레지스트리<br/>127.0.0.1:빈 포트"]
  end
  subgraph app["새 프로젝트"]
    skel["뼈대<br/>package.json · components.json"]
    files["받은 소스 파일<br/>토큰 · 컴포넌트 · tools/"]
    mods["node_modules"]
  end
  skills -->|plugin install| plugin
  kit ==>|"git clone · fetch<br/>GitHub 계정 필요"| cache
  cache -->|shadcn build| reg
  reg -->|shadcn add| files
  npm -->|npm install| mods
  plugin -->|뼈대 복사| skel
  linkStyle 1 stroke:#d4084f,stroke-width:3px
```

1. `covi-kit.mjs` 가 covi-ui-kit 을 캐시 폴더에 clone 합니다. 이미 있으면 fetch 로 ui-kit main 과 똑같이 맞춥니다.
2. 그 클론에서 `npx shadcn build` 로 항목마다 JSON 을 만들고, `127.0.0.1` 의 빈 포트에 띄웁니다.
3. shadcn 이 `components.json` 의 `@covi` 주소(`${COVI_KIT_URL}/r/{name}.json`)로 JSON 을 받습니다. JSON 안에 파일 내용과 놓을 경로가 들어 있어서 shadcn 은 GitHub 에 가지 않습니다.
4. 명령이 끝나면 서버를 내립니다. 받은 파일은 npm 패키지가 아니라 소스 파일이라 프로젝트에 커밋합니다. 그래서 빌드와 배포에는 ui-kit 도 GitHub 계정도 필요 없습니다.

캐시 폴더는 Linux `~/.cache/covi/covi-ui-kit`, macOS `~/Library/Caches/covi/covi-ui-kit`, Windows `%LOCALAPPDATA%\covi\covi-ui-kit` 입니다.

### GitHub 계정이 필요한 곳

| 하는 일 | 닿는 곳 | GitHub 계정 |
| --- | --- | --- |
| 스킬 설치·업데이트 | covi-skills (공개) | 필요 없음 |
| `npm install`, `npx shadcn` | npm 레지스트리 | 필요 없음 |
| ui-kit 처음 받기 | covi-ui-kit (비공개), `git clone` | **필요** |
| 레지스트리 명령마다 ui-kit 갱신 | covi-ui-kit (비공개), `git fetch` | **필요**. 안 되면 캐시에 있던 판으로 계속합니다 |
| shadcn 이 파일 받기 | `127.0.0.1` (이 PC) | 필요 없음 |
| build, test, lint, 배포 빌드 | 이 PC, 커밋된 파일 | 필요 없음 |

사내 레지스트리 서버가 생기면 `COVI_KIT_URL` 에 그 주소만 주면 됩니다. clone 과 fetch 를 건너뛰어서 GitHub 계정이 필요 없어집니다. ui-kit 을 고치는 중인 클론에서 미리 받아 보려면 명령 앞에 `COVI_KIT_DIR=<그 클론>` 을 붙입니다.

## 세팅하면 생기는 것

| 경로 | 내용 | 출처 |
| --- | --- | --- |
| `package.json`, `vite.config.ts`, `components.json`, `src/app/main.tsx`, `src/pages/home/` | 뼈대와 세팅 안내 첫 화면 | 스킬 |
| `src/app/styles/tokens/` | 색·간격·글자 토큰 4개 파일 | ui-kit |
| `src/app/styles/global.css`, `pretendard.css` | 전역 스타일, Pretendard 글꼴 | ui-kit |
| `src/app/theme/` | 라이트·다크 전환 | ui-kit |
| `src/shared/ui/` | 기본 컴포넌트 7개: Button, Card, Badge, KpiCard, Modal, Spinner, DarkModeToggle | ui-kit |
| `tools/` | `check-tokens.mjs`, `check-ui-kit.mjs`, `covi-kit.mjs` | ui-kit |
| `AGENTS.md`, `CLAUDE.md` | 작업 규칙. 공통 규칙 칸은 ui-kit 에서 받고, 이 레포 규칙 칸은 직접 채웁니다 | ui-kit + 스킬 |

## 막혔을 때

| 오류 | 할 일 |
| --- | --- |
| `Permission denied (publickey)` | SSH 키를 GitHub 계정에 등록합니다 |
| `Host key verification failed` | `ssh -T git@github.com` 을 한 번 돌려 `yes` 로 답합니다 |
| `Repository not found` | 계정에 covi-ui-kit 읽기 권한이 없습니다. 조직 관리자에게 요청합니다 |
| `could not read Username` | `gh auth login` 으로 로그인합니다 |
| `SSL certificate problem` | HTTPS 를 가로채는 망입니다. SSH 키를 씁니다 |
| `check:kit` 이 "검사를 건너뛰었습니다"로 끝남 | `node tools/covi-kit.mjs run -- npm run check:kit` 으로 돌립니다 |

22번 포트가 막힌 망, npm 프록시, 캡처, Windows 에서의 차이는 [막혔을 때 자세히](skills/codevision-frontend/references/troubleshooting.md)에 있습니다.

## 스킬 고치기

| 경로 | 내용 |
| --- | --- |
| [`SKILL.md`](skills/codevision-frontend/SKILL.md) | Claude 가 따르는 절차: 세팅, 화면 만들기, 갱신 |
| `skills/codevision-frontend/scripts/` | `check-env.mjs`(환경 점검), `setup.mjs`(세팅), `capture.mjs`(캡처), `ui-kit.mjs`(ui-kit 처음 받기) |
| `skills/codevision-frontend/assets/starter/` | 뼈대 |
| `skills/codevision-frontend/references/` | 기존 프로젝트에 붙이기, 막혔을 때 |

레지스트리를 띄우는 `covi-kit.mjs` 는 이 스킬이 아니라 covi-ui-kit 의 `registry/rules/tools/` 에 있습니다. 원본이 한 곳이어야 `check:kit` 이 판을 맞출 수 있습니다.
