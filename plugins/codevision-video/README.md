# codevision-video

녹화본이나 만들 내용을 주면 사전에 정의한 스타일의 설명 영상을 만드는 스킬입니다. 멈춰야 할 곳에서 영상을 멈추고, 강조해야 할 곳에 주황 테두리를 띄우고, 나레이션과 자막이 이유까지 말합니다. 외부에 영상만 전달해도 설명이 끝나게 하는 것이 목적입니다.

[← 스킬 목록으로](../../README.md)

<br/>

## 어떤 영상에 쓰나

| 용도 | 재료 |
| --- | --- |
| 설치·사용법 가이드 | PC 화면 녹화 |
| 공정 설명 | 공정 카메라·휴대폰 영상, 검사 결과 이미지 |
| 제품·기능 소개 | 없거나 화면 캡처 |
| 시연·교육 | 화면 녹화와 설명 카드 |

<br/>

## 준비물

| 도구 | 기준 | 쓰는 곳 |
| --- | --- | --- |
| Node.js | 22 이상 | HyperFrames: 장면을 프레임마다 찍어 mp4 로 만듭니다 |
| Python | 3.9 이상, numpy | 자르기·조립 스크립트, 배경음악·효과음 합성 |
| uv | | Supertonic 내레이션 실행 |
| ffmpeg | ffprobe 포함 | 원본 변환, 자르기 |

GitHub 계정은 필요 없습니다. 내레이션 모델을 처음 받을 때와 첫 렌더를 준비할 때는 인터넷 연결이 필요합니다.

처음 쓰는 PC 에서는 Claude 가 도구를 점검하고, 빠진 도구의 설치 명령을 OS 에 맞춰 보여 줍니다. 설치는 동의를 받고 합니다.

<br/>

## 설치

```bash
claude plugin marketplace add https://github.com/CodevisionX/covi-skills.git
claude plugin install codevision-video@covi
```

`covi` 마켓을 이미 등록했다면 첫 줄 대신 `claude plugin marketplace update covi` 를 칩니다. 설치한 뒤 Claude Code 를 다시 시작합니다.

<br/>

## 사용법

1. 원본과 목적을 말합니다.
   ```
   ~/Videos/install.webm 으로 설치 가이드 영상 만들어 줘. 처음 보는 현장 작업자용이야.
   ```
2. Claude 가 원본을 훑고 컷, 배속, 멈출 곳, 대본을 정해 시안을 만듭니다. 어디를 자를지 묻지 않습니다.
3. 브라우저 미리보기(HyperFrames Studio) 주소를 받아 시안을 봅니다.
4. "1분 15초쯤 이 문장 바꿔 줘"처럼 고칠 곳을 말합니다. 고칠 때마다 열어 둔 미리보기에 반영됩니다.
5. 됐다고 하면 mp4 로 렌더합니다. 메신저로 보낼 작은 판도 만들 수 있습니다.

공정 이름, 문서 이름, 수치처럼 모르는 사실은 지어내지 않고 묻습니다. 원본은 레포 밖 작업 폴더에 두고 git 에 올리지 않습니다.

<br/>

## 고정된 것

누가 만들어도 같은 회사 영상으로 보이게 아래는 바꾸지 않습니다.

| 항목 | 값 |
| --- | --- |
| 색 | 배경 `#F4F6FA`, 포인트 `#002387`(로고 네이비), 강조·NG `#ff6b2c`, OK `#12a150` |
| 글꼴 | Pretendard |
| 목소리 | Supertonic 3 여성 목소리 F1, 속도 1.05. 플랫폼 교육용 영상은 1.0 |
| AI 음성 고지 | 마지막 장면 아래에 "이 영상의 목소리는 AI 로 합성한 음성입니다."가 자동으로 붙습니다 |
| 배경음악 | 스킬이 직접 합성하는 기본곡. 외부 음원을 쓰지 않아 저작권 문제가 없습니다 |
| 효과음 | 장면 전환, 첫 로고, 강조, 마우스 클릭, 새 불량 알림 다섯 가지 |
| 가리는 것 | 접속 ID·주소·IP·비밀번호 입력 화면, 공개를 원치 않는 정보(얼굴, 도면, 생산 수치)는 블러 |

<br/>

## 라이선스

| 쓰는 것 | 라이선스 |
| --- | --- |
| HyperFrames | Apache-2.0 |
| Supertonic 모델 | OpenRAIL-M. 기계로 만든 음성임을 밝혀야 해서 끝 장면의 고지를 지우지 않습니다 |
| Pretendard | SIL Open Font License 1.1 |

Remotion(직원 4명 이상 회사는 유료)과 edge-tts(무료로는 상업 사용 불가)는 쓰지 않습니다.

<br/>

## 스킬 고치기

| 경로 | 내용 |
| --- | --- |
| [`SKILL.md`](skills/codevision-video/SKILL.md) | Claude 가 따르는 절차, 고정 규칙, 장면 종류 |
| `skills/codevision-video/scripts/check_env.py` | 도구 점검 |
| `skills/codevision-video/assets/starter/` | 영상 프로젝트 틀: `cut.py`(자르기), `build.py`(장면 표·내레이션·조립), `bgm.py`·`sfx.py`(배경음악·효과음) |
| `skills/codevision-video/references/` | 녹화 다루기, 내레이션 발음, 효과음, 단계 목록 예시 |
