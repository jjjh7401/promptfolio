// 전역 Footer 컴포넌트 — layout-spec §Footer 기반
// 로고, 태그라인, 링크, 법적 고지
import { useTranslations } from 'next-intl';
import { Link } from '@/i18n/navigation';

export function Footer() {
  const t = useTranslations('home.footer');

  return (
    <footer className="border-t border-[var(--color-surface-strong)] bg-[var(--color-surface-raised)] py-12 dark:border-[var(--color-surface-raised)] dark:bg-[var(--color-surface-muted)]">
      <div className="mx-auto max-w-[1280px] px-6">
        <div className="flex flex-col gap-6 md:flex-row md:items-start md:justify-between">
          {/* 로고 + 태그라인 */}
          <div className="flex flex-col gap-1">
            <Link
              href="/"
              className="text-base font-bold text-[var(--color-text-primary)]"
            >
              {t('logoCaption')}
            </Link>
            <p className="text-sm text-[var(--color-text-muted)]">
              {t('tagline')}
            </p>
          </div>

          {/* 링크 목록 */}
          <nav aria-label="Footer navigation">
            <ul className="flex flex-wrap gap-x-6 gap-y-2">
              <li>
                <Link
                  href="/gallery"
                  className="text-sm text-[var(--color-text-muted)] hover:text-[var(--color-text-primary)] transition-colors"
                >
                  {t('linkGallery')}
                </Link>
              </li>
              <li>
                <Link
                  href="/collection"
                  className="text-sm text-[var(--color-text-muted)] hover:text-[var(--color-text-primary)] transition-colors"
                >
                  {t('linkCollection')}
                </Link>
              </li>
              <li>
                <Link
                  href="/about"
                  className="text-sm text-[var(--color-text-muted)] hover:text-[var(--color-text-primary)] transition-colors"
                >
                  {t('linkAbout')}
                </Link>
              </li>
              <li>
                <a
                  href="https://github.com"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-sm text-[var(--color-text-muted)] hover:text-[var(--color-text-primary)] transition-colors"
                >
                  {t('linkContribute')}
                </a>
              </li>
            </ul>
          </nav>
        </div>

        {/* 법적 고지 */}
        <div className="mt-8 border-t border-[var(--color-surface-strong)] pt-6 dark:border-[var(--color-surface-raised)]">
          <div className="flex flex-col gap-1 md:flex-row md:items-center md:justify-between">
            <p className="text-xs text-[var(--color-text-muted)]">
              {t('legal')}
            </p>
            <p className="text-xs text-[var(--color-text-muted)]">
              {t('madeWith')}
            </p>
          </div>
        </div>
      </div>
    </footer>
  );
}
