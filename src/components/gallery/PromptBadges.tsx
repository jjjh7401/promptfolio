// PromptBadges — BadgeTrio로 마이그레이션됨
// 기존 코드 호환: PromptBadges를 직접 import하는 곳에서 계속 사용 가능
// Pencil 스펙: BadgeTrio 컴포넌트가 정확한 색상 구현
import { BadgeTrio } from './BadgeTrio';
import type { Prompt } from '@/types/prompt';

interface PromptBadgesProps {
  prompt: Prompt;
  featuredLabel: string;
  languageLabel: string;
  raycastLabel: string;
}

// 레거시 alias — 기존 호출부 호환 유지
export function PromptBadges(props: PromptBadgesProps) {
  return <BadgeTrio {...props} />;
}
