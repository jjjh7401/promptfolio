'use client';
// FinalOutputPanel — S1 Generator 우측 스티키 패널
// Pencil CTrYt 노드 기반: bg white, border #E5E5E0, radius 16, width 420
// Change 4: DSL 값 기반 동적 렌더, 빈 상태 placeholder 표시

import { useState, useMemo } from 'react';
import { Code2, Upload, FileCode } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { useRouter } from 'next/navigation';
import { toast } from 'sonner';

interface FinalOutputPanelProps {
  projectId: string;
  locale: string;
  // DSL 폼 값 — 빈 상태 판별에 사용
  values?: Record<string, string | string[]>;
}

// 편집 가능 변수 3개 — Pencil opArgs 노드 기반 (정적 목업 유지)
const EDITABLE_VARIABLES = [
  { key: '{{character_outfit}}', value: '파스텔 라벤더 후드티, 흰색 플리츠 스커트' },
  { key: '{{title_text}}', value: 'CHARACTER CARD' },
  { key: '{{color_accent}}', value: '#E6D7FA' },
];

type OutputTab = 'final_prompt' | 'structured_prompt' | 'arguments';

// 빈 상태 판별 — 모든 문자열이 비어있고 모든 배열이 빈 경우
function isValuesEmpty(values: Record<string, string | string[]>): boolean {
  return Object.entries(values).every(([key, v]) => {
    if (key === 'aspect_ratio') return true; // 비율은 무시
    if (Array.isArray(v)) return v.length === 0;
    return !v || (typeof v === 'string' && v.trim() === '');
  });
}

// DSL 값으로부터 간단한 프롬프트 텍스트 생성
function buildPromptFromValues(values: Record<string, string | string[]>): string {
  const parts: string[] = [];
  if (values.prompt_input) parts.push(String(values.prompt_input));
  if (values.task_type) parts.push(`[Task] ${values.task_type}`);
  if (values.visual_core_concept) parts.push(`[Visual] ${values.visual_core_concept}`);
  if (values.subject_main_subject) parts.push(`[Subject] ${values.subject_main_subject}`);
  if (values.scene_location) parts.push(`[Scene] ${values.scene_location}`);
  if (values.style_body) parts.push(`[Style] ${values.style_body}`);
  return parts.join('\n\n');
}

// DSL 값으로부터 구조화 JSON 생성
function buildJsonFromValues(values: Record<string, string | string[]>): string {
  const obj = {
    task: {
      type: values.task_type || '',
      purpose: values.task_purpose || '',
      ratio: values.aspect_ratio || '1:1',
    },
    visual: {
      core_concept: values.visual_core_concept || '',
      aesthetic_keywords: values.visual_aesthetic_keywords || [],
    },
    subject: {
      main: values.subject_main_subject || '',
      wardrobe: values.subject_wardrobe || '',
    },
    scene: {
      location: values.scene_location || '',
      mood: values.scene_mood || '',
    },
    style: values.style_body || '',
    lighting: values.lighting_body || '',
    color: {
      palette: values.color_palette || '',
    },
    text: {
      title: values.text_title || '',
    },
    constraints: {
      must_include: values.constraints_must_include || '',
      negative: values.constraints_negative || '',
    },
  };
  return JSON.stringify(obj, null, 2);
}

// 문자 수 계산 (프롬프트 텍스트 기준)
function calcCharCount(prompt: string): string {
  const count = prompt.length;
  if (count === 0) return '0자';
  return `${count.toLocaleString('ko-KR')}자`;
}

// JSON 크기 계산
function calcJsonSize(json: string): string {
  const bytes = new Blob([json]).size;
  if (bytes < 1024) return `JSON ${bytes}B`;
  return `JSON ${(bytes / 1024).toFixed(1)}KB`;
}

export function FinalOutputPanel({ projectId, locale, values = {} }: FinalOutputPanelProps) {
  const t = useTranslations('generator');
  const router = useRouter();
  const [activeTab, setActiveTab] = useState<OutputTab>('final_prompt');

  const isEmpty = useMemo(() => isValuesEmpty(values), [values]);
  const promptText = useMemo(() => isEmpty ? '' : buildPromptFromValues(values), [values, isEmpty]);
  const jsonText = useMemo(() => isEmpty ? '' : buildJsonFromValues(values), [values, isEmpty]);

  // 메타 정보
  const charCount = calcCharCount(promptText);
  const jsonSize = calcJsonSize(jsonText);
  const varCount = `변수 ${isEmpty ? 0 : EDITABLE_VARIABLES.length}개`;

  function handleCopyPrompt() {
    if (isEmpty) return;
    navigator.clipboard.writeText(promptText).then(() => {
      toast.success(t('toasts.copied'));
    });
  }

  function handleCopyJson() {
    if (isEmpty) return;
    navigator.clipboard.writeText(jsonText).then(() => {
      toast.success(t('toasts.copied'));
    });
  }

  function handleCopyAndOpen() {
    if (isEmpty) return;
    navigator.clipboard.writeText(promptText).then(() => {
      window.open('https://chatgpt.com/?model=gpt-4o', '_blank');
    });
  }

  function handleUpload() {
    router.push(`/${locale}/capture?ref=${projectId}`);
  }

  return (
    <div
      className="overflow-hidden"
      style={{
        borderRadius: '16px',
        border: '1px solid #E5E5E0',
        backgroundColor: '#FFFFFF',
        width: '420px',
      }}
    >
      {/* 헤더 */}
      <div
        className="flex items-center justify-between"
        style={{
          height: '48px',
          padding: '0 16px',
          borderBottom: '1px solid #E5E5E0',
          backgroundColor: '#FFFFFF',
        }}
      >
        <div className="flex items-center" style={{ gap: '8px' }}>
          <FileCode style={{ width: '16px', height: '16px', color: '#211922' }} aria-hidden="true" />
          <span style={{ fontSize: '16px', fontWeight: 700, color: '#211922', fontFamily: 'Inter' }}>
            {t('output.title')}
          </span>
        </div>
        <div
          className="flex items-center"
          style={{
            borderRadius: '9999px',
            backgroundColor: '#211922',
            padding: '3px 8px',
          }}
        >
          <span style={{ fontSize: '10px', fontWeight: 600, color: '#FFFFFF' }}>DSL</span>
        </div>
      </div>

      {/* 스키마 인디케이터 */}
      <div
        style={{
          padding: '10px 14px',
          borderBottom: '1px solid #DCDCDC',
          backgroundColor: '#FAFAFA',
          display: 'flex',
          flexDirection: 'column',
          gap: '4px',
        }}
      >
        <span style={{ fontSize: '9px', fontWeight: 600, color: '#767676' }}>3단 출력 스키마</span>
        {(['bullet1', 'bullet2', 'bullet3'] as const).map((key) => (
          <div key={key} className="flex items-center" style={{ gap: '4px' }}>
            <div
              style={{ width: '4px', height: '4px', borderRadius: '9999px', backgroundColor: '#A1A1AA', flexShrink: 0 }}
            />
            <span style={{ fontSize: '10px', fontWeight: 400, color: '#52525B' }}>{t(`output.schema.${key}`)}</span>
          </div>
        ))}
      </div>

      {/* 탭 바 */}
      <div
        className="flex items-end"
        style={{
          height: '40px',
          padding: '0 8px',
          borderBottom: '1px solid #E5E5E0',
          backgroundColor: '#FFFFFF',
          gap: '4px',
        }}
      >
        {(['final_prompt', 'structured_prompt', 'arguments'] as OutputTab[]).map((tab) => (
          <button
            key={tab}
            onClick={() => setActiveTab(tab)}
            style={{
              height: '40px',
              padding: '8px 12px',
              fontSize: '12px',
              fontWeight: activeTab === tab ? 700 : 500,
              color: activeTab === tab ? '#211922' : '#71717A',
              borderBottom: activeTab === tab ? '2px solid #211922' : '2px solid transparent',
              backgroundColor: 'transparent',
              cursor: 'pointer',
              whiteSpace: 'nowrap',
              fontFamily: 'Inter',
            }}
          >
            {tab === 'final_prompt' && t('output.tabs.finalPrompt')}
            {tab === 'structured_prompt' && t('output.tabs.structuredPrompt')}
            {tab === 'arguments' && t('output.tabs.arguments')}
          </button>
        ))}
      </div>

      {/* 본문 */}
      <div style={{ padding: '16px', display: 'flex', flexDirection: 'column', gap: '14px' }}>
        {isEmpty ? (
          // 빈 상태 placeholder
          <div
            className="flex flex-col items-center justify-center"
            style={{
              minHeight: '180px',
              borderRadius: '12px',
              border: '1px dashed #E5E5E0',
              backgroundColor: '#FAFAFA',
              gap: '8px',
            }}
          >
            <FileCode style={{ width: '28px', height: '28px', color: '#D4D4D8' }} aria-hidden="true" />
            <span style={{ fontSize: '13px', fontWeight: 500, color: '#A1A1AA', textAlign: 'center', lineHeight: 1.5 }}>
              섹션을 채우면 미리보기가 나타납니다
            </span>
          </div>
        ) : (
          <>
            {/* 탭 레이블 행 */}
            <div className="flex items-center justify-between">
              <span style={{ fontSize: '11px', fontWeight: 500, color: '#52525B' }}>
                GPT-Image 최종 프롬프트
              </span>
              <button
                onClick={handleCopyPrompt}
                style={{ fontSize: '11px', fontWeight: 500, color: '#211922', cursor: 'pointer', backgroundColor: 'transparent' }}
              >
                {t('output.copyPromptOnly')}
              </button>
            </div>

            {/* 최종 프롬프트 텍스트 박스 */}
            <div
              style={{
                borderRadius: '12px',
                border: '1px solid #E5E5E0',
                backgroundColor: '#FFFFFF',
                padding: '14px',
                maxHeight: '200px',
                overflowY: 'auto',
              }}
            >
              <p style={{ fontSize: '12px', fontWeight: 400, color: '#211922', lineHeight: 1.6, fontFamily: 'Inter', whiteSpace: 'pre-wrap' }}>
                {promptText}
              </p>
            </div>

            {/* 메타 행 */}
            <div className="flex items-center justify-between">
              <span style={{ fontSize: '10px', fontWeight: 500, color: '#71717A' }}>
                {charCount} · {varCount} · {jsonSize}
              </span>
              <button
                style={{ fontSize: '10px', fontWeight: 500, color: '#211922', cursor: 'pointer', backgroundColor: 'transparent' }}
              >
                {t('output.reassemble')}
              </button>
            </div>

            {/* structured_prompt 섹션 */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
              <span style={{ fontSize: '11px', fontWeight: 700, color: '#52525B' }}>
                {t('output.structuredHeading')}
              </span>
              <div
                style={{
                  borderRadius: '8px',
                  border: '1px solid #E5E5E0',
                  backgroundColor: '#FBFBF9',
                  padding: '12px',
                  maxHeight: '160px',
                  overflowY: 'auto',
                }}
              >
                <pre
                  style={{
                    fontSize: '10px',
                    fontFamily: 'JetBrains Mono, monospace',
                    color: '#211922',
                    whiteSpace: 'pre-wrap',
                    wordBreak: 'break-all',
                    lineHeight: 1.5,
                  }}
                >
                  {jsonText}
                </pre>
              </div>
            </div>

            {/* arguments */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
              <span style={{ fontSize: '11px', fontWeight: 700, color: '#52525B' }}>
                {t('output.argumentsHeading')}
              </span>
              <div
                style={{
                  borderRadius: '8px',
                  border: '1px solid #E5E5E0',
                  backgroundColor: '#FFFFFF',
                  padding: '10px',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '6px',
                }}
              >
                {EDITABLE_VARIABLES.map((v) => (
                  <div key={v.key} className="flex items-center justify-between" style={{ gap: '8px' }}>
                    <span
                      style={{
                        fontSize: '11px',
                        fontFamily: 'JetBrains Mono, monospace',
                        color: '#6366F1',
                        backgroundColor: '#EEF2FF',
                        padding: '2px 8px',
                        borderRadius: '4px',
                        whiteSpace: 'nowrap',
                      }}
                    >
                      {v.key}
                    </span>
                    <span style={{ fontSize: '11px', color: '#52525B', textAlign: 'right', flex: 1 }}>
                      {v.value}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </>
        )}
      </div>

      {/* CTA 영역 */}
      <div
        style={{
          padding: '16px',
          borderTop: '1px solid #E4E4E7',
          display: 'flex',
          flexDirection: 'column',
          gap: '10px',
          backgroundColor: '#FFFFFF',
        }}
      >
        <button
          onClick={handleCopyJson}
          disabled={isEmpty}
          className="flex items-center justify-center"
          style={{
            height: '44px',
            borderRadius: '9999px',
            backgroundColor: isEmpty ? '#E4E4E7' : '#211922',
            gap: '6px',
            cursor: isEmpty ? 'not-allowed' : 'pointer',
            opacity: isEmpty ? 0.5 : 1,
          }}
          aria-label={t('output.copyJson')}
        >
          <Code2 style={{ width: '14px', height: '14px', color: '#FFFFFF' }} aria-hidden="true" />
          <span style={{ fontSize: '14px', fontWeight: 600, color: '#FFFFFF' }}>
            {t('output.copyJson')}
          </span>
        </button>

        <button
          onClick={handleCopyAndOpen}
          disabled={isEmpty}
          className="flex items-center justify-center"
          style={{
            height: '48px',
            borderRadius: '9999px',
            backgroundColor: isEmpty ? '#E4E4E7' : '#E60023',
            gap: '8px',
            cursor: isEmpty ? 'not-allowed' : 'pointer',
            opacity: isEmpty ? 0.5 : 1,
          }}
          aria-label={t('output.copyAndOpen')}
        >
          <span style={{ fontSize: '14px', fontWeight: 700, color: '#FFFFFF' }}>
            {t('output.copyAndOpen')}
          </span>
        </button>

        <button
          onClick={handleUpload}
          className="flex items-center justify-center"
          style={{
            height: '40px',
            borderRadius: '9999px',
            backgroundColor: '#FFFFFF',
            border: '1px solid #DCDCDC',
            gap: '6px',
            cursor: 'pointer',
          }}
          aria-label={t('output.uploadResult')}
        >
          <Upload style={{ width: '13px', height: '13px', color: '#211922' }} aria-hidden="true" />
          <span style={{ fontSize: '14px', fontWeight: 500, color: '#211922' }}>
            {t('output.uploadResult')}
          </span>
        </button>
      </div>
    </div>
  );
}
