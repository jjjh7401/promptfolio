// PortfolioProfile — S4 Portfolio 프로필 카드 (팔로우 버튼 상태 포함)
// Pencil 스펙 UIkX9: padding 0/40/32/40, space-between, 아바타 + 정보 + 버튼
'use client';

import { useState } from 'react';
import { UserPlus, UserCheck, Share2 } from 'lucide-react';

interface PortfolioProfileProps {
  handle: string;
  displayName: string;
  role: string;
  bio: string;
  stats: { creations: string; followers: string; likes: string };
  avatarColor: string;
  followLabel: string;
  unfollowLabel: string;
  statsLabels: { creations: string; followers: string; likes: string };
}

// @MX:ANCHOR: [AUTO] PortfolioProfile - S4 Portfolio 페이지의 프로필 섹션 컴포넌트
// @MX:REASON: PortfolioHandlePage에서 직접 사용, 팔로우 상태 관리 포함
export function PortfolioProfile({
  handle,
  displayName,
  role,
  bio,
  stats,
  avatarColor,
  followLabel,
  unfollowLabel,
  statsLabels,
}: PortfolioProfileProps) {
  const [isFollowing, setIsFollowing] = useState(false);

  const handleShare = () => {
    if (typeof navigator !== 'undefined' && navigator.share) {
      navigator.share({ title: `@${handle}`, url: window.location.href }).catch(() => {});
    } else if (typeof navigator !== 'undefined' && navigator.clipboard) {
      navigator.clipboard.writeText(window.location.href).catch(() => {});
    }
  };

  return (
    <div
      className="flex items-start justify-between w-full"
      style={{ padding: '0 40px 32px 40px', paddingTop: '0' }}
    >
      {/* 좌측: 아바타 + 프로필 정보 — Pencil ULsRA */}
      <div className="flex items-start" style={{ gap: '20px' }}>
        {/* 아바타 원: 112×112, border 4px white — Pencil mttZw */}
        <div
          style={{
            width: '112px',
            height: '112px',
            borderRadius: '50%',
            backgroundColor: avatarColor,
            border: '4px solid white',
            flexShrink: 0,
            // 배너 아래로 반쯤 겹치기
            marginTop: '-56px',
          }}
          aria-label={`@${handle} 아바타`}
        />

        {/* 프로필 정보: Pencil ki2xe — padding-top 52 (아바타 위치 보정 후 축소), gap 8 */}
        <div className="flex flex-col" style={{ paddingTop: '16px', gap: '8px' }}>
          {/* @handle: 24/700 #211922 */}
          <h1
            className="text-[#211922]"
            style={{ fontSize: '24px', fontWeight: 700, lineHeight: 1.2 }}
          >
            @{handle}
          </h1>
          {/* 이름 · 역할: 14/normal #767676 */}
          <p
            className="text-[#767676]"
            style={{ fontSize: '14px', fontWeight: 400 }}
          >
            {displayName} · {role}
          </p>
          {/* 바이오: 13/normal #211922, line-height 1.5, 최대 480w */}
          <p
            className="text-[#211922]"
            style={{ fontSize: '13px', fontWeight: 400, lineHeight: 1.5, maxWidth: '480px' }}
          >
            {bio}
          </p>
          {/* 통계 행: Pencil qEiLm — gap 20, padding-top 8 */}
          <div
            className="flex items-center"
            style={{ gap: '20px', paddingTop: '8px' }}
          >
            <StatItem value={stats.creations} label={statsLabels.creations} />
            <StatItem value={stats.followers} label={statsLabels.followers} />
            <StatItem value={stats.likes} label={statsLabels.likes} />
          </div>
        </div>
      </div>

      {/* 우측: 팔로우 + 공유 버튼 — Pencil gz0ju, padding-top 72 */}
      <div
        className="flex items-center"
        style={{ paddingTop: '16px', gap: '10px' }}
      >
        {/* 팔로우 버튼: Pencil qpEK4 — bg #E60023, radius-full, h 44, gap 6 */}
        <button
          onClick={() => setIsFollowing((prev) => !prev)}
          className="flex items-center text-white"
          style={{
            borderRadius: '50px',
            backgroundColor: isFollowing ? '#767676' : '#E60023',
            padding: '10px 20px',
            height: '44px',
            gap: '6px',
            transition: 'background-color 0.15s',
          }}
          aria-label={isFollowing ? unfollowLabel : followLabel}
          aria-pressed={isFollowing}
        >
          {isFollowing
            ? <UserCheck style={{ width: '14px', height: '14px', color: 'white' }} aria-hidden="true" />
            : <UserPlus style={{ width: '14px', height: '14px', color: 'white' }} aria-hidden="true" />
          }
          <span style={{ fontSize: '14px', fontWeight: 700 }}>
            {isFollowing ? unfollowLabel : followLabel}
          </span>
        </button>

        {/* 공유 버튼: Pencil 6EuXd — circle 44×44, border #DCDCDC, bg white */}
        <button
          onClick={handleShare}
          className="flex items-center justify-center bg-white border border-[#DCDCDC]"
          style={{
            width: '44px',
            height: '44px',
            borderRadius: '50px',
          }}
          aria-label="공유하기"
        >
          <Share2 style={{ width: '16px', height: '16px', color: '#211922' }} aria-hidden="true" />
        </button>
      </div>
    </div>
  );
}

// 통계 항목 서브컴포넌트
function StatItem({ value, label }: { value: string; label: string }) {
  return (
    <div className="flex items-center" style={{ gap: '4px' }}>
      <span
        className="text-[#211922]"
        style={{ fontSize: '14px', fontWeight: 700 }}
      >
        {value}
      </span>
      <span
        className="text-[#767676]"
        style={{ fontSize: '13px', fontWeight: 400 }}
      >
        {label}
      </span>
    </div>
  );
}
