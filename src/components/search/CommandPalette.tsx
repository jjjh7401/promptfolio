'use client';
// Command Palette — ⌘K (macOS) / Ctrl+K 전역 단축키
// shadcn Command + Dialog 패턴 사용
// FlexSearch 인덱스를 첫 오픈 시 지연 로드 (번들 최적화)
import { useEffect, useState, useCallback } from 'react';
import { useTranslations } from 'next-intl';
import { useRouter } from '@/i18n/navigation';
import {
  CommandDialog,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from '@/components/ui/command';
import { Badge } from '@/components/ui/badge';
import { buildSearchIndex, searchPrompts } from '@/lib/prompts/search-index';
import type { Prompt } from '@/types/prompt';

// @MX:ANCHOR: [AUTO] 전역 레이아웃에서 마운트 — 모든 페이지에서 ⌘K 단축키 제공
// @MX:REASON: layout.tsx에서 한 번만 마운트되며 여러 페이지에서 공유됨

interface CommandPaletteProps {
  // 서버에서 미리 로드한 프롬프트 목록 (layout에서 전달)
  prompts: Prompt[];
  locale: string;
}

export function CommandPalette({ prompts, locale }: CommandPaletteProps) {
  const t = useTranslations('search');
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<Prompt[]>([]);
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const [index, setIndex] = useState<any>(null);

  // 전역 키보드 단축키 등록 (AC-SEARCH-01: 300ms 이내 오픈)
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      const isMac = navigator.platform.includes('Mac');
      const isOpen = isMac ? e.metaKey && e.key === 'k' : e.ctrlKey && e.key === 'k';
      if (isOpen) {
        e.preventDefault();
        setOpen((prev) => !prev);
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, []);

  // 인덱스 지연 로드 — 첫 오픈 시 한 번만 빌드 (async buildSearchIndex)
  useEffect(() => {
    if (open && !index) {
      void buildSearchIndex(prompts).then(setIndex);
    }
  }, [open, index, prompts]);

  // 검색 쿼리 변경 처리 (디바운스 100ms)
  const handleSearch = useCallback(
    (value: string) => {
      setQuery(value);
      if (!index || !value.trim()) {
        setResults([]);
        return;
      }

      const ids = searchPrompts(index, value, 8);
      const matched = ids
        .map((id) => prompts.find((p) => p.id === id))
        .filter((p): p is Prompt => Boolean(p));
      setResults(matched);
    },
    [index, prompts],
  );

  const handleSelect = (promptId: string) => {
    setOpen(false);
    setQuery('');
    setResults([]);
    router.push(`/p/${promptId}`);
  };

  const handleViewAll = () => {
    setOpen(false);
    router.push(`/gallery${query ? `?q=${encodeURIComponent(query)}` : ''}`);
  };

  return (
    <CommandDialog
      open={open}
      onOpenChange={(val) => {
        setOpen(val);
        if (!val) {
          setQuery('');
          setResults([]);
        }
      }}
    >
      <CommandInput
        placeholder={t('placeholder')}
        value={query}
        onValueChange={handleSearch}
      />
      <CommandList>
        <CommandEmpty>
          <div className="flex flex-col items-center gap-2 py-4">
            <span className="text-sm text-neutral-500">{t('empty')}</span>
            {query && (
              <button
                onClick={handleViewAll}
                className="text-xs text-[var(--color-brand-accent)] hover:underline"
              >
                {t('viewAll')}
              </button>
            )}
          </div>
        </CommandEmpty>

        {results.length > 0 && (
          <CommandGroup>
            {results.map((prompt) => (
              <CommandItem
                key={prompt.id}
                value={prompt.id}
                onSelect={() => handleSelect(prompt.id)}
                className="flex flex-col items-start gap-0.5 py-2"
              >
                <div className="flex w-full items-center justify-between gap-2">
                  <span className="line-clamp-1 text-sm font-medium">
                    {prompt.title}
                  </span>
                  <Badge variant="outline" className="shrink-0 text-[10px]">
                    {prompt.language === 'ko' ? 'KO' : 'EN'}
                  </Badge>
                </div>
                <span className="line-clamp-1 text-xs text-neutral-500">
                  {prompt.description}
                </span>
              </CommandItem>
            ))}
          </CommandGroup>
        )}

        {/* 모든 결과 보기 링크 */}
        {query && results.length > 0 && (
          <div className="border-t border-neutral-100 px-4 py-2 dark:border-neutral-800">
            <button
              onClick={handleViewAll}
              className="w-full text-left text-xs text-[var(--color-brand-accent)] hover:underline"
            >
              {t('viewAll')} →
            </button>
          </div>
        )}
      </CommandList>

      {/* 접근성: 키보드 단축키 힌트 */}
      <div
        className="border-t border-neutral-100 px-4 py-2 dark:border-neutral-800"
        aria-hidden="true"
      >
        <p className="text-[10px] text-neutral-400">
          {locale === 'ko' ? '⌘K 또는 Ctrl+K 로 열기' : 'Press ⌘K or Ctrl+K to open'}
        </p>
      </div>
    </CommandDialog>
  );
}
