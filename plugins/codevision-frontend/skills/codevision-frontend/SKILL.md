---
name: codevision-frontend
description: 코드비전 사내 프론트엔드를 사내 디자인 시스템(covi-ui-kit 의 shadcn 레지스트리 @covi) 위에서 세팅·구현·갱신한다. 빈 폴더에 Vite + React + TypeScript + styled-components 프로젝트를 세우고 토큰·기본 컴포넌트·작업 규칙(AGENTS.md)·검사(check:tokens·check:kit)를 레지스트리에서 받아 깐다. '프론트 세팅해 줘', '새 프론트 프로젝트 만들어 줘', '새 웹 화면·대시보드 프로젝트 시작하자', 'ui-kit 컴포넌트 받아 줘', 'covi-ui-kit 바뀐 거 반영해 줘', 'check:kit 이 실패해' 같은 말에 반드시 이 스킬을 쓴다. components.json 에 @covi 레지스트리가 있는 프로젝트에서 화면·버튼·표·모달을 만들 때도 직접 만들기 전에 이 스킬부터 연다.
---

# 코드비전 프론트 세팅

사내 프론트는 색·글자·간격 토큰과 공용 컴포넌트를 covi-ui-kit 한 곳에서 받아 쓴다. 이 스킬은 그 원본을 갖고 있지 않다. 사본을 두면 ui-kit 과 갈라져 낡기 때문이다. 스킬에는 절차, 얇은 뼈대(`assets/starter`), 레지스트리에 닿는 스크립트만 있고, 토큰·컴포넌트·규칙 글·검사 스크립트는 실행할 때 레지스트리에서 받는다.

작업 규칙은 프로젝트 안 `AGENTS.md` 로 깔린다. 그래서 세팅이 끝난 프로젝트에서는 이 스킬이 없는 에이전트(Codex 등)도 같은 규칙을 읽고 `node tools/covi-kit.mjs run -- …` 로 같은 일을 한다. 규칙의 원본은 그 `AGENTS.md` 이고, 이 문서는 절차와 그 요약이다. 둘이 다르면 `AGENTS.md` 를 따른다.

## 스크립트

`<스킬>` 은 이 SKILL.md 가 있는 폴더다(`${CLAUDE_SKILL_DIR}`). 모두 Node 스크립트라 Windows PowerShell 에서도 같은 명령으로 돈다.

| 명령 | 하는 일 |
| --- | --- |
| `node <스킬>/scripts/check-env.mjs` | Node 판, npm, git, GitHub(SSH, gh 로그인 HTTPS)로 covi-ui-kit 에 닿는지, npm 레지스트리, 포트를 본다. 막는 문제가 있으면 종료 코드 1 |
| `node <스킬>/scripts/setup.mjs <폴더> --name <이름> --title "<제목>"` | 빈 폴더 세팅 전부: 뼈대 → 판 번호 맞춤 → `npm install` → `@covi/base` → `AGENTS.md`·`CLAUDE.md` → 검사 다섯 개 |
| `node <스킬>/scripts/capture.mjs <폴더> [--path /주소]` | 개발 서버를 빈 포트에 띄워 1920x1200 라이트·다크를 찍고 내린다 |
| `node <스킬>/scripts/ui-kit.mjs` | covi-ui-kit 을 캐시 폴더에 받아 두고(없을 때만) 그 클론 안의 레지스트리 스크립트 경로를 찍는다. 세팅 전에 레지스트리가 필요하면 `node <찍힌 경로> run -- <명령…>` 으로 쓴다 |

레지스트리에 닿는 길: 레지스트리를 띄우는 스크립트는 이 스킬이 아니라 ui-kit 안(`registry/rules/tools/covi-kit.mjs`)에 있다. 세팅 전에는 `ui-kit.mjs` 가 covi-ui-kit 을 캐시 폴더(Linux `~/.cache/covi/covi-ui-kit`, macOS `~/Library/Caches/covi/covi-ui-kit`, Windows `%LOCALAPPDATA%\covi\covi-ui-kit`)에 받아 두고 그 클론의 스크립트를 쓴다. 세팅 뒤에는 `@covi/rules` 로 받은 프로젝트의 `tools/covi-kit.mjs` 를 쓴다. 이 스크립트가 클론을 갱신·빌드해 `127.0.0.1` 의 빈 포트에 띄우고, `COVI_KIT_URL` 을 넣어 명령을 돌린 뒤 내린다. 클론은 SSH 가 되면 SSH, 아니면 `gh auth login` 한 HTTPS 로 한다. `COVI_KIT_URL` 이 이미 있으면 클론도 띄우기도 하지 않고 그 주소를 쓴다. 사내 서버가 생기면 그 값만 바꾸면 된다. 사용법은 `node tools/covi-kit.mjs` 가 찍는다.

스크립트는 늘 빈 포트를 골라 쓴다. 이미 떠 있는 다른 레지스트리나 개발 서버는 다른 작업 것일 수 있으니 끄지 않는다.

## 가. 세팅

"프론트 세팅해 줘", "새 프론트 프로젝트 만들어 줘" 같은 요청.

1. **어디에 세팅할지 본다.** 요청에 폴더가 없으면 지금 작업 폴더다.
   - 비었거나 `README.md`·`.git`·`.gitignore` 정도만 있다 → 새 프로젝트. 2로 간다.
   - `components.json` 에 `@covi` 가 있다 → 이미 세팅된 프로젝트다. 세팅을 다시 하지 않고 "다. 갱신"의 1번으로 상태만 본다.
   - `package.json` 이 있는 기존 프로젝트 → [references/existing-project.md](references/existing-project.md).
   - 그 밖의 파일이 있다 → 무엇을 할지 사람에게 묻는다. 남의 파일을 지우거나 덮지 않는다.
2. **환경을 점검한다.** `node <스킬>/scripts/check-env.mjs`. ✗ 가 있으면 출력의 `→` 안내를 사람에게 보여 주고 멈춘다. 설치나 로그인은 사람이 해야 하는 일이다. GitHub 에 닿지 않는 경우는 [references/troubleshooting.md](references/troubleshooting.md).
3. **이름을 정한다.** `--name` 은 영문 소문자와 `-` 로 된 제품 이름이고, 테마 저장 키 `covi.<이름>.color-mode` 에 들어간다. `--title` 은 화면 헤더에 보이는 이름이다. 요청에 없으면 둘 다 폴더 이름으로 하고 보고에서 알린다. 저장 키는 나중에 바꾸면 사람들이 고른 다크 설정을 못 읽으니, 이름이 요청에 있으면 꼭 쓴다. 이름을 묻느라 세팅을 멈추지는 않는다.
4. **세팅한다.** `node <스킬>/scripts/setup.mjs <폴더> --name <이름> --title "<제목>"`. 처음에는 클론과 `npm install` 로 몇 분 걸린다. 마지막 줄이 "세팅 통과"여야 한다. ✗ 가 있으면 그 단계의 출력을 읽고 원인을 고친 뒤 실패한 명령만 다시 돌린다(예: `node tools/covi-kit.mjs run -- npm run check:kit`). `setup.mjs` 는 빈 폴더 전용이라 두 번째는 "이미 세팅된 프로젝트"라며 멈춘다.
5. **첫 화면을 본다.** `node <스킬>/scripts/capture.mjs <폴더>`. 찍힌 `light.png`·`dark.png` 를 직접 열어 본다. 헤더의 제품 이름과 오른쪽 위 테마 버튼, "받은 것" 카드, 버튼 두 개가 보이고, 다크에서 배경이 어둡고 글자가 읽히면 된다. 글꼴이 깨지거나 색이 빠졌으면 `src/app/main.tsx` 의 import 를 본다.
6. **보고한다.** 이 순서로 짧게.
   - 폴더, 제품 이름, 테마 저장 키
   - 받은 것: `@covi/base`(토큰 4개 파일, 전역 스타일, Pretendard, 테마 전환, 기본 컴포넌트 7개, 검사 스크립트 2개, 레지스트리 스크립트 `tools/covi-kit.mjs`), `AGENTS.md`(공통 규칙 + 이 레포 규칙), `CLAUDE.md`(`@AGENTS.md`)
   - 검사 다섯 개(`check:tokens`, `check:kit`, `build`, `test`, `lint`)의 결과
   - 캡처 두 장의 경로, 직접 띄우려면 `npm run dev`
   - `git init` 만 했고 커밋은 하지 않았다는 것
   - 다음 할 일: `AGENTS.md` 의 "이 레포 규칙"에 제품 규칙 적기, 화면은 "나. 구현"대로

## 나. 구현

`@covi` 레지스트리로 세팅된 프로젝트에서 화면이나 컴포넌트를 만들 때.

1. **프로젝트의 `AGENTS.md` 를 먼저 읽는다.** 공통 규칙(토큰, 받은 파일, 검사)과 이 레포 규칙(폴더, 레지스트리 명령)이 다 거기 있다.
2. **만들기 전에 찾는다.** 화면에 필요한 부품을 적고 레지스트리에 있는지 본다. 목록이 길지 않으니 전체를 한 번 보는 것이 빠르다.
   ```bash
   node tools/covi-kit.mjs run -- npx shadcn@4.23.1 search @covi             # 이름과 "언제 쓰는 컴포넌트인지"
   node tools/covi-kit.mjs run -- npx shadcn@4.23.1 search @covi -q table    # 낱말로 좁히기
   node tools/covi-kit.mjs run -- npx shadcn@4.23.1 view @covi/table         # 파일과 의존 항목
   ```
   버튼, 표, 모달, 확인 대화 상자, 입력, 선택, 탭, 토스트, 배지, 카드, 차트처럼 흔한 것은 거의 다 있다. 직접 만든 버튼이나 표가 하나 생기면 제품마다 모양이 갈라지기 시작한다.
3. **있으면 받는다.** 필요한 항목을 한 명령에 모아 받는다. `--overwrite` 는 붙이지 않는다.
   ```bash
   node tools/covi-kit.mjs run -- npx shadcn@4.23.1 add @covi/table @covi/modal @covi/input
   ```
   이미 받은 파일이 레지스트리 판과 달라 shadcn 이 덮을지 물으면 N 으로 답하고 "다. 갱신"을 따른다. 받은 파일(`src/shared/ui/<이름>/` 등)은 고치지 않는다. 쓰는 법은 받은 파일의 props 타입을 읽어서 안다.
4. **없으면 토큰 규칙대로 만든다.**
   - 둘 곳: 그 화면에서만 쓰면 `src/pages/<화면>/ui/`, 여러 화면의 조각이면 `src/widgets/`, 업무 데이터를 그리는 작은 조각이면 `src/entities/`, 제품 전체 공용이면 `src/shared/ui/` 에 두고 `tools/check-ui-kit.config.json` 의 `localOnly` 에 이유를 적는다.
   - 스타일: 색은 시맨틱 토큰(`--color-fg-*`·`--color-bg-*`·`--color-stroke-*`)만 쓴다. 색 값(`#fff`, `rgb()`), `--color-palette-*`, `backdrop-filter` 는 `check:tokens` 가 막는다. 크기는 단계 토큰(`--dimension-xN`, `--font-size-tN`, `--radius-rN`)으로, 카드·패널은 `surfaceMixin`, 모달·드롭다운처럼 뜨는 면은 `overlayMixin` 으로.
   - 버튼은 `styled.button` 으로 새로 만들지 않고 `@covi/button` 을 쓴다. 클릭되는 행이나 아이콘 버튼처럼 모양이 달라야 하면 그 이유를 보고에 적는다.
   - 첫 화면 자리에 새 화면을 붙이면 세팅 안내 화면 `src/pages/home`(테스트 포함)은 지운다.
   - 다른 제품에도 쓸 만하면 보고(PR 이면 PR 본문)에 **"ui-kit 에 올릴 후보"** 로 적는다. 기준: 두 제품 이상에서 쓰거나 쓸 것이 분명하고, 특정 화면의 데이터 모양에 묶여 있지 않고, 토큰만 쓴다.
5. **끝내기 전에 검사한다.**
   ```bash
   npm run check:tokens
   node tools/covi-kit.mjs run -- npm run check:kit
   npm run build
   npm test
   npm run lint
   ```
   화면은 `node <스킬>/scripts/capture.mjs <폴더> --path /<주소>` 로 라이트·다크를 찍어 직접 본다. 라우터가 없으면 첫 화면(`/`)에 붙여서 본다.
6. **보고한다.** 만든 화면, 받은 항목, 직접 만든 것과 그 이유, ui-kit 에 올릴 후보, 검사 결과, 캡처 경로.

## 다. 갱신

ui-kit 이 바뀌었거나 `check:kit` 이 실패할 때.

1. **무엇이 다른지 본다.** `node tools/covi-kit.mjs run -- npm run check:kit`. 출력에서 "레지스트리 판과 다른 파일", "받은 항목인데 없는 파일", "다시 받기:" 아래 명령, "손으로 맞출 것"을 읽는다.
2. **차이를 사람에게 보여 준다.** 다른 파일마다:
   ```bash
   node tools/covi-kit.mjs run -- npx shadcn@4.23.1 add @covi/<이름> --diff <파일 경로>
   ```
   받은 파일을 이 레포에서 일부러 고친 것인지(`git log -- <파일>`), ui-kit 쪽이 바뀐 것인지 구분해서 알린다. 이 레포의 수정이 맞다면 덮지 말고 ui-kit 에 먼저 올려야 한다.
3. **받아들인 것만 반영한다.** "다시 받기"에 적힌 명령을 그대로, 받아들인 항목만 남겨 돌린다.
   ```bash
   node tools/covi-kit.mjs run -- npx shadcn@4.23.1 add @covi/<이름> … --overwrite
   ```
   - `--overwrite` 없는 `add` 나 `add -y` 로는 갱신되지 않는다. shadcn 4.23.1 은 내용이 다른 기존 파일을 묻기만 하고 넘어간다.
   - "손으로 맞출 것"에 나온 항목은 `forked`(일부러 다르게 둔 파일)까지 덮으므로 `--overwrite` 로 받지 않고 `--diff` 를 보며 손으로 맞춘다.
   - `@covi/base --overwrite` 로 한꺼번에 갱신하지 않는다.
   - "다시 받기"에 `src/app/styles/global.css` 가 있으면 그 파일에만 있던 제품 스타일을 먼저 `src/app/styles/product.css` 로 옮긴다.
4. **공통 규칙 섹션을 맞춘다.** `node tools/covi-kit.mjs run -- npm run check:kit -- --write-rules`. `AGENTS.md` 의 `covi-rules` 마커 사이만 바뀐다.
5. **다시 검사한다.** `node tools/covi-kit.mjs run -- npm run check:kit` 이 "통과"(종료 코드 0)인지, 그리고 `build`·`test`·`lint`. 바뀐 컴포넌트가 화면에 보이면 캡처로 확인한다.
6. **보고한다.** 달라졌던 파일과 항목, 반영한 것과 남긴 것(이유), 검사 결과.

ui-kit 을 고치는 중인 클론에서 미리 받아 보려면 명령 앞에 `COVI_KIT_DIR=<그 클론>` 을 붙인다. 그 클론은 갱신하지 않고 그대로 빌드한다.

## 하지 않는 것

- 토큰·컴포넌트를 다른 레포나 이 스킬에서 손으로 복사하지 않는다. 늘 레지스트리에서 받는다.
- 받은 파일을 이 레포에서 고치지 않는다. 고칠 것은 ui-kit PR 로 올리고 다시 받는다.
- shadcn 을 `package.json` 의존성에 넣지 않는다. `npx shadcn@4.23.1` 로만 쓴다.
- `components.json` 의 `tailwind` 칸은 값을 비운 채 남겨 둔다. Tailwind 없는 프로젝트에서 shadcn 이 도는 모양이 이것이고, `baseColor` 를 채우면 받을 때마다 외부 주소(ui.shadcn.com)를 부른다.
- 다른 작업이 쓰는 포트·프로세스를 끄지 않는다.

## 막혔을 때

GitHub 접근(SSH·HTTPS·인증서 가로채기), npm 레지스트리, 캡처용 브라우저, Windows 에서의 차이는 [references/troubleshooting.md](references/troubleshooting.md) 에 있다.
