'use client';

// 복사 버튼 — AC-EDITOR-03: 복사 완료 토스트 1.5s
// AC-EDITOR-04: navigator.clipboard 미지원 시 execCommand 폴백
import { useState } from 'react';
import { useTranslations } from 'next-intl';
import { toast } from 'sonner';
import { Copy } from 'lucide-react';
import { Button } from '@/components/ui/button';

interface Props {
  /** 복사할 완성된 프롬프트 텍스트 */
  text: string;
  /** execCommand도 실패했을 때 부모에게 알리는 콜백 (수동 선택 안내 표시용) */
  onFallbackFailed?: () => void;
}

export function CopyButton({ text, onFallbackFailed }: Props) {
  const t = useTranslations('editor');
  const [copying, setCopying] = useState(false);

  async function handleCopy() {
    if (copying) return;
    setCopying(true);

    try {
      // 1차 시도: 현대 Clipboard API (AC-EDITOR-03)
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(text);
        // 복사 완료 토스트 1.5초 (AC-EDITOR-03)
        toast.success(t('copySuccess'), { duration: 1500 });
        setCopying(false);
        return;
      }
    } catch {
      // clipboard API 실패 → execCommand 폴백으로 진행
    }

    // 2차 시도: execCommand 폴백 (AC-EDITOR-04)
    const success = fallbackCopy(text);
    if (success) {
      toast.success(t('copySuccess'), { duration: 1500 });
    } else {
      // 모든 방법 실패 → 수동 선택 안내
      toast.error(t('copyFailed'), { duration: 4000 });
      onFallbackFailed?.();
    }

    setCopying(false);
  }

  return (
    <Button
      onClick={handleCopy}
      disabled={copying}
      variant="default"
      size="sm"
      className="gap-2"
    >
      <Copy className="h-4 w-4" aria-hidden="true" />
      {t('copy')}
    </Button>
  );
}

/**
 * document.execCommand('copy') 폴백 (AC-EDITOR-04)
 * 숨겨진 textarea를 생성해 내용을 선택 후 복사 명령 실행
 */
function fallbackCopy(text: string): boolean {
  try {
    const textarea = document.createElement('textarea');
    textarea.value = text;
    // 뷰포트 밖에 배치해 화면에 보이지 않게 함
    textarea.style.position = 'fixed';
    textarea.style.top = '-9999px';
    textarea.style.left = '-9999px';
    textarea.style.opacity = '0';
    document.body.appendChild(textarea);
    textarea.focus();
    textarea.select();
    const result = document.execCommand('copy');
    document.body.removeChild(textarea);
    return result;
  } catch {
    return false;
  }
}
