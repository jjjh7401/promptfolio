'use client';
// 제네릭 스토어 리스트 훅 — LocalCollection의 SSR-safe React 바인딩

import { useEffect, useState, useSyncExternalStore } from 'react';
import type { LocalCollection, HasId } from '@/lib/store/local-collection';

// 서버/초기 렌더링 시 사용할 안정 빈 배열 — 동일 참조여야 무한 루프 방지
const SERVER_SNAPSHOT: readonly never[] = Object.freeze([]);
const getServerSnapshot = <T,>(): T[] => SERVER_SNAPSHOT as unknown as T[];

// @MX:ANCHOR: [AUTO] useStoreList — LocalCollection → React 바인딩 공통 훅
// @MX:REASON: ProjectsGrid, LibraryGrid, PortfolioGrid 등 여러 컴포넌트에서 사용
export function useStoreList<T extends HasId>(
  store: LocalCollection<T>,
): { items: T[]; isReady: boolean } {
  const [isReady, setIsReady] = useState(false);

  // useSyncExternalStore로 SSR 안전한 구독.
  // store.list()는 캐시된 동일 배열 참조를 반환하므로 무한 루프 없음
  const items = useSyncExternalStore<T[]>(
    (cb) => store.subscribe(cb),
    () => store.list(),
    getServerSnapshot<T>,
  );

  useEffect(() => {
    setIsReady(true);
  }, []);

  return { items, isReady };
}
