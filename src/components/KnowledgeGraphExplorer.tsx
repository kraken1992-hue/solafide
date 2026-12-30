import { useMemo, useState } from 'react';
import { Check, Copy, Maximize2, Minus, Plus, RotateCcw } from 'lucide-react';
import {
  CHARACTER_PERSONAS,
  EDGE_LABEL_KO,
  LABEL_KO,
  SEVEN_MAIDENS,
} from '../data/chilgeukSnapshot';
import { GraphEdge, GraphNode, GraphPreset, NodeLabel } from '../types/ontology';
import {
  buildSafeCypherQuery,
  computeGraphLayout,
  getNeighborhood,
  getPresetSubgraph,
} from '../utils/knowledgeGraph';
import { OrnamentalCrest } from './OrnamentalCrest';

interface KnowledgeGraphExplorerProps {
  nodes: GraphNode[];
  edges: GraphEdge[];
  onOpenModal: (node: GraphNode) => void;
}

const NODE_COLORS: Record<NodeLabel, string> = {
  Person: '#C93B4B',
  Text: '#334D70',
  Concept: '#A97E35',
  Place: '#3D7169',
};

const PRESET_TABS: { id: GraphPreset; label: string }[] = [
  { id: 'all', label: '전체 27노드' },
  { id: 'prefaces', label: '서문·태도 연결망' },
  { id: 'chapters', label: '7편목 방사형' },
  { id: 'geography', label: '인물·출신지 지도' },
];

const CYPHER_MODES: { id: 'authors' | 'prefaces' | 'chapters' | 'audit'; label: string }[] = [
  { id: 'authors', label: '42N44 교정 저술 집계' },
  { id: 'prefaces', label: '서문·태도·인용 경로' },
  { id: 'chapters', label: '7편목 순서 조회' },
  { id: 'audit', label: '검증 상태별 집계' },
];

const CANVAS_W = 920;
const CANVAS_H = 540;

export function KnowledgeGraphExplorer({
  nodes,
  edges,
  onOpenModal,
}: KnowledgeGraphExplorerProps) {
  const [preset, setPreset] = useState<GraphPreset>('prefaces');
  const [selectedGid, setSelectedGid] = useState<string>('T001');
  const [zoom, setZoom] = useState<number>(1);
  const [cypherMode, setCypherMode] = useState<'authors' | 'prefaces' | 'chapters' | 'audit'>(
    'authors',
  );
  const [copied, setCopied] = useState(false);

  const subgraph = useMemo(
    () => getPresetSubgraph(nodes, edges, preset),
    [nodes, edges, preset],
  );

  const positions = useMemo(
    () => computeGraphLayout(subgraph.nodes, preset, CANVAS_W, CANVAS_H),
    [subgraph.nodes, preset],
  );

  const selectedNode = useMemo(() => {
    const inSub = subgraph.nodes.find((n) => n.properties.gid === selectedGid);
    return inSub ?? subgraph.nodes[0] ?? nodes[0];
  }, [subgraph.nodes, nodes, selectedGid]);

  const activeGid = selectedNode?.properties.gid ?? 'T001';

  const connectedSet = useMemo(() => {
    const set = new Set<string>([activeGid]);
    for (const edge of subgraph.edges) {
      if (edge.sourceGid === activeGid) set.add(edge.targetGid);
      if (edge.targetGid === activeGid) set.add(edge.sourceGid);
    }
    return set;
  }, [subgraph.edges, activeGid]);

  const selectedNeighbors = useMemo(
    () => getNeighborhood(activeGid, nodes, edges),
    [activeGid, nodes, edges],
  );

  const persona = CHARACTER_PERSONAS[activeGid];
  const maiden = SEVEN_MAIDENS.find((m) => m.gid === activeGid);
  const cypherText = buildSafeCypherQuery(cypherMode);

  const handleCopyCypher = async () => {
    try {
      await navigator.clipboard.writeText(cypherText);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      setCopied(false);
    }
  };

  const viewW = CANVAS_W / zoom;
  const viewH = CANVAS_H / zoom;
  const viewX = (CANVAS_W - viewW) / 2;
  const viewY = (CANVAS_H - viewH) / 2;

  return (
    <section id="graph" className="border-t border-[var(--border-hairline)] py-20">
      <div className="mx-auto max-w-[1200px] px-6">
        <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
          <div className="max-w-2xl">
            <p className="text-xs font-medium text-[var(--accent-cinnabar)]">
              인터랙티브 지식그래프 · Neo4j 스냅샷 실데이터
            </p>
            <h2 className="mt-2 font-serif-display text-3xl font-bold tracking-tight text-[var(--text-primary)] md:text-4xl">
              인물·문헌·개념·장소 관계망
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-[var(--text-secondary)]">
              첨부된 JSON 스냅샷의 27개 노드와 28개 관계를 그대로 시각화했습니다. 각 노드를
              선택하면 직접 연결된 관계와 원문 발췌, 검증 메모를 확인할 수 있습니다.
            </p>
          </div>

          <div
            className="flex flex-wrap items-center gap-1 rounded-lg bg-[var(--bg-subtle)] p-1"
            role="tablist"
            aria-label="그래프 보기 방식 선택"
          >
            {PRESET_TABS.map((tab) => {
              const active = preset === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => {
                    setPreset(tab.id);
                    setZoom(1);
                  }}
                  className={`shrink-0 whitespace-nowrap rounded-md px-3 py-1.5 text-xs font-medium transition-colors ${
                    active
                      ? 'bg-[var(--bg-surface)] text-[var(--text-primary)] shadow-xs'
                      : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Main Graph + Inspector Split */}
        <div className="mt-8 grid grid-cols-1 gap-6 lg:grid-cols-[1fr_320px]">
          <div className="flex flex-col overflow-hidden rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)]">
            {/* Toolbar */}
            <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[var(--border-hairline)] px-5 py-3 text-xs text-[var(--text-secondary)]">
              <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
                {(['Person', 'Text', 'Concept', 'Place'] as NodeLabel[]).map((lbl) => (
                  <span key={lbl} className="inline-flex items-center gap-1.5 whitespace-nowrap">
                    <svg width="10" height="10" aria-hidden="true">
                      <circle cx="5" cy="5" r="4.5" fill={NODE_COLORS[lbl]} />
                    </svg>
                    <span>
                      {LABEL_KO[lbl]} ({subgraph.nodes.filter((n) => n.label === lbl).length})
                    </span>
                  </span>
                ))}
              </div>

              <div className="flex items-center gap-1">
                <button
                  type="button"
                  aria-label="그래프 축소"
                  onClick={() => setZoom((z) => Math.max(0.8, Number((z - 0.15).toFixed(2))))}
                  className="flex h-8 w-8 items-center justify-center rounded-md border border-[var(--border-hairline)] text-[var(--text-primary)] hover:bg-[var(--bg-subtle)]"
                >
                  <Minus className="h-3.5 w-3.5" />
                </button>
                <span className="font-mono-data w-12 text-center text-xs text-[var(--text-primary)]">
                  {Math.round(zoom * 100)}%
                </span>
                <button
                  type="button"
                  aria-label="그래프 확대"
                  onClick={() => setZoom((z) => Math.min(1.6, Number((z + 0.15).toFixed(2))))}
                  className="flex h-8 w-8 items-center justify-center rounded-md border border-[var(--border-hairline)] text-[var(--text-primary)] hover:bg-[var(--bg-subtle)]"
                >
                  <Plus className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  aria-label="그래프 배율 초기화"
                  onClick={() => setZoom(1)}
                  className="ml-1 flex h-8 w-8 items-center justify-center rounded-md border border-[var(--border-hairline)] text-[var(--text-primary)] hover:bg-[var(--bg-subtle)]"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>

            {/* Interactive SVG Canvas */}
            <div className="relative bg-[#FCFBF8]" data-testid="knowledge-graph-canvas">
              <svg
                viewBox={`${viewX} ${viewY} ${viewW} ${viewH}`}
                className="block h-[420px] w-full md:h-[520px]"
                role="img"
                aria-label="칠극 지식그래프 관계망"
              >
                <defs>
                  <marker
                    id="arrow-active"
                    markerWidth="8"
                    markerHeight="8"
                    refX="18"
                    refY="3"
                    orient="auto"
                    markerUnits="strokeWidth"
                  >
                    <path d="M0,0 L0,6 L7,3 z" fill="#C93B4B" />
                  </marker>
                  <marker
                    id="arrow-muted"
                    markerWidth="7"
                    markerHeight="7"
                    refX="18"
                    refY="3"
                    orient="auto"
                    markerUnits="strokeWidth"
                  >
                    <path d="M0,0 L0,6 L6,3 z" fill="#BFB7AA" />
                  </marker>
                </defs>

                {/* Edges */}
                {subgraph.edges.map((edge) => {
                  const s = positions[edge.sourceGid];
                  const t = positions[edge.targetGid];
                  if (!s || !t) return null;
                  const isHighlighted =
                    edge.sourceGid === activeGid || edge.targetGid === activeGid;
                  const isArchEdge =
                    preset === 'prefaces' && edge.sourceGid === 'P001' && edge.targetGid === 'T001';
                  const ctrlX = (s.x + t.x) / 2 + (isArchEdge ? 16 : 0);
                  const ctrlY = (s.y + t.y) / 2 + (isArchEdge ? -76 : 0);

                  return isArchEdge ? (
                    <path
                      key={edge.id}
                      d={`M ${s.x} ${s.y} Q ${ctrlX} ${ctrlY} ${t.x} ${t.y}`}
                      fill="none"
                      stroke={isHighlighted ? '#C93B4B' : '#D5CEC2'}
                      strokeWidth={isHighlighted ? 2.1 : 1.15}
                      strokeOpacity={isHighlighted ? 0.95 : 0.7}
                      markerEnd={isHighlighted ? 'url(#arrow-active)' : 'url(#arrow-muted)'}
                    />
                  ) : (
                    <line
                      key={edge.id}
                      x1={s.x}
                      y1={s.y}
                      x2={t.x}
                      y2={t.y}
                      stroke={isHighlighted ? '#C93B4B' : '#D5CEC2'}
                      strokeWidth={isHighlighted ? 2 : 1.15}
                      strokeOpacity={isHighlighted ? 0.95 : 0.7}
                      markerEnd={isHighlighted ? 'url(#arrow-active)' : 'url(#arrow-muted)'}
                    />
                  );
                })}

                {/* Nodes */}
                {subgraph.nodes.map((node) => {
                  const pos = positions[node.properties.gid];
                  if (!pos) return null;
                  const gid = node.properties.gid;
                  const isSelected = gid === activeGid;
                  const isConnected = connectedSet.has(gid);
                  const color = NODE_COLORS[node.label];
                  const radius = isSelected ? 22 : node.properties.gid === 'T001' ? 20 : 15;
                  const isIsolated = gid === 'C007';

                  return (
                    <g
                      key={gid}
                      transform={`translate(${pos.x}, ${pos.y})`}
                      opacity={isConnected ? 1 : 0.28}
                      style={{ cursor: 'pointer' }}
                      role="button"
                      tabIndex={0}
                      aria-label={`${node.properties.name} (${gid}) 노드 선택`}
                      onClick={() => setSelectedGid(gid)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' || e.key === ' ') {
                          e.preventDefault();
                          setSelectedGid(gid);
                        }
                      }}
                    >
                      {isSelected && (
                        <circle
                          r={radius + 6}
                          fill="none"
                          stroke="#C93B4B"
                          strokeWidth="1.5"
                          strokeOpacity="0.45"
                        />
                      )}
                      <circle
                        r={radius}
                        fill="#FFFFFF"
                        stroke={color}
                        strokeWidth={isSelected ? 2.6 : 1.8}
                        strokeDasharray={isIsolated ? '3 2' : undefined}
                      />
                      <circle r={radius - 4.5} fill={color} fillOpacity={isSelected ? 0.16 : 0.08} />
                      <text
                        textAnchor="middle"
                        dominantBaseline="central"
                        fontSize="9"
                        fontWeight="600"
                        fill={color}
                        className="font-mono-data"
                      >
                        {gid}
                      </text>
                      <text
                        y={radius + 14}
                        textAnchor="middle"
                        fontSize="11.5"
                        fontWeight={isSelected ? '700' : '500'}
                        fill="#1F1D1A"
                      >
                        {node.properties.name}
                      </text>
                    </g>
                  );
                })}

                {/* Active Edge Labels rendered above edges & nodes for zero clipping */}
                {subgraph.edges.map((edge) => {
                  const isHighlighted =
                    edge.sourceGid === activeGid || edge.targetGid === activeGid;
                  if (!isHighlighted) return null;
                  const s = positions[edge.sourceGid];
                  const t = positions[edge.targetGid];
                  if (!s || !t) return null;
                  const isArchEdge =
                    preset === 'prefaces' && edge.sourceGid === 'P001' && edge.targetGid === 'T001';
                  const lx = isArchEdge
                    ? 0.25 * s.x + 0.5 * ((s.x + t.x) / 2 + 16) + 0.25 * t.x
                    : (s.x + t.x) / 2;
                  const ly = isArchEdge
                    ? 0.25 * s.y + 0.5 * ((s.y + t.y) / 2 - 76) + 0.25 * t.y
                    : (s.y + t.y) / 2;
                  const pillW = Math.max(52, edge.label.length * 6.4 + 14);

                  return (
                    <g
                      key={`lbl-${edge.id}`}
                      transform={`translate(${lx}, ${ly})`}
                      className="pointer-events-none"
                    >
                      <rect
                        x={-pillW / 2}
                        y="-9"
                        width={pillW}
                        height="18"
                        rx="4"
                        fill="#FFFFFF"
                        stroke="#E5DFD5"
                        strokeWidth="0.9"
                      />
                      <text
                        textAnchor="middle"
                        dominantBaseline="central"
                        fontSize="8.8"
                        fill="#4F4940"
                        className="font-mono-data"
                      >
                        {edge.label}
                      </text>
                    </g>
                  );
                })}
              </svg>
            </div>
          </div>

          {/* Right Node Inspector */}
          <aside className="flex flex-col rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-5">
            {selectedNode && (
              <>
                <div className="flex items-center gap-3.5 border-b border-[var(--border-hairline)] pb-4">
                  {persona?.imageUrl ? (
                    <img
                      src={persona.imageUrl}
                      alt={`${selectedNode.properties.name} 썸네일`}
                      referrerPolicy="no-referrer"
                      className="h-14 w-14 shrink-0 rounded-full border border-[var(--border-hairline)] object-cover object-top"
                    />
                  ) : (
                    <OrnamentalCrest
                      motif={
                        maiden
                          ? maiden.motif
                          : selectedNode.label === 'Concept'
                            ? 'concept'
                            : selectedNode.label === 'Place'
                              ? 'place'
                              : 'book'
                      }
                      color={NODE_COLORS[selectedNode.label]}
                      size={52}
                    />
                  )}

                  <div className="min-w-0">
                    <p className="font-mono-data text-xs text-[var(--text-muted)]">
                      {selectedNode.properties.gid} · {LABEL_KO[selectedNode.label]}
                    </p>
                    <h3 className="truncate font-serif-display text-xl font-bold text-[var(--text-primary)]">
                      {selectedNode.properties.name}
                    </h3>
                    <p className="text-xs text-[var(--text-secondary)]">
                      {selectedNode.properties.verified ?? '확인 필요'}
                      {selectedNode.properties.name_zh && ` · ${selectedNode.properties.name_zh}`}
                    </p>
                  </div>
                </div>

                <p className="mt-4 text-sm leading-relaxed text-[var(--text-secondary)]">
                  {selectedNode.properties.desc}
                </p>

                {selectedNode.properties.opening_excerpt && (
                  <p className="mt-3 rounded-lg bg-[var(--bg-subtle)] p-3 font-serif-display text-xs leading-relaxed text-[var(--text-primary)]">
                    서두: {selectedNode.properties.opening_excerpt}
                  </p>
                )}

                {selectedNode.properties.note && (
                  <p className="mt-3 text-xs leading-relaxed text-[#8C3B45]">
                    메모: {selectedNode.properties.note}
                  </p>
                )}

                <div className="mt-5 flex-1 border-t border-[var(--border-hairline)] pt-4">
                  <p className="text-xs font-medium text-[var(--text-muted)]">
                    연결 노드 ({selectedNeighbors.length})
                  </p>
                  {selectedNeighbors.length === 0 ? (
                    <p className="mt-2 text-xs leading-relaxed text-[var(--text-muted)]">
                      연결된 관계가 없는 고립 노드입니다. 반서학/경계 문헌 보강이 권장됩니다.
                    </p>
                  ) : (
                    <ul className="mt-2.5 max-h-[268px] space-y-1.5 overflow-y-auto pr-1">
                      {selectedNeighbors.map(({ edge, node: target, direction }) => (
                        <li key={edge.id}>
                          <button
                            type="button"
                            onClick={() => setSelectedGid(target.properties.gid)}
                            className="flex w-full items-center justify-between gap-2 rounded-md px-2.5 py-2 text-left text-xs transition-colors hover:bg-[var(--bg-subtle)]"
                          >
                            <span className="truncate font-medium text-[var(--text-primary)]">
                              {target.properties.name}
                            </span>
                            <span className="shrink-0 whitespace-nowrap font-mono-data text-[11px] text-[var(--text-muted)]">
                              {direction === 'outgoing' ? '→' : '←'}{' '}
                              {EDGE_LABEL_KO[edge.label] ?? edge.label}
                            </span>
                          </button>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>

                <button
                  type="button"
                  onClick={() => onOpenModal(selectedNode)}
                  className="mt-5 inline-flex w-full items-center justify-center gap-2 rounded-md bg-[var(--text-primary)] px-4 py-2.5 text-xs font-medium text-white transition-colors hover:bg-[#3A3631]"
                >
                  <Maximize2 className="h-3.5 w-3.5" />
                  상세 프로필 카드 열기
                </button>
              </>
            )}
          </aside>
        </div>

        {/* Cypher Query Snippet Bar */}
        <div className="mt-6 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-5 md:p-6">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
            <div>
              <p className="text-xs font-medium text-[var(--text-primary)]">
                Neo4j Cypher 질의 예시 (42N44 오류 교정 표준)
              </p>
              <div className="mt-2 flex flex-wrap items-center gap-1.5">
                {CYPHER_MODES.map((m) => (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() => {
                      setCypherMode(m.id);
                      setCopied(false);
                    }}
                    className={`shrink-0 whitespace-nowrap rounded-md px-3 py-1 text-xs font-medium transition-colors ${
                      cypherMode === m.id
                        ? 'bg-[var(--text-primary)] text-white'
                        : 'bg-[var(--bg-subtle)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                    }`}
                  >
                    {m.label}
                  </button>
                ))}
              </div>
            </div>

            <button
              type="button"
              onClick={handleCopyCypher}
              className="inline-flex w-fit shrink-0 items-center gap-1.5 rounded-md border border-[var(--border-hairline)] px-3.5 py-2 text-xs font-medium whitespace-nowrap text-[var(--text-primary)] transition-colors hover:bg-[var(--bg-subtle)]"
            >
              {copied ? (
                <>
                  <Check className="h-3.5 w-3.5 text-[#2F6A52]" />
                  복사됨
                </>
              ) : (
                <>
                  <Copy className="h-3.5 w-3.5" />
                  쿼리 복사
                </>
              )}
            </button>
          </div>
          <pre className="mt-4 overflow-x-auto rounded-lg bg-[#23211E] p-4 font-mono-data text-xs leading-relaxed text-[#F5EFE6]">
            <code>{cypherText}</code>
          </pre>
        </div>
      </div>
    </section>
  );
}
