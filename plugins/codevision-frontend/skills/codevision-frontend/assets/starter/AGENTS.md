# AGENTS.md

## 이 레포 규칙

이 레포에만 있는 규칙이에요. 화면 구성, 환경 변수, 배포 경로가 정해지면 여기에 더 적어요.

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
