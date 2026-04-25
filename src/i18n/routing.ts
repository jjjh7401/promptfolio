// i18n 라우팅 설정 - 로케일 및 기본 언어 정의
import { defineRouting } from "next-intl/routing";

export const routing = defineRouting({
  locales: ["ko", "en"],
  defaultLocale: "ko",
  localePrefix: "always",
});
