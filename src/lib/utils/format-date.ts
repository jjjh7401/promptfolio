// 날짜 포맷 유틸리티 — PromptCard, CreationCard, ProjectCard에서 사용
// Pencil 스펙: 한국어 "M월 D일", 영어 "MMM D"

/**
 * ISO 날짜 문자열을 로케일 기반 상대 날짜로 포맷
 * @param dateStr - ISO 8601 날짜 문자열
 * @param locale  - 'ko' | 'en'
 */
export function formatRelativeDate(dateStr: string, locale: 'ko' | 'en'): string {
  const date = new Date(dateStr);
  if (isNaN(date.getTime())) return '';

  const now = new Date();
  const diffMs = now.getTime() - date.getTime();
  const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));

  if (diffDays === 0) {
    const diffHours = Math.floor(diffMs / (1000 * 60 * 60));
    if (diffHours === 0) {
      const diffMins = Math.floor(diffMs / (1000 * 60));
      return locale === 'ko' ? `${diffMins}분 전` : `${diffMins}m ago`;
    }
    return locale === 'ko' ? `${diffHours}시간 전` : `${diffHours}h ago`;
  }

  if (diffDays < 7) {
    return locale === 'ko' ? `${diffDays}일 전` : `${diffDays}d ago`;
  }

  // 7일 이상: 날짜 표기
  const month = date.getMonth() + 1;
  const day = date.getDate();

  return locale === 'ko'
    ? `${month}월 ${day}일`
    : date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
}
