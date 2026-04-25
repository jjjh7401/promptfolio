'use client';
// 검색 버튼 — ⌘K 단축키 힌트 표시 + CommandPalette 오픈 트리거
// 클라이언트 컴포넌트 (useEffect 이벤트 dispatch 필요)
import { useTranslations } from 'next-intl';
import { Search } from 'lucide-react';
import { Button } from '@/components/ui/button';

interface SearchButtonProps {
  locale: string;
}

export function SearchButton({ locale }: SearchButtonProps) {
  const t = useTranslations('search');

  const handleClick = () => {
    // CustomEvent로 CommandPalette의 전역 keydown 이벤트와 동일한 동작 트리거
    const event = new KeyboardEvent('keydown', {
      key: 'k',
      metaKey: navigator.platform.includes('Mac'),
      ctrlKey: !navigator.platform.includes('Mac'),
      bubbles: true,
    });
    document.dispatchEvent(event);
  };

  return (
    <Button
      variant="outline"
      size="sm"
      onClick={handleClick}
      aria-label={t('openShortcut')}
      className="flex items-center gap-1.5 text-xs text-neutral-500"
    >
      <Search className="h-3.5 w-3.5" aria-hidden="true" />
      <span className="hidden sm:inline">{t('openShortcut')}</span>
      <kbd className="hidden rounded bg-neutral-100 px-1 py-0.5 text-[10px] dark:bg-neutral-800 sm:inline">
        {locale === 'ko' ? '⌘K' : '⌘K'}
      </kbd>
    </Button>
  );
}
