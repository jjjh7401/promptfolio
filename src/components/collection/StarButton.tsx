'use client';

// 별표 버튼 컴포넌트 — 컬렉션 추가/제거 토글
// Pin on AI v2.0.0: 앰버 fill 제거 → 브랜드 레드 fill
import { Star } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { cn } from '@/lib/utils';
import { useCollection } from '@/hooks/use-collection';

interface StarButtonProps {
  promptId: string;
  variableSnapshot?: Record<string, string>;
  size?: 'sm' | 'md';
}

export function StarButton({ promptId, variableSnapshot = {}, size = 'sm' }: StarButtonProps) {
  const t = useTranslations('collection');
  const { isStarred, star, unstar, isReady } = useCollection();
  const starred = isStarred(promptId);

  const iconSize = size === 'sm' ? 16 : 20;
  const buttonSize = size === 'sm' ? 'h-7 w-7' : 'h-9 w-9';

  function handleClick(e: React.MouseEvent) {
    // 카드 링크 내부에 있을 때 내비게이션 방지
    e.stopPropagation();
    e.preventDefault();

    if (!isReady) return;
    if (starred) {
      void unstar(promptId);
    } else {
      void star(promptId, variableSnapshot);
    }
  }

  return (
    <button
      type="button"
      aria-label={starred ? t('unstar') : t('star')}
      onClick={handleClick}
      className={cn(
        buttonSize,
        'flex items-center justify-center rounded-full',
        'bg-white/80 backdrop-blur-sm hover:bg-white dark:bg-[var(--color-surface-muted)]/80 dark:hover:bg-[var(--color-surface-muted)]',
        'transition-colors duration-[85ms]',
        'focus-visible:outline-none focus-visible:ring-[length:var(--focus-ring-width)] focus-visible:ring-[var(--focus-ring-color)]',
        !isReady && 'opacity-50 cursor-not-allowed',
      )}
    >
      <Star
        size={iconSize}
        className={cn(
          'transition-colors',
          // 저장 완료: 브랜드 레드 fill (앰버 대체)
          starred
            ? 'fill-[var(--color-brand-accent)] text-[var(--color-brand-accent)]'
            : 'fill-none text-[var(--color-text-muted)] dark:text-[var(--color-text-muted)]',
        )}
        aria-hidden
      />
    </button>
  );
}
