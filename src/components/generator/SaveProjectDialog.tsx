'use client';
// SaveProjectDialog — 프로젝트 저장 다이얼로그
// Change 5: 프로젝트 이름 입력 + 유효성 검사, ⌘S/Ctrl+S 단축키 지원

import { useState, useEffect, useCallback } from 'react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';

interface SaveProjectDialogProps {
  // 현재 프로젝트 이름 (초기 prefill용)
  projectName: string;
  // 저장 완료 콜백 — 새 이름을 부모로 전달
  onSave: (name: string) => void;
  // 외부에서 다이얼로그 열기 트리거 (선택적)
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
  // ⌘S 키보드 단축키 활성화 여부
  enableKeyboardShortcut?: boolean;
}

// @MX:ANCHOR: [AUTO] SaveProjectDialog — 프로젝트 저장 다이얼로그 공개 API
// @MX:REASON: GeneratorView의 저장 버튼 및 ⌘S 단축키에서 fan_in >= 2 (확장 예정)
export function SaveProjectDialog({
  projectName,
  onSave,
  open: externalOpen,
  onOpenChange,
  enableKeyboardShortcut = true,
}: SaveProjectDialogProps) {
  const [internalOpen, setInternalOpen] = useState(false);
  const [nameInput, setNameInput] = useState('');
  const [nameError, setNameError] = useState('');

  // 외부 제어 vs 내부 제어 통합
  const isOpen = externalOpen !== undefined ? externalOpen : internalOpen;

  function handleOpenChange(val: boolean) {
    if (onOpenChange) onOpenChange(val);
    else setInternalOpen(val);
  }

  // 다이얼로그 열릴 때 현재 이름으로 초기화
  useEffect(() => {
    if (isOpen) {
      setNameInput(projectName);
      setNameError('');
    }
  }, [isOpen, projectName]);

  const handleSave = useCallback(() => {
    const trimmed = nameInput.trim();
    if (!trimmed) {
      setNameError('이름을 입력해 주세요');
      return;
    }
    onSave(trimmed); // 저장 및 토스트는 부모(GeneratorView)에서 처리
    handleOpenChange(false);
  }, [nameInput, onSave]);

  // ⌘S / Ctrl+S 단축키 리스너
  useEffect(() => {
    if (!enableKeyboardShortcut) return;

    function handleKeyDown(e: KeyboardEvent) {
      if ((e.metaKey || e.ctrlKey) && e.key === 's') {
        e.preventDefault();
        handleOpenChange(true);
      }
    }

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [enableKeyboardShortcut]);

  // 다이얼로그 내부 Enter 키로 제출
  function handleKeyDown(e: React.KeyboardEvent<HTMLInputElement>) {
    if (e.key === 'Enter') {
      handleSave();
    }
  }

  return (
    <>
      {/* 외부 트리거가 없을 때 내부 버튼 렌더 (GeneratorView에서 직접 사용) */}
      {externalOpen === undefined && (
        <button
          onClick={() => setInternalOpen(true)}
          style={{ display: 'none' }}
          id="save-project-dialog-trigger"
        />
      )}

      <Dialog open={isOpen} onOpenChange={handleOpenChange}>
        <DialogContent style={{ maxWidth: '420px' }}>
          <DialogHeader>
            <DialogTitle>프로젝트 저장</DialogTitle>
            <DialogDescription>
              프로젝트 이름을 정해주세요. 나중에 언제든 바꿀 수 있어요.
            </DialogDescription>
          </DialogHeader>

          {/* 프로젝트 이름 입력 */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
            <label style={{ fontSize: '13px', fontWeight: 600, color: '#0A0A0A' }}>
              프로젝트 이름
            </label>
            <Input
              autoFocus
              value={nameInput}
              onChange={(e) => {
                setNameInput(e.target.value);
                if (e.target.value.trim()) setNameError('');
              }}
              onKeyDown={handleKeyDown}
              placeholder="예: 파스텔 캐릭터 카드"
            />
            {nameError && (
              <span style={{ fontSize: '11px', color: '#DC2626' }}>{nameError}</span>
            )}
          </div>

          <DialogFooter style={{ gap: '8px', marginTop: '4px' }}>
            <Button variant="ghost" onClick={() => handleOpenChange(false)}>
              취소
            </Button>
            <Button
              onClick={handleSave}
              disabled={!nameInput.trim()}
              style={{ backgroundColor: '#E60023', color: '#FFFFFF' }}
            >
              저장
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}
