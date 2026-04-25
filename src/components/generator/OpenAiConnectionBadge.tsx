'use client';
// OpenAiConnectionBadge — OpenAI 연결 상태 배지 + 연결 다이얼로그
// Change 2: localStorage 기반 동적 연결 상태 표시, SSR 안전 (useEffect mount guard)

import { useState, useEffect } from 'react';
import { AlertTriangle, Eye, EyeOff } from 'lucide-react';
import { toast } from 'sonner';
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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';

// localStorage 키 상수
const LS_KEY_API_KEY = 'promptfolio.openai.key';
const LS_MODEL_KEY = 'promptfolio.openai.model';
const DEFAULT_MODEL = 'gpt-image-1';

// OpenAI 연결 상태 훅 — SSR 안전
function useOpenAiConnection() {
  const [isConnected, setIsConnected] = useState(false);
  const [model, setModel] = useState(DEFAULT_MODEL);
  const [mounted, setMounted] = useState(false);

  // 마운트 후 localStorage에서 실제 값 읽기 (hydration mismatch 방지)
  useEffect(() => {
    setMounted(true);
    const storedKey = localStorage.getItem(LS_KEY_API_KEY);
    const storedModel = localStorage.getItem(LS_MODEL_KEY);
    setIsConnected(!!storedKey);
    if (storedModel) setModel(storedModel);
  }, []);

  function save(apiKey: string, selectedModel: string) {
    localStorage.setItem(LS_KEY_API_KEY, apiKey);
    localStorage.setItem(LS_MODEL_KEY, selectedModel);
    setIsConnected(true);
    setModel(selectedModel);
  }

  function disconnect() {
    localStorage.removeItem(LS_KEY_API_KEY);
    localStorage.removeItem(LS_MODEL_KEY);
    setIsConnected(false);
    setModel(DEFAULT_MODEL);
  }

  function getStoredKey(): string {
    if (typeof window === 'undefined') return '';
    return localStorage.getItem(LS_KEY_API_KEY) ?? '';
  }

  return { isConnected, model, save, disconnect, getStoredKey, mounted };
}

export function OpenAiConnectionBadge() {
  const { isConnected, model, save, disconnect, getStoredKey, mounted } = useOpenAiConnection();
  const [open, setOpen] = useState(false);
  const [apiKeyInput, setApiKeyInput] = useState('');
  const [selectedModel, setSelectedModel] = useState(DEFAULT_MODEL);
  const [showKey, setShowKey] = useState(false);
  const [keyError, setKeyError] = useState('');

  // 다이얼로그 열릴 때 현재 값으로 초기화
  function handleOpenDialog() {
    setApiKeyInput(getStoredKey());
    setSelectedModel(model || DEFAULT_MODEL);
    setKeyError('');
    setShowKey(false);
    setOpen(true);
  }

  function handleSave() {
    if (!apiKeyInput.trim()) {
      setKeyError('API 키를 입력해 주세요');
      return;
    }
    save(apiKeyInput.trim(), selectedModel);
    setOpen(false);
    toast.success('OpenAI 연결됐어요');
  }

  function handleDisconnect() {
    disconnect();
    setOpen(false);
    toast.success('연결이 해제됐어요');
  }

  // SSR에서는 null 반환 (배지는 마운트 후에만 렌더)
  if (!mounted) {
    // 마운트 전 placeholder — 레이아웃 shift 방지
    return (
      <div
        style={{
          borderRadius: '9999px',
          backgroundColor: '#F4F4F5',
          border: '1px solid #E5E5E0',
          padding: '6px 12px',
          height: '32px',
          display: 'flex',
          alignItems: 'center',
          gap: '6px',
          cursor: 'pointer',
          opacity: 0,
        }}
        aria-hidden="true"
      >
        <span style={{ fontSize: '12px', fontWeight: 600, color: '#71717A' }}>
          ○ OpenAI
        </span>
      </div>
    );
  }

  return (
    <>
      {/* 동적 연결 상태 배지 */}
      <button
        onClick={handleOpenDialog}
        style={{
          borderRadius: '9999px',
          backgroundColor: isConnected ? '#ECFDF5' : '#F4F4F5',
          border: `1px solid ${isConnected ? '#A7F3D0' : '#E5E5E0'}`,
          padding: '6px 12px',
          height: '32px',
          display: 'flex',
          alignItems: 'center',
          gap: '6px',
          cursor: 'pointer',
        }}
        aria-label={isConnected ? 'OpenAI 연결됨 — 설정 열기' : 'OpenAI 연결 안 됨 — 연결하기'}
      >
        <span style={{ fontSize: '8px', color: isConnected ? '#059669' : '#71717A' }}>
          {isConnected ? '●' : '○'}
        </span>
        <span style={{ fontSize: '12px', fontWeight: 600, color: isConnected ? '#059669' : '#71717A' }}>
          {isConnected ? `OpenAI · ${model} 연결됨` : 'OpenAI 연결 안 됨'}
        </span>
      </button>

      {/* OpenAI 연결 다이얼로그 */}
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent style={{ maxWidth: '440px' }}>
          <DialogHeader>
            <DialogTitle>OpenAI 연결</DialogTitle>
            <DialogDescription>
              OpenAI Connection
            </DialogDescription>
          </DialogHeader>

          {/* 경고 배너 */}
          <div
            style={{
              display: 'flex',
              alignItems: 'flex-start',
              gap: '8px',
              borderRadius: '8px',
              backgroundColor: '#FFFBEB',
              border: '1px solid #FDE68A',
              padding: '10px 12px',
            }}
          >
            <AlertTriangle style={{ width: '14px', height: '14px', color: '#D97706', flexShrink: 0, marginTop: '1px' }} />
            <span style={{ fontSize: '12px', fontWeight: 400, color: '#92400E', lineHeight: 1.5 }}>
              API 키는 이 브라우저에만 저장돼요. 서버로 전송되지 않습니다.
            </span>
          </div>

          {/* API 키 필드 */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
            <label style={{ fontSize: '13px', fontWeight: 600, color: '#0A0A0A' }}>
              API 키
            </label>
            <div style={{ position: 'relative' }}>
              <Input
                type={showKey ? 'text' : 'password'}
                value={apiKeyInput}
                onChange={(e) => {
                  setApiKeyInput(e.target.value);
                  if (e.target.value.trim()) setKeyError('');
                }}
                placeholder="sk-..."
                style={{ paddingRight: '40px' }}
              />
              <button
                type="button"
                onClick={() => setShowKey((v) => !v)}
                style={{
                  position: 'absolute',
                  right: '10px',
                  top: '50%',
                  transform: 'translateY(-50%)',
                  background: 'none',
                  border: 'none',
                  cursor: 'pointer',
                  color: '#71717A',
                  padding: '2px',
                  display: 'flex',
                  alignItems: 'center',
                }}
                aria-label={showKey ? 'API 키 숨기기' : 'API 키 보기'}
              >
                {showKey
                  ? <EyeOff style={{ width: '14px', height: '14px' }} />
                  : <Eye style={{ width: '14px', height: '14px' }} />
                }
              </button>
            </div>
            {keyError && (
              <span style={{ fontSize: '11px', color: '#DC2626' }}>{keyError}</span>
            )}
          </div>

          {/* 모델 선택 필드 */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
            <label style={{ fontSize: '13px', fontWeight: 600, color: '#0A0A0A' }}>
              모델
            </label>
            <Select value={selectedModel} onValueChange={setSelectedModel}>
              <SelectTrigger>
                <SelectValue placeholder="모델 선택" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="gpt-image-1">gpt-image-1</SelectItem>
                <SelectItem value="gpt-4o">gpt-4o</SelectItem>
                <SelectItem value="gpt-4o-mini">gpt-4o-mini</SelectItem>
                <SelectItem value="gpt-4-turbo">gpt-4-turbo</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <DialogFooter style={{ gap: '8px', marginTop: '4px' }}>
            {isConnected ? (
              <>
                <Button variant="outline" onClick={handleDisconnect}>
                  연결 해제
                </Button>
                <Button
                  onClick={handleSave}
                  disabled={!apiKeyInput.trim()}
                  style={{ backgroundColor: '#E60023', color: '#FFFFFF' }}
                >
                  저장
                </Button>
              </>
            ) : (
              <>
                <Button variant="ghost" onClick={() => setOpen(false)}>
                  취소
                </Button>
                <Button
                  onClick={handleSave}
                  disabled={!apiKeyInput.trim()}
                  style={{ backgroundColor: '#E60023', color: '#FFFFFF' }}
                >
                  연결
                </Button>
              </>
            )}
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}
