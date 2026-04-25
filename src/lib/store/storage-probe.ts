// 런타임 스토리지 지원 감지 — SSR 안전 (import 시 window 접근 없음)

export function hasIndexedDB(): boolean {
  if (typeof globalThis === 'undefined') return false;
  return typeof (globalThis as typeof globalThis & { indexedDB?: unknown }).indexedDB !== 'undefined';
}
