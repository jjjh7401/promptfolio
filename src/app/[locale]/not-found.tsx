// 404 페이지 — Pin on AI v2.0.0 토큰 기반
"use client";

import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";

export default function NotFound() {
  const t = useTranslations("notFound");
  const tCommon = useTranslations("common");

  return (
    <main className="flex min-h-screen flex-col items-center justify-center bg-[var(--color-background)] px-4 text-center">
      <p className="text-6xl font-bold text-[var(--color-brand-accent)]">404</p>
      <h1 className="mt-4 text-2xl font-semibold text-[var(--color-text-primary)] dark:text-[var(--color-text-primary)]">
        {t("title")}
      </h1>
      <p className="mt-2 text-[var(--color-text-muted)]">{t("description")}</p>
      <Link
        href="/"
        className="mt-6 inline-flex h-10 items-center justify-center rounded-[var(--radius-md)] bg-[var(--color-brand-accent)] px-6 text-sm font-bold text-[var(--color-text-inverse)] transition-colors hover:bg-[var(--color-brand-accent)]/90"
      >
        {tCommon("backToHome")}
      </Link>
    </main>
  );
}
