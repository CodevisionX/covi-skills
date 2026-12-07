# 기존 프로젝트에 붙이기

`setup.mjs` 는 빈 폴더 전용이다. `package.json` 이 있는 프로젝트에는 같은 결과를 하나씩 만든다. Vite + React + TypeScript + styled-components 프로젝트 기준이고, 다른 번들러(Next.js 등)나 다른 스타일 방식(Tailwind, CSS Modules)이면 진입점·별칭·스타일이 달라지므로 시작 전에 사람에게 묻는다.

ui-kit 쪽 원본 설명은 캐시 클론의 `README.md` 에 있다. "받는 프로젝트 준비", "새 프로젝트 시작" 절을 같이 읽는다. `node <스킬>/scripts/ui-kit.mjs` 가 클론을 받아 두고 그 안의 레지스트리 스크립트 경로를 찍는다. 아래 `<KIT>` 는 그 경로이고, 그 경로에서 `registry/rules/tools/covi-kit.mjs` 를 뺀 폴더가 클론이다.

## 먼저 볼 것

- 토큰이나 공용 컴포넌트를 다른 레포에서 손으로 복사해 쓰고 있는가(`src/**/tokens/*.css`, `--color-` 정의, ui-kit 과 같은 이름의 컴포넌트). 그렇다면 이것은 세팅이 아니라 옮기기다. 화면이 바뀔 수 있으니 범위와 순서를 사람과 정하고, 바꾸기 전후 화면을 찍어 비교한다.
- git 작업 트리가 깨끗한가. 받은 뒤 `git diff` 로 무엇이 바뀌었는지 보여 줄 수 있어야 한다.
- 이미 `@` 별칭을 다른 폴더에 쓰고 있는가. 그렇다면 바꾸기 전에 묻는다.

## 순서

명령은 모두 프로젝트 폴더에서 돌린다.

1. `<스킬>/assets/starter/components.json` 을 프로젝트 루트에 그대로 복사한다.
2. 별칭을 둔다. `tsconfig.app.json`(없으면 `tsconfig.json`)의 `compilerOptions.paths` 에 `"@/*": ["./src/*"]`, `vite.config.ts` 의 `resolve.alias` 에 `'@'` → `src`. Vite 는 tsconfig 의 `paths` 를 읽지 않아서 둘 다 필요하다.
3. 기본 묶음을 받는다. `--overwrite` 는 붙이지 않는다.
   ```bash
   node <KIT> run -- npx shadcn@4.23.1 add @covi/base
   ```
   같은 자리에 내용이 다른 파일이 있으면 shadcn 이 덮을지 묻는다. N 으로 답하고 그 파일 목록을 사람에게 보여 준 뒤 하나씩 정한다.
4. 공통 규칙을 쓴다.
   ```bash
   node <KIT> run -- node tools/check-ui-kit.mjs --write-rules
   ```
   `AGENTS.md` 가 있으면 제목 아래에 공통 규칙 섹션을 넣고 원래 글은 그 아래 "이 레포 규칙"으로 남긴다. `CLAUDE.md` 가 없으면 `@AGENTS.md` 한 줄로 만들고, 있는데 `@AGENTS.md` 가 없으면 실패하니 그 한 줄을 넣는다.
5. 레지스트리 스크립트는 3번에서 `@covi/rules` 로 `tools/covi-kit.mjs` 에 들어왔다. 이제부터 레지스트리 명령은 `node tools/covi-kit.mjs run -- <명령>` 으로 돌린다. `<스킬>/assets/starter/AGENTS.md` 의 "테마 저장 키" 절을 프로젝트 `AGENTS.md` 의 마커 밖 "이 레포 규칙"에 옮긴다. "폴더" 절은 그 프로젝트의 실제 구조에 맞게 고쳐 쓴다.
6. `package.json` 의 `scripts` 에 넣는다.
   ```json
   "check:tokens": "node tools/check-tokens.mjs",
   "check:kit": "node tools/check-ui-kit.mjs"
   ```
   공통 규칙은 `npm test`(vitest)와 `npm run lint`(biome)도 쓴다. 없으면 더하되, 이미 다른 린터·포매터(ESLint, Prettier)를 쓰면 바꾸지 말고 묻는다. 포매터가 받은 파일을 다시 쓰면 `check:kit` 이 "다른 파일"로 실패하므로 받은 파일은 그 포매터의 무시 목록에 넣는다.
7. 진입점을 잇는다. `src/main.tsx`(또는 진입 파일)에서 `global.css` 를 불러오고 그다음에 `src/app/styles/product.css` 를 불러온다. 앱을 `<ThemeProvider storageKey="covi.<제품>.color-mode">` 로 감싼다. `index.html` 의 첫 페인트 스크립트는 `<스킬>/assets/starter/index.html` 과 같게 두고 키를 맞춘다. 이미 쓰던 테마 저장 키가 있으면 그 키를 그대로 쓴다. 바꾸면 사람들이 고른 다크 설정이 사라진다.
8. Vite 템플릿이 남긴 `src/index.css`·`src/App.css` 처럼 색 값이 든 파일은 `check:tokens` 에 걸린다. 제품 스타일이면 토큰으로 바꿔 `product.css` 로 옮기고, 템플릿 잔재면 import 와 함께 지운다.
9. "가. 세팅"의 검사·캡처·보고를 그대로 한다. `check:kit` 은 `node tools/covi-kit.mjs run -- npm run check:kit` 으로 돌린다.
