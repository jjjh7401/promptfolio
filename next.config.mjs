// next-intl 플러그인 설정 - i18n 라우팅 지원
import createNextIntlPlugin from "next-intl/plugin";

const withNextIntl = createNextIntlPlugin("./src/i18n/request.ts");

/** @type {import('next').NextConfig} */
const nextConfig = {
  // Turbopack는 CLI 플래그로 활성화 (--turbopack)
};

export default withNextIntl(nextConfig);
