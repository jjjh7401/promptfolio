'use client';

// CaptureForm — S2 "Capture & Share" 클라이언트 컴포넌트
// Pencil BZTuZ 스펙 기준: 드롭존(iDfsm) + 메타데이터 폼(Q7KYq)
// 두 컬럼 레이아웃, gap 32, max-w-[1280px]

import { useCallback, useEffect, useRef, useState } from 'react';
import Image from 'next/image';
import { useRouter } from 'next/navigation';
import { Globe, ImageIcon, Link2, Send, X } from 'lucide-react';
import { toast } from 'sonner';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Switch } from '@/components/ui/switch';
import { creationsStore } from '@/lib/store/creations';
import type { StoredCreation } from '@/lib/store/creations';
import { newId } from '@/lib/utils/uuid';

// FileReader로 파일을 data URL로 변환하는 헬퍼
function readAsDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result as string);
    reader.onerror = () => reject(reader.error);
    reader.readAsDataURL(file);
  });
}

// ─── 타입 ───────────────────────────────────────────────────────────────────

interface CaptureFormLabels {
  title: string;
  dropzone: {
    title: string;
    formats: string;
    choose: string;
    paste: string;
    chooseDifferent: string;
    dragActive: string;
  };
  errors: {
    size: string;
    format: string;
  };
  fields: {
    titleLabel: string;
    titlePlaceholder: string;
    descriptionLabel: string;
    descriptionOptional: string;
    descriptionPlaceholder: string;
    categoriesLabel: string;
    categoriesMax: string;
    categoriesAdd: string;
  };
  toggle: {
    title: string;
    subtitlePublic: string;
    subtitlePrivate: string;
  };
  cta: {
    share: string;
    shared: string;
  };
  attached: {
    heading: string;
    change: string;
    comingSoon: string;
  };
}

interface CaptureFormProps {
  labels: CaptureFormLabels;
  /** capture?ref= 파라미터에서 전달된 creation ID */
  refId: string | null;
  locale: string;
}

// ─── 허용 MIME 타입 ──────────────────────────────────────────────────────────
const ALLOWED_TYPES = ['image/png', 'image/jpeg', 'image/webp'];
const MAX_BYTES = 8 * 1024 * 1024; // 8MB

// ─── 기본 카테고리 태그 ──────────────────────────────────────────────────────
const DEFAULT_TAGS = ['포스터', '시네마틱', '도시풍경'];

// ─── 컴포넌트 ────────────────────────────────────────────────────────────────
export function CaptureForm({ labels, refId, locale }: CaptureFormProps) {
  const router = useRouter();

  // 이미지 상태
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // ref 파라미터로 creationsStore에서 첨부 크리에이션 조회 (클라이언트 전용)
  const [attachedFrom, setAttachedFrom] = useState<StoredCreation | null>(null);
  useEffect(() => {
    if (refId) {
      const found = creationsStore.get(refId);
      setAttachedFrom(found);
    }
  }, [refId]);

  // 폼 필드 상태
  const [titleValue, setTitleValue] = useState('');
  const [descValue, setDescValue] = useState('');
  const [tags, setTags] = useState<string[]>(DEFAULT_TAGS);
  const [tagInput, setTagInput] = useState('');
  const [showTagInput, setShowTagInput] = useState(false);
  const [isPublic, setIsPublic] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // 파일 유효성 검사 후 프리뷰 설정
  const applyFile = useCallback(
    (file: File) => {
      if (!ALLOWED_TYPES.includes(file.type)) {
        toast.error(labels.errors.format);
        return;
      }
      if (file.size > MAX_BYTES) {
        toast.error(labels.errors.size);
        return;
      }
      // 이전 오브젝트 URL 해제
      if (previewUrl) URL.revokeObjectURL(previewUrl);
      setPreviewUrl(URL.createObjectURL(file));
    },
    [labels.errors, previewUrl],
  );

  // 클립보드 붙여넣기 핸들러
  useEffect(() => {
    const handlePaste = (e: ClipboardEvent) => {
      const items = e.clipboardData?.items;
      if (!items) return;
      for (const item of Array.from(items)) {
        if (item.type.startsWith('image/')) {
          const file = item.getAsFile();
          if (file) applyFile(file);
          break;
        }
      }
    };
    window.addEventListener('paste', handlePaste);
    return () => window.removeEventListener('paste', handlePaste);
  }, [applyFile]);

  // 드래그 앤 드롭 핸들러
  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };
  const handleDragLeave = () => setIsDragging(false);
  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files[0];
    if (file) applyFile(file);
  };

  // 파일 선택 핸들러
  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) applyFile(file);
    // 동일 파일 재선택 가능하도록 초기화
    e.target.value = '';
  };

  // 태그 추가
  const addTag = () => {
    const trimmed = tagInput.trim();
    if (!trimmed || tags.length >= 6 || tags.includes(trimmed)) return;
    setTags((prev) => [...prev, trimmed]);
    setTagInput('');
    setShowTagInput(false);
  };

  // 태그 제거
  const removeTag = (tag: string) => setTags((prev) => prev.filter((t) => t !== tag));

  // 공유 제출 — creationsStore에 저장 후 라이브러리로 이동
  const handleSubmit = async () => {
    if (!previewUrl) return;
    setIsSubmitting(true);
    try {
      const id = newId();
      const now = new Date().toISOString();

      // 선택된 파일에서 data URL 읽기 (크기 제한 적용)
      let imageDataUrl: string | undefined;
      // previewUrl이 있으면 URL.createObjectURL 사용 중
      // Object URL → data URL 변환: fetch + blob으로 변환
      if (previewUrl.startsWith('blob:')) {
        try {
          const blob = await fetch(previewUrl).then((r) => r.blob());
          if (blob.size < 1_500_000) {
            const file = new File([blob], 'upload', { type: blob.type });
            const dataUrl = await readAsDataUrl(file);
            if (dataUrl.length < 1_500_000) {
              imageDataUrl = dataUrl;
            } else {
              toast.info('이미지가 커서 메타데이터만 저장돼요');
            }
          } else {
            toast.info('이미지가 커서 메타데이터만 저장돼요');
          }
        } catch {
          // 변환 실패 시 이미지 없이 저장
        }
      }

      creationsStore.add({
        id,
        title: titleValue.trim() || '제목 없음',
        description: descValue.trim() || undefined,
        imageDataUrl,
        authorHandle: '@me',
        authorColor: '#211922',
        likes: 0,
        prompt: attachedFrom?.prompt ?? '',
        tags,
        isPublic,
        createdAt: now,
      });

      toast.success(labels.cta.shared);
      setTimeout(() => {
        router.push(`/${locale}/library`);
      }, 800);
    } catch {
      toast.error('저장에 실패했어요. 다시 시도해 주세요.');
      setIsSubmitting(false);
    }
  };

  // 드롭존 테두리 색상: 드래그 중이면 E60023, 기본은 E5E5E0
  const dropzoneBorder = isDragging ? '2px solid #E60023' : '2px solid #E5E5E0';

  return (
    <div className="min-h-screen bg-white font-sans">
      {/* 타이틀 블록 — Pencil iWI9d: padding 32/40/16/40 */}
      <div style={{ padding: '32px 40px 16px 40px' }}>
        <h1
          className="font-bold text-[#211922]"
          style={{ fontSize: '36px', lineHeight: 1.2 }}
        >
          {labels.title}
        </h1>
      </div>

      {/* 메인 컨텐츠 — Pencil 0H1OL: 두 컬럼, gap 32, padding 0/40/40/40 */}
      <div
        style={{ padding: '0 40px 40px 40px' }}
        className="mx-auto max-w-[1280px]"
      >
        <div className="flex gap-8">
          {/* ── 왼쪽 컬럼: 드롭존 + 프롬프트 첨부 패널 ── */}
          <div className="flex flex-1 flex-col gap-4">
            {/* 드롭존 — Pencil iDfsm: height 520, cornerRadius 16, bg #FBFBF9 */}
            <div
              role="button"
              tabIndex={0}
              aria-label={labels.dropzone.title}
              style={{
                border: dropzoneBorder,
                borderRadius: '16px',
                background: '#FBFBF9',
                height: '520px',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '14px',
                padding: '32px',
                position: 'relative',
                cursor: 'default',
                transition: 'border-color 0.15s',
              }}
              onDragOver={handleDragOver}
              onDragLeave={handleDragLeave}
              onDrop={handleDrop}
            >
              {previewUrl ? (
                /* 프리뷰 상태 */
                <div className="relative h-full w-full">
                  <Image
                    src={previewUrl}
                    alt="업로드된 이미지 미리보기"
                    fill
                    className="rounded-xl object-contain"
                    sizes="(max-width: 1280px) 50vw, 640px"
                  />
                </div>
              ) : (
                /* 빈 상태 */
                <>
                  {/* 아이콘 래퍼 — Pencil q4SgN: 72×72, radius 9999, bg #FBFBF9 */}
                  <div
                    style={{
                      width: '72px',
                      height: '72px',
                      borderRadius: '9999px',
                      background: '#F4F4F5',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                    }}
                  >
                    <ImageIcon size={32} color="#71717A" />
                  </div>

                  {/* 업로드 타이틀 */}
                  <span
                    className="font-semibold text-[#211922]"
                    style={{ fontSize: '16px', paddingTop: '2px' }}
                  >
                    {labels.dropzone.title}
                  </span>

                  {/* 형식 힌트 */}
                  <span className="text-[#767676]" style={{ fontSize: '12px' }}>
                    {labels.dropzone.formats}
                  </span>

                  {/* 파일 선택 버튼 — Pencil FF7sN: radius 9999, bg #211922, h 38 */}
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    className="font-medium text-white"
                    style={{
                      background: '#211922',
                      borderRadius: '9999px',
                      padding: '10px 18px',
                      fontSize: '13px',
                      border: 'none',
                      cursor: 'pointer',
                    }}
                  >
                    {labels.dropzone.choose}
                  </button>

                  {/* 클립보드 힌트 */}
                  <span className="text-[#767676]" style={{ fontSize: '11px' }}>
                    {labels.dropzone.paste}
                  </span>
                </>
              )}

              {/* 드래그 오버레이 텍스트 */}
              {isDragging && (
                <div
                  style={{
                    position: 'absolute',
                    inset: 0,
                    borderRadius: '16px',
                    background: 'rgba(230,0,35,0.06)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                  }}
                >
                  <span className="font-semibold text-[#E60023]" style={{ fontSize: '18px' }}>
                    {labels.dropzone.dragActive}
                  </span>
                </div>
              )}
            </div>

            {/* 다른 파일 선택 링크 (프리뷰 상태일 때) */}
            {previewUrl && (
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="self-start text-[#71717A] underline"
                style={{ fontSize: '12px', background: 'none', border: 'none', cursor: 'pointer' }}
              >
                {labels.dropzone.chooseDifferent}
              </button>
            )}

            {/* 숨겨진 파일 인풋 */}
            <input
              ref={fileInputRef}
              type="file"
              accept="image/png,image/jpeg,image/webp"
              className="hidden"
              onChange={handleFileChange}
              aria-hidden="true"
            />

            {/* 프롬프트 자동 첨부 패널 — Pencil D5X2B */}
            {attachedFrom ? (
              <div
                style={{
                  background: '#FBFBF9',
                  border: '1px solid #E5E5E0',
                  borderRadius: '12px',
                  padding: '14px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  gap: '10px',
                }}
              >
                {/* 왼쪽: 아이콘 + 텍스트 */}
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flex: 1, minWidth: 0 }}>
                  <Link2 size={16} color="#211922" style={{ flexShrink: 0 }} />
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '2px', minWidth: 0 }}>
                    <span
                      className="font-semibold text-[#211922]"
                      style={{ fontSize: '13px' }}
                    >
                      {labels.attached.heading}
                    </span>
                    <span
                      className="truncate text-[#767676]"
                      style={{ fontSize: '12px' }}
                    >
                      방금 생성한 &quot;{attachedFrom.title}&quot; · 변수{' '}
                      {attachedFrom.tags.length}개
                    </span>
                  </div>
                </div>
                {/* 오른쪽: 변경 버튼 */}
                <button
                  type="button"
                  onClick={() => toast.info(labels.attached.comingSoon)}
                  className="font-medium text-[#211922] shrink-0"
                  style={{ fontSize: '12px', background: 'none', border: 'none', cursor: 'pointer' }}
                >
                  {labels.attached.change}
                </button>
              </div>
            ) : null}
          </div>

          {/* ── 오른쪽 컬럼: 메타데이터 폼 — Pencil Q7KYq, gap 20 ── */}
          <div className="flex flex-1 flex-col" style={{ gap: '20px' }}>
            {/* 제목 필드 — Pencil Bq0dI + H9f8u */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
              <label
                className="font-semibold text-[#18181B]"
                style={{ fontSize: '13px' }}
              >
                {labels.fields.titleLabel}
              </label>
              <Input
                value={titleValue}
                onChange={(e) => setTitleValue(e.target.value)}
                placeholder={labels.fields.titlePlaceholder}
                style={{
                  background: '#FFFFFF',
                  border: '1px solid #E5E5E0',
                  borderRadius: '8px',
                  padding: '0 14px',
                  height: '44px',
                  fontSize: '14px',
                }}
              />
            </div>

            {/* 설명 필드 — Pencil SQXBg + dEJQL */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
              <label
                className="font-semibold text-[#18181B]"
                style={{ fontSize: '13px' }}
              >
                {labels.fields.descriptionLabel}{' '}
                <span className="font-normal text-[#71717A]">{labels.fields.descriptionOptional}</span>
              </label>
              <Textarea
                value={descValue}
                onChange={(e) => setDescValue(e.target.value)}
                placeholder={labels.fields.descriptionPlaceholder}
                style={{
                  background: '#FFFFFF',
                  border: '1px solid #E5E5E0',
                  borderRadius: '8px',
                  padding: '14px',
                  minHeight: '96px',
                  fontSize: '13px',
                  color: '#52525B',
                  resize: 'vertical',
                }}
              />
            </div>

            {/* 카테고리 태그 — Pencil tRjTI + ZLk89 */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                <span
                  className="font-semibold text-[#18181B]"
                  style={{ fontSize: '13px' }}
                >
                  {labels.fields.categoriesLabel}
                </span>
                <span className="text-[#71717A]" style={{ fontSize: '12px' }}>
                  {labels.fields.categoriesMax}
                </span>
              </div>
              {/* 태그 칩 목록 */}
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px', alignItems: 'center' }}>
                {tags.map((tag) => (
                  <span
                    key={tag}
                    style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '4px',
                      background: '#0A0A0A',
                      color: '#FFFFFF',
                      borderRadius: '9999px',
                      padding: '5px 10px',
                      height: '28px',
                      fontSize: '12px',
                      fontWeight: 500,
                    }}
                  >
                    {tag}
                    <button
                      type="button"
                      onClick={() => removeTag(tag)}
                      aria-label={`${tag} 태그 제거`}
                      style={{ background: 'none', border: 'none', cursor: 'pointer', padding: 0, display: 'flex', alignItems: 'center' }}
                    >
                      <X size={12} color="#FFFFFF" />
                    </button>
                  </span>
                ))}

                {/* + 태그 추가 */}
                {tags.length < 6 && !showTagInput && (
                  <button
                    type="button"
                    onClick={() => setShowTagInput(true)}
                    className="font-medium"
                    style={{ fontSize: '11px', color: '#6366F1', background: 'none', border: 'none', cursor: 'pointer' }}
                  >
                    {labels.fields.categoriesAdd}
                  </button>
                )}

                {/* 인라인 태그 입력 */}
                {showTagInput && (
                  <input
                    autoFocus
                    value={tagInput}
                    onChange={(e) => setTagInput(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        e.preventDefault();
                        addTag();
                      }
                      if (e.key === 'Escape') {
                        setShowTagInput(false);
                        setTagInput('');
                      }
                    }}
                    onBlur={addTag}
                    placeholder="태그 입력..."
                    style={{
                      border: '1px solid #E5E5E0',
                      borderRadius: '9999px',
                      padding: '4px 10px',
                      height: '28px',
                      fontSize: '12px',
                      outline: 'none',
                      width: '100px',
                    }}
                  />
                )}
              </div>
            </div>

            {/* 공개/비공개 토글 — Pencil xAJQd + RKQPp */}
            <div
              style={{
                background: '#FBFBF9',
                border: '1px solid #F4F4F5',
                borderRadius: '12px',
                padding: '16px',
              }}
            >
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  gap: '12px',
                }}
              >
                {/* 왼쪽: 아이콘 + 텍스트 */}
                <div style={{ display: 'flex', alignItems: 'flex-start', gap: '8px', flex: 1 }}>
                  <Globe size={16} color="#211922" style={{ marginTop: '2px', flexShrink: 0 }} />
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '2px' }}>
                    <span
                      className="font-semibold text-[#211922]"
                      style={{ fontSize: '13px' }}
                    >
                      {labels.toggle.title}
                    </span>
                    <span className="text-[#71717A]" style={{ fontSize: '12px' }}>
                      {isPublic ? labels.toggle.subtitlePublic : labels.toggle.subtitlePrivate}
                    </span>
                  </div>
                </div>
                {/* 오른쪽: 스위치 */}
                <Switch
                  checked={isPublic}
                  onCheckedChange={setIsPublic}
                  aria-label={labels.toggle.title}
                />
              </div>
            </div>

            {/* 공유 CTA — Pencil jUEDh: radius 9999, bg #E60023, h 52 */}
            <button
              type="button"
              onClick={handleSubmit}
              disabled={!previewUrl || isSubmitting}
              aria-label={labels.cta.share}
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '8px',
                background: !previewUrl || isSubmitting ? '#A1A1AA' : '#E60023',
                color: '#FFFFFF',
                borderRadius: '9999px',
                height: '52px',
                fontSize: '14px',
                fontWeight: 700,
                border: 'none',
                cursor: !previewUrl || isSubmitting ? 'not-allowed' : 'pointer',
                transition: 'background 0.15s',
                width: '100%',
              }}
            >
              <Send size={14} />
              {labels.cta.share}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
