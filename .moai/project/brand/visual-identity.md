# Visual Identity

_Draft v1 — 2026-04-24 · 기반: Next.js 16 + Tailwind + shadcn/ui · 이미지 중심 갤러리 앱_

---

## Color Palette

primary: "#0A0A0A"
  # 블랙에 가까운 잉크. 버튼·CTA·헤딩. 이미지 갤러리의 주인공은 콘텐츠 이미지이므로 UI는 조용하게.

secondary: "#6366F1"
  # 인디고 500 — 인터랙티브 강조(링크·포커스 링·변수 입력 활성)

accent: "#F59E0B"
  # 앰버 500 — Featured / 새 버전 / 복사 성공 토스트 등 희소하게 사용

neutral_scale:
  50:  "#FAFAFA"
  100: "#F4F4F5"
  200: "#E4E4E7"
  300: "#D4D4D8"
  400: "#A1A1AA"
  500: "#71717A"
  600: "#52525B"
  700: "#3F3F46"
  800: "#27272A"
  900: "#18181B"
  950: "#09090B"

background: "#FFFFFF"   # 라이트 모드 기본
surface: "#FAFAFA"      # 카드 배경 — 그림자 대신 1px 보더로 분리

## Typography

primary_font: "Pretendard Variable"
  # 한국어 가독성 1순위. 라틴 문자도 수려함. Google Fonts 미지원이므로 CDN 또는 self-host 로딩.

secondary_font: "same"

mono_font: "JetBrains Mono"
  # 프롬프트 JSON 코드 블록 · `{argument}` 변수 표시용

font_source: "self-host"
  # Pretendard는 static.cdn.pretendard.net CDN 또는 next/font/local 로 self-host
  # 라이선스: OFL-1.1, 상업적 사용 가능

## Logo

logo_file: "public/logo.svg"         # 워드마크 — 작은 아이콘 + "Promptfolio" (제품명 TBD)
logo_dark_file: "same"               # 단일 잉크 로고 — 다크모드에서 흰색으로 전환
logo_max_height: "28px"

## Layout Preferences

hero_layout: "split-left"
  # 좌: 짧은 카피 + 검색바 · 우: 샘플 이미지 4장 Masonry 미니 프리뷰
  # 스크롤 유도 대신 "바로 탐색" 경험

section_rhythm: "alternating-bg"
  # white → neutral-50 교차. 구분선 최소화. 섹션 간 여백은 96–128px.

border_radius_style: "rounded"
  # 8px 기본 · 카드 12px · 버튼 8px · 이미지 12px · 풀 폭 배너만 0px

## Dark Mode

dark_mode_support: "system"
  # prefers-color-scheme 자동 감지 + 토글 제공. 프롬프트 갤러리는 다크 모드 수요가 매우 높음.

## Visual Do's and Don'ts

dos:
  - "이미지가 카드의 주인공 — 텍스트 메타(제목·뱃지·저자)는 축소·절제된 타이포로"
  - "Masonry 그리드 — 이미지 비율 유지, 리플로우 자연스러움"
  - "여백 자체가 레이아웃 — 최소 16px 카드 gap, 섹션 간 96px+"
  - "뱃지는 텍스트+아이콘 SVG (이모지 대신) · outline 스타일 기본"
  - "다크모드 이미지 주변에는 1px neutral-800 보더로 이미지 경계 분리"
  - "한·영 동시 표기 시 한글 먼저 / English in smaller muted line"
  - "변수 자리표시자는 인디고 배경 · 코드 폰트 · 인라인 칩 형태"

donts:
  - "보라→파랑 그라디언트 배경 (AI 서비스 클리셰)"
  - "네온 컬러 블록, 글래스모피즘 과용"
  - "중앙 정렬 풀스크린 히어로 (스크롤 비용)"
  - "카드 그림자 난사 — 1px 보더 + 살짝의 tint만"
  - "이모지를 UI 기능 아이콘으로 사용"
  - "영문 hero에 한글 직역 문장 (예: '경험을 재정의하세요')"

---

## Component Intent (shadcn/ui 매핑)

| shadcn 컴포넌트 | 사용처 |
|---|---|
| `Card` | 프롬프트 카드 (이미지 + 제목 + 뱃지) |
| `Command` | 상단 전역 검색 (⌘K) |
| `Dialog` | 프롬프트 상세 · 변수 입력 |
| `Tabs` | 카테고리 3축 전환 (Use Case / Style / Subject) |
| `Badge` | Language · Featured · Raycast Friendly |
| `Toast` | "복사 완료" 피드백 |
| `DropdownMenu` | 언어 전환 (ko ↔ en) · 내 컬렉션 메뉴 |
| `Textarea` + syntax highlight | 변수 적용된 최종 프롬프트 미리보기 |

## Accessibility Targets

- WCAG 2.1 AA 이상 (대비비 4.5:1 텍스트)
- 전역 ⌘K 단축키 · Tab 순회 경로 명시
- `prefers-reduced-motion` 감지 시 masonry 애니메이션 비활성
- 이미지 alt: CMS에 `description`을 default alt로 사용

---

_Last updated: 2026-04-24_
_Populated by: /moai design Path B 초안 — 사용자 검토 대기_
