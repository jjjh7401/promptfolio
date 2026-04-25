'use client';

// 컬렉션 목록 컴포넌트 — 저장된 프롬프트를 그리드로 표시
import { useEffect, useState } from 'react';
import Image from 'next/image';
import { useTranslations } from 'next-intl';
import { Link } from '@/i18n/navigation';
import { Trash2, Info } from 'lucide-react';
import { useCollection } from '@/hooks/use-collection';
import { Skeleton } from '@/components/ui/skeleton';
import type { Prompt } from '@/types/prompt';

export function CollectionList() {
  const t = useTranslations('collection');
  const { entries, isReady, unstar } = useCollection();
  const [promptMap, setPromptMap] = useState<Record<string, Prompt>>({});
  const [indexLoaded, setIndexLoaded] = useState(false);

  // 공개 프롬프트 인덱스 로드
  useEffect(() => {
    fetch('/prompt-index.json')
      .then((r) => r.json())
      .then((data: Prompt[]) => {
        const map: Record<string, Prompt> = {};
        for (const p of data) {
          map[p.id] = p;
        }
        setPromptMap(map);
        setIndexLoaded(true);
      })
      .catch(() => {
        setIndexLoaded(true);
      });
  }, []);

  if (!isReady || !indexLoaded) {
    return (
      <main className="min-h-screen bg-[var(--color-background)] p-8">
        <Skeleton className="h-8 w-48 mb-4" />
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 md:grid-cols-3">
          {[1, 2, 3].map((i) => (
            <Skeleton key={i} className="h-48 w-full rounded-lg" />
          ))}
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-[var(--color-background)] px-4 py-8 md:px-8">
      <div className="mx-auto max-w-5xl">
        {/* 헤더 영역 */}
        <div className="mb-6">
          <h1 className="text-2xl font-bold text-neutral-900 dark:text-neutral-50">
            {t('title')}
          </h1>
          <p className="mt-1 text-sm text-neutral-500 dark:text-neutral-400">
            {t('description')}
          </p>

          {/* 시크릿 창 힌트 — 컬렉션이 있을 때만 표시 */}
          {entries.length > 0 && (
            <div className="mt-2 flex items-center gap-1.5 text-xs text-neutral-400 dark:text-neutral-500">
              <Info size={12} aria-hidden />
              <span>{t('privateModeHint')}</span>
            </div>
          )}
        </div>

        {/* 빈 상태 */}
        {entries.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-24 text-center">
            <p className="text-lg font-medium text-neutral-700 dark:text-neutral-300">
              {t('empty.title')}
            </p>
            <p className="mt-2 text-sm text-neutral-500 dark:text-neutral-400">
              {t('empty.cta')}
            </p>
            <Link
              href="/gallery"
              className="mt-4 inline-block rounded-[var(--radius-md)] bg-[var(--color-brand-accent)] px-4 py-2 text-sm font-bold text-[var(--color-text-inverse)] hover:opacity-90 transition-opacity"
            >
              {t('empty.cta')}
            </Link>
          </div>
        ) : (
          /* 컬렉션 그리드 */
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 md:grid-cols-3">
            {entries.map((entry) => {
              const prompt = promptMap[entry.promptId];
              const firstImage = prompt?.sourceMedia?.[0];

              return (
                <div
                  key={entry.id}
                  className="group relative overflow-hidden rounded-lg border border-neutral-200 bg-white shadow-sm transition-shadow hover:shadow-md dark:border-neutral-800 dark:bg-neutral-900"
                >
                  {/* 프롬프트 이미지 */}
                  {firstImage ? (
                    <Link href={`/p/${entry.promptId}`} className="block">
                      <div className="relative aspect-[4/3] w-full overflow-hidden bg-neutral-200 dark:bg-neutral-800">
                        <Image
                          src={firstImage}
                          alt={prompt?.description || ''}
                          fill
                          className="object-cover transition-transform duration-300 group-hover:scale-105"
                          sizes="(min-width: 768px) 33vw, 100vw"
                        />
                      </div>
                    </Link>
                  ) : (
                    <Link href={`/p/${entry.promptId}`} className="block">
                      <div className="aspect-[4/3] w-full bg-neutral-100 dark:bg-neutral-800" />
                    </Link>
                  )}

                  {/* 카드 내용 */}
                  <div className="p-3">
                    <Link
                      href={`/p/${entry.promptId}`}
                      className="line-clamp-1 text-sm font-semibold text-neutral-900 hover:underline dark:text-neutral-50"
                    >
                      {prompt?.title ?? entry.promptId}
                    </Link>

                    {/* 편집일 */}
                    <p className="mt-1 text-xs text-neutral-400 dark:text-neutral-500">
                      {t('lastEditedAt')}: {new Date(entry.lastEditedAt).toLocaleDateString()}
                    </p>

                    {/* 삭제 버튼 */}
                    <div className="mt-2 flex justify-end">
                      <button
                        type="button"
                        aria-label={t('remove')}
                        onClick={() => void unstar(entry.promptId)}
                        className="flex items-center gap-1 rounded px-2 py-1 text-xs text-neutral-400 hover:bg-red-50 hover:text-red-500 dark:hover:bg-red-950/30 dark:hover:text-red-400 transition-colors"
                      >
                        <Trash2 size={12} aria-hidden />
                        {t('remove')}
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </main>
  );
}
