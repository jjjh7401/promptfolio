'use client';
// ProjectsGrid — localStorage에서 프로젝트를 읽어 렌더링하는 클라이언트 컴포넌트
// SSR 시 빈 배열, 하이드레이션 후 localStorage 데이터 표시

import { useTranslations } from 'next-intl';
import { useStoreList } from '@/hooks/use-store';
import { projectsStore } from '@/lib/store/projects';
import { ProjectCard, ProjectCardCreateNew } from './ProjectCard';

interface ProjectsGridProps {
  locale: string;
}

// @MX:ANCHOR: [AUTO] ProjectsGrid — localStorage 프로젝트 목록 클라이언트 렌더러
// @MX:REASON: ProjectsPage에서 직접 렌더링, projectsStore + ProjectCard 연결 허브
export function ProjectsGrid({ locale }: ProjectsGridProps) {
  const t = useTranslations('projects');
  const { items: projects, isReady } = useStoreList(projectsStore);

  // 하이드레이션 전: 새 프로젝트 카드만 표시 (깜빡임 방지)
  if (!isReady) {
    return (
      <div
        className="grid"
        style={{ gridTemplateColumns: 'repeat(3, 1fr)', gap: '16px' }}
      >
        <ProjectCardCreateNew />
      </div>
    );
  }

  // 빈 상태: 새 프로젝트 카드 + 안내 메시지
  if (projects.length === 0) {
    return (
      <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
        <div
          className="grid"
          style={{ gridTemplateColumns: 'repeat(3, 1fr)', gap: '16px' }}
        >
          <ProjectCardCreateNew />
        </div>
        <p
          style={{ fontSize: '13px', color: '#767676', textAlign: 'center', paddingTop: '8px' }}
        >
          {t('empty.message')}
        </p>
      </div>
    );
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
      {/* 새 프로젝트 카드 + 프로젝트 2개씩 3열 그리드 */}
      {Array.from({ length: Math.ceil((projects.length + 1) / 3) }).map((_, rowIdx) => {
        // row 0: [새 프로젝트 카드, projects[0], projects[1]]
        // row 1: [projects[2], projects[3], projects[4]] ...
        const cards: React.ReactNode[] = [];

        if (rowIdx === 0) {
          cards.push(<ProjectCardCreateNew key="create-new" />);
          cards.push(
            ...projects.slice(0, 2).map((project) => (
              <ProjectCard
                key={project.id}
                id={project.id}
                name={project.name}
                status={project.status}
                updatedRelative={project.updatedRelative ?? '방금'}
                sectionProgress={project.sectionProgress ?? { current: 0, total: 12 }}
                href={`/${locale}/generator/${project.id}`}
              />
            )),
          );
        } else {
          const start = rowIdx * 3 - 1;
          cards.push(
            ...projects.slice(start, start + 3).map((project) => (
              <ProjectCard
                key={project.id}
                id={project.id}
                name={project.name}
                status={project.status}
                updatedRelative={project.updatedRelative ?? '방금'}
                sectionProgress={project.sectionProgress ?? { current: 0, total: 12 }}
                href={`/${locale}/generator/${project.id}`}
              />
            )),
          );
        }

        return (
          <div
            key={rowIdx}
            className="grid"
            style={{ gridTemplateColumns: 'repeat(3, 1fr)', gap: '16px' }}
          >
            {cards}
          </div>
        );
      })}
    </div>
  );
}

/** 프로젝트 수를 표시하는 클라이언트 서브타이틀 */
export function ProjectsCountSubtitle() {
  const t = useTranslations('projects');
  const { items: projects, isReady } = useStoreList(projectsStore);

  if (!isReady) return null;

  if (projects.length === 0) {
    return (
      <p className="text-[#767676]" style={{ fontSize: '13px', fontWeight: 400 }}>
        {t('subtitle.zero')}
      </p>
    );
  }

  return (
    <p className="text-[#767676]" style={{ fontSize: '13px', fontWeight: 400 }}>
      {t('subtitle.count', { count: projects.length })}
    </p>
  );
}
