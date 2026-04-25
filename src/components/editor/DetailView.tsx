'use client';

// 프롬프트 상세 뷰 클라이언트 컴포넌트 — 변수 편집 + 프리뷰 통합
// M4 Milestone: AC-EDITOR-01~05 구현
import { useState, useMemo, useEffect } from 'react';
import Image from 'next/image';
import { useTranslations } from 'next-intl';
import { Link } from '@/i18n/navigation';
import { PromptBadges } from '@/components/gallery/PromptBadges';
import { VariableForm } from './VariableForm';
import { PromptPreview } from './PromptPreview';
import { CopyButton } from './CopyButton';
import { parseRaycast } from '@/lib/prompts/parse-raycast';
import { substitute } from '@/lib/prompts/substitute';
import { StarButton } from '@/components/collection/StarButton';
import { useCollection } from '@/hooks/use-collection';
import type { Prompt } from '@/types/prompt';

interface Props {
  prompt: Prompt;
  /** 배지 레이블 (서버에서 번역 후 전달) */
  labels: {
    featured: string;
    language: string;
    raycast: string;
  };
}

export function DetailView({ prompt, labels }: Props) {
  const t = useTranslations('detail');
  const tEditor = useTranslations('editor');
  const { getSnapshot, isReady: collectionReady } = useCollection();

  // AC-EDITOR-01: Raycast 토큰 파싱 + default 값으로 초기화
  const parsedArgs = useMemo(() => parseRaycast(prompt.content), [prompt.content]);
  const initialValues = useMemo(
    () => Object.fromEntries(parsedArgs.map((a) => [a.name, a.default ?? ''])),
    [parsedArgs],
  );

  const [values, setValues] = useState<Record<string, string>>(initialValues);

  // AC-COLLECT-02: 컬렉션 로드 완료 후 저장된 스냅샷이 있으면 자동 적용
  useEffect(() => {
    if (!collectionReady) return;
    const saved = getSnapshot(prompt.id);
    if (saved && Object.keys(saved).length > 0) {
      setValues((prev) => ({ ...prev, ...saved }));
    }
  }, [collectionReady, prompt.id, getSnapshot]);
  const [manualCopyNeeded, setManualCopyNeeded] = useState(false);

  // 최종 완성 텍스트 — AC-EDITOR-02: 실시간 갱신
  const finalText = useMemo(
    () => substitute(prompt.content, values),
    [prompt.content, values],
  );

  function handleChange(name: string, value: string) {
    setValues((prev) => ({ ...prev, [name]: value }));
  }

  const firstImage = prompt.sourceMedia[0];

  return (
    <main className="min-h-screen bg-[var(--color-background)]">
      {/* 히어로 이미지 */}
      {firstImage && (
        <div className="relative h-48 w-full overflow-hidden bg-neutral-200 dark:bg-neutral-800 md:h-72">
          <Image
            src={firstImage}
            alt={prompt.description || prompt.title}
            fill
            className="object-cover"
            priority
            sizes="100vw"
          />
          <div className="absolute inset-0 bg-gradient-to-b from-transparent to-black/40" />
        </div>
      )}

      <div className="mx-auto max-w-6xl px-4 py-8">
        {/* 뒤로가기 링크 */}
        <Link
          href="/gallery"
          className="inline-block text-sm text-[var(--color-brand-accent)] hover:underline mb-6"
        >
          {t('backToGallery')}
        </Link>

        {/* 2컬럼 레이아웃 (md+) */}
        <div className="grid grid-cols-1 gap-8 md:grid-cols-2">
          {/* 왼쪽: 메타데이터 */}
          <div className="flex flex-col gap-4">
            <div>
              <div className="flex items-center gap-3">
                <h1 className="text-2xl font-bold text-neutral-900 dark:text-neutral-50">
                  {prompt.title}
                </h1>
                {/* 별표 버튼 — 현재 변수 스냅샷을 저장 */}
                <StarButton promptId={prompt.id} variableSnapshot={values} size="md" />
              </div>
              {prompt.description && (
                <p className="mt-2 text-sm text-neutral-600 dark:text-neutral-400">
                  {prompt.description}
                </p>
              )}
            </div>

            {/* 배지 */}
            <PromptBadges
              prompt={prompt}
              featuredLabel={labels.featured}
              languageLabel={labels.language}
              raycastLabel={labels.raycast}
            />

            {/* 메타데이터 */}
            <dl className="flex flex-col gap-2 text-sm text-neutral-600 dark:text-neutral-400">
              {prompt.author && (
                <div className="flex gap-2">
                  <dt className="font-medium text-neutral-700 dark:text-neutral-300">
                    {t('metadata.author')}
                  </dt>
                  <dd>
                    {prompt.author.link ? (
                      <a
                        href={prompt.author.link}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-[var(--color-brand-accent)] hover:underline"
                      >
                        {prompt.author.name}
                      </a>
                    ) : (
                      prompt.author.name
                    )}
                  </dd>
                </div>
              )}
              {prompt.sourceLink && (
                <div className="flex gap-2">
                  <dt className="font-medium text-neutral-700 dark:text-neutral-300">
                    {t('metadata.source')}
                  </dt>
                  <dd>
                    <a
                      href={prompt.sourceLink}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-[var(--color-brand-accent)] hover:underline"
                    >
                      {prompt.sourceLink}
                    </a>
                  </dd>
                </div>
              )}
              <div className="flex gap-2">
                <dt className="font-medium text-neutral-700 dark:text-neutral-300">
                  {t('metadata.createdAt')}
                </dt>
                <dd>{new Date(prompt.createdAt).toLocaleDateString()}</dd>
              </div>
            </dl>
          </div>

          {/* 오른쪽: 변수 편집 + 프리뷰 */}
          <div className="flex flex-col gap-6">
            {/* 변수 편집 섹션 */}
            <section aria-labelledby="variables-heading">
              <h2
                id="variables-heading"
                className="mb-3 text-sm font-semibold uppercase tracking-wide text-neutral-500 dark:text-neutral-400"
              >
                {t('variables.heading')}
              </h2>
              <VariableForm
                args={parsedArgs}
                values={values}
                onChange={handleChange}
              />
            </section>

            {/* 프리뷰 섹션 */}
            <section aria-labelledby="preview-heading">
              <h2
                id="preview-heading"
                className="mb-3 text-sm font-semibold uppercase tracking-wide text-neutral-500 dark:text-neutral-400"
              >
                {t('preview.heading')}
              </h2>
              <PromptPreview content={prompt.content} args={values} />

              {/* 수동 복사 안내 배너 (모든 복사 방법 실패 시) */}
              {manualCopyNeeded && (
                <div
                  role="alert"
                  className="mt-2 rounded-[var(--radius-xs)] bg-[var(--color-surface-raised)] border border-[var(--color-surface-strong)] px-3 py-2 text-sm text-[var(--color-text-secondary)] dark:bg-[var(--color-surface-raised)] dark:border-[var(--color-surface-strong)] dark:text-[var(--color-text-primary)]"
                >
                  {tEditor('manualCopyHint')}
                </div>
              )}

              {/* 복사 버튼 — 프리뷰 아래에 배치 */}
              <div className="mt-3 flex justify-end">
                <CopyButton
                  text={finalText}
                  onFallbackFailed={() => setManualCopyNeeded(true)}
                />
              </div>
            </section>
          </div>
        </div>
      </div>
    </main>
  );
}
