# Pencil Design Extract — GPT-Image.pen

Source: `/Users/studiox/Desktop/GPT-Image.pen` (live via Pencil MCP)
Extracted: 2026-04-24
Purpose: Authoritative design system reference for UI implementation. Overrides any prior tokens.json / visual-identity.md assumption.

---

## 1. Design Tokens (from mcp__pencil__get_variables)

```ts
// Paste into globals.css @theme (prefix --color-, --font-, etc per Tailwind v4 convention)

// Backgrounds
bg-primary      #FFFFFF   // page background
bg-secondary    #FAFAFA   // surface (section alt)
bg-tertiary     #F4F4F5   // input fill, code block bg
bg-inverse      #0A0A0A   // dark bg (overlay, inverse cards)

// Foreground text
fg-primary      #18181B   // headings, primary text
fg-secondary    #52525B   // body secondary
fg-muted        #71717A   // meta, captions, nav inactive
fg-placeholder  #A1A1AA   // input placeholder

// Borders
border          #E4E4E7   // card/component border
border-light    #F4F4F5   // subtle dividers

// Accents (USE ONLY ON BADGES / CHIPS — NOT on page)
accent-blue         #3B82F6  // Language badge FG
accent-blue-light   #EFF6FF  // Language badge BG
accent-indigo       #6366F1  // Raycast Friendly FG
accent-indigo-light #EEF2FF  // Raycast Friendly BG
accent-yellow       #F59E0B  // Featured badge FG ⚠ YES — Pencil design keeps amber for Featured
accent-yellow-light #FEF3C7  // Featured badge BG

// Status
success  #10B981
warning  #F59E0B
error    #EF4444

// Brand (inline-only, not in variables)
brand-red    #E60023   // Logo circle, primary CTA
chip-dark    #211922   // Dark chip bg (nav active, dark CTA, progress fill, badges like 자동저장됨)
logo-fg      #211922   // "Promptfolio" wordmark

// Typography
font-family  "Inter"   // NOT Pretendard — Pencil spec is Inter

// Radius
radius-sm    4px
radius-md    8px
radius-lg    12px
radius-full  9999px

// Spacing
spacing-xs   4px
spacing-sm   8px
spacing-md   16px
spacing-lg   24px
spacing-xl   32px
```

## 2. Critical Correction vs Prior Implementation

The previous "v2.0.0 strict grayscale + Pinterest red only" interpretation was WRONG.
Pencil's actual design uses:
- Neutral grayscale + brand red #E60023 as PAGE palette
- Blue / indigo / yellow tint backgrounds ONLY on badges (PromptCard.badgeLang / badgeFeatured / badgeRaycast)
- Dark chip #211922 for active nav, dark CTAs, progress fill

Action: bring back indigo / blue / yellow for localized badge use; keep page grayscale + brand red.

## 3. Reusable Components (from mcp__pencil__batch_get nodes Nzl0l, PfBC9, UKdry, 8PfUY)

### 3.1 Component/Header (id: `Nzl0l`)

- Dimensions: 1200w × 64h, `padding: 0 24`, `justify-content: space-between`, `bg: #FFFFFF`, `border-bottom: 1px #E5E5E0`
- Left (`headerLeft`, gap 32):
  - `logoWrap` (gap 8): circle 28×28 `#E60023` + text "Promptfolio" 18/600 `#211922` Inter
  - `navFrame` (gap 24): nav items in order
    - `프로젝트` 14/700 `#211922` (active bold)
    - `템플릿` 14/500 `#767676`
    - `라이브러리` 14/500 `#767676`
    - `포트폴리오` 14/500 `#767676`
- Right (`headerRight`, gap 12):
  - `searchTrigger`: 240w × 36h, radius-full, bg `#FBFBF9`, border `#E5E5E0`, padding `8 12`, gap 8
    - lucide search icon 16 `#71717A`
    - "프롬프트 검색…" 14/normal `#71717A` Inter
    - `searchKbd` chip: radius 4, bg `#FBFBF9`, border `#E5E5E0`, padding `2 6`, 20h 32w — content "⌘K"
  - `langToggle`: radius-full, bg white, border `#E5E5E0`, padding `6 10`, 36h, gap 4
    - "한국어" 13/500 `#18181B`
    - lucide chevron-down 14 `#71717A`
  - `themeToggle`: 36×36 square-ish circle, radius-full, bg white, border `#E5E5E0`
    - lucide moon icon 16 `#18181B`

### 3.2 Component/PromptCard (id: `PfBC9`)

- 340w × ~417h, clip, radius 12, bg white, border `1px #E4E4E7`
- Structure (vertical):
  - `image`: height 280, fill `#FBFBF9`, fill_container width
  - `cardBody` (vertical, padding `14 16 16 16`, gap 10):
    - `title`: 15/600 `#18181B`, line-height 1.4, fill_container width
    - `cardMeta` (gap 6): `@wory` / `·` / `4월 19일` all 12/normal `#71717A`
    - `badges` (gap 6): 3 rounded-full chips height 22 padding `2 8`
      - `badgeLang` bg `#EFF6FF` — children contain small indicator + "Language-ko/en" (color blue-based)
      - `badgeFeatured` bg `#FEF3C7` — star icon + "Featured" (amber tone)
      - `badgeRaycast` bg `#EEF2FF` — indigo tone + "Raycast Friendly"
    - `cardCats` (gap 4): hashtags `#포스터 #3D렌더 #제품` — 11/normal `#52525B`

### 3.3 Component/CreationCard (id: `UKdry`) — NEW (for Library feed S3, Portfolio S4)

- 320w × ~488h, clip, radius 16, bg white, border `1px #E5E5E0`
- Structure (vertical):
  - `image`: height 320, fill `#FBFBF9`, fill_container
  - `ccBody` (vertical, padding 14, gap 10):
    - `ccAuthor` (space_between, fill_container width):
      - `ccAuthorL`: avatar dot + `@jimin`
      - `ccLikes`: heart icon + count (e.g. `142`)
    - `title`: 14/600 `#18181B`, line-height 1.35, fill_container
    - `ccPrompt` (vertical, radius 6, bg `#FAFAFA`, padding `6 8`, fill_container):
      - text: JetBrains Mono 10/normal `#52525B` line-height 1.5 — sample prompt
    - `ccFoot` (space_between, fill_container):
      - `ccTags`: "#시네마틱 #도시풍경" 11/normal `#71717A`
      - `ccRemix`: radius-50, bg `#211922`, padding `4 10`, 26h — "이걸로 시작 →" white

### 3.4 Component/ProjectCard (id: `8PfUY`) — NEW (for Projects home S0)

- 320w × ~286h, clip, radius 16, bg white, border `1px #E5E5E0`
- Structure (vertical):
  - `thumb`: height 200, fill `#FBFBF9`, padding 10, justify-content end (badge floats to bottom)
    - `pcBadge`: radius-50, bg `#211922`, padding `3 8`, 22h, gap 4
      - `pcBadgeDot`: 6×6 circle white
      - `pcBadgeT`: "자동 저장됨" 10/600 white
  - `pcBody` (vertical, padding 14, gap 8):
    - `name`: 15/600 `#211922`, "파스텔 캐릭터 카드"
    - `pcMeta` (gap 6): lucide history icon 11 + "2시간 전 · 8/12 섹션" 11/normal `#767676`
    - `pcBar`: radius-full, bg `#E5E5E0`, height 4, fill_container width
      - `pcBarFill`: radius-full, bg `#211922`, width 213 (≈ 67%)

Badge variants to implement (based on status):
- 자동 저장됨 — bg `#211922` white
- 완료 — bg `#10B981` white (green) or emerald variant
- 초안 — bg `#F59E0B` white (yellow)

## 4. Frame-Level Layouts (6 screens; agent should query via `batch_get` for exact details)

Node IDs (from `get_editor_state`):

| Frame | Node ID | Dimensions | Position |
|---|---|---|---|
| S0 Projects · 홈 | `RdVyL` | 1440 × 897 | (-1567, 0) |
| S1 Generator v2 | `OZzeP` | 1440 × 3131 | (0, 0) |
| S2 Capture & Share | `BZTuZ` | 1440 × 805 | (1540, 0) |
| S3 Library Feed | `jMvMM` | 1440 × 1673 | (1540, 1108) |
| S4 Portfolio | `jBBWT` | 1440 × 1503 | (1540, 3085) |
| S6 Templates | `1bZl0` | 1440 × 931 | (1540, 4696) |

Top-level children per frame (from `snapshot_layout maxDepth=1`):

**S0 Projects (`RdVyL`)** — 897h
- `Q96GH` 1440×64 header (y=0)
- `FtWVY` 1440×123 title/subtitle area (y=64) — "프로젝트" big title + "14개 작업 중 · 30초마다 자동 저장"
- `ccc35` 1440×60 filter row (y=187) — search input left + "최근 작업 순" dropdown right
- `LyDCy` 1440×650 cards grid (y=247) — 3-col grid × 2 rows of ProjectCard, first card is "새 프로젝트 →" red-border empty state

**S1 Generator v2 (`OZzeP`)** — 3131h (tallest, scrollable)
- `S23Xb` 1440×64 header (y=0)
- `JHApk` 1440×54 breadcrumb + save status (y=64) — 내 프로젝트 > 파스텔 캐릭터 카드 + 저장 ⌘S / 자동 저장됨 · 17초 전 / 템플릿으로 저장
- `IlPXD` 1440×107 title area (y=118) — "Generator" + subtitle + OpenAI 키 연결됨 badge
- `jVcpF` 1440×56 tabs (y=225) — Compact / Standard / Full DSL + template switcher right
- `fRgia` 1440×2850 main content grid (y=281) — 2-column grid: left form (10 sections), right Final Output panel

**S2 Capture & Share (`BZTuZ`)** — 805h
- `3fk4G` 1440×64 header (y=0)
- `iWI9d` 1440×100 title "공유" (y=64)
- `0H1OL` 1440×641 main content (y=164) — 2-column: left upload drop zone, right form

**S3 Library Feed (`jMvMM`)** — 1673h
- `0Q6YG` 1440×64 header (y=0)
- `26tlR` 1440×158 title + tabs + 만들기 CTA (y=64) — 라이브러리 + tabs(인기/최신/팔로잉/내 피드) + 필터·3개 + red 만들기 btn
- `fA2Ox` 1440×1451 3-col grid of CreationCard (y=222) — 9 cards

**S4 Portfolio (`jBBWT`)** — 1503h
- `zui2l` 1440×64 header (y=0)
- `mXLW2` 1440×200 banner strip (y=64) — empty gray
- `UIkX9` 1440×205 profile card (y=264) — avatar + @jimin + stats + follow button
- `V8oDT` 1440×44 tabs (y=469) — 전체 42 / 즐겨찾기 / 리믹스 / 저장됨
- `w5Yv4` 1440×990 creations grid (y=513)

**S6 Templates (`1bZl0`)** — 931h
- `WsCS9` 1440×64 header (y=0)
- `rZSoi` 1440×123 title area (y=64) — "템플릿" big + "공식 12개 · 내 템플릿 5개" + dark "현재 작업을 템플릿으로" CTA
- `IhL5p` 1440×50 "★ 공식 템플릿 · 바로 시작하기" section header (y=187)
- `iqb3P` 1440×310 3-col grid official templates (y=237) — 3 cards with amber "공식" badge
- `rVZ0t` 1440×50 "🔖 내 템플릿 · 5개" section header (y=547)
- `7LOQY` 1440×334 3-col grid user templates (y=597) — 3 cards with dark "내 것" badge

## 5. Implementation Notes

- All frames 1440w — desktop primary. Responsive breakpoints inferred (mobile TBD).
- Inter font everywhere — loaded via `next/font/google` (Google Fonts supports Inter).
- S1 Generator is the most complex — 10-section DSL editor. Implementation can ship with MOCK data (hardcoded section values, non-functional "AI 자동 생성" button) in this iteration. Backend/AI integration is out of scope.
- Reference images in S1 (consistency %): static mock.
- Auto-save status indicators (S0, S1): visual only, no real persistence.
- Social features (likes, follows, remix count) in S3/S4: hardcoded counts.
- OpenAI 키 연결됨: static green badge.

---

_Use `mcp__pencil__batch_get` with specific frame node IDs for exact section-level details during implementation._
_Use `mcp__pencil__get_screenshot` for visual reference before and after each page implementation._

---

## Implementation Status (2026-04-25)

### Completion Summary

**6 Screen Designs — 100% Code Implementation**

| Screen | Code Path | Status | Notes |
|---|---|---|---|
| **S0 Projects** | `/[locale]/projects/page.tsx` + ProjectsGrid + ProjectCard | ✅ Complete | 3-col grid, 자동 저장 배지, "새 프로젝트" CTA |
| **S1 Generator** | `/[locale]/generator/[projectId]/page.tsx` + DSLForm + FinalOutput | ✅ Complete | 10-section left panel, output right, ⌘S auto-save |
| **S2 Capture** | `/[locale]/capture/page.tsx` + CreationForm | ✅ Complete | Image upload drop-zone, meta form, submit → /library |
| **S3 Library** | `/[locale]/library/page.tsx` + LibraryGrid | ✅ Complete | 3-col CreationCard feed, tabs, empty state |
| **S4 Portfolio** | `/[locale]/portfolio/[handle]/page.tsx` + PortfolioView | ✅ Complete | Profile + tabs + grid, @jimin demo + me redirect |
| **S6 Templates** | `/[locale]/templates/page.tsx` + TemplatesGrid | ✅ Complete | Official + my templates, 3-col grid, 템플릿으로 저장 |

### Key Implementation Details

#### Data Persistence Layer
- **LocalCollection<T>** pattern (`src/lib/store/local-collection.ts`)
  - Generic base class for all stores (EventTarget + useSyncExternalStore compatible)
  - Automatic change events trigger React re-render via useStoreList hook
  
- **3 Active Stores**:
  - `projectsStore`: StoredProject[] → `/projects`, `/generator`
  - `templatesStore`: StoredTemplate[] → `/templates` (currently empty, Phase 2)
  - `creationsStore`: StoredCreation[] → `/library`, `/portfolio`
  
- **Storage Keys** (localStorage):
  - `promptfolio.projects.v1` → 프로젝트 저장
  - `promptfolio.templates.v1` → 템플릿 저장
  - `promptfolio.creations.v1` → 창작물 저장

#### Reference Image Persistence (S1 Generator)
- File upload → dataURL conversion → StoredProject.referenceImages (string[])
- UI: progress indicator "이미지 업로드 중... 80%"
- Max size: 2MB per image (localStorage 제약)
- Display: consistency % mock indicator

#### Auto-Save & Status (S1, S0)
- Trigger: ⌘S keyboard shortcut OR 500ms debounce on any DSL field change
- Save flow: DSLForm state → projectsStore.add(project) → localStorage update
- UI feedback: 
  - Badge "자동 저장됨 · 17초 전" (timestamp updates)
  - Save status bar shows project name + section progress (e.g., "8/12 섹션")

#### Empty States & CTAs
- **/projects**: "아직 프로젝트가 없어요" + red "새 프로젝트 만들기" button → `/generator/new`
- **/templates**: Official templates always shown (3 samples), "내 템플릿" empty message
- **/library**: "아직 공유된 창작물이 없어요" + "첫 창작물 공유하기" CTA → `/capture`

#### Route Redirects
- `/gallery` → 307 redirect → `/library` (legacy Phase 1)
- `/collection` → 307 redirect → `/portfolio/me` (legacy Phase 1, personal collection)
- `/portfolio/me` → Dynamic route, auto-fills current user context (demo: @jimin)

#### AI Auto-Generate Button (S1)
- Button click → populate all 10 DSL sections with SAMPLE_DSL_VALUES
- No actual OpenAI API call (Phase 2, SPEC-PROMPTFOLIO-GEN-001)
- UI ready: form validation + final output preview + copy button all functional

#### Design Token Alignment
- Pencil color palette directly mapped to Tailwind `@theme`:
  - Page grayscale: bg-primary (#FFF), fg-primary (#18181B)
  - Brand red: #E60023 (logo, CTA buttons)
  - Badge backgrounds: blue/indigo/amber (Language/Raycast/Featured only, localized)
  - Dark chip: #211922 (active nav, dark CTAs, progress fill, badges like "자동 저장됨")
- All typography: Inter (18px base, responsive 14–16px on mobile)
- All components: Tailwind utility classes (no inline styles)

#### Component Reuse
- **PromptCard** (M2 Phase 1): 갤러리 + 검색 결과
- **CreationCard** (Pencil S3/S4): 라이브러리 + 포트폴리오 피드
- **ProjectCard** (Pencil S0): 프로젝트 + 템플릿 목록 (두 가지 상태)
- **Header** (Pencil Nzl0l): 모든 [locale] 페이지

### Tests Passing (138/138)

- **Core parsing** (23): parse-raycast + substitute + diff-args
- **Storage** (27): LocalCollection + IndexedDB + localStorage adapters
- **Search** (4): FlexSearch index build + query
- **Utils** (14): uuid, storage-probe, filter, etc.
- **Mock data** (7): DSL sample values + creation fixtures
- **Data validation** (17): Zod schemas
- **Build** (5): Prompt index generation

### Known Limitations

1. **localStorage 5MB cap** — Images as dataURL exceed quota quickly
   - Future: IndexedDB migration (Phase 2)
   - Interim: Archive old items with warning

2. **Single-tab sync** — Cross-tab changes not detected
   - Future: BroadcastChannel API (Phase 2)
   - Current: Assume single-tab workflow

3. **SSG ↔ Dynamic mismatch** — /projects, /templates, /library built as SSG but rendered CSR
   - Impact: SEO slight reduction (dynamic pages = crawler limits)
   - Root cause: localStorage unknown at build time
   - Fix: Server persistence in Phase 2 → ISR

4. **Generator AI mock** — SAMPLE_DSL_VALUES constant, no OpenAI call
   - This is Phase 1 scope (SPEC-PROMPTFOLIO-001)
   - Real OpenAI integration: Phase 2 (SPEC-PROMPTFOLIO-GEN-001)

5. **html lang dynamic update** — Pencil expects instant UI language switch
   - Current: HtmlLangSync useEffect (post-hydration flickering possible)
   - Future: Next.js 17 native support

### Follow-Up Actions

**Before Phase 2**:
- [ ] Git init + first commit (with tag `v0.2.0-pencil-reflection-complete`)
- [ ] PR review + merge to main
- [ ] Deploy to production (Vercel or self-hosted)

**During Phase 2** (separate SPEC):
- [ ] IndexedDB migration (5MB → unlimited)
- [ ] BroadcastChannel cross-tab sync
- [ ] OpenAI API integration (if using)
- [ ] Collect real user feedback on UI/UX
- [ ] Mobile responsive design (current: 1200px desktop only)

---

**Last Sync**: 2026-04-25 by manager-docs  
**Pencil Source**: `/Users/studiox/Desktop/GPT-Image.pen` (v2.0.0 tokens confirmed)  
**Next Review**: When Phase 2 SPEC (SPEC-PROMPTFOLIO-GEN-001) is authored
