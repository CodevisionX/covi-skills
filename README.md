# 코드비전 사내 스킬

코드비전에서 쓰는 Claude Code 스킬 모음입니다. 마켓플레이스 이름은 `covi` 이고, 필요한 스킬만 골라 설치합니다.

<br/>


## 스킬

| 스킬 | 하는 일 | 이렇게 말합니다 |
| --- | --- | --- |
| [`codevision-video`](plugins/codevision-video/README.md) | 녹화본이나 만들 내용을 주면 회사 톤의 설명 영상을 만듭니다. | "이 녹화본에 설명 입혀서 영상 만들어 줘" |
| [`codevision-frontend`](plugins/codevision-frontend/README.md) | 새 프론트 프로젝트를 사내 디자인 시스템(covi-ui-kit) 위에서 세팅하고, 컴포넌트를 받아 쓰고 갱신합니다. | "프론트 세팅해 줘" |

스킬 이름을 누르면 준비물, 쓰는 법, 막혔을 때 할 일이 나옵니다.

<br/>

## 설치

Claude Code 가 설치되어 있으면 됩니다. 이 레포는 공개라 GitHub 로그인 없이 받습니다. 스킬에 따라 따로 필요한 도구나 권한은 각 스킬 문서에 있습니다.

```bash
claude plugin marketplace add https://github.com/CodevisionX/covi-skills.git
claude plugin install <스킬 이름>@covi
```

첫 줄은 PC 마다 한 번만 칩니다. 설치한 뒤 Claude Code 를 다시 시작합니다.

<br/>

## 업데이트

```bash
claude plugin marketplace update covi
claude plugin update <스킬 이름>@covi
```

Claude Code 를 다시 시작하면 반영됩니다.

- 자동 업데이트는 기본으로 꺼져 있습니다. 켜려면 Claude Code 에서 `/plugin` → Marketplaces → `covi` → Enable auto-update 를 고릅니다.
- 새 스킬이 추가돼도 이미 설치한 스킬은 그대로입니다. 첫 줄로 목록을 갱신한 뒤 새 스킬을 따로 설치합니다.
- 예전 이름(`covi-video-skill`)으로 등록한 PC 도 그대로 동작합니다. GitHub 가 옛 주소를 새 주소로 넘겨 줍니다.

<br/>

## 스킬 추가와 수정

스킬 하나가 `plugins/<스킬 이름>/` 폴더 하나입니다.

```
plugins/<스킬 이름>/
├── .claude-plugin/plugin.json      이름과 한 줄 설명
├── README.md                       사람이 읽는 문서: 준비물, 쓰는 법, 막혔을 때
└── skills/<스킬 이름>/SKILL.md      Claude 가 따르는 절차
```

- 새 스킬은 폴더를 만들고 `.claude-plugin/marketplace.json` 의 `plugins` 와 위 스킬 표에 한 줄씩 더합니다. 자세한 설명은 그 스킬의 `README.md` 에 씁니다.
- `version` 을 적지 않아서 커밋마다 새 버전으로 배포됩니다.
- 공개 레포입니다. 고객사 정보, 원본 영상, 사내 서버 주소, 토큰 같은 자격 증명이 들어가지 않게 푸시 전에 확인합니다.

<br/>

## 포함된 서드파티

Pretendard 폰트는 SIL Open Font License 1.1 을 따릅니다. 전문은 `plugins/codevision-video/skills/codevision-video/assets/starter/assets/fonts/OFL.txt` 에 있습니다.
