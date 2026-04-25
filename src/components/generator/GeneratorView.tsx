'use client';
// GeneratorView — S1 Generator v2 메인 클라이언트 컴포넌트
// Pencil OZzeP (1440×3131) 기반 전체 레이아웃 구현
// Change 1: ReferenceImageCard 빈 초기 상태
// Change 2: OpenAiConnectionBadge 동적 배지
// Change 3: DSL 모드 탭 제거, 템플릿 선택 유지
// Change 4: EMPTY_DSL_VALUES 초기 상태, AI 제안 null 초기화
// Change 5: SaveProjectDialog, 브레드크럼 반응형 이름

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { useTranslations } from 'next-intl';
import { useRouter } from 'next/navigation';
import { toast } from 'sonner';
import {
  FolderOpen, Save, Bookmark, Sparkles, WandSparkles,
} from 'lucide-react';
import type { DslSection } from '@/lib/mock-data/dsl';
import {
  EMPTY_DSL_VALUES,
  SAMPLE_DSL_VALUES,
  MOCK_AI_SUGGESTION,
} from '@/lib/mock-data/dsl';
import { projectsStore } from '@/lib/store/projects';
import { newId } from '@/lib/utils/uuid';
import { ReferenceImageCard, type ReferenceImage } from './ReferenceImageCard';
import { AiSuggestionCard } from './AiSuggestionCard';
import {
  TaskSectionCard,
  VisualSectionCard,
  SubjectSectionCard,
  SceneSectionCard,
  LayoutSectionCard,
  StyleLightingColorCard,
  TextSectionCard,
  ConstraintsSectionCard,
} from './DslSectionCards';
import { FinalOutputPanel } from './FinalOutputPanel';
import { OpenAiConnectionBadge } from './OpenAiConnectionBadge';
import { SaveProjectDialog } from './SaveProjectDialog';

interface GeneratorViewProps {
  projectId: string;
  locale: string;
  dslSections: DslSection[];
}

// @MX:ANCHOR: [AUTO] GeneratorView — S1 Generator 페이지 클라이언트 루트 컴포넌트
// @MX:REASON: GeneratorPage에서 직접 렌더링, 모든 하위 generator 컴포넌트의 상태 소유
export function GeneratorView({ projectId, locale, dslSections: _dslSections }: GeneratorViewProps) {
  const t = useTranslations('generator');
  const router = useRouter();

  const isNew = projectId === 'new';

  // DSL 폼 상태 — 빈 초기 상태
  const [formValues, setFormValues] = useState<Record<string, string | string[]>>(EMPTY_DSL_VALUES);
  const [_activeTemplate, _setActiveTemplate] = useState<string>('character');

  // 참조 이미지 상태 — 영속 가능 (data URL 기반)
  const [referenceImages, setReferenceImages] = useState<ReferenceImage[]>([]);

  // 프로젝트 이름 상태
  const [projectName, setProjectName] = useState<string>('');

  // 저장 다이얼로그 열림 상태
  const [saveDialogOpen, setSaveDialogOpen] = useState(false);

  // AI 제안 상태 — 초기 null
  const [aiSuggestion, setAiSuggestion] = useState<typeof MOCK_AI_SUGGESTION | null>(null);

  // 마운트 후 기존 프로젝트 데이터 로드 (클라이언트 전용)
  useEffect(() => {
    if (isNew) return;
    const stored = projectsStore.get(projectId);
    if (stored) {
      setProjectName(stored.name);
      setFormValues(stored.dslValues);
      // 저장된 참조 이미지 복원 (없으면 빈 배열)
      setReferenceImages(stored.referenceImages ?? []);
      // AI 제안 카드 표시 상태 복원
      setAiSuggestion(stored.aiSuggestion ?? null);
    }
    // stored가 없으면 빈 폼으로 유지 (stale URL 허용)
  }, [projectId, isNew]);

  // 필드 값 변경 핸들러
  function handleFieldChange(key: string, value: string | string[]) {
    setFormValues((prev) => ({ ...prev, [key]: value }));
  }

  // AI 자동 생성 핸들러 — 클릭 시 sample DSL 값으로 폼 채우기 + 제안 카드 노출
  // 사용자가 입력한 빈 필드만 sample 값으로 채우고, 이미 채워진 필드는 보존
  function handleAutoGenerate() {
    setFormValues((prev) => {
      const next: Record<string, string | string[]> = { ...prev };
      for (const [key, sampleValue] of Object.entries(SAMPLE_DSL_VALUES)) {
        const current = prev[key];
        const isEmpty = Array.isArray(current) ? current.length === 0 : !current;
        if (isEmpty) next[key] = sampleValue;
      }
      return next;
    });
    setAiSuggestion(MOCK_AI_SUGGESTION);
    toast.success('AI가 모든 섹션을 채웠어요. 검토 후 필요하면 수정해 주세요');
  }

  // DSL 값 중 비어있지 않은 키 수 계산 (섹션 진행도용)
  function countFilled(values: Record<string, string | string[]>): number {
    return Object.values(values).filter((v) =>
      Array.isArray(v) ? v.length > 0 : Boolean(v),
    ).length;
  }

  // 프로젝트 저장 완료 콜백 — store에 영속
  function handleProjectSave(name: string) {
    const now = new Date().toISOString();
    if (isNew) {
      // 신규 프로젝트 생성
      const id = newId();
      projectsStore.add({
        id,
        name,
        status: 'auto-saved',
        dslValues: formValues,
        referenceImages,
        aiSuggestion,
        createdAt: now,
        updatedAt: now,
        updatedRelative: '방금',
        sectionProgress: { current: countFilled(formValues), total: 12 },
      });
      setProjectName(name);
      toast.success(`'${name}' 프로젝트가 저장됐어요`);
      // URL을 실제 프로젝트 ID로 교체
      router.replace(`/${locale}/generator/${id}`);
    } else {
      // 기존 프로젝트 업데이트
      projectsStore.update(projectId, {
        name,
        dslValues: formValues,
        referenceImages,
        aiSuggestion,
        updatedAt: now,
        updatedRelative: '방금',
        sectionProgress: { current: countFilled(formValues), total: 12 },
      });
      setProjectName(name);
      toast.success('저장됐어요');
    }
  }

  // 템플릿으로 저장 (목업)
  function handleSaveAsTemplate() {
    alert(t('toasts.templateComingSoon'));
  }

  // 표시할 브레드크럼 이름 — 빈 경우 placeholder
  const displayName = projectName || '(제목 없음)';

  return (
    <div style={{ backgroundColor: '#FFFFFF', minHeight: '100vh' }}>
      {/* ────────────────────────────────────────────────────
          BREADCRUMB + SAVE STATUS ROW — Pencil JHApk
         ──────────────────────────────────────────────────── */}
      <div
        className="flex items-center justify-between"
        style={{
          padding: '12px 80px',
          backgroundColor: '#FAFAFA',
          borderBottom: '1px solid #DCDCDC',
        }}
      >
        {/* 왼쪽: 브레드크럼 — 반응형 이름 (Change 5) */}
        <div className="flex items-center" style={{ gap: '10px' }}>
          <FolderOpen style={{ width: '14px', height: '14px', color: '#211922' }} aria-hidden="true" />
          <Link
            href={`/${locale}/projects`}
            style={{ fontSize: '12px', fontWeight: 400, color: '#767676', textDecoration: 'none' }}
          >
            {t('breadcrumb.myProjects')} ›
          </Link>
          <span style={{ fontSize: '14px', fontWeight: 600, color: '#211922' }}>
            {displayName}
          </span>
        </div>

        {/* 오른쪽: 저장 칩들 */}
        <div className="flex items-center" style={{ gap: '10px' }}>
          {/* 저장 버튼 — 클릭 시 SaveProjectDialog 열기 (Change 5) */}
          <button
            onClick={() => setSaveDialogOpen(true)}
            className="flex items-center"
            style={{
              borderRadius: '9999px', backgroundColor: '#E60023',
              padding: '5px 12px', height: '30px', gap: '5px', cursor: 'pointer',
            }}
            aria-label={t('toolbar.save')}
          >
            <Save style={{ width: '12px', height: '12px', color: '#FFFFFF' }} aria-hidden="true" />
            <span style={{ fontSize: '11px', fontWeight: 700, color: '#FFFFFF' }}>
              {t('toolbar.save')}
            </span>
            <span style={{ fontSize: '9px', fontWeight: 500, color: '#FCA5A5' }}>
              {t('toolbar.saveShortcut')}
            </span>
          </button>

          {/* 자동 저장 표시 */}
          <div
            className="flex items-center"
            style={{
              borderRadius: '9999px', backgroundColor: '#DCFCE7',
              padding: '3px 10px', height: '24px', gap: '5px',
            }}
          >
            <div style={{ width: '6px', height: '6px', borderRadius: '9999px', backgroundColor: '#15803D' }} />
            <span style={{ fontSize: '10px', fontWeight: 600, color: '#15803D' }}>
              {t('toolbar.autoSave')}
            </span>
          </div>

          <span style={{ fontSize: '12px', color: '#DCDCDC' }}>·</span>

          {/* 템플릿으로 저장 */}
          <button
            onClick={handleSaveAsTemplate}
            className="flex items-center"
            style={{
              borderRadius: '9999px', backgroundColor: '#FFFFFF',
              border: '1px solid #DCDCDC', padding: '5px 10px',
              height: '28px', gap: '4px', cursor: 'pointer',
            }}
          >
            <Bookmark style={{ width: '11px', height: '11px', color: '#211922' }} aria-hidden="true" />
            <span style={{ fontSize: '11px', fontWeight: 600, color: '#211922' }}>
              {t('toolbar.saveAsTemplate')}
            </span>
          </button>
        </div>
      </div>

      {/* ────────────────────────────────────────────────────
          TITLE BLOCK — Pencil IlPXD
         ──────────────────────────────────────────────────── */}
      <div
        className="flex items-center justify-between"
        style={{ padding: '32px 80px 16px 80px', backgroundColor: '#FFFFFF' }}
      >
        <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
          <h1 style={{ fontSize: '28px', fontWeight: 700, color: '#0A0A0A', margin: 0 }}>
            {t('title')}
          </h1>
          <p style={{ fontSize: '13px', fontWeight: 400, color: '#52525B', margin: 0 }}>
            {t('subtitle')}
          </p>
        </div>

        {/* OpenAI 동적 연결 배지 (Change 2) */}
        <OpenAiConnectionBadge />
      </div>

      {/* ────────────────────────────────────────────────────
          TEMPLATE ROW — Compact/Standard/Full DSL 탭 제거 (Change 3)
          템플릿 선택만 유지
         ──────────────────────────────────────────────────── */}
      <div
        className="flex items-center justify-end"
        style={{
          padding: '0 80px 16px 80px',
          borderBottom: '1px solid #E5E5E0',
          backgroundColor: '#FFFFFF',
        }}
      >
        {/* 템플릿 선택 — Pencil s1TplL */}
        <div className="flex items-center" style={{ gap: '8px' }}>
          <span style={{ fontSize: '12px', fontWeight: 600, color: '#71717A' }}>
            {t('template.label')}
          </span>
          <div
            style={{
              borderRadius: '9999px', backgroundColor: '#0A0A0A',
              padding: '5px 10px', height: '28px',
              display: 'flex', alignItems: 'center',
            }}
          >
            <span style={{ fontSize: '11px', fontWeight: 500, color: '#FFFFFF' }}>
              {_activeTemplate === 'character' && t('template.character')}
            </span>
          </div>
          <span style={{ fontSize: '11px', fontWeight: 400, color: '#71717A' }}>
            {t('template.product')} · {t('template.poster')} · {t('template.blank')}
          </span>
        </div>
      </div>

      {/* ────────────────────────────────────────────────────
          MAIN GRID — Pencil fRgia
          padding 0/80/64/80, 2열: [1fr 420px], gap 24
         ──────────────────────────────────────────────────── */}
      <div
        style={{
          padding: '24px 80px 64px 80px',
          display: 'grid',
          gridTemplateColumns: '1fr 420px',
          gap: '24px',
          alignItems: 'start',
        }}
      >
        {/* ── 왼쪽: DSL 에디터 폼 ── */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          {/* Card 1: 프롬프트 입력 */}
          <PromptInputCard
            value={formValues['prompt_input'] as string}
            onChange={(v) => handleFieldChange('prompt_input', v)}
            aspectRatio={formValues['aspect_ratio'] as string}
            onAspectChange={(v) => handleFieldChange('aspect_ratio', v)}
          />

          {/* Card 2: 참조 이미지 — 빈 초기 상태 (Change 1) */}
          <ReferenceImageCard value={referenceImages} onChange={setReferenceImages} />

          {/* Card 3: AI 자동 생성 + AI 제안 검토 (Change 4: null 초기 상태) */}
          <AiSuggestionCard
            suggestion={aiSuggestion}
            onAutoGenerate={handleAutoGenerate}
          />

          {/* DSL 섹션 카드들 (10개) */}
          <TaskSectionCard values={formValues} onChange={handleFieldChange} />
          <VisualSectionCard values={formValues} onChange={handleFieldChange} />
          <SubjectSectionCard values={formValues} onChange={handleFieldChange} />
          <SceneSectionCard values={formValues} onChange={handleFieldChange} />
          <LayoutSectionCard values={formValues} onChange={handleFieldChange} />
          <StyleLightingColorCard values={formValues} onChange={handleFieldChange} />
          <TextSectionCard values={formValues} onChange={handleFieldChange} />
          <ConstraintsSectionCard values={formValues} onChange={handleFieldChange} />

          {/* 하단 DSL 조립 버튼 */}
          <button
            className="flex items-center justify-center"
            style={{
              height: '56px', borderRadius: '9999px',
              backgroundColor: '#211922', gap: '10px', cursor: 'pointer',
              width: '100%',
            }}
            aria-label={t('bottom.assemble')}
            onClick={() => alert('DSL 조립 기능은 곧 지원해요')}
          >
            <WandSparkles style={{ width: '20px', height: '20px', color: '#FFFFFF' }} aria-hidden="true" />
            <span style={{ fontSize: '16px', fontWeight: 600, color: '#FFFFFF' }}>
              {t('bottom.assemble')}
            </span>
          </button>
        </div>

        {/* ── 오른쪽: Final Output 스티키 패널 (Change 4: values 전달) ── */}
        <div style={{ position: 'sticky', top: '24px', height: 'max-content' }}>
          <FinalOutputPanel
            projectId={projectId}
            locale={locale}
            values={formValues}
          />
        </div>
      </div>

      {/* ⌘S 단축키 포함 저장 다이얼로그 (Change 5) */}
      {/* ⌘S 단축키 포함 저장 다이얼로그 */}
      <SaveProjectDialog
        projectName={projectName}
        onSave={handleProjectSave}
        open={saveDialogOpen}
        onOpenChange={setSaveDialogOpen}
        enableKeyboardShortcut
      />
    </div>
  );
}

// ──────────────────────────────────────────────────
// 프롬프트 입력 카드 — Pencil a6Uww
// ──────────────────────────────────────────────────

const ASPECT_RATIOS = ['1:1', '16:9', '2:3', '3:2', '4:5', '5:4', '9:16'];

interface PromptInputCardProps {
  value: string;
  onChange: (v: string) => void;
  aspectRatio: string;
  onAspectChange: (v: string) => void;
}

function PromptInputCard({ value, onChange, aspectRatio, onAspectChange }: PromptInputCardProps) {
  const t = useTranslations('generator');

  return (
    <div
      style={{
        borderRadius: '16px', border: '1px solid #E5E5E0',
        backgroundColor: '#FFFFFF', padding: '20px',
        display: 'flex', flexDirection: 'column', gap: '10px',
      }}
    >
      <div className="flex items-center" style={{ gap: '6px' }}>
        <Sparkles style={{ width: '14px', height: '14px', color: '#211922' }} aria-hidden="true" />
        <span style={{ fontSize: '14px', fontWeight: 600, color: '#211922' }}>
          {t('cards.prompt.label')}
        </span>
      </div>

      <textarea
        value={value}
        onChange={(e) => onChange(e.target.value)}
        rows={3}
        placeholder={t('cards.prompt.placeholder')}
        style={{
          height: '80px', borderRadius: '8px', border: '1px solid #DCDCDC',
          backgroundColor: '#FFFFFF', padding: '10px 12px',
          fontSize: '14px', fontWeight: 400, color: '#211922',
          fontFamily: 'Inter', resize: 'none', outline: 'none',
          lineHeight: 1.5, width: '100%',
        }}
      />

      <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', paddingTop: '8px' }}>
        <div className="flex items-center justify-between">
          <span style={{ fontSize: '12px', fontWeight: 400, color: '#767676' }}>
            {t('cards.ratio.label')}
          </span>
          <span style={{ fontSize: '12px', fontWeight: 400, color: '#767676' }}>
            {t('cards.ratio.resolution')}
          </span>
        </div>

        <div className="flex items-center flex-wrap" style={{ gap: '6px' }}>
          {ASPECT_RATIOS.map((ratio) => (
            <button
              key={ratio}
              onClick={() => onAspectChange(ratio)}
              style={{
                borderRadius: '9999px', height: '28px', padding: '5px 12px',
                cursor: 'pointer',
                fontSize: '13px',
                fontWeight: aspectRatio === ratio ? 600 : 500,
                color: aspectRatio === ratio ? '#FFFFFF' : '#211922',
                backgroundColor: aspectRatio === ratio ? '#0A0A0A' : '#FFFFFF',
                border: aspectRatio === ratio ? 'none' : '1px solid #DCDCDC',
              }}
            >
              {ratio}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
