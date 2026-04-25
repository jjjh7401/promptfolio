// 크리에이션 목업 데이터 — findCreationById만 유지 (순수 함수로 변경)
// 실제 크리에이션 데이터는 src/lib/store/creations.ts (creationsStore) 사용

export interface MockCreation {
  id: string;
  title: string;
  imageSrc?: string;
  authorHandle: string;
  authorColor: string;
  likes: number;
  prompt: string;
  tags: string[];
}

// @MX:ANCHOR: [AUTO] findCreationById — capture ref 파라미터 조회용 순수 함수
// @MX:REASON: CapturePage에서 ref 파라미터로 조회, 테스트에서 인라인 픽스처로 테스트
// @MX:NOTE: [AUTO] items 파라미터로 변경 — 전역 배열 의존성 제거
export function findCreationById(
  items: MockCreation[],
  id: string,
): MockCreation | null {
  if (!id) return null;
  return items.find((c) => c.id === id) ?? null;
}
