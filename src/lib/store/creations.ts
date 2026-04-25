// 크리에이션 localStorage 스토어 — creationsStore 싱글턴
import { LocalCollection } from './local-collection';

export interface StoredCreation {
  id: string;
  title: string;
  description?: string;
  /** base64 data URL — 1.5MB 초과 시 생략될 수 있음 */
  imageDataUrl?: string;
  /** 작성자 핸들 (예: '@me') */
  authorHandle: string;
  authorColor: string;
  likes: number;
  prompt: string;
  tags: string[];
  isPublic: boolean;
  createdAt: string;
}

// @MX:ANCHOR: [AUTO] creationsStore — 크리에이션 영속성 단일 출처
// @MX:REASON: LibraryGrid, PortfolioGrid, CaptureForm에서 참조, fan_in >= 3
export const creationsStore = new LocalCollection<StoredCreation>('promptfolio.creations.v1');
