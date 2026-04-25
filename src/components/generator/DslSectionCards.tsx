'use client';
// DslSectionCards — S1 Generator DSL 10개 섹션 카드들
// Pencil tXLHp(Task), G8zGj(Visual), hdBhP(Subject), uongk(Scene),
//         ZOENi(Layout), KnfXt(Style·Lighting·Color), MpN7x(Text), umVIO(Constraints) 노드 기반
// 공통 카드 스타일: radius 16, border #E5E5E0, bg white, padding 20, gap 내부 10~12

import { Lock } from 'lucide-react';
import { EMPTY_DSL_VALUES } from '@/lib/mock-data/dsl';

// 공통 카드 껍데기
function SectionCard({ children, title }: { children: React.ReactNode; title: string }) {
  return (
    <div
      style={{
        borderRadius: '16px',
        border: '1px solid #E5E5E0',
        backgroundColor: '#FFFFFF',
        padding: '20px',
        display: 'flex',
        flexDirection: 'column',
        gap: '12px',
      }}
    >
      <h3 style={{ fontSize: '16px', fontWeight: 600, color: '#211922', margin: 0 }}>{title}</h3>
      {children}
    </div>
  );
}

// 모노스페이스 레이블
function MonoLabel({ children }: { children: React.ReactNode }) {
  return (
    <span
      style={{
        fontSize: '11px', fontWeight: 600, color: '#71717A',
        fontFamily: 'JetBrains Mono, monospace',
      }}
    >
      {children}
    </span>
  );
}

// 텍스트 인풋 공통 스타일 — Pencil s01I1: radius 6, border #D4D4D8, h 34
function FieldInput({ value, onChange }: { value: string; onChange: (v: string) => void }) {
  return (
    <input
      type="text"
      value={value}
      onChange={(e) => onChange(e.target.value)}
      style={{
        height: '34px', borderRadius: '6px', border: '1px solid #D4D4D8',
        backgroundColor: '#FFFFFF', padding: '0 10px',
        fontSize: '12px', fontWeight: 400, color: '#18181B',
        fontFamily: 'Inter', width: '100%',
        outline: 'none',
      }}
    />
  );
}

// 태그 칩 배열 표시
function TagChips({ tags, color = 'indigo' }: { tags: string[]; color?: 'indigo' | 'neutral' }) {
  const bgColor = color === 'indigo' ? '#EEF2FF' : '#F4F4F5';
  const textColor = color === 'indigo' ? '#4338CA' : '#18181B';
  return (
    <div className="flex items-center flex-wrap" style={{ gap: '6px' }}>
      {tags.map((tag, i) => (
        <div
          key={i}
          style={{
            borderRadius: '9999px', backgroundColor: bgColor,
            padding: '4px 10px', height: '26px', display: 'flex', alignItems: 'center',
          }}
        >
          <span style={{ fontSize: '11px', fontWeight: 500, color: textColor }}>{tag}</span>
        </div>
      ))}
      {color === 'indigo' && (
        <span style={{ fontSize: '11px', fontWeight: 500, color: '#6366F1', cursor: 'pointer' }}>+ 추가</span>
      )}
    </div>
  );
}

// 2컬럼 그리드 레이아웃
function TwoColGrid({ children }: { children: React.ReactNode }) {
  return (
    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
      {children}
    </div>
  );
}

// 필드 그룹 (레이블 + 인풋)
function FieldGroup({ label, value, onChange }: { label: string; value: string; onChange: (v: string) => void }) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
      <MonoLabel>{label}</MonoLabel>
      <FieldInput value={value} onChange={onChange} />
    </div>
  );
}

// ──────────────────────────────────────────────────
// 개별 섹션 카드들
// ──────────────────────────────────────────────────

interface SectionCardsProps {
  values: Record<string, string | string[]>;
  onChange: (key: string, value: string | string[]) => void;
}

// Task 섹션 — Pencil tXLHp
export function TaskSectionCard({ values, onChange }: SectionCardsProps) {
  return (
    <SectionCard title="Task">
      <TwoColGrid>
        <FieldGroup
          label="type"
          value={values['task_type'] as string}
          onChange={(v) => onChange('task_type', v)}
        />
        <FieldGroup
          label="purpose"
          value={values['task_purpose'] as string}
          onChange={(v) => onChange('task_purpose', v)}
        />
      </TwoColGrid>
      {/* 메타 힌트 — Pencil taskHint */}
      <div className="flex items-center" style={{ gap: '6px' }}>
        <span style={{ fontSize: '10px', color: '#A1A1AA' }}>ⓘ</span>
        <span style={{ fontSize: '11px', fontWeight: 400, color: '#A1A1AA' }}>
          quality: high · size: auto (비율에 따라 1024×1024 / 1024×1536 / 1536×1024 자동 선택)
        </span>
      </div>
    </SectionCard>
  );
}

// Visual 섹션 — Pencil G8zGj
export function VisualSectionCard({ values, onChange }: SectionCardsProps) {
  return (
    <SectionCard title="Visual">
      <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
        <MonoLabel>core_concept</MonoLabel>
        <FieldInput
          value={values['visual_core_concept'] as string}
          onChange={(v) => onChange('visual_core_concept', v)}
        />
      </div>
      <MonoLabel>aesthetic_keywords</MonoLabel>
      <TagChips tags={values['visual_aesthetic_keywords'] as string[]} color="indigo" />
    </SectionCard>
  );
}

// Subject 섹션 — Pencil hdBhP
export function SubjectSectionCard({ values, onChange }: SectionCardsProps) {
  return (
    <SectionCard title="Subject">
      <TwoColGrid>
        <FieldGroup
          label="main_subject"
          value={values['subject_main_subject'] as string}
          onChange={(v) => onChange('subject_main_subject', v)}
        />
        <FieldGroup
          label="identity"
          value={values['subject_identity'] as string}
          onChange={(v) => onChange('subject_identity', v)}
        />
      </TwoColGrid>
      <MonoLabel>wardrobe</MonoLabel>
      <FieldInput
        value={values['subject_wardrobe'] as string}
        onChange={(v) => onChange('subject_wardrobe', v)}
      />
      <MonoLabel>props · 5개</MonoLabel>
      <TagChips tags={values['subject_props'] as string[]} color="neutral" />
      {/* consistency_rule 잠금 행 — Pencil s03Cr */}
      <div className="flex items-center" style={{ gap: '6px' }}>
        <Lock style={{ width: '11px', height: '11px', color: '#DC2626' }} aria-hidden="true" />
        <span style={{ fontSize: '11px', fontWeight: 400, color: '#991B1B' }}>
          consistency_rule: {values['subject_consistency_rule'] as string}
        </span>
      </div>
      {/* 참조 이미지 연동 노트 — Pencil refAutoNote: bg #E5E5E0 */}
      <div
        className="flex items-center"
        style={{
          borderRadius: '6px', backgroundColor: '#E5E5E0',
          padding: '6px 10px', gap: '6px',
        }}
      >
        <span style={{ fontSize: '10px' }}>🔗</span>
        <span style={{ fontSize: '11px', fontWeight: 400, color: '#211922' }}>
          참조 이미지 1개 연결됨 · identity_lock 자동 활성화
        </span>
      </div>
    </SectionCard>
  );
}

// Scene 섹션 — Pencil uongk
export function SceneSectionCard({ values, onChange }: SectionCardsProps) {
  return (
    <SectionCard title="Scene">
      <TwoColGrid>
        <FieldGroup
          label="location"
          value={values['scene_location'] as string}
          onChange={(v) => onChange('scene_location', v)}
        />
        <FieldGroup
          label="mood"
          value={values['scene_mood'] as string}
          onChange={(v) => onChange('scene_mood', v)}
        />
      </TwoColGrid>
    </SectionCard>
  );
}

// Layout 섹션 — Pencil ZOENi
export function LayoutSectionCard({ values, onChange }: SectionCardsProps) {
  const subPanels = values['layout_sub_panels'] as string[];
  return (
    <SectionCard title="Layout">
      <TwoColGrid>
        <FieldGroup
          label="canvas_type"
          value={values['layout_canvas_type'] as string}
          onChange={(v) => onChange('layout_canvas_type', v)}
        />
        <FieldGroup
          label="sections · count"
          value={values['layout_sections_count'] as string}
          onChange={(v) => onChange('layout_sections_count', v)}
        />
      </TwoColGrid>
      {/* 레이아웃 프리뷰 — Pencil layout preview: bg #FAFAFA, border, radius 8, h 200 */}
      <div
        style={{
          borderRadius: '8px', border: '1px solid #E4E4E7',
          backgroundColor: '#FAFAFA', padding: '8px',
          display: 'flex', flexDirection: 'column', gap: '4px',
          height: '200px',
        }}
      >
        {subPanels.map((panel, i) => (
          <div
            key={i}
            style={{
              flex: 1, border: '1px dashed #D4D4D8', borderRadius: '4px',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
            }}
          >
            <span style={{ fontSize: '11px', fontWeight: 500, color: '#71717A' }}>{panel}</span>
          </div>
        ))}
      </div>
    </SectionCard>
  );
}

// Style · Lighting · Color 합쳐진 카드 — Pencil KnfXt
export function StyleLightingColorCard({ values, onChange }: SectionCardsProps) {
  const swatches = values['color_swatches'] as string[];
  return (
    <div
      style={{
        borderRadius: '16px', border: '1px solid #E5E5E0',
        backgroundColor: '#FFFFFF', padding: '20px',
        display: 'flex', flexDirection: 'column', gap: '14px',
      }}
    >
      <h3 style={{ fontSize: '16px', fontWeight: 600, color: '#211922', margin: 0 }}>
        Style · Lighting · Color
      </h3>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '12px' }}>
        {/* Style */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
          <MonoLabel>Style</MonoLabel>
          <FieldInput
            value={values['style_body'] as string}
            onChange={(v) => onChange('style_body', v)}
          />
        </div>
        {/* Lighting */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
          <MonoLabel>Lighting</MonoLabel>
          <FieldInput
            value={values['lighting_body'] as string}
            onChange={(v) => onChange('lighting_body', v)}
          />
        </div>
        {/* Color */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
          <MonoLabel>Color</MonoLabel>
          <FieldInput
            value={values['color_palette'] as string}
            onChange={(v) => onChange('color_palette', v)}
          />
          {/* 컬러 스워치들 */}
          <div className="flex items-center" style={{ gap: '6px', marginTop: '4px' }}>
            {swatches.map((hex, i) => (
              <div
                key={i}
                title={hex}
                style={{
                  width: '20px', height: '20px', borderRadius: '4px',
                  backgroundColor: hex,
                  border: hex === '#FFFFFF' ? '1px solid #E5E5E0' : 'none',
                  flexShrink: 0,
                }}
              />
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

// Text 섹션 — Pencil MpN7x
export function TextSectionCard({ values, onChange }: SectionCardsProps) {
  return (
    <SectionCard title="Text">
      <TwoColGrid>
        <FieldGroup
          label="title"
          value={values['text_title'] as string}
          onChange={(v) => onChange('text_title', v)}
        />
        <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
          <MonoLabel>labels</MonoLabel>
          <textarea
            value={values['text_labels'] as string}
            onChange={(e) => onChange('text_labels', e.target.value)}
            rows={2}
            style={{
              borderRadius: '6px', border: '1px solid #D4D4D8',
              backgroundColor: '#FFFFFF', padding: '8px 10px',
              fontSize: '12px', fontWeight: 400, color: '#18181B',
              fontFamily: 'Inter', width: '100%', resize: 'none',
              outline: 'none',
            }}
          />
        </div>
      </TwoColGrid>
    </SectionCard>
  );
}

// Constraints · Negative 섹션 — Pencil umVIO
export function ConstraintsSectionCard({ values, onChange }: SectionCardsProps) {
  const locks = values['constraints_locks'] as string[];
  return (
    <SectionCard title="Constraints · Negative">
      {/* 잠금 칩들 — Pencil sCnLocks */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
        <div className="flex items-center flex-wrap" style={{ gap: '6px' }}>
          {locks.map((lock, i) => (
            <div
              key={i}
              style={{
                borderRadius: '9999px', backgroundColor: '#211922',
                padding: '4px 10px', height: '26px',
                display: 'flex', alignItems: 'center', gap: '4px',
              }}
            >
              <span style={{ fontSize: '10px' }}>🔒</span>
              <span style={{ fontSize: '11px', fontWeight: 500, color: '#FFFFFF' }}>{lock}</span>
            </div>
          ))}
        </div>
      </div>
      {/* must_include — Pencil sCnMust */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
        <MonoLabel>must_include</MonoLabel>
        <textarea
          value={values['constraints_must_include'] as string}
          onChange={(e) => onChange('constraints_must_include', e.target.value)}
          rows={2}
          style={{
            borderRadius: '6px', border: '1px solid #D4D4D8',
            backgroundColor: '#FFFFFF', padding: '8px 10px',
            fontSize: '11px', fontWeight: 400, color: '#211922',
            fontFamily: 'Inter', width: '100%', resize: 'none', outline: 'none',
          }}
        />
      </div>
      {/* negative — Pencil sCnNeg */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
        <MonoLabel>negative</MonoLabel>
        <textarea
          value={values['constraints_negative'] as string}
          onChange={(e) => onChange('constraints_negative', e.target.value)}
          rows={2}
          style={{
            borderRadius: '6px', border: '1px solid #D4D4D8',
            backgroundColor: '#FFFFFF', padding: '8px 10px',
            fontSize: '11px', fontWeight: 400, color: '#211922',
            fontFamily: 'Inter', width: '100%', resize: 'none', outline: 'none',
          }}
        />
      </div>
    </SectionCard>
  );
}

// 모든 섹션 카드를 한번에 렌더링하는 컨테이너
// @MX:ANCHOR: [AUTO] AllDslSectionCards — DSL 10개 섹션 렌더링 진입점
// @MX:REASON: GeneratorView에서 fan_in >= 1, 향후 상태 관리 통합 예정
export function AllDslSectionCards() {
  // 초기 값은 EMPTY_DSL_VALUES 사용, 실제 업데이트는 로컬 상태로
  return null; // GeneratorView 내에서 상태 관리와 함께 렌더링
}

// 기본 내보내기: EMPTY_DSL_VALUES 재내보내기 (Change 4: MOCK → EMPTY)
export { EMPTY_DSL_VALUES };
