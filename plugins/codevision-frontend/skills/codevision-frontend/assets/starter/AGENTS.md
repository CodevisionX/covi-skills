# AGENTS.md

## 이 레포 규칙

이 레포에만 있는 규칙이에요. 화면 구성, 환경 변수, 배포 경로가 정해지면 여기에 더 적어요.

### 레지스트리에 닿기

위 공통 규칙의 명령 가운데 레지스트리가 필요한 것(`shadcn search`·`view`·`add`, `check:kit`)은 `npm run kit --` 를 앞에 붙여 돌려요. `tools/covi-kit.mjs` 가 covi-ui-kit 을 캐시 폴더에 클론(있으면 갱신)하고 빌드해서, 이 PC 의 빈 포트에 레지스트리를 잠깐 띄우고 `COVI_KIT_URL` 을 넣어 명령을 돌린 뒤 내려요. ui-kit 클론을 따로 둘 필요가 없어요.

```bash
npm run kit -- npx shadcn@4.23.1 search @covi -q table   # 찾기
npm run kit -- npx shadcn@4.23.1 add @covi/table         # 받기
npm run kit -- npm run check:kit                         # 레지스트리 판과 같은지
npm run kit -- npm run check:kit -- --write-rules        # 공통 규칙 섹션을 레지스트리 판으로
```

- `COVI_KIT_URL` 이 이미 있으면 클론·띄우기 없이 그 주소를 써요. 사내 레지스트리 서버가 생기면 이 값만 바꿔요.
- covi-ui-kit 은 비공개 레포라 GitHub 계정에 읽기 권한이 있어야 해요. SSH 가 되면 SSH, 아니면 `gh auth login` 한 HTTPS 로 받아요. 둘 다 안 되면 스크립트가 고치는 방법을 알려 줘요.
- 고치는 중인 ui-kit 클론에서 받아 보려면 `COVI_KIT_DIR=<그 클론>` 을 붙여요. 그 클론은 갱신하지 않고 그대로 빌드해요.

### 폴더

FSD 구조예요. 위 층은 아래 층만 import 해요(`app` → `pages` → `widgets` → `entities` → `shared`).

| 폴더 | 두는 것 |
| --- | --- |
| `src/app` | 진입점, 전역 스타일(`styles/`), 테마(`theme/`), 화면 틀 |
| `src/pages` | 주소 하나에 화면 하나. `pages/<이름>/ui/<이름>Page.tsx` 와 `index.ts` |
| `src/widgets` | 여러 컴포넌트를 묶은 화면 조각(표 + 검색 + 페이지 넘김 등) |
| `src/entities` | 업무 데이터 타입과 그 데이터를 그리는 작은 조각 |
| `src/shared/ui`, `src/shared/lib` | 레지스트리에서 받은 컴포넌트·훅. 이 레포에서 만든 공용 컴포넌트도 여기에 두고 `tools/check-ui-kit.config.json` 의 `localOnly` 에 적어요 |

### 테마 저장 키

`src/app/main.tsx` 의 `storageKey` 와 `index.html` 의 첫 페인트 스크립트는 같은 키(`__STORAGE_KEY__`)를 써요. 사람들이 고른 다크 설정이 이 키에 저장돼서, 바꾸면 그 설정을 못 읽어요.
