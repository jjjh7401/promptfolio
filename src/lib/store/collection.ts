// 컬렉션 스토어 팩토리 — IndexedDB / localStorage 어댑터를 선택적으로 생성
// SSR 안전: import 시점에 window/IDB 접근 없음
import type { UserCollection } from '@/types/prompt';

// @MX:ANCHOR: [AUTO] createCollectionStore — 컬렉션 저장소 진입점
// @MX:REASON: useCollection 훅, CollectionList, StarButton 등 다수 컴포넌트에서 사용

export type UpsertInput = Pick<UserCollection, 'promptId' | 'variableSnapshot'> &
  Partial<Pick<UserCollection, 'id' | 'folder' | 'starredAt' | 'note'>>;

export interface CollectionStore {
  getAll(): Promise<UserCollection[]>;
  getByPromptId(promptId: string): Promise<UserCollection | null>;
  upsert(entry: UpsertInput): Promise<UserCollection>;
  remove(promptId: string): Promise<void>;
  clear(): Promise<void>;
}

// 훅 간 실시간 동기화를 위한 이벤트 버스
export const collectionBus = new EventTarget();

// 싱글톤 어댑터 — 모듈 로드마다 한 번만 생성
let _adapter: CollectionStore | null = null;

export function createCollectionStore(): CollectionStore {
  if (_adapter) return _adapter;

  // 클라이언트에서만 어댑터 초기화 (SSR 시 지연)
  const getAdapter = async (): Promise<CollectionStore> => {
    if (_adapter) return _adapter;
    const { hasIndexedDB } = await import('./storage-probe');
    if (hasIndexedDB()) {
      const { createIndexedDBAdapter } = await import('./collection.indexeddb');
      _adapter = createIndexedDBAdapter();
    } else {
      const { createLocalStorageAdapter } = await import('./collection.localstorage');
      _adapter = createLocalStorageAdapter();
    }
    return _adapter;
  };

  const proxy: CollectionStore = {
    async getAll() {
      return (await getAdapter()).getAll();
    },
    async getByPromptId(promptId) {
      return (await getAdapter()).getByPromptId(promptId);
    },
    async upsert(entry: UpsertInput) {
      return (await getAdapter()).upsert(entry);
    },
    async remove(promptId) {
      return (await getAdapter()).remove(promptId);
    },
    async clear() {
      return (await getAdapter()).clear();
    },
  };

  return proxy;
}
