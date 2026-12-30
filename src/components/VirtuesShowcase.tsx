import { useState } from 'react';
import { SEVEN_MAIDENS } from '../data/chilgeukSnapshot';
import { GraphNode, MaidenTheme } from '../types/ontology';
import { OrnamentalCrest } from './OrnamentalCrest';

interface VirtuesShowcaseProps {
  nodes: GraphNode[];
  favoriteGids: string[];
  onSelectNode: (node: GraphNode) => void;
}

export function VirtuesShowcase({ nodes, favoriteGids, onSelectNode }: VirtuesShowcaseProps) {
  const [selectedViceGid, setSelectedViceGid] = useState<string>('T007');
  const activeMaiden: MaidenTheme =
    SEVEN_MAIDENS.find((m) => m.gid === selectedViceGid) ?? SEVEN_MAIDENS[0];

  const handleOpenMaiden = (gid: string) => {
    const target = nodes.find((n) => n.properties.gid === gid);
    if (target) onSelectNode(target);
  };

  return (
    <section
      id="virtues"
      className="border-t border-[var(--border-hairline)] bg-[var(--bg-subtle)]/60 py-20"
    >
      <div className="mx-auto max-w-[1200px] px-6">
        <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
          <div className="max-w-2xl">
            <p className="text-xs font-medium text-[var(--accent-cinnabar)]">
              『칠극』 7편목 · PART_OF 방사형 구조
            </p>
            <h2 className="mt-2 font-serif-display text-3xl font-bold tracking-tight text-[var(--text-primary)] md:text-4xl">
              일곱 극복의 편목 소녀들
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-[var(--text-secondary)]">
              판토하의 『칠극』을 이루는 복오(伏傲)부터 책태(策怠)까지 일곱 편목을 고유의 문장과
              대사를 지닌 7명의 수호 소녀로 구성했습니다. 오늘 다스리고 싶은 마음을 고르면 짝이 되는
              편목 소녀를 만날 수 있습니다.
            </p>
          </div>
          <p className="shrink-0 whitespace-nowrap font-mono-data text-xs text-[var(--text-muted)]">
            T007 – T013 · 7개 편목
          </p>
        </div>

        {/* Interactive Partner Selector */}
        <div className="mt-10 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-6 md:p-8">
          <div className="flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
            <div className="space-y-3">
              <p className="text-xs font-medium text-[var(--text-muted)]">
                오늘의 극기 파트너 고르기
              </p>
              <div
                className="flex flex-wrap items-center gap-1.5"
                role="tablist"
                aria-label="다스리고 싶은 마음 선택"
              >
                {SEVEN_MAIDENS.map((maiden) => {
                  const isActive = maiden.gid === selectedViceGid;
                  return (
                    <button
                      key={maiden.gid}
                      type="button"
                      role="tab"
                      aria-selected={isActive}
                      onClick={() => setSelectedViceGid(maiden.gid)}
                      className={`shrink-0 whitespace-nowrap rounded-md px-3.5 py-2 text-xs font-medium transition-colors ${
                        isActive
                          ? 'bg-[var(--text-primary)] text-white'
                          : 'bg-[var(--bg-subtle)] text-[var(--text-secondary)] hover:bg-[#E9E3D8] hover:text-[var(--text-primary)]'
                      }`}
                    >
                      {maiden.vice}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="flex flex-col gap-4 sm:flex-row sm:items-center lg:max-w-lg">
              <OrnamentalCrest motif={activeMaiden.motif} color={activeMaiden.accentHex} size={68} />
              <div className="space-y-1.5">
                <p className="text-xs text-[var(--text-secondary)]">
                  <span className="font-mono-data">{activeMaiden.gid}</span>
                  <span aria-hidden="true"> · </span>
                  <span>{activeMaiden.vice} → {activeMaiden.virtue}</span>
                </p>
                <p className="font-serif-display text-lg font-bold text-[var(--text-primary)]">
                  {activeMaiden.nameKo} ({activeMaiden.nameZh})
                </p>
                <p className="text-sm leading-relaxed text-[var(--text-secondary)]">
                  “{activeMaiden.quote}”
                </p>
                <button
                  type="button"
                  onClick={() => handleOpenMaiden(activeMaiden.gid)}
                  className="pt-1 text-xs font-medium text-[var(--accent-cinnabar)] underline-offset-4 hover:underline"
                >
                  상세 프로필 열기
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* 7 Maidens Card Grid */}
        <div className="mt-8 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {SEVEN_MAIDENS.map((maiden) => {
            const node = nodes.find((n) => n.properties.gid === maiden.gid);
            const isFav = favoriteGids.includes(maiden.gid);
            return (
              <button
                key={maiden.gid}
                type="button"
                onClick={() => handleOpenMaiden(maiden.gid)}
                className="group flex flex-col justify-between rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-6 text-left transition-transform duration-200 hover:-translate-y-0.5 hover:border-[#CFC6B8] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent-cinnabar)]"
              >
                <div>
                  <div className="flex items-start justify-between gap-2">
                    <span className="font-mono-data text-xs text-[var(--text-muted)]">
                      0{maiden.order}. {maiden.gid}
                    </span>
                    <OrnamentalCrest motif={maiden.motif} color={maiden.accentHex} size={46} />
                  </div>

                  <p className="mt-4 text-xs text-[var(--text-secondary)]">
                    {maiden.vice} → {maiden.virtue}
                    {isFav && ' · 관심 등록'}
                  </p>
                  <h3 className="mt-1 font-serif-display text-xl font-bold text-[var(--text-primary)] group-hover:text-[var(--accent-cinnabar)]">
                    {maiden.nameKo}
                    <span className="ml-2 text-base font-normal text-[var(--text-muted)]">
                      {maiden.nameZh}
                    </span>
                  </h3>
                  <p className="mt-2 text-xs leading-relaxed text-[var(--text-secondary)]">
                    {node?.properties.desc ?? maiden.archetype}
                  </p>
                </div>

                <p className="mt-5 border-t border-[var(--border-hairline)] pt-3 text-xs text-[var(--text-muted)]">
                  칠극(T001) 소속 · 확인 필요
                </p>
              </button>
            );
          })}

          {/* Summary Companion Card balancing the 4x2 grid */}
          <div className="flex flex-col justify-between rounded-xl border border-[var(--border-hairline)] bg-[#F3EFE8] p-6">
            <div>
              <p className="font-mono-data text-xs text-[var(--text-muted)]">C008 · 개념</p>
              <h3 className="mt-3 font-serif-display text-xl font-bold text-[var(--text-primary)]">
                칠덕 (七德)
              </h3>
              <p className="mt-2 text-xs leading-relaxed text-[var(--text-secondary)]">
                일곱 죄종을 이기는 겸손·관대·절제·온유·단정·청정·근면의 윤리 체계입니다. 본문
                칠극(T001)과 USES_CONCEPT 관계로 직접 이어집니다.
              </p>
            </div>
            <button
              type="button"
              onClick={() => handleOpenMaiden('C008')}
              className="mt-5 w-fit whitespace-nowrap text-xs font-medium text-[var(--accent-cinnabar)] underline-offset-4 hover:underline"
            >
              칠덕 노드 살펴보기
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
