# Pencil Batch Operation Plan — Promptfolio UI

_SPEC: SPEC-PROMPTFOLIO-001 · Source: .moai/design/layout-spec.md · Target: .moai/design/promptfolio.pen_

## 목표

`layout-spec.md`의 6개 라우트 및 `components.json`의 35개 컴포넌트 중 핵심을 Pencil `.pen` 파일로 시각화한다. 구현(`/moai run`) 전에 최종 레이아웃·정보 밀도·상호작용 위계를 육안 검증.

## 생성 범위 (Scope)

### 필수 (Phase 1)

| # | 화면 | 폭 | 주요 요소 |
|---|---|---|---|
| S1 | **Home (데스크톱)** | 1440 | 헤더 + Hero(split-left) + Features 3열 + CTA + Footer |
| S2 | **Gallery** | 1440 | 헤더 + 카테고리 필터 칩 + 검색 결과 메타 + Masonry 3열 |
| S3 | **Prompt Detail** | 1440 | 헤더 + 좌 이미지 / 우 프롬프트 JSON + 변수 입력 폼 + Copy 버튼 |
| S4 | **My Collection** | 1440 | 헤더 + 폴더 사이드바 + 저장 프롬프트 리스트 + Empty state |

### 선택 (Phase 2 / 시간 여유 시)

| # | 화면 | 폭 |
|---|---|---|
| S5 | Home (모바일) | 375 |
| S6 | Gallery (모바일) | 375 |
| S7 | ⌘K Command Palette (overlay) | 1440 |

## 디자인 시스템 (캔버스 우측)

`.moai/design/tokens.json` 기반으로:

- **Color chips**: neutral 11단계 + primary/secondary/accent + surface light/dark
- **Typography ramp**: xs(12) → 5xl(60), regular/medium/semibold/bold
- **Spacing tokens**: 4→128 스케일 시각화
- **Radius/shadow/motion** 토큰 카드

## Reusable Components (좌측 사이드바)

구현 전 시각 검증이 필요한 우선순위 컴포넌트:

1. `PromptCard` — 이미지 + 제목 + 뱃지 3종 + 저자 + 카테고리 태그
2. `BadgeTrio` — Language · Featured · Raycast Friendly
3. `SearchCommand` (⌘K palette)
4. `CategoryChipRow` — 3축 × 스크롤 가능한 칩 목록
5. `VariableInput` — 인라인 인디고 칩 + 입력 필드
6. `CopyButton` — 기본 → 눌림 → 성공(앰버) 3 상태
7. `EmptyState` — 일러스트 + 메시지 + CTA
8. `Header` (global shell)
9. `Footer` (minimal)

## 스타일 가이드 매핑

`get_guidelines("guide", "Web App")` 사용.
참고 스타일: **"Anchored Ribbon Grid"** (갤러리에 적합) 및 **"Soft Bento"** (Home feature 그리드에 적합).
브랜드 제약 우선: `visual-identity.md` 토큰 > Pencil 스타일 가이드 기본값.

## 실행 순서 (Batch 분할)

Pencil batch_design는 1회당 최대 25 operation. 아래 순서로 분할:

1. **Batch 1**: 문서 변수(variables) + placeholder 5개 top-level frame 생성 (S1~S4 + 컴포넌트 존)
2. **Batch 2**: Global Header / Footer reusable component 정의
3. **Batch 3**: PromptCard + BadgeTrio + CategoryChip 등 핵심 컴포넌트 정의
4. **Batch 4**: S1 Home — Hero + Feature 그리드
5. **Batch 5**: S1 Home — CTA + Footer 연결 + placeholder 제거
6. **Batch 6**: S2 Gallery — 필터 바
7. **Batch 7**: S2 Gallery — Masonry 9개 카드
8. **Batch 8**: S3 Detail — 좌측 이미지 패널
9. **Batch 9**: S3 Detail — 우측 JSON + 변수 입력 폼
10. **Batch 10**: S4 Collection — 사이드바 + 리스트
11. **Batch 11**: 디자인 시스템 사이드바 (color/type/spacing)
12. **Batch 12**: 검증 screenshot + 수정

각 batch 후 `get_screenshot` 으로 시각 검증.

## 에러 처리

- `PENCIL_MCP_UNAVAILABLE`: MCP 연결 실패 → 텍스트 레이아웃 스펙 유지하고 사용자 통지
- `PENCIL_BATCH_FAILED`: 실패한 batch만 롤백, 다음 batch 계속 실행 (부분 진행)
- 시간 초과 시 Phase 1(S1~S4)만 완료하고 Phase 2는 다음 세션으로

## 산출물

- `.moai/design/promptfolio.pen` — 모든 화면과 컴포넌트 포함
- `.moai/design/screenshots/home.png` · `gallery.png` · `detail.png` · `collection.png` — 검증용 스냅샷

## 제약

- 한글 텍스트 우선, 영문 병기는 `Pretendard` 자동 렌더 테스트 포함
- 이미지는 실제 GPT-Image 2 산출물 스타일 텍스처의 AI 생성 플레이스홀더 사용 (`G(node, "ai", "...")`)
- 변수 칩(`{argument name="X"}`)은 인디고 배경 + 모노스페이스로 강조
- 다크모드 변형은 본 Phase 1에서 생성하지 않음 (Phase 2 보류)

---

_Generated: 2026-04-24 · Invoked by: /moai design 구현 전 시각화 요청_
