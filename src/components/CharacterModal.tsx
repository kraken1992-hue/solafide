import { useEffect, useState } from 'react';
import { ArrowLeft, ArrowRight, Heart, X } from 'lucide-react';
import {
  CHARACTER_PERSONAS,
  EDGE_LABEL_KO,
  LABEL_KO,
  SEVEN_MAIDENS,
} from '../data/chilgeukSnapshot';
import { GraphEdge, GraphNode } from '../types/ontology';
import { getNeighborhood } from '../utils/knowledgeGraph';
import { OrnamentalCrest } from './OrnamentalCrest';

interface CharacterModalProps {
  node: GraphNode | null;
  allNodes: GraphNode[];
  allEdges: GraphEdge[];
  isFavorite: boolean;
  onToggleFavorite: (gid: string) => void;
  onSelectNode: (node: GraphNode) => void;
  onClose: () => void;
}

export function CharacterModal({
  node,
  allNodes,
  allEdges,
  isFavorite,
  onToggleFavorite,
  onSelectNode,
  onClose,
}: CharacterModalProps) {
  const [imgFailed, setImgFailed] = useState(false);

  useEffect(() => {
    setImgFailed(false);
  }, [node?.properties.gid]);

  useEffect(() => {
    if (!node) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [node, onClose]);

  if (!node) return null;

  const p = node.properties;
  const persona = CHARACTER_PERSONAS[p.gid];
  const maiden = SEVEN_MAIDENS.find((m) => m.gid === p.gid);
  const neighbors = getNeighborhood(p.gid, allNodes, allEdges);

  const accent = persona?.accentHex ?? maiden?.accentHex ?? '#C93B4B';
  const crestMotif = maiden
    ? maiden.motif
    : node.label === 'Concept'
      ? 'concept'
      : node.label === 'Place'
        ? 'place'
        : p.type === '서문' || p.type === '제사'
          ? 'scroll'
          : 'book';

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#1F1D1A]/60 p-4 backdrop-blur-[2px] md:p-6"
      role="dialog"
      aria-modal="true"
      aria-labelledby="modal-node-title"
      onClick={onClose}
    >
      <div
        className="relative grid max-h-[90vh] w-full max-w-[960px] grid-cols-1 overflow-y-auto rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] md:grid-cols-[340px_1fr]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Left Visual Column */}
        <div
          className="relative flex flex-col justify-between overflow-hidden border-b border-[var(--border-hairline)] md:border-r md:border-b-0"
          style={{ backgroundColor: maiden?.softBgHex ?? '#F3EFE8' }}
        >
          {persona?.imageUrl && !imgFailed ? (
            <img
              src={persona.imageUrl}
              alt={`${p.name} 애니메이션 캐릭터 일러스트`}
              referrerPolicy="no-referrer"
              onError={() => setImgFailed(true)}
              className="h-80 w-full object-cover object-top md:h-full md:min-h-[460px]"
            />
          ) : (
            <div className="flex min-h-[260px] flex-1 flex-col items-center justify-center gap-4 px-8 py-12 text-center">
              <OrnamentalCrest motif={crestMotif} color={accent} size={112} />
              <div className="space-y-1">
                {p.name_zh && (
                  <p
                    className="font-serif-display text-3xl font-bold tracking-wide"
                    style={{ color: accent }}
                  >
                    {p.name_zh}
                  </p>
                )}
                <p className="text-xs text-[var(--text-secondary)]">
                  {maiden ? maiden.archetype : `${LABEL_KO[node.label]} · ${p.type ?? p.kind ?? p.category ?? p.gid}`}
                </p>
              </div>
              {maiden && (
                <p className="mt-2 max-w-[240px] font-serif-display text-sm leading-relaxed text-[var(--text-primary)]">
                  “{maiden.quote}”
                </p>
              )}
            </div>
          )}

          {persona?.imageUrl && !imgFailed && (
            <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/75 via-black/35 to-transparent p-5 text-white">
              <p className="text-xs text-white/85">{persona.titleKo}</p>
              <p className="mt-1 font-serif-display text-lg font-bold">
                {p.name} {p.name_zh && <span className="text-sm font-normal text-white/80">({p.name_zh})</span>}
              </p>
            </div>
          )}
        </div>

        {/* Right Details Column */}
        <div className="flex flex-col p-6 md:p-8">
          <div className="flex items-start justify-between gap-4">
            <div className="min-w-0">
              <p className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-[var(--text-secondary)]">
                <span className="font-mono-data font-medium text-[var(--text-primary)]">{p.gid}</span>
                <span aria-hidden="true">·</span>
                <span>{LABEL_KO[node.label]}</span>
                {p.type && (
                  <>
                    <span aria-hidden="true">·</span>
                    <span>{p.type}</span>
                  </>
                )}
                <span aria-hidden="true">·</span>
                <span
                  className={
                    p.verified === '확인'
                      ? 'font-medium text-[#2F6A52]'
                      : p.verified === '부분 확인'
                        ? 'font-medium text-[#9B6D1F]'
                        : 'text-[#8C3B45]'
                  }
                >
                  {p.verified ?? '확인 필요'}
                </span>
              </p>
              <h2
                id="modal-node-title"
                className="mt-2 font-serif-display text-2xl font-bold text-[var(--text-primary)] md:text-3xl"
              >
                {p.name}
                {p.name_zh && (
                  <span className="ml-2 text-lg font-normal text-[var(--text-muted)]">
                    {p.name_zh}
                  </span>
                )}
              </h2>
            </div>

            <button
              type="button"
              onClick={onClose}
              aria-label="상세 창 닫기"
              className="flex h-10 w-10 shrink-0 items-center justify-center rounded-md border border-[var(--border-hairline)] text-[var(--text-secondary)] transition-colors hover:bg-[var(--bg-subtle)] hover:text-[var(--text-primary)]"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          {/* Character / Maiden Quote */}
          {(persona?.quote || maiden) && (
            <p className="mt-4 font-serif-display text-[15px] leading-relaxed text-[var(--text-primary)]">
              {persona ? persona.quote : `“${maiden?.quote}”`}
            </p>
          )}

          {/* Description & Metadata */}
          <div className="mt-5 border-t border-[var(--border-hairline)] pt-5">
            <dl className="grid grid-cols-1 gap-x-6 gap-y-3 text-sm sm:grid-cols-2">
              {p.role && (
                <div>
                  <dt className="text-xs text-[var(--text-muted)]">역할</dt>
                  <dd className="mt-0.5 font-medium text-[var(--text-primary)]">{p.role}</dd>
                </div>
              )}
              {p.lifespan && (
                <div>
                  <dt className="text-xs text-[var(--text-muted)]">생몰년</dt>
                  <dd className="font-mono-data mt-0.5 text-[var(--text-primary)]">{p.lifespan}</dd>
                </div>
              )}
              {p.origin && (
                <div>
                  <dt className="text-xs text-[var(--text-muted)]">출신지</dt>
                  <dd className="mt-0.5 text-[var(--text-primary)]">{p.origin}</dd>
                </div>
              )}
              {p.date && (
                <div>
                  <dt className="text-xs text-[var(--text-muted)]">작성/간행 연도</dt>
                  <dd className="font-mono-data mt-0.5 text-[var(--text-primary)]">{p.date}</dd>
                </div>
              )}
              {p.tradition && (
                <div>
                  <dt className="text-xs text-[var(--text-muted)]">사상 계통</dt>
                  <dd className="mt-0.5 text-[var(--text-primary)]">{p.tradition}</dd>
                </div>
              )}
              {p.category && (
                <div>
                  <dt className="text-xs text-[var(--text-muted)]">분류</dt>
                  <dd className="mt-0.5 text-[var(--text-primary)]">{p.category}</dd>
                </div>
              )}
              {p.kind && (
                <div>
                  <dt className="text-xs text-[var(--text-muted)]">장소 성격</dt>
                  <dd className="mt-0.5 text-[var(--text-primary)]">{p.kind}</dd>
                </div>
              )}
              {maiden && (
                <div>
                  <dt className="text-xs text-[var(--text-muted)]">극복 대상 / 대응 덕목</dt>
                  <dd className="mt-0.5 font-medium text-[var(--text-primary)]">
                    {maiden.vice} → {maiden.virtue}
                  </dd>
                </div>
              )}
            </dl>

            <p className="mt-4 text-sm leading-relaxed text-[var(--text-secondary)]">{p.desc}</p>

            {(p.opening_excerpt || p.signature || p.title_variants || p.note) && (
              <div className="mt-4 space-y-2 rounded-lg bg-[var(--bg-subtle)] p-4 text-xs leading-relaxed text-[var(--text-secondary)]">
                {p.opening_excerpt && (
                  <p>
                    <span className="font-medium text-[var(--text-primary)]">서두 발췌: </span>
                    <span className="font-serif-display">{p.opening_excerpt}</span>
                  </p>
                )}
                {p.signature && (
                  <p>
                    <span className="font-medium text-[var(--text-primary)]">낙관/서명: </span>
                    {p.signature}
                  </p>
                )}
                {p.title_variants && (
                  <p>
                    <span className="font-medium text-[var(--text-primary)]">이명/표기: </span>
                    {p.title_variants}
                  </p>
                )}
                {p.note && (
                  <p>
                    <span className="font-medium text-[#8C3B45]">검증 메모: </span>
                    {p.note}
                  </p>
                )}
              </div>
            )}
          </div>

          {/* Connected Relationships */}
          <div className="mt-6 border-t border-[var(--border-hairline)] pt-5">
            <h3 className="text-sm font-bold text-[var(--text-primary)]">
              연결된 관계 ({neighbors.length})
            </h3>
            {neighbors.length === 0 ? (
              <p className="mt-2 text-sm text-[var(--text-muted)]">
                현재 스냅샷에는 연결된 간선이 없는 고립 노드입니다. 후속 연구에서 대응 문헌을 보강할 수 있습니다.
              </p>
            ) : (
              <ul className="mt-3 divide-y divide-[var(--border-hairline)]">
                {neighbors.map(({ edge, node: target, direction }) => (
                  <li key={edge.id} className="flex items-center justify-between gap-3 py-2.5">
                    <div className="flex min-w-0 items-center gap-2 text-xs text-[var(--text-secondary)]">
                      {direction === 'outgoing' ? (
                        <ArrowRight className="h-3.5 w-3.5 shrink-0 text-[var(--accent-cinnabar)]" />
                      ) : (
                        <ArrowLeft className="h-3.5 w-3.5 shrink-0 text-[var(--accent-indigo)]" />
                      )}
                      <span className="font-mono-data text-[var(--text-primary)]">
                        {edge.label}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span>{EDGE_LABEL_KO[edge.label] ?? edge.label}</span>
                      {edge.properties.order !== undefined && (
                        <>
                          <span aria-hidden="true">·</span>
                          <span className="font-mono-data">제{edge.properties.order}편</span>
                        </>
                      )}
                      {edge.properties.evidence && (
                        <>
                          <span aria-hidden="true">·</span>
                          <span className="truncate text-[#9B6D1F]">{edge.properties.evidence}</span>
                        </>
                      )}
                    </div>
                    <button
                      type="button"
                      onClick={() => onSelectNode(target)}
                      className="shrink-0 whitespace-nowrap text-xs font-medium text-[var(--text-primary)] underline-offset-4 hover:text-[var(--accent-cinnabar)] hover:underline"
                    >
                      {target.properties.name} ({target.properties.gid})
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>

          {/* Actions */}
          <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-[var(--border-hairline)] pt-5">
            <button
              type="button"
              onClick={() => onToggleFavorite(p.gid)}
              className={`inline-flex items-center gap-2 rounded-md border px-4 py-2 text-xs font-medium whitespace-nowrap transition-colors ${
                isFavorite
                  ? 'border-[var(--accent-cinnabar)] bg-[#FDF2F3] text-[var(--accent-cinnabar)]'
                  : 'border-[var(--border-hairline)] text-[var(--text-primary)] hover:bg-[var(--bg-subtle)]'
              }`}
            >
              <Heart className={`h-3.5 w-3.5 ${isFavorite ? 'fill-current' : ''}`} />
              {isFavorite ? '관심 인물 해제' : '관심 인물 등록'}
            </button>

            <button
              type="button"
              onClick={onClose}
              className="rounded-md bg-[var(--text-primary)] px-5 py-2 text-xs font-medium whitespace-nowrap text-white transition-colors hover:bg-[#3A3631]"
            >
              닫기
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
