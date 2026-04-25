# 폰트 파일 설치 안내

이 디렉토리에 Pretendard Variable 폰트 파일을 추가해야 합니다.

## Pretendard Variable 설치

1. [Pretendard GitHub Releases](https://github.com/orioncactus/pretendard/releases) 에서 최신 버전 다운로드
2. `PretendardVariable.woff2` 파일을 이 디렉토리(`public/fonts/`)에 복사
3. `src/app/fonts.ts` 파일에서 주석 해제:

```ts
import localFont from "next/font/local";

export const pretendard = localFont({
  src: "../../public/fonts/PretendardVariable.woff2",
  variable: "--font-sans",
  display: "swap",
  weight: "45 920",
});
```

4. `src/app/[locale]/layout.tsx` 에서 폰트 import 주석 해제 및 `<html>` 태그에 `className={pretendard.variable}` 추가

## 라이선스

Pretendard: OFL-1.1 (오픈 폰트 라이선스)

## JetBrains Mono (코드 블록용, 선택사항)

코드 블록에 모노스페이스 폰트가 필요하다면:
1. [JetBrains Mono](https://www.jetbrains.com/legalforms/fonts/) 에서 다운로드
2. `JetBrainsMono-Variable.woff2` 를 이 디렉토리에 복사

## 현재 상태

폰트 파일이 없으면 `src/app/globals.css`의 `--font-sans` 변수에 정의된 system-ui 폴백이 사용됩니다.
