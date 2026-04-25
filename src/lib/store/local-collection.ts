// 제네릭 localStorage 기반 컬렉션 헬퍼
// projects, templates, creations 스토어의 공통 기반 클래스

// @MX:ANCHOR: [AUTO] LocalCollection — 프로젝트/템플릿/크리에이션 스토어의 공통 기반 클래스
// @MX:REASON: projectsStore, templatesStore, creationsStore 3개가 의존, fan_in >= 3

export interface HasId {
  id: string;
}

// 서버/하이드레이션 안정 스냅샷 — 항상 동일 참조 반환해야 React 무한 루프 방지
const EMPTY_SNAPSHOT: readonly never[] = Object.freeze([]);

export class LocalCollection<T extends HasId> {
  private bus = new EventTarget();

  // 캐시된 스냅샷 — useSyncExternalStore의 getSnapshot 안정성 보장
  // persist() 호출 시에만 무효화되어 새 배열로 교체됨
  private cache: T[] | null = null;

  constructor(private storageKey: string) {}

  list(): T[] {
    if (this.cache !== null) return this.cache;
    if (typeof localStorage === 'undefined') {
      // 서버 렌더링 시 항상 동일한 빈 배열 참조 반환
      return EMPTY_SNAPSHOT as unknown as T[];
    }
    try {
      const raw = localStorage.getItem(this.storageKey);
      this.cache = raw ? (JSON.parse(raw) as T[]) : [];
      return this.cache;
    } catch {
      this.cache = [];
      return this.cache;
    }
  }

  get(id: string): T | null {
    return this.list().find((x) => x.id === id) ?? null;
  }

  /** 새 항목 추가. 최신 항목이 앞에 위치함 */
  add(item: T): T {
    const items = [...this.list()];
    items.unshift(item); // 최신순 정렬
    this.persist(items);
    return item;
  }

  /** 기존 항목 부분 업데이트. 찾지 못하면 null 반환 */
  update(id: string, patch: Partial<T>): T | null {
    const items = [...this.list()];
    const idx = items.findIndex((x) => x.id === id);
    if (idx === -1) return null;
    const existing = items[idx];
    if (!existing) return null;
    const updated = { ...existing, ...patch } as T;
    items[idx] = updated;
    this.persist(items);
    return updated;
  }

  remove(id: string): void {
    const items = this.list().filter((x) => x.id !== id);
    this.persist(items);
  }

  clear(): void {
    this.persist([]);
  }

  subscribe(listener: () => void): () => void {
    const handler = () => listener();
    this.bus.addEventListener('change', handler);
    return () => this.bus.removeEventListener('change', handler);
  }

  private persist(items: T[]): void {
    if (typeof localStorage === 'undefined') return;
    try {
      localStorage.setItem(this.storageKey, JSON.stringify(items));
      // 캐시를 새 배열 참조로 교체 — useSyncExternalStore가 변경 감지
      this.cache = items;
      this.bus.dispatchEvent(new Event('change'));
    } catch (err) {
      // QuotaExceededError — 상위로 전파하여 호출부가 처리하게 함
      // eslint-disable-next-line no-console
      console.error('LocalCollection persist failed:', err);
      throw err;
    }
  }
}
