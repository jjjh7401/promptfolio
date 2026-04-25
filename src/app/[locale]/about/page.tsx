// 소개 페이지 - 프로젝트 오픈소스 정보
import { useTranslations } from "next-intl";
import { setRequestLocale } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { routing } from "@/i18n/routing";

export function generateStaticParams() {
  return routing.locales.map((locale) => ({ locale }));
}

type Props = {
  params: Promise<{ locale: string }>;
};

export default async function AboutPage({ params }: Props) {
  const { locale } = await params;
  setRequestLocale(locale);

  return <AboutContent />;
}

function AboutContent() {
  const t = useTranslations("about");
  const tCommon = useTranslations("common");

  return (
    <main className="min-h-screen bg-[var(--color-background)] px-4 py-16">
      <div className="mx-auto max-w-2xl">
        <h1 className="text-4xl font-bold text-[var(--color-ink)] dark:text-neutral-50">
          {t("title")}
        </h1>
        <p className="mt-4 text-lg text-neutral-600 dark:text-neutral-400">
          {t("description")}
        </p>

        {/* 오픈소스 섹션 */}
        <div className="mt-8 rounded-xl border border-neutral-200 bg-[var(--color-surface)] p-6 dark:border-neutral-800">
          <p className="font-medium text-[var(--color-brand-accent)]">{t("opensource")}</p>
        </div>

        {/* Phase 1 기능 목록 */}
        <section className="mt-8">
          <h2 className="text-2xl font-semibold text-[var(--color-ink)] dark:text-neutral-50">
            {t("phase1")}
          </h2>
          <ul className="mt-4 space-y-2">
            {(["gallery", "editor", "collection", "i18n"] as const).map((feature) => (
              <li key={feature} className="flex items-center gap-2 text-neutral-600 dark:text-neutral-400">
                <span className="h-1.5 w-1.5 rounded-full bg-[var(--color-brand-accent)]" />
                {t(`features.${feature}`)}
              </li>
            ))}
          </ul>
        </section>

        <Link
          href="/"
          className="mt-8 inline-block text-sm text-[var(--color-brand-accent)] hover:underline"
        >
          ← {tCommon("backToHome")}
        </Link>
      </div>
    </main>
  );
}
