# Promptfolio

크리에이터를 위한 AI 프롬프트 큐레이션 도구 (가칭)

## 소개

Promptfolio는 AI 프롬프트를 발견하고 정리하며 공유할 수 있는 오픈소스 웹 앱입니다.  
로컬 우선(Local-First) 아키텍처로 별도 회원가입 없이 바로 사용할 수 있습니다.

## Phase 1 범위

- 프롬프트 갤러리 및 검색
- 프롬프트 상세 뷰어 및 에디터
- 개인 컬렉션 관리
- 한국어 / 영어 지원 (i18n)

## 시작하기

### 개발 서버 실행

```bash
pnpm install
pnpm dev
```

브라우저에서 [http://localhost:3000](http://localhost:3000) 을 열면 `/ko`로 자동 리디렉트됩니다.

### 빌드

```bash
pnpm build
pnpm start
```

### 코드 품질

```bash
pnpm typecheck   # TypeScript 타입 검사
pnpm lint        # ESLint 검사
pnpm format      # Prettier 포맷 적용
```

## 폰트 설치

Pretendard Variable 폰트가 필요합니다.  
`public/fonts/README.md` 를 참조하세요.

## 기술 스택

- **프레임워크**: Next.js 16 (App Router, Turbopack)
- **언어**: TypeScript 5 (strict)
- **스타일**: Tailwind CSS v4
- **컴포넌트**: shadcn/ui
- **i18n**: next-intl (ko/en)
- **테마**: next-themes (system default)

## 기여 안내

이 프로젝트는 오픈소스입니다. 이슈 및 PR을 환영합니다.  
기여 가이드라인은 추후 업데이트 예정입니다.

## 라이선스

MIT
