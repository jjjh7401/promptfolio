---
id: promptfolio
name: 제품 개요
type: product
created: 2026-04-25
updated: 2026-04-25
---

# Promptfolio — 제품 개요

## 1. 제품 정의

**영문명**: Promptfolio (가칭)  
**한국어**: 프롬프트폴리오 — 프롬프트 큐레이션·편집·공유 오픈소스 웹앱

**한 문장**: GPT-Image 2용 프롬프트를 검색하고, 편집하고, 저장하고, 팀과 공유하는 무료 웹 도구.

---

## 2. 핵심 가치 제안

### 대상 사용자
- **지민**: 1인 콘텐츠 제작자, SNS 운영자, 소상공인 마케터 (22–38세)
  - 디자이너 없이 빠르게 이미지 생성하고 싶음
  - 좋은 프롬프트를 모아두고 다시 쓰고 싶음
- **현우**: 팀 리드 (스타트업 5–15명)
  - 팀의 프롬프트 자산을 한 곳에서 관리하고 싶음
  - 버전·저작자를 추적하고 싶음

### 핵심 경험 (Pencil 6-screen flow)

1. **홈** → **프로젝트 대시보드 (S0)**
   - "새 프로젝트" 만들기 또는 기존 프로젝트 재개

2. **DSL 에디터 (S1)**
   - 10-section 폼 (주제, 스타일, 조명, 색상, 등)
   - AI 자동 생성 제안 (또는 수동 입력)
   - Final Output 미리보기 + 복사

3. **캡처 & 공유 (S2)**
   - 결과 이미지 업로드 + 메타데이터 입력
   - 링크로 공유 또는 저장

4. **라이브러리 피드 (S3)**
   - 커뮤니티 창작물 탐색 (인기, 최신, 팔로잉)
   - "이걸로 시작" → 프로젝트 생성

5. **공개 포트폴리오 (S4)**
   - 개인 프로필 + 저작한 창작물 전시
   - 팔로우·리믹스·저장 상호작용

6. **템플릿 라이브러리 (S6)**
   - 공식 템플릿 + 내가 저장한 템플릿
   - 템플릿으로 신규 프로젝트 시작

### 차별화 포인트

| 경쟁사 (youmind.com) | Promptfolio |
|---|---|
| 영어 중심 | 한국어 우선 |
| 회원가입 필수 + 유료 생성 | 회원가입 무료, 생성은 외부 도구 |
| 단순 갤러리 | 편집기 + 포트폴리오 + 팀 공유 |

---

## 3. 사용자 페르소나

### Primary — 크리에이터 지민
- **목표**: 주 1–2회 이미지 생성, 디자인 지식 없이도 빠르게
- **고통**: 영어 프롬프트 작성 어려움, 좋은 프롬프트 관리 어려움
- **어휘**: "썸네일", "피드", "레퍼런스", "붙여넣기", "바로 쓸 수 있는"
- **우려**: 회원가입, 결제, 복잡한 기능 회피

### Secondary — 팀 리드 현우
- **목표**: 팀 프롬프트 표준화 + 온보딩 자료화
- **고통**: 노션·카톡으로 분산된 프롬프트 관리
- **요구**: 버전 이력, 저작자 추적, 링크 공유

---

## 4. 핵심 기능 매트릭스

### Route Map (7개 공개 페이지)

| 경로 | 기능 | 사용자 | Phase |
|---|---|---|---|
| **/** | 홈 (Hero + 인기 프롬프트) | 모든 방문자 | 1 ✅ |
| **/projects** | 내 프로젝트 대시보드 + 재개 | 로컬 사용자 | 1 ✅ |
| **/templates** | 공식·내 템플릿 라이브러리 | 로컬 사용자 | 1 ✅ |
| **/library** | 커뮤니티 창작물 피드 | 모든 방문자 | 1 ✅ |
| **/portfolio/[handle]** | 공개 프로필 + 저작물 | 모든 방문자 | 1 ✅ |
| **/generator/[projectId]** | DSL 에디터 (10-section) | 로컬 사용자 | 1 ✅ |
| **/capture** | 이미지 업로드 & 메타폼 | 로컬 사용자 | 1 ✅ |

**(Legacy)**:
| **/gallery** | 307 redirect → /library | 이전 사용자 | 1 ✅ |
| **/collection** | 307 redirect → /portfolio/me | 이전 사용자 | 1 ✅ |
| **/p/[slug]** | 프롬프트 상세 (Phase 1) | 모든 방문자 | 1 ✅ |

### 각 페이지의 핵심 기능

#### 1. 홈 (/)
- Hero: 제품 설명 + CTA "지금 시작하기"
- How it Works: 3-step 시나리오 (지민 기반)
- Featured Section: 인기 프롬프트 5개 마스터리 표시
- CTA: "더 보기" → /library

#### 2. 프로젝트 (/projects)
- **Grid**: ProjectCard 3-column (이름, 진행도%, 마지막 수정, 자동 저장 배지)
- **Empty**: "아직 프로젝트가 없어요" + "새 프로젝트 만들기" CTA
- **액션**: 카드 클릭 → /generator/[projectId], "새 프로젝트" → /generator/new
- **영속**: localStorage `promptfolio.projects.v1`

#### 3. 템플릿 (/templates)
- **공식 템플릿**: 3개 하드코디드 (amber "공식" 배지)
- **내 템플릿**: 사용자 저장 템플릿 (dark "내 것" 배지)
- **Empty**: "아직 저장된 템플릿이 없어요"
- **CTA**: "현재 작업을 템플릿으로" → 다이얼로그
- **영속**: localStorage `promptfolio.templates.v1` (현재 empty, save 미구현)

#### 4. 라이브러리 (/library)
- **Feed**: CreationCard 3-column (이미지, 저자, 제목, 샘플 프롬프트, 태그, "이걸로 시작 →")
- **Tabs**: 인기/최신/팔로잉/내 피드
- **필터**: 3개 필터 (스타일, 주제, 등)
- **Empty**: "아직 공유된 창작물이 없어요" + "첫 창작물 공유하기" CTA
- **영속**: localStorage `promptfolio.creations.v1`

#### 5. 포트폴리오 (/portfolio/[handle])
- **프로필 카드**: 아바타, @handle, 통계 (작품 수, 팔로워, 팔로잉), Follow 버튼
- **탭**: 전체/즐겨찾기/리믹스/저장됨
- **Grid**: CreationCard 3-column (필터됨)
- **특별 경로**: `/portfolio/me` → 현재 사용자 프로필 (자동 감지)
- **Demo**: `/portfolio/jimin` (항상 샘플 데이터)

#### 6. Generator (/generator/[projectId])
- **라우팅**: `/new` (신규) 또는 `/[projectId]` (기존 프로젝트 재개)
- **2-column 레이아웃**:
  - 좌측: 10-section DSL 폼 (주제, 스타일, 조명, 색상, 조명, 구도, 상세, 참조이미지, 최종 조정)
  - 우측: Final Output 패널 (최종 프롬프트 + 복사 + AI 자동 생성)
- **상단**: 브레드크럼 + 저장 상태 (자동 저장됨 · 17초 전)
- **액션**: ⌘S 또는 자동 저장 (500ms debounce) → projectsStore 업데이트
- **OpenAI 키**: 우측 상단 "OpenAI 키 연결됨" 배지 (UI only, 실제 API 호출 미구현)
- **영속**: localStorage `promptfolio.projects.v1` (StoredProject.dslValues + referenceImages)

#### 7. Capture (/capture)
- **폼**: 이미지 업로드 드롭존 + 메타 입력 (제목, 설명, 태그, 원본 프롬프트)
- **액션**: 제출 → creationsStore.add() → /library 리다이렉트
- **이미지**: dataURL 변환 → localStorage (최대 2MB)
- **영속**: localStorage `promptfolio.creations.v1`

---

## 5. 비기능 요구사항

### 성능
- LCP: 2.5초 이내 (4G 모바일, 갤러리)
- 초기 JS: 300KB 이하 (gzip)
- 이미지: AVIF → WebP → JPEG fallback

### 접근성
- WCAG 2.1 AA: 명도비 4.5:1 (light/dark 모두)
- 키보드 네비: Tab, ⌘K, Esc
- Alt text: 프롬프트 설명 또는 "프롬프트 예제 이미지"

### 다국어
- ko / en (고정)
- 로케일 프리픽스: /ko/, /en/
- 메타데이터만 번역 (프롬프트 본문 제외)

### 오프라인
- Service Worker: 갤러리·상세 precache (선택사항, Phase 2)
- 오프라인 배너: "최근 본 프롬프트만 표시"

### 보안
- 외부 API 호출 없음 (OpenAI 등은 사용자 도구에서 실행)
- 로컬 저장소 평문 JSON
- 공유 링크: 민감 정보 제외 (ID·타임스탬프만)

---

## 6. 비목표 (Exclusions)

**서버·계정**:
- 사용자 계정·로그인 (Phase 2+)
- 서버 저장소 (로컬 우선)
- 실시간 협업 (URL 토큰 기반만)

**이미지 생성**:
- OpenAI gpt-image-2 API 호출 (사용자 도구에서 실행)
- 결과 이미지 저장소 (샘플만 표시)
- 결제·API 키 관리 (UI only)

**고급 기능**:
- 벡터 검색·AI 추천 (Phase 3+)
- 마켓플레이스·평점·거래
- 16개 다국어 (ko/en만)
- Admin CMS (별도 기업용 SPEC)

---

## 7. 디자인 시스템 출처

### Pencil Design Source
- 파일: `/Users/studiox/Desktop/GPT-Image.pen` (live MCP)
- 6 screens: S0 (Projects), S1 (Generator), S2 (Capture), S3 (Library), S4 (Portfolio), S6 (Templates)
- 4 reusable components: Header, PromptCard, CreationCard, ProjectCard

### Design Tokens
- **색상**:
  - 페이지: 그레이스케일 (bg-primary #FFF, fg-primary #18181B)
  - 브랜드: 레드 #E60023 (로고, CTA)
  - 배지: 블루·인디고·앰버 (Language/Raycast/Featured 배경만)
  - 다크 칩: #211922 (active nav, dark CTA, progress)

- **타이포그래피**:
  - Inter (UI text, body, 18px base)
  - JetBrains Mono (code blocks, 프롬프트 미리보기)

- **반경**: 4px (sm), 8px (md), 12px (lg), 9999px (full)

- **레이아웃**: 1200w desktop primary (모바일 반응형 TBD)

### 브랜드 가이드
- 음성: 친절한 조력자 (지민 언어 기반)
- 어휘 회피: "엔지니어", "혁신", "파워풀"
- 타겟: creator, team lead (not enterprise, not experts)

---

## 8. 성공 지표 (로컬 테스트 기준)

| 메트릭 | 기준 | 현재 상태 |
|---|---|---|
| 테스트 통과 | 138/138 ✅ | 138 passing |
| 번들 크기 | <300KB gzip | 280KB ✅ |
| 로컬 스토어 | 3개 active | projectsStore, creationsStore, templatesStore ✅ |
| 기능 라우트 | 7 pages + legacy redirect | 모두 200 OK ✅ |
| 디자인 충실도 | Pencil 6 screens 반영 | 6/6 implemented ✅ |

---

**Last Updated**: 2026-04-25  
**Prepared for**: SPEC-PROMPTFOLIO-001 progress sync  
**Next Review**: Phase 2 시작 전 제품 범위 확장
