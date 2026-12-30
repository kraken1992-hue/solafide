import { useEffect, useMemo, useState } from 'react';
import { Heart } from 'lucide-react';
import { ArchiveAndAudit } from './components/ArchiveAndAudit';
import { CharacterModal } from './components/CharacterModal';
import { Header } from './components/Header';
import { KnowledgeGraphExplorer } from './components/KnowledgeGraphExplorer';
import { VirtuesShowcase } from './components/VirtuesShowcase';
import {
  CHARACTER_PERSONAS,
  CHILGEUK_GRAPH,
  HERO_KEYART_URL,
  SEVEN_MAIDENS,
} from './data/chilgeukSnapshot';
import { GraphNode } from './types/ontology';
import { getVerificationSummary } from './utils/knowledgeGraph';

const FAVORITES_KEY = 'chilgeuk_anime_favorites_v1';

export default function App() {
  const { nodes, edges } = CHILGEUK_GRAPH;
  const summary = useMemo(() => getVerificationSummary(nodes, edges), [nodes, edges]);

  const [selectedNode, setSelectedNode] = useState<GraphNode | null>(null);
  const [showFavoritesOnly, setShowFavoritesOnly] = useState(false);
  const [heroImgFailed, setHeroImgFailed] = useState(false);
  const [failedPortraits, setFailedPortraits] = useState<Record<string, boolean>>({});
  const [favoriteGids, setFavoriteGids] = useState<string[]>(() => {
    try {
      const saved = window.localStorage.getItem(FAVORITES_KEY);
      if (!saved) return [];
      const parsed = JSON.parse(saved);
      return Array.isArray(parsed) ? parsed.filter((x): x is string => typeof x === 'string') : [];
    } catch {
      return [];
    }
  });

  useEffect(() => {
    try {
      window.localStorage.setItem(FAVORITES_KEY, JSON.stringify(favoriteGids));
    } catch {
      // ignore storage quota errors
    }
  }, [favoriteGids]);

  const personNodes = useMemo(
    () => nodes.filter((n) => n.label === 'Person'),
    [nodes],
  );

  const displayedPersons = useMemo(
    () =>
      showFavoritesOnly
        ? personNodes.filter((n) => favoriteGids.includes(n.properties.gid))
        : personNodes,
    [personNodes, showFavoritesOnly, favoriteGids],
  );

  const toggleFavorite = (gid: string) => {
    setFavoriteGids((prev) =>
      prev.includes(gid) ? prev.filter((id) => id !== gid) : [...prev, gid],
    );
  };

  const scrollToSection = (id: string) => {
    const el = document.getElementById(id);
    if (el) el.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <div id="top" className="min-h-screen bg-[var(--bg-canvas)] text-[var(--text-primary)]">
      <Header onJumpAudit={() => scrollToSection('audit')} />

      <main>
        {/* Split-Screen Editorial Hero */}
        <section className="mx-auto max-w-[1200px] px-6 pt-12 pb-16 md:pt-16 md:pb-20">
          <div className="grid grid-cols-1 items-stretch gap-10 lg:grid-cols-[0.95fr_1.05fr]">
            <div className="flex flex-col justify-center py-2">
              <p className="text-xs font-medium text-[var(--accent-cinnabar)]">
                명말 서학 수양서 『칠극(七克, 1614)』 · 미소녀 지식그래프
              </p>
              <h1 className="mt-4 font-serif-display text-balance text-4xl font-bold leading-[1.22] tracking-tight text-[var(--text-primary)] md:text-[2.75rem]">
                고전의 인연을 소녀들의 이야기로 엮어낸 아카이브
              </h1>
              <p className="mt-5 max-w-xl text-[15px] leading-relaxed text-[var(--text-secondary)]">
                예수회 선교사 판토하와 양정균·정이위·이지조·조우변, 그리고 일곱 극복 편목과
                인용 경전을 일본 애니메이션 일러스트와 실제 Neo4j 관계망(27노드·28관계)으로
                재해석했습니다.
              </p>

              <div className="mt-8 flex flex-wrap items-center gap-4">
                <a
                  href="#characters"
                  className="inline-flex items-center justify-center rounded-md bg-[var(--accent-cinnabar)] px-6 py-3 text-sm font-medium whitespace-nowrap text-white transition-colors hover:bg-[var(--accent-cinnabar-dark)]"
                >
                  인물 도감 보기
                </a>
                <a
                  href="#graph"
                  className="inline-flex items-center justify-center rounded-md border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-6 py-3 text-sm font-medium whitespace-nowrap text-[var(--text-primary)] transition-colors hover:bg-[var(--bg-subtle)]"
                >
                  관계 그래프 열기
                </a>
              </div>
            </div>

            {/* Hero Key Art */}
            <div className="relative overflow-hidden rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-subtle)]">
              {!heroImgFailed ? (
                <img
                  src={HERO_KEYART_URL}
                  alt="칠극(七克) 서학 도서관과 빛나는 고서를 든 소녀 키비주얼 일러스트"
                  referrerPolicy="no-referrer"
                  onError={() => setHeroImgFailed(true)}
                  className="h-full min-h-[280px] w-full object-cover object-center lg:min-h-[380px]"
                />
              ) : (
                <div className="flex min-h-[320px] h-full flex-col items-center justify-center bg-[#F3EFE8] p-10 text-center">
                  <p className="font-serif-display text-4xl font-bold text-[var(--accent-cinnabar)]">
                    七克少女錄
                  </p>
                  <p className="mt-2 text-sm text-[var(--text-secondary)]">
                    판토하의 『칠극』 지식그래프 캐릭터 아카이브
                  </p>
                </div>
              )}
              <div className="pointer-events-none absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/85 via-black/45 to-transparent px-5 pt-10 pb-4">
                <p className="text-xs font-medium text-white">
                  『칠극』 본문(T001) · 1614년 초간 · 1629년 『천학초함』 리편 수록
                </p>
              </div>
            </div>
          </div>

          {/* 4-Column Summary Strip directly below hero split */}
          <div className="mt-10 grid grid-cols-2 gap-6 border-y border-[var(--border-hairline)] py-6 md:grid-cols-4">
            <div>
              <p className="font-mono-data text-2xl font-medium text-[var(--text-primary)]">
                {summary.totalNodes}개
              </p>
              <p className="mt-1 text-xs text-[var(--text-secondary)]">
                전체 노드 (인물·문헌·개념·장소)
              </p>
            </div>
            <div>
              <p className="font-mono-data text-2xl font-medium text-[var(--text-primary)]">
                {summary.totalEdges}건
              </p>
              <p className="mt-1 text-xs text-[var(--text-secondary)]">
                실데이터 관계 간선
              </p>
            </div>
            <div>
              <p className="font-mono-data text-2xl font-medium text-[var(--text-primary)]">
                {summary.labelCounts.Person}명
              </p>
              <p className="mt-1 text-xs text-[var(--text-secondary)]">
                일러스트 수록 주요 인물
              </p>
            </div>
            <div>
              <p className="font-mono-data text-2xl font-medium text-[var(--text-primary)]">
                {SEVEN_MAIDENS.length}편
              </p>
              <p className="mt-1 text-xs text-[var(--text-secondary)]">
                극복의 편목 소녀들 (T007–T013)
              </p>
            </div>
          </div>
        </section>

        {/* Main Anime Character Gallery */}
        <section id="characters" className="mx-auto max-w-[1200px] px-6 pb-20">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <p className="text-xs font-medium text-[var(--accent-cinnabar)]">
                주요 등장인물 · P001 – P005
              </p>
              <h2 className="mt-2 font-serif-display text-3xl font-bold tracking-tight text-[var(--text-primary)] md:text-4xl">
                서학을 이은 다섯 소녀
              </h2>
            </div>

            <div className="flex items-center gap-1 rounded-lg bg-[var(--bg-subtle)] p-1">
              <button
                type="button"
                onClick={() => setShowFavoritesOnly(false)}
                className={`shrink-0 whitespace-nowrap rounded-md px-3.5 py-1.5 text-xs font-medium transition-colors ${
                  !showFavoritesOnly
                    ? 'bg-[var(--bg-surface)] text-[var(--text-primary)] shadow-xs'
                    : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                }`}
              >
                전체 인물 ({personNodes.length})
              </button>
              <button
                type="button"
                onClick={() => setShowFavoritesOnly(true)}
                className={`shrink-0 whitespace-nowrap rounded-md px-3.5 py-1.5 text-xs font-medium transition-colors ${
                  showFavoritesOnly
                    ? 'bg-[var(--bg-surface)] text-[var(--text-primary)] shadow-xs'
                    : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                }`}
              >
                관심 인물 ({favoriteGids.length})
              </button>
            </div>
          </div>

          {displayedPersons.length === 0 ? (
            <div className="mt-8 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-6 py-16 text-center">
              <p className="text-sm text-[var(--text-secondary)]">
                아직 관심 등록한 인물이 없습니다. 캐릭터 카드를 눌러 하트를 눌러 보세요.
              </p>
              <button
                type="button"
                onClick={() => setShowFavoritesOnly(false)}
                className="mt-4 rounded-md bg-[var(--text-primary)] px-4 py-2 text-xs font-medium text-white hover:bg-[#3A3631]"
              >
                전체 인물 보기
              </button>
            </div>
          ) : (
            <div className="mt-8 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {displayedPersons.map((node, index) => {
                const p = node.properties;
                const persona = CHARACTER_PERSONAS[p.gid];
                const isFav = favoriteGids.includes(p.gid);
                const imgBroken = Boolean(failedPortraits[p.gid]);

                return (
                  <article
                    key={p.gid}
                    className={`group flex flex-col overflow-hidden rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] transition-transform duration-200 hover:-translate-y-0.5 hover:border-[#CFC6B8] ${
                      index === 0 && !showFavoritesOnly ? 'sm:col-span-2 lg:col-span-1' : ''
                    }`}
                  >
                    <button
                      type="button"
                      onClick={() => setSelectedNode(node)}
                      className="relative aspect-[3/4] w-full overflow-hidden bg-[var(--bg-subtle)] text-left focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-[var(--accent-cinnabar)]"
                      aria-label={`${p.name} 상세 프로필 열기`}
                    >
                      {persona?.imageUrl && !imgBroken ? (
                        <img
                          src={persona.imageUrl}
                          alt={`${p.name} (${p.name_zh ?? ''}) 애니메이션 미소녀 캐릭터 일러스트`}
                          referrerPolicy="no-referrer"
                          onError={() =>
                            setFailedPortraits((prev) => ({ ...prev, [p.gid]: true }))
                          }
                          className="h-full w-full object-cover object-top transition-transform duration-300 group-hover:scale-[1.03]"
                        />
                      ) : (
                        <div className="flex h-full w-full flex-col items-center justify-center p-6 text-center">
                          <p
                            className="font-serif-display text-3xl font-bold"
                            style={{ color: persona?.accentHex ?? '#C93B4B' }}
                          >
                            {p.name_zh ?? p.name}
                          </p>
                          <p className="mt-2 text-xs text-[var(--text-secondary)]">
                            {persona?.titleKo}
                          </p>
                        </div>
                      )}
                      <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/85 via-black/45 to-transparent px-5 pt-12 pb-4 text-white">
                        <p className="text-xs text-white/90">{persona?.titleKo}</p>
                        <h3 className="mt-0.5 font-serif-display text-2xl font-bold">
                          {p.name}
                          {p.name_zh && (
                            <span className="ml-2 text-sm font-normal text-white/85">
                              {p.name_zh}
                            </span>
                          )}
                        </h3>
                      </div>
                    </button>

                    <div className="flex flex-1 flex-col justify-between p-5">
                      <div>
                        <p className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-[var(--text-secondary)]">
                          <span className="font-mono-data text-[var(--text-primary)]">{p.gid}</span>
                          <span aria-hidden="true">·</span>
                          <span>{p.role}</span>
                          <span aria-hidden="true">·</span>
                          <span>{p.origin}</span>
                        </p>
                        <p className="mt-3 text-sm leading-relaxed text-[var(--text-secondary)]">
                          {persona?.quote}
                        </p>
                      </div>

                      <div className="mt-5 flex items-center justify-between border-t border-[var(--border-hairline)] pt-3.5 text-xs">
                        <button
                          type="button"
                          onClick={() => setSelectedNode(node)}
                          className="font-medium text-[var(--accent-cinnabar)] underline-offset-4 hover:underline"
                        >
                          프로필과 관계 보기
                        </button>
                        <button
                          type="button"
                          onClick={() => toggleFavorite(p.gid)}
                          aria-label={`${p.name} 관심 인물 ${isFav ? '해제' : '등록'}`}
                          className={`inline-flex items-center gap-1 rounded px-2 py-1 transition-colors ${
                            isFav
                              ? 'text-[var(--accent-cinnabar)]'
                              : 'text-[var(--text-muted)] hover:text-[var(--text-primary)]'
                          }`}
                        >
                          <Heart className={`h-3.5 w-3.5 ${isFav ? 'fill-current' : ''}`} />
                          <span>{isFav ? '등록됨' : '관심'}</span>
                        </button>
                      </div>
                    </div>
                  </article>
                );
              })}

              {/* 6th Card balancing the 3x2 grid cleanly: Core Text 『칠극』 Card */}
              {!showFavoritesOnly && (
                <article className="flex flex-col justify-between rounded-xl border border-[var(--border-hairline)] bg-[#F3EFE8] p-6">
                  <div>
                    <p className="font-mono-data text-xs text-[var(--text-muted)]">
                      T001 · 본문 · 1614 · 확인
                    </p>
                    <h3 className="mt-3 font-serif-display text-3xl font-bold text-[var(--text-primary)]">
                      칠극 (七克)
                    </h3>
                    <p className="mt-3 text-sm leading-relaxed text-[var(--text-secondary)]">
                      일곱 가지 죄종을 극복하고 덕을 세우는 서학 수양서입니다. 모든 인물의 서문,
                      편목 7소녀, 인용 경전 『맹자』, 그리고 『천학초함』 수록 관계가 이 한 권의
                      허브에서 만나게 됩니다.
                    </p>
                  </div>

                  <div className="mt-8 space-y-2 border-t border-[#DED7CB] pt-4 text-xs">
                    <p className="text-[var(--text-secondary)]">
                      연결 중심성 최상위 · 직접 연결 14건 (본문 기준)
                    </p>
                    <div className="flex items-center gap-4 pt-1">
                      <button
                        type="button"
                        onClick={() => {
                          const t001 = nodes.find((n) => n.properties.gid === 'T001');
                          if (t001) setSelectedNode(t001);
                        }}
                        className="font-medium text-[var(--accent-cinnabar)] underline-offset-4 hover:underline"
                      >
                        본문 노드 열기
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          const t006 = nodes.find((n) => n.properties.gid === 'T006');
                          if (t006) setSelectedNode(t006);
                        }}
                        className="font-medium text-[var(--text-primary)] underline-offset-4 hover:underline"
                      >
                        천학초함 (T006)
                      </button>
                    </div>
                  </div>
                </article>
              )}
            </div>
          )}
        </section>

        {/* Seven Overcoming Maidens */}
        <VirtuesShowcase
          nodes={nodes}
          favoriteGids={favoriteGids}
          onSelectNode={setSelectedNode}
        />

        {/* Interactive Knowledge Graph Explorer */}
        <KnowledgeGraphExplorer
          nodes={nodes}
          edges={edges}
          onOpenModal={setSelectedNode}
        />

        {/* Live Verification Audit & Workshop Library */}
        <ArchiveAndAudit
          nodes={nodes}
          summary={summary}
          onSelectNode={setSelectedNode}
        />
      </main>

      <footer className="border-t border-[var(--border-hairline)] bg-[var(--bg-canvas)] py-10">
        <div className="mx-auto flex max-w-[1200px] flex-col items-start justify-between gap-4 px-6 text-xs text-[var(--text-muted)] sm:flex-row sm:items-center">
          <p>
            칠극소녀록 — 『칠극(七克)』 지식그래프 스냅샷(27노드 · 28관계) 및 학부생 온톨로지 실습
            기획안 기반 아카이브
          </p>
          <div className="flex items-center gap-5">
            <a href="#characters" className="hover:text-[var(--text-primary)]">
              인물 도감
            </a>
            <a href="#virtues" className="hover:text-[var(--text-primary)]">
              편목 7소녀
            </a>
            <a href="#graph" className="hover:text-[var(--text-primary)]">
              관계 그래프
            </a>
            <a href="#audit" className="hover:text-[var(--text-primary)]">
              검증 현황
            </a>
          </div>
        </div>
      </footer>

      <CharacterModal
        node={selectedNode}
        allNodes={nodes}
        allEdges={edges}
        isFavorite={selectedNode ? favoriteGids.includes(selectedNode.properties.gid) : false}
        onToggleFavorite={toggleFavorite}
        onSelectNode={setSelectedNode}
        onClose={() => setSelectedNode(null)}
      />
    </div>
  );
}
