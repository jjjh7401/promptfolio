'use client';
// AiSuggestionCard — S1 Generator AI 자동 생성 + AI 제안 검토 카드
// Pencil KTsz5 (AI 자동 생성) + qSXt1 (AI-Review) 노드 기반
// Change 4: suggestion이 null이면 placeholder 표시, 버튼 클릭 후 제안 노출

import { Sparkles, ChevronDown, RotateCcw } from 'lucide-react';
import { useTranslations } from 'next-intl';

type AiSuggestion = {
  section: 'visual';
  status: 'reviewed' | 'editing' | 'ignored';
  core_concept: string;
  aesthetic_keywords: string[];
  reflectedCount: number;
  totalSections: number;
  inProgress: number;
  ignored: number;
} | null;

interface AiSuggestionCardProps {
  suggestion: AiSuggestion;
  onAutoGenerate?: () => void;
}

export function AiSuggestionCard({ suggestion, onAutoGenerate }: AiSuggestionCardProps) {
  const t = useTranslations('generator');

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
      {/* AI 자동 생성 헤더 */}
      <div className="flex items-center justify-between">
        <div className="flex items-center" style={{ gap: '10px' }}>
          <div
            className="flex items-center justify-center"
            style={{
              width: '28px', height: '28px', borderRadius: '8px',
              backgroundColor: '#211922', flexShrink: 0,
            }}
          >
            <span style={{ fontSize: '11px', fontWeight: 600, color: '#FFFFFF' }}>4</span>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '2px' }}>
            <span style={{ fontSize: '14px', fontWeight: 700, color: '#211922' }}>
              {t('cards.aiAuto.label')}
            </span>
          </div>
        </div>
      </div>

      {/* AI 자동 생성 버튼 */}
      <button
        onClick={onAutoGenerate}
        className="flex items-center justify-center"
        style={{
          height: '48px',
          borderRadius: '9999px',
          backgroundColor: '#211922',
          gap: '10px',
          cursor: 'pointer',
        }}
        aria-label={t('cards.aiAuto.cta')}
      >
        <Sparkles style={{ width: '20px', height: '20px', color: '#FFFFFF' }} aria-hidden="true" />
        <span style={{ fontSize: '14px', fontWeight: 600, color: '#FFFFFF' }}>
          ✦ {t('cards.aiAuto.cta')}
        </span>
      </button>

      {/* suggestion이 null이면 placeholder, 있으면 AI 제안 검토 카드 표시 */}
      {suggestion === null ? (
        <div
          className="flex flex-col items-center justify-center"
          style={{
            borderRadius: '16px',
            border: '1px dashed #E5E5E0',
            backgroundColor: '#FAFAFA',
            padding: '24px 16px',
            gap: '6px',
          }}
        >
          <Sparkles style={{ width: '20px', height: '20px', color: '#D4D4D8' }} aria-hidden="true" />
          <span style={{ fontSize: '12px', fontWeight: 500, color: '#A1A1AA', textAlign: 'center', lineHeight: 1.5 }}>
            ✦ 자동 생성을 눌러 AI 제안을 받아보세요
          </span>
        </div>
      ) : (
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
          {/* 검토 헤더 */}
          <div className="flex items-center justify-between">
            <div className="flex items-center" style={{ gap: '8px' }}>
              <Sparkles style={{ width: '16px', height: '16px', color: '#211922' }} aria-hidden="true" />
              <div style={{ display: 'flex', flexDirection: 'column', gap: '2px' }}>
                <span style={{ fontSize: '14px', fontWeight: 700, color: '#211922' }}>
                  {t('cards.aiReview.label')}
                </span>
              </div>
            </div>
            <div
              style={{
                borderRadius: '9999px', backgroundColor: '#E5E5E0',
                padding: '4px 10px', height: '24px',
                display: 'flex', alignItems: 'center',
              }}
            >
              <span style={{ fontSize: '11px', fontWeight: 600, color: '#211922' }}>11/12</span>
            </div>
          </div>

          {/* 제안 카드 1 — Visual */}
          <SuggestionItem
            tag="Visual"
            tagColor={{ bg: '#EEF2FF', text: '#4338CA' }}
            status={suggestion.status}
            content={`core_concept: "${suggestion.core_concept}"  ·  aesthetic_keywords: [${suggestion.aesthetic_keywords.map((k) => `"${k}"`).join(', ')}]`}
          />

          {/* 제안 카드 2 — Subject */}
          <SuggestionItem
            tag="Subject"
            tagColor={{ bg: '#FEF3C7', text: '#92400E' }}
            status="editing"
            content={`main_subject: "십 대 소녀 캐릭터"  ·  wardrobe: "오버사이즈 파스텔 라벤더 후드티…"  ·  identity_lock: ON`}
            editNote="인라인 편집 중: wardrobe 필드"
          />

          {/* 더 보기 버튼 */}
          <button
            className="flex items-center justify-center"
            style={{
              borderRadius: '8px', backgroundColor: '#F5F5F5',
              height: '36px', gap: '6px', cursor: 'pointer',
            }}
          >
            <ChevronDown style={{ width: '13px', height: '13px', color: '#211922' }} aria-hidden="true" />
            <span style={{ fontSize: '11px', fontWeight: 500, color: '#211922' }}>
              10{t('cards.aiReview.expand')} (Task · Scene · Layout · Style · Lighting · Color · Text · Constraints · Negative · Meta)
            </span>
          </button>

          {/* 하단 요약 바 */}
          <div className="flex items-center justify-between" style={{ paddingTop: '12px' }}>
            <div className="flex items-center" style={{ gap: '14px' }}>
              <span style={{ fontSize: '11px', fontWeight: 600, color: '#15803D' }}>
                ✓ {suggestion.reflectedCount} 반영
              </span>
              <span style={{ fontSize: '11px', fontWeight: 400, color: '#4D7C0F' }}>
                {suggestion.inProgress} 수정 중 · {suggestion.ignored} 무시
              </span>
            </div>
            <div className="flex items-center" style={{ gap: '8px' }}>
              <button
                className="flex items-center"
                style={{
                  borderRadius: '9999px', backgroundColor: '#FFFFFF',
                  border: '1px solid #DCDCDC', padding: '6px 12px',
                  height: '32px', gap: '4px', cursor: 'pointer',
                }}
              >
                <RotateCcw style={{ width: '12px', height: '12px', color: '#211922' }} />
                <span style={{ fontSize: '11px', fontWeight: 500, color: '#211922' }}>
                  {t('cards.aiReview.regenerate')}
                </span>
              </button>
              <button
                className="flex items-center"
                style={{
                  borderRadius: '9999px', backgroundColor: '#211922',
                  padding: '8px 16px', height: '36px', cursor: 'pointer',
                }}
              >
                <span style={{ fontSize: '11px', fontWeight: 600, color: '#FFFFFF' }}>
                  {t('cards.aiReview.applySelected')}
                </span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

// 개별 제안 아이템 컴포넌트
interface SuggestionItemProps {
  tag: string;
  tagColor: { bg: string; text: string };
  status: 'reviewed' | 'editing' | 'ignored';
  content: string;
  editNote?: string;
}

function SuggestionItem({ tag, tagColor, status, content, editNote }: SuggestionItemProps) {
  return (
    <div
      style={{
        borderRadius: '12px', border: '1px solid #E5E5E0',
        backgroundColor: '#FFFFFF', padding: '14px',
        display: 'flex', flexDirection: 'column', gap: '8px',
      }}
    >
      <div className="flex items-center justify-between">
        <div className="flex items-center" style={{ gap: '6px' }}>
          <div
            style={{
              borderRadius: '9999px', backgroundColor: tagColor.bg,
              padding: '4px 10px', height: '24px',
              display: 'flex', alignItems: 'center',
            }}
          >
            <span style={{ fontSize: '11px', fontWeight: 500, color: tagColor.text }}>{tag}</span>
          </div>
          <div
            style={{
              borderRadius: '4px', backgroundColor: '#F4F4F5',
              padding: '2px 8px',
            }}
          >
            <span style={{ fontSize: '10px', fontWeight: 500, color: '#52525B' }}>AI 제안</span>
          </div>
        </div>
        <div className="flex items-center" style={{ gap: '4px' }}>
          {status === 'reviewed' && (
            <div style={{ borderRadius: '9999px', backgroundColor: '#DCFCE7', padding: '3px 10px' }}>
              <span style={{ fontSize: '10px', fontWeight: 600, color: '#15803D' }}>✓ 반영</span>
            </div>
          )}
          {status === 'editing' && (
            <div style={{ borderRadius: '9999px', backgroundColor: '#FEF3C7', padding: '3px 10px' }}>
              <span style={{ fontSize: '10px', fontWeight: 600, color: '#92400E' }}>수정됨</span>
            </div>
          )}
          <button style={{ fontSize: '10px', color: '#52525B', backgroundColor: 'transparent', cursor: 'pointer', padding: '2px 6px' }}>
            무시
          </button>
        </div>
      </div>

      <p style={{ fontSize: '11px', fontWeight: 400, color: '#52525B', lineHeight: 1.6 }}>
        {content}
      </p>

      {editNote && (
        <div
          style={{
            borderRadius: '6px', border: '1px solid #E5E5E0',
            backgroundColor: '#FBFBF9', padding: '8px',
            display: 'flex', alignItems: 'center', gap: '6px',
          }}
        >
          <span style={{ fontSize: '10px', fontWeight: 500, color: '#211922' }}>✏</span>
          <span style={{ fontSize: '10px', fontWeight: 500, color: '#211922' }}>{editNote}</span>
        </div>
      )}
    </div>
  );
}
