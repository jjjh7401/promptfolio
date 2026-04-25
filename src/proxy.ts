// next-intl 미들웨어 - 로케일 감지 및 라우팅 처리
import createMiddleware from "next-intl/middleware";
import { routing } from "./i18n/routing";

export default createMiddleware(routing);

export const config = {
  // API 라우트, Next.js 내부, 정적 파일 제외하고 모든 경로에 적용
  matcher: ["/((?!api|_next|.*\\..*).*)"],
};
