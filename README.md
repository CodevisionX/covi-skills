# 코드비전 사내 스킬

코드비전에서 쓰는 Claude Code 스킬을 모아 둔 레포예요. 마켓플레이스 이름은 `covi`이고, 필요한 스킬만 골라 설치해요.

## 스킬

| 스킬 | 하는 일 | 이렇게 말해요 |
| --- | --- | --- |
| `codevision-video` | 녹화본이나 내용만 주면 회사 색, Pretendard, Supertonic 내레이션으로 설명 영상을 만들어요. | "이 녹화본에 설명 입혀서 영상 만들어줘" |

## 설치

Claude Code가 설치되어 있으면 돼요. 공개 레포라 GitHub 로그인이나 권한 요청은 필요 없어요.

```bash
claude plugin marketplace add https://github.com/CodevisionX/covi-skills.git
claude plugin install codevision-video@covi
```

첫 줄은 PC마다 한 번만 치면 돼요. 이미 등록했다면 둘째 줄로 원하는 스킬만 설치해요.

예전 이름(`covi-video-skill`)으로 등록한 PC도 그대로 동작해요. GitHub가 옛 주소를 새 주소로 넘겨 줘요.

자동 업데이트는 기본으로 꺼져 있어요. 켜려면 Claude Code에서 `/plugin` → Marketplaces → `covi` → Enable auto-update를 선택해요.

## 업데이트

```bash
claude plugin marketplace update covi
claude plugin update codevision-video@covi
```

Claude Code를 다시 시작하면 반영돼요.

레포에 새 스킬이 추가돼도 이미 설치한 스킬은 그대로예요. 새 스킬은 첫 줄로 목록을 갱신한 뒤 `claude plugin install <스킬>@covi`로 따로 설치해요.

## 스킬별 준비물

- `codevision-video`: Node.js 22 이상, Python(numpy 포함), uv, ffmpeg. 처음 쓰는 PC에서는 Claude가 점검하고 빠진 도구의 설치 명령을 알려 줘요. 내레이션과 첫 렌더 준비에는 인터넷 연결이 필요해요.

## 스킬 추가와 수정

- 스킬 하나가 `plugins/<스킬 이름>/` 폴더 하나예요. 새 스킬은 폴더를 만들고 `.claude-plugin/marketplace.json`의 `plugins`에 한 줄을 더해요.
- `version`을 적지 않아서 커밋마다 새 버전으로 배포돼요.
- 공개 레포예요. 고객사 정보, 원본 영상, 사내 서버 주소가 들어가지 않게 푸시 전에 꼭 확인해 주세요.

## 포함된 서드파티

Pretendard 폰트는 SIL Open Font License 1.1을 따라요. 전문은 `plugins/codevision-video/skills/codevision-video/assets/starter/assets/fonts/OFL.txt`에 있어요.
