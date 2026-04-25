'use client';
// ReferenceImageCard — S1 Generator 참조 이미지 카드 (영속 가능 controlled 컴포넌트)
// File → dataURL 즉시 변환으로 localStorage 저장 가능
// 부모(GeneratorView)가 referenceImages 상태를 소유하고 onChange로 갱신

import { useState, useRef, useCallback, useId } from 'react';
import Image from 'next/image';
import { ImageIcon, ImagePlus, X } from 'lucide-react';
import { toast } from 'sonner';
import { useTranslations } from 'next-intl';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';

// 참조 이미지 shape — src는 항상 data URL (localStorage 영속 가능)
export interface ReferenceImage {
  id: string;
  src: string;
  label: 'subject' | 'style' | 'composition';
  similarity: number | null;
}

const MAX_IMAGES = 5;
const MAX_FILE_SIZE_MB = 8;
// localStorage 부담 완화 — dataURL이 1.8MB 초과 시 저장 거부
const MAX_DATAURL_SIZE = 1_800_000;
const ACCEPTED_FORMATS = ['image/png', 'image/jpeg', 'image/webp'];

const LABEL_MAP: Record<ReferenceImage['label'], string> = {
  subject: '피사체',
  style: '스타일',
  composition: '구도',
};

interface ReferenceImageCardProps {
  /** 현재 참조 이미지 목록 (controlled) */
  value: ReferenceImage[];
  /** 이미지 목록 변경 콜백 */
  onChange: (next: ReferenceImage[]) => void;
}

// File을 data URL로 변환 (Promise wrapper)
function readAsDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result as string);
    reader.onerror = () => reject(reader.error ?? new Error('FileReader failed'));
    reader.readAsDataURL(file);
  });
}

// @MX:ANCHOR: [AUTO] ReferenceImageCard — controlled 참조 이미지 컴포넌트
// @MX:REASON: GeneratorView가 상태 소유, store 영속화 일관성 유지
export function ReferenceImageCard({ value, onChange }: ReferenceImageCardProps) {
  const t = useTranslations('generator');
  const [draggingSlotIdx, setDraggingSlotIdx] = useState<number | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const pendingSlotIdxRef = useRef<number>(0);
  const inputId = useId();

  // 파일 유효성 검사 + dataURL 변환 + onChange 호출
  const addFile = useCallback(
    async (file: File) => {
      if (!ACCEPTED_FORMATS.includes(file.type)) {
        toast.error('지원하지 않는 형식이에요 (PNG, JPG, WebP만)');
        return;
      }
      if (file.size > MAX_FILE_SIZE_MB * 1024 * 1024) {
        toast.error('파일이 너무 큽니다 (최대 8MB)');
        return;
      }
      try {
        const dataUrl = await readAsDataUrl(file);
        // 영속 가능 크기 검증 — 너무 크면 저장 시 quota 초과 위험
        if (dataUrl.length > MAX_DATAURL_SIZE) {
          toast.error('이미지가 커서 저장이 어려워요. 1.5MB 이하로 변환해 주세요');
          return;
        }
        const newImage: ReferenceImage = {
          id: `ref-${Date.now()}-${Math.random().toString(36).slice(2)}`,
          src: dataUrl,
          label: 'subject',
          similarity: null,
        };
        onChange([...value, newImage]);
      } catch {
        toast.error('이미지를 읽는 중 오류가 발생했어요');
      }
    },
    [value, onChange],
  );

  function handleEmptySlotClick(_slotIdx: number) {
    if (value.length >= MAX_IMAGES) return;
    pendingSlotIdxRef.current = _slotIdx;
    fileInputRef.current?.click();
  }

  function handleFileInputChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (file) void addFile(file);
    e.target.value = '';
  }

  function handleDragOver(e: React.DragEvent, slotIdx: number) {
    e.preventDefault();
    setDraggingSlotIdx(slotIdx);
  }

  function handleDragLeave() {
    setDraggingSlotIdx(null);
  }

  function handleDrop(e: React.DragEvent, _slotIdx: number) {
    e.preventDefault();
    setDraggingSlotIdx(null);
    if (value.length >= MAX_IMAGES) return;
    const file = e.dataTransfer.files?.[0];
    if (file) void addFile(file);
  }

  function handleRemove(id: string) {
    onChange(value.filter((img) => img.id !== id));
  }

  function handleLabelChange(id: string, label: ReferenceImage['label']) {
    onChange(value.map((img) => (img.id === id ? { ...img, label } : img)));
  }

  const slots = Array.from({ length: MAX_IMAGES });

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
      <div className="flex items-center justify-between">
        <div className="flex items-center" style={{ gap: '8px' }}>
          <ImagePlus style={{ width: '16px', height: '16px', color: '#211922' }} aria-hidden="true" />
          <span style={{ fontSize: '14px', fontWeight: 600, color: '#211922' }}>
            {t('cards.referenceImages.label')}
          </span>
          <span style={{ fontSize: '12px', fontWeight: 400, color: '#767676' }}>
            {value.length}/{MAX_IMAGES}장
          </span>
        </div>
      </div>

      <input
        ref={fileInputRef}
        id={inputId}
        type="file"
        accept="image/png,image/jpeg,image/webp"
        style={{ display: 'none' }}
        onChange={handleFileInputChange}
        aria-label="참조 이미지 파일 선택"
      />

      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(5, 1fr)',
          gap: '10px',
        }}
      >
        {slots.map((_, idx) => {
          const img = value[idx];

          if (img) {
            return (
              <div
                key={img.id}
                style={{
                  borderRadius: '8px',
                  border: '1px solid #E5E5E0',
                  backgroundColor: '#FFFFFF',
                  overflow: 'hidden',
                  display: 'flex',
                  flexDirection: 'column',
                  position: 'relative',
                }}
              >
                <div style={{ position: 'relative', height: '96px', flexShrink: 0 }}>
                  <Image
                    src={img.src}
                    alt={LABEL_MAP[img.label]}
                    fill
                    className="object-cover"
                    sizes="96px"
                    unoptimized
                  />
                  <button
                    onClick={() => handleRemove(img.id)}
                    style={{
                      position: 'absolute',
                      top: '4px',
                      right: '4px',
                      width: '20px',
                      height: '20px',
                      borderRadius: '9999px',
                      backgroundColor: 'rgba(0,0,0,0.55)',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      cursor: 'pointer',
                      border: 'none',
                    }}
                    aria-label="이미지 제거"
                  >
                    <X style={{ width: '10px', height: '10px', color: '#FFFFFF' }} />
                  </button>
                </div>

                <div style={{ padding: '6px 6px 8px', display: 'flex', flexDirection: 'column', gap: '4px' }}>
                  <Select
                    value={img.label}
                    onValueChange={(v) => handleLabelChange(img.id, v as ReferenceImage['label'])}
                  >
                    <SelectTrigger
                      style={{
                        height: '24px',
                        fontSize: '11px',
                        fontWeight: 500,
                        padding: '0 6px',
                        border: '1px solid #E5E5E0',
                        borderRadius: '4px',
                      }}
                    >
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="subject">피사체</SelectItem>
                      <SelectItem value="style">스타일</SelectItem>
                      <SelectItem value="composition">구도</SelectItem>
                    </SelectContent>
                  </Select>

                  <div className="flex items-center" style={{ gap: '4px' }}>
                    <div
                      style={{
                        flex: 1, height: '3px', borderRadius: '9999px',
                        backgroundColor: '#E5E5E0', position: 'relative',
                      }}
                    >
                      <div
                        style={{
                          position: 'absolute', left: 0, top: 0, height: '100%',
                          borderRadius: '9999px', backgroundColor: '#211922',
                          width: img.similarity !== null ? `${img.similarity}%` : '0%',
                          transition: 'width 0.3s ease',
                        }}
                      />
                    </div>
                    <span style={{ fontSize: '10px', fontWeight: 500, color: '#211922', flexShrink: 0 }}>
                      {img.similarity !== null ? `${img.similarity}%` : '—'}
                    </span>
                  </div>
                </div>
              </div>
            );
          }

          // 빈 슬롯
          const isFull = value.length >= MAX_IMAGES;
          const isDragging = draggingSlotIdx === idx;

          return (
            <div
              key={`empty-${idx}`}
              className="flex flex-col items-center justify-center"
              style={{
                borderRadius: '8px',
                border: `2px dashed ${isDragging ? '#E60023' : '#E5E5E0'}`,
                backgroundColor: isDragging ? '#FFF1F2' : '#FBFBF9',
                height: '96px',
                gap: '4px',
                cursor: isFull ? 'default' : 'pointer',
                transition: 'border-color 0.15s, background-color 0.15s',
              }}
              role="button"
              tabIndex={isFull ? -1 : 0}
              aria-label={isFull ? '최대 5장 도달' : '참조 이미지 업로드 — 드래그 또는 클릭'}
              onClick={() => !isFull && handleEmptySlotClick(idx)}
              onKeyDown={(e) => {
                if ((e.key === 'Enter' || e.key === ' ') && !isFull) handleEmptySlotClick(idx);
              }}
              onDragOver={(e) => !isFull && handleDragOver(e, idx)}
              onDragLeave={handleDragLeave}
              onDrop={(e) => !isFull && handleDrop(e, idx)}
            >
              <ImageIcon style={{ width: '24px', height: '24px', color: '#A1A1AA' }} aria-hidden="true" />
              {!isFull ? (
                <>
                  <span style={{ fontSize: '11px', fontWeight: 500, color: '#52525B', textAlign: 'center', lineHeight: 1.3 }}>
                    + 드래그 또는 클릭
                  </span>
                  <span style={{ fontSize: '10px', fontWeight: 400, color: '#71717A', textAlign: 'center' }}>
                    PNG · JPG · WebP · 최대 8MB
                  </span>
                </>
              ) : (
                <span style={{ fontSize: '10px', fontWeight: 400, color: '#A1A1AA', textAlign: 'center' }}>
                  최대 5장
                </span>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
