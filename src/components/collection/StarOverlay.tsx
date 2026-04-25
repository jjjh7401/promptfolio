'use client';

// 카드 위에 올라가는 최소 클라이언트 오버레이 — 갤러리 JS 번들 최소화
// PromptCard는 서버 컴포넌트로 유지하고 이 컴포넌트만 클라이언트로 분리

import { StarButton } from './StarButton';

interface StarOverlayProps {
  promptId: string;
}

export function StarOverlay({ promptId }: StarOverlayProps) {
  return (
    <div className="absolute top-2 right-2 z-10">
      <StarButton promptId={promptId} variableSnapshot={{}} size="sm" />
    </div>
  );
}
