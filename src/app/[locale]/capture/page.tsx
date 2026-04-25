// S2 Capture & Share 페이지 — 서버 컴포넌트 쉘
// Pencil BZTuZ 기준: 헤더 제외, 타이틀 블록 + 두 컬럼 레이아웃
// searchParams.ref로 creationsStore에서 크리에이션 프리필 지원 (클라이언트에서 처리)

import type { Metadata } from 'next';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import { routing } from '@/i18n/routing';
import { CaptureForm } from '@/components/capture/CaptureForm';

// 로케일별 정적 파라미터 생성 (searchParams 때문에 Dynamic 전환됨)
export function generateStaticParams() {
  return routing.locales.map((locale) => ({ locale }));
}

type Props = {
  params: Promise<{ locale: string }>;
  searchParams: Promise<{ ref?: string }>;
};

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: 'capture' });
  return {
    title: `${t('title')} — Promptfolio`,
    description: t('cta.share'),
  };
}

export default async function CapturePage({ params, searchParams }: Props) {
  const { locale } = await params;
  const { ref } = await searchParams;

  setRequestLocale(locale);
  const t = await getTranslations('capture');

  // ref는 클라이언트 컴포넌트에서 creationsStore로 조회
  // 서버에서는 ref string만 전달

  // 클라이언트 컴포넌트에 전달할 레이블 직렬화
  const labels = {
    title: t('title'),
    dropzone: {
      title: t('dropzone.title'),
      formats: t('dropzone.formats'),
      choose: t('dropzone.choose'),
      paste: t('dropzone.paste'),
      chooseDifferent: t('dropzone.choose-different'),
      dragActive: t('dropzone.drag-active'),
    },
    errors: {
      size: t('errors.size'),
      format: t('errors.format'),
    },
    fields: {
      titleLabel: t('fields.title.label'),
      titlePlaceholder: t('fields.title.placeholder'),
      descriptionLabel: t('fields.description.label'),
      descriptionOptional: t('fields.description.optional'),
      descriptionPlaceholder: t('fields.description.placeholder'),
      categoriesLabel: t('fields.categories.label'),
      categoriesMax: t('fields.categories.max'),
      categoriesAdd: t('fields.categories.add'),
    },
    toggle: {
      title: t('toggle.title'),
      subtitlePublic: t('toggle.subtitle.public'),
      subtitlePrivate: t('toggle.subtitle.private'),
    },
    cta: {
      share: t('cta.share'),
      shared: t('cta.shared'),
    },
    attached: {
      heading: t('attached.heading'),
      change: t('attached.change'),
      comingSoon: t('attached.coming-soon'),
    },
  };

  return (
    <CaptureForm
      labels={labels}
      refId={ref ?? null}
      locale={locale}
    />
  );
}
