'use client';

// 전역 헤더 컴포넌트 — Pencil 스펙 Component/Header (node Nzl0l) 픽셀 단위 구현
// 높이 64, 좌측: 로고 + nav(프로젝트/템플릿/라이브러리/포트폴리오)
// 우측: 검색 pill + 언어 토글 + 테마 토글
import { useTranslations } from 'next-intl';
import { usePathname } from 'next/navigation';
import { Link, useRouter, usePathname as useI18nPathname } from '@/i18n/navigation';
import { Search, ChevronDown, Moon, Sun } from 'lucide-react';
import { useTheme } from 'next-themes';
import { useEffect, useState } from 'react';
import { cn } from '@/lib/utils';

interface HeaderProps {
  locale: string;
}

// nav 링크 정의 — 라우트는 Pass 2에서 생성 예정
// TODO: Pass 2에서 경로 생성
const NAV_LINKS = [
  { key: 'projects',  href: '/projects'  },
  { key: 'templates', href: '/templates' },
  { key: 'library',   href: '/library'   },
  { key: 'portfolio', href: '/portfolio' },
] as const;

// @MX:ANCHOR: [AUTO] Header - 모든 페이지 레이아웃에서 렌더링되는 전역 헤더
// @MX:REASON: fan_in >= 6 (모든 로케일 페이지 레이아웃에서 사용)
export function Header({ locale }: HeaderProps) {
  const t = useTranslations('nav');
  const pathname = usePathname();

  // 현재 활성 nav 키 결정 — 경로 기반 매칭
  const getActiveKey = () => {
    for (const link of NAV_LINKS) {
      if (pathname.includes(link.href)) return link.key;
    }
    // 기본값: 프로젝트 (Pencil 스펙에서 첫 번째 항목이 active)
    return 'projects';
  };
  const activeKey = getActiveKey();

  const handleSearchClick = () => {
    // CommandPalette와 동일한 ⌘K 이벤트 트리거
    const event = new KeyboardEvent('keydown', {
      key: 'k',
      metaKey: navigator.platform.includes('Mac'),
      ctrlKey: !navigator.platform.includes('Mac'),
      bubbles: true,
    });
    document.dispatchEvent(event);
  };

  return (
    <>
      {/* 접근성: 스킵 링크 */}
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:absolute focus:z-50 focus:px-4 focus:py-2 focus:bg-[#E60023] focus:text-white focus:text-sm focus:rounded-br-lg"
      >
        {locale === 'ko' ? '본문으로 건너뛰기' : 'Skip to main content'}
      </a>

      {/* 헤더: 높이 64, bg white, border-bottom 1px #E5E5E0 */}
      <header
        className="sticky top-0 z-[1100] bg-white border-b border-[#E5E5E0] dark:bg-[#09090B] dark:border-[#27272A]"
        style={{ height: '64px' }}
      >
        {/* 내부: 최대 1200w, padding 0 24, justify space-between */}
        <div
          className="mx-auto flex items-center justify-between h-full"
          style={{ maxWidth: '1200px', padding: '0 24px' }}
        >
          {/* ── 좌측: logoWrap + navFrame ── */}
          <div className="flex items-center" style={{ gap: '32px' }}>
            {/* 로고: 28x28 빨간 원 + "Promptfolio" 텍스트 */}
            <Link
              href="/"
              aria-label={t('logoAlt')}
              className="flex items-center no-underline"
              style={{ gap: '8px' }}
            >
              {/* 로고 원: 28x28 #E60023 */}
              <div
                className="rounded-full bg-[#E60023] flex-shrink-0"
                style={{ width: '28px', height: '28px' }}
                aria-hidden="true"
              />
              {/* 워드마크: 18px/600 #211922 */}
              <span
                className="font-semibold text-[#211922] dark:text-white leading-none"
                style={{ fontSize: '18px', fontWeight: 600 }}
              >
                Promptfolio
              </span>
            </Link>

            {/* 네비게이션: gap 24 */}
            <nav aria-label={locale === 'ko' ? '주요 메뉴' : 'Main navigation'}>
              <ul className="hidden items-center md:flex" style={{ gap: '24px' }} role="list">
                {NAV_LINKS.map(({ key, href }) => {
                  const isActive = activeKey === key;
                  return (
                    <li key={key}>
                      {/* TODO: Pass 2에서 경로 생성 — 현재 클릭 시 404 */}
                      <Link
                        href={href as '/'}
                        className={cn(
                          'transition-colors leading-none',
                          isActive
                            ? 'text-[#211922] dark:text-white'
                            : 'text-[#767676] hover:text-[#211922] dark:text-[#71717A] dark:hover:text-white',
                        )}
                        style={{
                          fontSize: '14px',
                          fontWeight: isActive ? 700 : 500,
                        }}
                      >
                        {t(key as 'projects')}
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </nav>
          </div>

          {/* ── 우측: 검색 pill + 언어 토글 + 테마 토글 ── */}
          <div className="flex items-center" style={{ gap: '12px' }}>
            {/* 검색 pill: 240w x 36h, radius-full, bg #FBFBF9, border #E5E5E0 */}
            <button
              onClick={handleSearchClick}
              aria-label={locale === 'ko' ? '프롬프트 검색 열기 (⌘K)' : 'Open prompt search (⌘K)'}
              className={cn(
                'hidden sm:flex items-center bg-[#FBFBF9] border border-[#E5E5E0] rounded-full',
                'text-[#71717A] cursor-text hover:bg-[#F4F4F5] transition-colors',
                'dark:bg-[#18181B] dark:border-[#27272A] dark:hover:bg-[#27272A]',
              )}
              style={{ width: '240px', height: '36px', padding: '8px 12px', gap: '8px' }}
            >
              {/* 검색 아이콘: 16px */}
              <Search className="flex-shrink-0 text-[#71717A]" style={{ width: '16px', height: '16px' }} aria-hidden="true" />
              {/* 플레이스홀더 텍스트: 14px */}
              <span className="flex-1 text-left text-[#71717A] text-sm leading-none">
                {t('searchPlaceholder')}
              </span>
              {/* ⌘K 칩: radius 4, bg #FBFBF9, border #E5E5E0 */}
              <kbd
                className={cn(
                  'flex-shrink-0 rounded bg-[#FBFBF9] border border-[#E5E5E0] text-[#71717A]',
                  'dark:bg-[#111113] dark:border-[#3F3F46]',
                )}
                style={{
                  borderRadius: '4px',
                  padding: '2px 6px',
                  fontSize: '11px',
                  height: '20px',
                  minWidth: '32px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                ⌘K
              </kbd>
            </button>

            {/* 모바일 검색 아이콘 버튼 */}
            <button
              onClick={handleSearchClick}
              aria-label={locale === 'ko' ? '검색 열기' : 'Open search'}
              className="sm:hidden flex items-center justify-center rounded-full bg-white border border-[#E5E5E0] dark:bg-[#09090B] dark:border-[#27272A]"
              style={{ width: '36px', height: '36px' }}
            >
              <Search style={{ width: '16px', height: '16px' }} className="text-[#18181B] dark:text-white" aria-hidden="true" />
            </button>

            {/* 언어 토글: radius-full, bg white, border #E5E5E0, 36h, gap 4 */}
            <LanguageToggle locale={locale} />

            {/* 테마 토글: 36x36 원, radius-full, bg white, border #E5E5E0 */}
            <ThemeToggleButton />
          </div>
        </div>
      </header>
    </>
  );
}

// ── 언어 토글 컴포넌트 ──────────────────────────────────
function LanguageToggle({ locale }: { locale: string }) {
  const router = useRouter();
  const pathname = useI18nPathname();
  const [open, setOpen] = useState(false);

  const switchLocale = (next: string) => {
    router.replace(pathname, { locale: next });
    setOpen(false);
  };

  const label = locale === 'ko' ? '한국어' : 'English';

  return (
    <div className="relative">
      <button
        onClick={() => setOpen((v) => !v)}
        aria-label={locale === 'ko' ? '언어 변경' : 'Change language'}
        aria-expanded={open}
        className={cn(
          'flex items-center rounded-full bg-white border border-[#E5E5E0] transition-colors',
          'hover:bg-[#F4F4F5] dark:bg-[#09090B] dark:border-[#27272A] dark:hover:bg-[#18181B]',
        )}
        style={{ height: '36px', padding: '6px 10px', gap: '4px' }}
      >
        {/* 언어명: 13px/500 #18181B */}
        <span className="text-[#18181B] dark:text-white leading-none" style={{ fontSize: '13px', fontWeight: 500 }}>
          {label}
        </span>
        <ChevronDown
          className={cn('text-[#71717A] transition-transform', open && 'rotate-180')}
          style={{ width: '14px', height: '14px' }}
          aria-hidden="true"
        />
      </button>

      {/* 드롭다운 */}
      {open && (
        <>
          <div className="fixed inset-0 z-10" onClick={() => setOpen(false)} aria-hidden="true" />
          <div
            className="absolute right-0 top-[calc(100%+4px)] z-20 rounded-lg bg-white border border-[#E5E5E0] shadow-md overflow-hidden dark:bg-[#18181B] dark:border-[#27272A]"
            style={{ minWidth: '120px' }}
          >
            {[
              { code: 'ko', label: '한국어' },
              { code: 'en', label: 'English' },
            ].map(({ code, label: itemLabel }) => (
              <button
                key={code}
                onClick={() => switchLocale(code)}
                className={cn(
                  'w-full text-left px-4 py-2 text-sm transition-colors hover:bg-[#F4F4F5] dark:hover:bg-[#27272A]',
                  locale === code
                    ? 'text-[#18181B] font-semibold dark:text-white'
                    : 'text-[#52525B] dark:text-[#A1A1AA]',
                )}
              >
                {itemLabel}
              </button>
            ))}
          </div>
        </>
      )}
    </div>
  );
}

// ── 테마 토글 버튼 ──────────────────────────────────────
function ThemeToggleButton() {
  const { theme, setTheme } = useTheme();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  // 하이드레이션 전 플레이스홀더
  if (!mounted) {
    return (
      <div
        className="rounded-full bg-white border border-[#E5E5E0] dark:bg-[#09090B] dark:border-[#27272A]"
        style={{ width: '36px', height: '36px' }}
      />
    );
  }

  const cycleTheme = () => {
    if (theme === 'light') setTheme('dark');
    else if (theme === 'dark') setTheme('system');
    else setTheme('light');
  };

  const isDark = theme === 'dark' || (theme === 'system' && typeof window !== 'undefined' && window.matchMedia('(prefers-color-scheme: dark)').matches);

  return (
    <button
      onClick={cycleTheme}
      aria-label={isDark ? '라이트 모드로 전환' : '다크 모드로 전환'}
      className={cn(
        'flex items-center justify-center rounded-full bg-white border border-[#E5E5E0] transition-colors',
        'hover:bg-[#F4F4F5] dark:bg-[#09090B] dark:border-[#27272A] dark:hover:bg-[#18181B]',
      )}
      style={{ width: '36px', height: '36px' }}
    >
      {isDark
        ? <Sun style={{ width: '16px', height: '16px' }} className="text-[#18181B] dark:text-white" aria-hidden="true" />
        : <Moon style={{ width: '16px', height: '16px' }} className="text-[#18181B] dark:text-white" aria-hidden="true" />
      }
    </button>
  );
}
