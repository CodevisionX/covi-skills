# 막혔을 때

## covi-ui-kit 을 받지 못한다

covi-ui-kit 은 비공개 레포라 CodevisionX 조직에서 읽기 권한을 받은 GitHub 계정이 필요하다. 처음 받는 `ui-kit.mjs` 와 갱신하는 `covi-kit.mjs` 는 SSH 로 먼저 받고, 안 되면 HTTPS 로 받는다. 둘 다 실패하면 두 오류와 고치는 방법을 함께 출력한다. 어느 쪽이든 하나만 되면 된다.

| 오류 | 뜻 | 할 일 |
| --- | --- | --- |
| `Permission denied (publickey)` | SSH 키가 GitHub 계정에 없다 | `ssh-keygen -t ed25519` → `gh ssh-key add ~/.ssh/id_ed25519.pub`(또는 GitHub 웹 Settings → SSH and GPG keys) |
| `Host key verification failed` | 이 PC 가 github.com 에 처음 SSH 로 붙는다 | 사람이 `ssh -T git@github.com` 을 한 번 돌려 `yes` 로 답한다 |
| `Repository not found` | 계정에 covi-ui-kit 읽기 권한이 없다 | 조직 관리자에게 권한을 요청한다 |
| `could not read Username` | HTTPS 자격 증명이 없다 | `gh auth login`(GitHub.com → HTTPS → 브라우저 로그인) |
| `SSL certificate problem` | 회사 방화벽이 TLS 를 가로채는 망이다 | SSH 를 쓴다. 이런 망에서도 `github.com:22` 는 열려 있는 경우가 많다 |
| `Connection timed out`(22번 포트) | 22번 포트가 막혔다 | 아래 "443 번 포트로 SSH" |

설치·로그인·키 등록은 사람이 하는 일이다. 에이전트는 위 명령을 보여 주고, 사람이 끝냈다고 하면 같은 명령을 다시 돌린다.

### 443 번 포트로 SSH

GitHub 은 `ssh.github.com` 의 443 번 포트로도 SSH 를 받는다. `~/.ssh/config` 에 아래를 넣으면 `git@github.com` 주소가 그대로 그쪽으로 간다.

```
Host github.com
  Hostname ssh.github.com
  Port 443
  User git
```

### 갱신만 실패할 때

캐시 클론이 이미 있으면 `covi-kit.mjs` 는 갱신이 실패해도 "캐시에 있던 판으로 계속해요"라고 알리고 그 판으로 이어 간다. 출력된 커밋이 오래됐으면 사람에게 알린다. 캐시가 깨졌으면(빌드가 계속 실패 등) 사람에게 캐시 폴더(`node tools/covi-kit.mjs where`)를 지워 달라고 하고 다시 돌린다.

## npm 레지스트리에 닿지 않는다

`npm install` 과 `npx shadcn@4.23.1`, `npx playwright` 는 `registry.npmjs.org` 를 쓴다. 회사 프록시가 있으면 `npm config get proxy`·`npm config get https-proxy` 를 본다. TLS 를 가로채는 망이면 회사 루트 인증서를 `npm config set cafile <파일>` 로 넣어야 한다. 인증서 파일은 사람이 IT 담당에게 받는다. `strict-ssl false` 로 검사를 끄지 않는다.

## 레지스트리를 띄우지 못한다

- `레지스트리 빌드가 실패했어요`: 출력된 shadcn 오류를 본다. `node tools/covi-kit.mjs sync` 로 빌드만 다시 돌려 볼 수 있다.
- `레지스트리를 띄우지 못했어요`: 보안 프로그램이 `127.0.0.1` 포트 열기를 막는지 본다. 사내 서버나 다른 PC 에 띄운 레지스트리가 있으면 `COVI_KIT_URL=<주소>` 로 그쪽을 쓴다.

## check:kit 이 "검사를 건너뛰었습니다"로 끝난다

`COVI_KIT_URL` 없이 돌린 것이다. `node tools/covi-kit.mjs run -- npm run check:kit` 으로 돌린다. 건너뜀은 통과가 아니다(종료 코드 1).

## 캡처가 안 된다

- `화면을 찍지 못했어요`: `capture.mjs` 는 이미 깔린 Chrome, Edge 순으로 쓰고, 둘 다 없으면 Playwright 의 Chromium 을 쓴다. 셋 다 없으면 출력된 `npx -y playwright@<판> install chromium` 을 사람 동의를 받아 한 번 돌린다(150MB 안팎).
- 빈 화면이 찍힌다: `npm run dev` 로 띄워 브라우저 콘솔과 터미널 오류를 본다. 대개 import 경로나 `ThemeProvider` 가 빠진 것이다.
- 개발 서버가 안 뜬다: `npm install` 이 끝났는지, `node_modules/vite` 가 있는지 본다.

## Windows

- 환경 변수는 PowerShell 에서 `$env:COVI_KIT_DIR="C:\work\covi-ui-kit"; node tools/covi-kit.mjs run -- npm run check:kit` 처럼 넣는다. `VAR=값 명령` 형태는 PowerShell 에서 안 된다.
- 뼈대의 `.gitattributes` 가 줄바꿈을 LF 로 고정한다. biome 이 LF 로 포맷하고 `check:kit` 이 받은 파일을 비교하기 때문이다. 기존 프로젝트에서 `npm run lint` 가 모든 파일의 포맷 오류를 내면 줄바꿈(CRLF)부터 본다.
