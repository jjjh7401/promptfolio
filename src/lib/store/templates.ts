// 내 템플릿 localStorage 스토어 — templatesStore 싱글턴
import { LocalCollection } from './local-collection';

export interface StoredTemplate {
  id: string;
  title: string;
  /** 사용자 저장 템플릿만. 'official'은 향후 서버 API 예정 */
  ownership: 'mine';
  dslValues: Record<string, string | string[]>;
  tags: string[];
  usageCount: number;
  createdAt: string;
}

// @MX:ANCHOR: [AUTO] templatesStore — 내 템플릿 영속성 단일 출처
// @MX:REASON: TemplatesGrid, GeneratorView의 "템플릿으로 저장" 기능에서 참조 예정
export const templatesStore = new LocalCollection<StoredTemplate>('promptfolio.templates.v1');
