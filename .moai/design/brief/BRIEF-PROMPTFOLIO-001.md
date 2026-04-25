---
id: BRIEF-PROMPTFOLIO-001
linked_spec: SPEC-PROMPTFOLIO-001
version: 0.1.0
status: draft
created: 2026-04-24
updated: 2026-04-24
---

# BRIEF-PROMPTFOLIO-001 — Design Brief

> 본 브리프는 `.claude/rules/moai/design/constitution.md §3.2` 의 Design Brief 규약에 따라 작성되었습니다.
> 브랜드 컨텍스트(`.moai/project/brand/*`) 가 constitutional parent 이며, 본 브리프와 충돌 시 브랜드가 우선합니다.

---

## Goal

### 핵심 목표

**"첫 방문자가 60초 안에 '맘에 드는 프롬프트 선택 → 변수 하나 바꾸기 → 클립보드에 복사'를 끝낼 수 있게 한다."**

이 한 문장이 제품 전체의 성공 기준입니다. "쉽고 편하게"라는 추상 목표를 측정 가능한 행동 경로로 전환한 것입니다.

### 측정 가능한 성공 지표

- **Time-to-First-Copy (TTFC)**: 첫 방문부터 "복사 완료" 토스트가 뜨기까지 중앙값 ≤ 60초 (Playwright 시나리오 + 실사용 모니터링)
- **로그인 전환율 없음**: 갤러리·상세·복사 경로에 회원가입 게이트가 등장하지 않음 (SPEC REQ-GALLERY-01, E-06 참조)
- **이탈 방지 포인트**: API 키 입력 요청, 결제 유도 모달, 언어 전환 후 페이지 리셋, 이 세 가지가 단 한 번도 발생하지 않아야 함
- **접근성 기본선**: WCAG 2.1 AA · 키보드 전용으로도 TTFC 경로 완주 가능 (acceptance.md AC-NFR-A11Y-01)
- **Mobile-first 성능**: 갤러리 LCP < 2.5s (4G 모바일), 각 라우트 JS gzip ≤ 300KB
- **i18n 투명성**: 언어 드롭다운으로 ko↔en 전환 시 현재 페이지를 유지 (acceptance.md AC-I18N-02)

### 보조 목표

- **재방문 습관**: "내 컬렉션" 별표 저장이 로그인 없이도 동작해, 2회차 방문에서 저장된 프롬프트가 즉시 복원됨
- **공유 마찰 최소화**: (Phase 2) 공유 링크는 3클릭 이내(상세→공유 아이콘→자동 복사 토스트) 완료
- **오픈소스 기여 진입 장벽 낮춤**: 프롬프트 한 건 추가에 GitHub Issue 한 번이면 충분하도록 템플릿·CI 구성

### 비목표 (Non-goal 명시)

- 이미지 생성 결과의 품질 자체를 개선하는 것은 본 앱의 책임이 아니다 — 외부 도구(ChatGPT 등)의 실행 결과에 의존한다.
- "프롬프트 엔지니어링 강의" 제공은 범위 밖이다 — 우리는 큐레이션·편집·저장 도구일 뿐이다.

---

## Audience

### Primary Persona

**크리에이터 지민 (Jimin the Creator)** — `target-audience.md:7-63`

- 1인 콘텐츠 제작자 / SNS 운영자 / 소상공인 마케터
- 22–38세 · 디자인 지식 없음 · ChatGPT 한두 번 사용 경험
- 이번 주 올릴 콘텐츠용 이미지를 30분 안에 만들고 싶어함
- 최우선 거부감: API 키 입력 · 회원가입 강제 · 영어 전용 UI · 과잉 기능
- 주로 사용하는 단어: "썸네일", "피드", "릴스", "레퍼런스", "바로 쓸 수 있는"

> 디자인 결정이 갈릴 때는 언제나 **"지민이 이 화면을 보고 막히지 않는가?"** 를 1순위 기준으로 적용합니다.

### Secondary Persona

**팀 리드 현우 (Hyunwoo the Team Lead)** — `target-audience.md:65-68`

- 5–15명 규모 스타트업/에이전시 디자인·콘텐츠 리드
- 팀이 쓰는 프롬프트를 한 곳에 모으고, 버전·저작자를 추적하고, 신규 온보딩 자료로 활용하고 싶어함
- Phase 2 의 공유 링크 · 버전 히스토리 기능이 핵심 관심사

### Who this is NOT for

`target-audience.md:72-76` 에서 명시된 비사용자 집단:

- 프롬프트 엔지니어링 전문가 (이미 더 깊은 툴을 사용 중)
- 이미지 생성 API 로 파이프라인을 만드는 개발자
- 엔터프라이즈 권한·감사·SSO 요구 조직

이 세 집단을 수용하려는 기능 추가 요청은 거절되어야 합니다. 페르소나 "지민"의 단순함을 희생하지 않는 것이 디자인 제약입니다.

### Audience-Driven Design Rules

- 랜딩/갤러리 카피는 **지민의 언어**로 쓴다: "프롬프트 엔지니어링" 대신 "프롬프트 만들기", "즉시 활용" 대신 "바로 사용" (`brand-voice.md:19-36`)
- 빈 상태 · 에러 상태는 기술 용어를 쓰지 않는다 ("JSON parse error" → "이 프롬프트가 조금 이상해요, 다시 불러올게요")
- 튜토리얼·마법사·가이드 팝오버를 추가하기 전에 "기본값만 보고 눌러도 되는가?" 먼저 점검한다

---

## Brand

### 브랜드 목소리 요점

> source: `.moai/project/brand/brand-voice.md`

- **톤**: 친절하고 명료한 조력자. 초보자에게 문턱을 낮추고, 숙련자에게는 군더더기 없이 돕는다.
- **레지스터**: 존댓말 기본 · 담백·실용 · 기술 용어 최소화 (원어 병기는 선택)
- **선호 표현**: "프롬프트 만들기", "복사", "내 컬렉션", "공유", "바로 사용", "예제", "고르다"
- **금지 표현**: "혁신적인", "차세대", "게임 체인저", "원스톱 솔루션", "파워풀한", "최첨단", "프롬프트 엔지니어"
- **영문 보조 원칙**: 영어 카피는 짧은 동사 위주 — `Pick · Tweak · Copy · Save · Share`
- **예시 카피**:
  - "원하는 느낌을 고르고, 몇 글자만 바꾸면 끝."
  - "프롬프트를 복사해서 ChatGPT에 붙여넣기만 하면 돼요."
  - "Pick a look. Tweak a few words. Copy. Done."
  - "No API key needed — just copy and use anywhere."

### 시각 시스템 요점

> source: `.moai/project/brand/visual-identity.md`

- **색상**: Primary `#0A0A0A` (잉크) · Secondary `#6366F1` (인디고, 변수/포커스) · Accent `#F59E0B` (앰버, Featured/토스트)
- **중립 스케일**: Zinc 50~950 (shadcn/ui 기본 호환)
- **배경**: 라이트 `#FFFFFF`, 표면 `#FAFAFA`, 카드는 그림자 대신 1px 보더로 분리
- **타이포그래피**: Pretendard Variable (한·영 공용, self-host via next/font/local) + JetBrains Mono (코드/변수)
- **레이아웃**: Hero split-left (좌 카피+검색, 우 샘플 4장 미니 Masonry). 풀스크린 중앙 정렬 히어로 금지.
- **라운드**: 8px 기본 · 카드 12px · 이미지 12px · 풀 폭 배너만 0
- **다크 모드**: `prefers-color-scheme` 자동 + 토글, 이미지 주변 1px neutral-800 보더로 경계 분리
- **Do**: 이미지 주인공, Masonry 리플로우, 여백 자체가 레이아웃, 텍스트+아이콘 SVG 뱃지, 변수=인디고 코드 칩
- **Don't**: 보라↔파랑 그라디언트(AI 클리셰), 네온 블록, 글래스모피즘 과용, 이모지 기능 아이콘, 영문 히어로에 한글 직역

### 타깃 오디언스 매핑

> source: `.moai/project/brand/target-audience.md`

- 화면 첫 인상의 정보량: "지민이 1초 안에 '뭘 하는 사이트'인지 알 수 있어야" — Hero 는 한 줄 카피 + 검색 + 샘플 그 이상 금지
- 가입·결제·API 키를 유도하는 시각적 CTA 는 **존재하지 않는다**
- 한국어 UI 우선, 영어는 드롭다운에서 원할 때 전환
- Masonry 카드는 이미지 비율을 살려 "레퍼런스 보드" 처럼 보이게 — "썸네일 / 피드 / 릴스" 용도별 훑기 가능

### 카피 톤 샘플 (본 제품 전용)

| 상황 | 카피 예시 (한) | 카피 예시 (영) |
|---|---|---|
| Hero | 마음에 드는 프롬프트를 고르고, 몇 글자만 바꾸면 끝. | Pick a look. Tweak a few words. Copy. Done. |
| 복사 토스트 | 복사 완료 | Copied |
| 빈 컬렉션 | 아직 담아둔 프롬프트가 없어요. 마음에 드는 카드에서 별표를 눌러 보세요. | No saved prompts yet. Star one to keep it here. |
| 오프라인 배너 | 오프라인 모드 — 최근 본 프롬프트만 표시돼요. | Offline — showing prompts you already viewed. |
| 에러 (유효하지 않은 공유 링크) | 공유 링크가 유효하지 않아요. 갤러리에서 직접 찾아볼까요? | This share link isn't valid. Browse the gallery instead. |

### 브랜드-디자인 통합 체크리스트

다음 항목은 모든 디자인 산출물에서 사전 검증합니다. 하나라도 충돌하면 브랜드가 이깁니다.

- [ ] 금지 표현(`brand-voice.md:28-36`)이 UI 문자열·메타·카피에 등장하지 않는다
- [ ] AI 클리셰 시각(보라-파랑 그라데이션, 네온, 글래스)을 사용하지 않는다
- [ ] 이모지를 UI 기능 아이콘으로 쓰지 않는다 (lucide outline SVG 만 사용)
- [ ] 한·영 동시 표기 시 한글이 먼저, 영어는 작고 muted 톤
- [ ] 변수 자리표시자는 예외 없이 **인디고 배경 · 코드 폰트 · 인라인 칩** 조합
- [ ] 다크 모드에서 이미지 경계가 1px neutral-800 보더로 분리되어 있다
- [ ] 페르소나 "지민" 의 어휘(`target-audience.md:52-63`)로 카피를 최종 검수했다

---

## Sources

> source: `.moai/project/brand/brand-voice.md`
> source: `.moai/project/brand/visual-identity.md`
> source: `.moai/project/brand/target-audience.md`
> related: `.moai/specs/SPEC-PROMPTFOLIO-001/spec.md`
> related: `.moai/design/research.md`

---

_Last updated: 2026-04-24_
