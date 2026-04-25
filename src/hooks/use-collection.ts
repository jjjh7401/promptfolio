'use client';

// 컬렉션 React 훅 — SSR 안전, 클라이언트 전용
// @MX:ANCHOR: [AUTO] useCollection — 별표/컬렉션 상태의 단일 진입점
// @MX:REASON: StarButton, CollectionList, DetailView 등 다수 컴포넌트에서 사용

import { useState, useEffect, useCallback } from 'react';
import { toast } from 'sonner';
import { useTranslations } from 'next-intl';
import { createCollectionStore, collectionBus } from '@/lib/store/collection';
import { StorageQuotaError } from '@/lib/store/collection.localstorage';
import type { UserCollection } from '@/types/prompt';

export interface UseCollectionReturn {
  entries: UserCollection[];
  isReady: boolean;
  isStarred: (promptId: string) => boolean;
  star: (promptId: string, variableSnapshot: Record<string, string>, folder?: string) => Promise<void>;
  unstar: (promptId: string) => Promise<void>;
  getSnapshot: (promptId: string) => Record<string, string> | null;
  refresh: () => Promise<void>;
}

export function useCollection(): UseCollectionReturn {
  const [entries, setEntries] = useState<UserCollection[]>([]);
  const [isReady, setIsReady] = useState(false);
  const t = useTranslations('collection');

  const store = createCollectionStore();

  const refresh = useCallback(async () => {
    if (typeof window === 'undefined') return;
    try {
      const all = await store.getAll();
      setEntries(all);
    } catch {
      // 스토어 로드 실패는 조용히 처리
    }
  }, [store]);

  // 클라이언트 마운트 시 한 번 로드
  useEffect(() => {
    refresh().then(() => setIsReady(true));
  }, [refresh]);

  // 다른 훅 인스턴스의 변경 사항을 구독
  useEffect(() => {
    const handler = () => { void refresh(); };
    collectionBus.addEventListener('change', handler);
    return () => collectionBus.removeEventListener('change', handler);
  }, [refresh]);

  const isStarred = useCallback(
    (promptId: string) => entries.some((e) => e.promptId === promptId),
    [entries],
  );

  const star = useCallback(
    async (promptId: string, variableSnapshot: Record<string, string>, folder = 'default') => {
      if (!isReady) return;
      // 낙관적 업데이트: UI 즉시 반응
      const now = new Date().toISOString();
      const existing = entries.find((e) => e.promptId === promptId);
      if (!existing) {
        setEntries((prev) => [
          {
            id: 'optimistic-' + promptId,
            promptId,
            folder,
            variableSnapshot,
            starredAt: now,
            lastEditedAt: now,
          },
          ...prev,
        ]);
      }
      try {
        await store.upsert({ promptId, folder, variableSnapshot });
        await refresh();
        if (!existing) {
          toast.success(t('starred'));
        }
      } catch (e) {
        // 오류 시 원래 상태로 복원
        await refresh();
        if (e instanceof StorageQuotaError) {
          toast.error(t('errors.quotaExceeded'));
        }
      }
    },
    [isReady, entries, store, refresh, t],
  );

  const unstar = useCallback(
    async (promptId: string) => {
      if (!isReady) return;
      // 낙관적 업데이트
      setEntries((prev) => prev.filter((e) => e.promptId !== promptId));
      try {
        await store.remove(promptId);
        await refresh();
        toast.success(t('unstarred'));
      } catch {
        await refresh();
      }
    },
    [isReady, store, refresh, t],
  );

  const getSnapshot = useCallback(
    (promptId: string): Record<string, string> | null => {
      const entry = entries.find((e) => e.promptId === promptId);
      return entry?.variableSnapshot ?? null;
    },
    [entries],
  );

  return { entries, isReady, isStarred, star, unstar, getSnapshot, refresh };
}
