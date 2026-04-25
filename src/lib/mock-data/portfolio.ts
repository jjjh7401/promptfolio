// 포트폴리오 목업 데이터 — S4 Portfolio 페이지용
// Pencil 스펙 S4 (jBBWT) 기준 jimin 유저 픽스처

export interface MockPortfolio {
  handle: string;                              // 'jimin'
  displayName: { ko: string; en: string };    // { ko: '지민', en: 'Jimin' }
  role: { ko: string; en: string };           // '콘텐츠 제작자'
  bio: { ko: string; en: string };
  stats: { creations: number; followers: number; likes: number };
  avatarColor: string;   // 큰 어두운 원 배경색
  bannerColor: string;   // 상단 배너 스트립 배경색
}

// @MX:ANCHOR: [AUTO] MOCK_PORTFOLIOS - S4 Portfolio 페이지의 유저 데이터 단일 출처
// @MX:REASON: PortfolioPage에서 handle 기반으로 조회, 확장 가능성 있음
export const MOCK_PORTFOLIOS: MockPortfolio[] = [
  {
    handle: 'jimin',
    displayName: { ko: '지민', en: 'Jimin' },
    role: { ko: '콘텐츠 제작자', en: 'Content Creator' },
    bio: {
      ko: '매주 인스타 피드용 이미지 만듭니다. 시네마틱·빈티지 톤을 좋아해요.',
      en: 'Creating images for Instagram feeds every week. Love cinematic and vintage tones.',
    },
    stats: { creations: 42, followers: 1284, likes: 9420 },
    avatarColor: '#0A0A0A',
    bannerColor: '#E5E5E0',
  },
];

// handle로 포트폴리오 조회 헬퍼
export function findPortfolioByHandle(handle: string): MockPortfolio | undefined {
  return MOCK_PORTFOLIOS.find((p) => p.handle === handle);
}

// 'me' 핸들 → 로그인 유저 핸들 매핑 (현재는 jimin으로 고정)
export const ME_HANDLE = 'jimin';
