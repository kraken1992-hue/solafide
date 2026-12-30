import {
  GraphEdge,
  GraphNode,
  GraphPreset,
  NodeLabel,
  NodePosition,
  VerificationStatus,
} from '../types/ontology';

interface RawExportEnvelope {
  data: string;
}

interface RawNodeRecord {
  type: 'node';
  id: string;
  labels: string[];
  properties: Record<string, unknown>;
}

interface RawRelationshipRecord {
  type: 'relationship';
  id: string;
  label: string;
  properties: Record<string, unknown>;
  start: RawNodeRecord;
  end: RawNodeRecord;
}

export interface ParsedSnapshot {
  nodes: GraphNode[];
  edges: GraphEdge[];
}

export interface NodeFilterOptions {
  query?: string;
  label?: NodeLabel | 'All';
  verified?: VerificationStatus | 'All';
  onlyFavorites?: boolean;
  favoriteGids?: string[];
}

export interface VerificationSummary {
  totalNodes: number;
  totalEdges: number;
  nodeCounts: Record<VerificationStatus, number>;
  edgeCounts: Record<VerificationStatus, number>;
  labelCounts: Record<NodeLabel, number>;
  isolatedGids: string[];
}

export interface NeighborEntry {
  edge: GraphEdge;
  node: GraphNode;
  direction: 'outgoing' | 'incoming';
}

const VALID_LABELS = new Set<NodeLabel>(['Person', 'Text', 'Concept', 'Place']);

function toVerificationStatus(value: unknown): VerificationStatus {
  if (value === '확인' || value === '부분 확인' || value === '확인 필요') {
    return value;
  }
  return '확인 필요';
}

function toNodeLabel(labels: string[], fallbackClass?: unknown): NodeLabel {
  const first = labels.find((l): l is NodeLabel => VALID_LABELS.has(l as NodeLabel));
  if (first) return first;
  if (typeof fallbackClass === 'string' && VALID_LABELS.has(fallbackClass as NodeLabel)) {
    return fallbackClass as NodeLabel;
  }
  return 'Text';
}

/**
 * Parses the double-serialized Neo4j NDJSON export format (`[{ "data": "..." }]`)
 * into typed GraphNode and GraphEdge arrays.
 */
export function parseNeo4jSnapshot(envelopes: RawExportEnvelope[]): ParsedSnapshot {
  const nodes: GraphNode[] = [];
  const edges: GraphEdge[] = [];

  for (const env of envelopes) {
    if (!env || typeof env.data !== 'string') continue;
    const lines = env.data
      .split('\n')
      .map((line) => line.trim())
      .filter(Boolean);

    for (const line of lines) {
      const record = JSON.parse(line) as RawNodeRecord | RawRelationshipRecord;
      if (record.type === 'node') {
        const props = record.properties;
        const label = toNodeLabel(record.labels, props.class);
        nodes.push({
          id: record.id,
          labels: record.labels.filter((l): l is NodeLabel => VALID_LABELS.has(l as NodeLabel)),
          label,
          properties: {
            gid: String(props.gid ?? record.id),
            name: String(props.name ?? ''),
            name_zh: props.name_zh ? String(props.name_zh) : undefined,
            class: label,
            desc: String(props.desc ?? ''),
            verified: toVerificationStatus(props.verified),
            role: props.role ? String(props.role) : undefined,
            lifespan: props.lifespan ? String(props.lifespan) : undefined,
            origin: props.origin ? String(props.origin) : undefined,
            type: props.type ? String(props.type) : undefined,
            date: props.date ? String(props.date) : undefined,
            note: props.note ? String(props.note) : undefined,
            signature: props.signature ? String(props.signature) : undefined,
            opening_excerpt: props.opening_excerpt ? String(props.opening_excerpt) : undefined,
            title_variants: props.title_variants ? String(props.title_variants) : undefined,
            tradition: props.tradition ? String(props.tradition) : undefined,
            category: props.category ? String(props.category) : undefined,
            kind: props.kind ? String(props.kind) : undefined,
          },
        });
      } else if (record.type === 'relationship') {
        const props = record.properties ?? {};
        edges.push({
          id: record.id,
          label: record.label,
          sourceId: record.start.id,
          targetId: record.end.id,
          sourceGid: String(record.start.properties?.gid ?? record.start.id),
          targetGid: String(record.end.properties?.gid ?? record.end.id),
          properties: {
            evidence: props.evidence !== undefined ? String(props.evidence) : '',
            verified: toVerificationStatus(props.verified),
            order: typeof props.order === 'number' ? props.order : undefined,
          },
        });
      }
    }
  }

  return { nodes, edges };
}

export function getVerificationSummary(
  nodes: GraphNode[],
  edges: GraphEdge[],
): VerificationSummary {
  const nodeCounts: Record<VerificationStatus, number> = {
    확인: 0,
    '부분 확인': 0,
    '확인 필요': 0,
  };
  const edgeCounts: Record<VerificationStatus, number> = {
    확인: 0,
    '부분 확인': 0,
    '확인 필요': 0,
  };
  const labelCounts: Record<NodeLabel, number> = {
    Person: 0,
    Text: 0,
    Concept: 0,
    Place: 0,
  };

  const connectedGids = new Set<string>();
  for (const edge of edges) {
    edgeCounts[edge.properties.verified ?? '확인 필요'] += 1;
    connectedGids.add(edge.sourceGid);
    connectedGids.add(edge.targetGid);
  }

  const isolatedGids: string[] = [];
  for (const node of nodes) {
    nodeCounts[node.properties.verified ?? '확인 필요'] += 1;
    labelCounts[node.label] += 1;
    if (!connectedGids.has(node.properties.gid)) {
      isolatedGids.push(node.properties.gid);
    }
  }

  return {
    totalNodes: nodes.length,
    totalEdges: edges.length,
    nodeCounts,
    edgeCounts,
    labelCounts,
    isolatedGids,
  };
}

export function filterNodes(nodes: GraphNode[], options: NodeFilterOptions): GraphNode[] {
  const query = (options.query ?? '').trim().toLowerCase();
  const label = options.label ?? 'All';
  const verified = options.verified ?? 'All';
  const favSet = new Set(options.favoriteGids ?? []);

  return nodes.filter((node) => {
    const p = node.properties;
    if (label !== 'All' && node.label !== label) return false;
    if (verified !== 'All' && (p.verified ?? '확인 필요') !== verified) return false;
    if (options.onlyFavorites && !favSet.has(p.gid)) return false;

    if (query) {
      const haystack = [
        p.gid,
        p.name,
        p.name_zh ?? '',
        p.role ?? '',
        p.origin ?? '',
        p.type ?? '',
        p.category ?? '',
        p.tradition ?? '',
        p.kind ?? '',
        p.desc,
        p.note ?? '',
        p.opening_excerpt ?? '',
      ]
        .join(' ')
        .toLowerCase();
      if (!haystack.includes(query)) return false;
    }

    return true;
  });
}

export function getNeighborhood(
  gid: string,
  nodes: GraphNode[],
  edges: GraphEdge[],
): NeighborEntry[] {
  const byGid = new Map(nodes.map((n) => [n.properties.gid, n]));
  const result: NeighborEntry[] = [];

  for (const edge of edges) {
    if (edge.sourceGid === gid) {
      const target = byGid.get(edge.targetGid);
      if (target) {
        result.push({ edge, node: target, direction: 'outgoing' });
      }
    } else if (edge.targetGid === gid) {
      const source = byGid.get(edge.sourceGid);
      if (source) {
        result.push({ edge, node: source, direction: 'incoming' });
      }
    }
  }

  return result;
}

export function getPresetSubgraph(
  nodes: GraphNode[],
  edges: GraphEdge[],
  preset: GraphPreset,
): ParsedSnapshot {
  if (preset === 'all') {
    return { nodes, edges };
  }

  let includedGids: Set<string>;

  if (preset === 'prefaces') {
    includedGids = new Set([
      'P001',
      'P002',
      'P003',
      'P004',
      'P005',
      'T001',
      'T002',
      'T003',
      'T004',
      'T005',
      'T006',
      'T014',
      'T015',
      'C005',
      'C006',
      'C007',
      'C008',
    ]);
  } else if (preset === 'chapters') {
    includedGids = new Set([
      'P001',
      'T001',
      'T006',
      'T007',
      'T008',
      'T009',
      'T010',
      'T011',
      'T012',
      'T013',
      'C008',
    ]);
  } else {
    includedGids = new Set([
      'P001',
      'P002',
      'P003',
      'P004',
      'P005',
      'L001',
      'L002',
      'L003',
      'T001',
      'T006',
    ]);
  }

  const subNodes = nodes.filter((n) => includedGids.has(n.properties.gid));
  const subEdges = edges.filter(
    (e) => includedGids.has(e.sourceGid) && includedGids.has(e.targetGid),
  );
  return { nodes: subNodes, edges: subEdges };
}

/**
 * Computes clean, deterministic, non-overlapping SVG coordinates for each graph preset.
 */
export function computeGraphLayout(
  nodes: GraphNode[],
  preset: GraphPreset,
  width: number,
  height: number,
): Record<string, NodePosition> {
  const cx = width / 2;
  const cy = height / 2;
  const positions: Record<string, NodePosition> = {};

  if (preset === 'chapters') {
    positions['T001'] = { x: cx, y: cy };
    const chapters = ['T007', 'T008', 'T009', 'T010', 'T011', 'T012', 'T013'];
    chapters.forEach((gid, idx) => {
      const angle = -Math.PI / 2 + (idx * 2 * Math.PI) / chapters.length;
      positions[gid] = {
        x: cx + Math.cos(angle) * (width * 0.25),
        y: cy + Math.sin(angle) * (height * 0.34),
      };
    });
    positions['P001'] = { x: width * 0.14, y: height * 0.28 };
    positions['T006'] = { x: width * 0.86, y: height * 0.32 };
    positions['C008'] = { x: width * 0.86, y: height * 0.7 };
    return ensurePositions(nodes, positions, cx, cy);
  }

  if (preset === 'geography') {
    const places: Record<string, NodePosition> = {
      L002: { x: width * 0.16, y: height * 0.5 },
      L003: { x: width * 0.48, y: height * 0.2 },
      L001: { x: width * 0.8, y: height * 0.5 },
    };
    const persons: Record<string, NodePosition> = {
      P001: { x: width * 0.34, y: height * 0.36 },
      P002: { x: width * 0.68, y: height * 0.3 },
      P004: { x: width * 0.68, y: height * 0.68 },
      P003: { x: width * 0.22, y: height * 0.8 },
      P005: { x: width * 0.38, y: height * 0.82 },
    };
    const texts: Record<string, NodePosition> = {
      T001: { x: width * 0.46, y: height * 0.54 },
      T006: { x: width * 0.54, y: height * 0.76 },
    };
    Object.assign(positions, places, persons, texts);
    return ensurePositions(nodes, positions, cx, cy);
  }

  if (preset === 'prefaces') {
    // 4 clean horizontal/radial columns: People -> Prefaces/Texts -> Core/Series -> Concepts/Classics
    const people = ['P001', 'P002', 'P003', 'P005', 'P004'];
    const prefaces = ['T002', 'T003', 'T004', 'T005'];
    const core = ['T001', 'T006'];
    const right = ['C005', 'C006', 'C007', 'C008', 'T014', 'T015'];

    people.forEach((gid, i) => {
      positions[gid] = {
        x: width * 0.14,
        y: height * (0.16 + i * 0.17),
      };
    });
    prefaces.forEach((gid, i) => {
      positions[gid] = {
        x: width * 0.37,
        y: height * (0.2 + i * 0.2),
      };
    });
    core.forEach((gid, i) => {
      positions[gid] = {
        x: width * 0.6,
        y: height * (0.36 + i * 0.3),
      };
    });
    right.forEach((gid, i) => {
      positions[gid] = {
        x: width * 0.84,
        y: height * (0.13 + i * 0.145),
      };
    });
    return ensurePositions(nodes, positions, cx, cy);
  }

  // 'all' — balanced multi-ring concentric constellation centered on T001 (칠극)
  positions['T001'] = { x: cx, y: cy };

  // Inner ring: 7 chapters (bottom-left arc) + core texts
  const chapters = ['T007', 'T008', 'T009', 'T010', 'T011', 'T012', 'T013'];
  chapters.forEach((gid, idx) => {
    const startAngle = Math.PI * 0.58;
    const endAngle = Math.PI * 1.42;
    const angle = startAngle + (idx / (chapters.length - 1)) * (endAngle - startAngle);
    positions[gid] = {
      x: cx + Math.cos(angle) * (width * 0.27),
      y: cy + Math.sin(angle) * (height * 0.34),
    };
  });

  // Top-right / Right inner arc: prefaces + anthology
  positions['T002'] = { x: cx + width * 0.16, y: cy - height * 0.2 };
  positions['T003'] = { x: cx + width * 0.2, y: cy - height * 0.03 };
  positions['T004'] = { x: cx + width * 0.16, y: cy + height * 0.15 };
  positions['T006'] = { x: cx + width * 0.03, y: cy + height * 0.26 };
  positions['T005'] = { x: cx + width * 0.17, y: cy + height * 0.32 };

  // Outer left / top: People + Places
  positions['P001'] = { x: cx - width * 0.12, y: cy - height * 0.32 };
  positions['L002'] = { x: cx - width * 0.31, y: cy - height * 0.37 };
  positions['L003'] = { x: cx - width * 0.22, y: cy - height * 0.42 };

  positions['P002'] = { x: cx + width * 0.34, y: cy - height * 0.24 };
  positions['P003'] = { x: cx + width * 0.36, y: cy - height * 0.06 };
  positions['P005'] = { x: cx + width * 0.36, y: cy + height * 0.14 };
  positions['P004'] = { x: cx + width * 0.32, y: cy + height * 0.33 };
  positions['L001'] = { x: cx + width * 0.44, y: cy + height * 0.04 };

  // Classics & Concepts along top / bottom-center
  positions['T014'] = { x: cx + width * 0.24, y: cy - height * 0.39 };
  positions['T015'] = { x: cx + width * 0.01, y: cy - height * 0.26 };
  positions['C008'] = { x: cx - width * 0.09, y: cy - height * 0.17 };
  positions['C005'] = { x: cx + width * 0.28, y: cy + height * 0.04 };
  positions['C006'] = { x: cx + width * 0.43, y: cy - height * 0.16 };
  positions['C007'] = { x: cx + width * 0.43, y: cy + height * 0.27 };

  return ensurePositions(nodes, positions, cx, cy);
}

function ensurePositions(
  nodes: GraphNode[],
  positions: Record<string, NodePosition>,
  cx: number,
  cy: number,
): Record<string, NodePosition> {
  const missing = nodes.filter((n) => !positions[n.properties.gid]);
  missing.forEach((node, idx) => {
    const angle = (idx * 2 * Math.PI) / Math.max(missing.length, 1);
    positions[node.properties.gid] = {
      x: cx + Math.cos(angle) * 180,
      y: cy + Math.sin(angle) * 140,
    };
  });
  return positions;
}

export function buildSafeCypherQuery(mode: 'authors' | 'prefaces' | 'chapters' | 'audit'): string {
  switch (mode) {
    case 'authors':
      return `MATCH (p:Person)-[:WROTE]->(t:Text)
WITH p.gid AS person_gid, t.gid AS text_gid, collect(DISTINCT t.name) AS titles
RETURN person_gid, text_gid, titles
ORDER BY person_gid, text_gid;`;
    case 'prefaces':
      return `MATCH (p:Person)-[:WROTE]->(s:Text)-[:ABOUT]->(book:Text {gid:'T001'})
OPTIONAL MATCH (s)-[st:TAKES_STANCE]->(c:Concept)
OPTIONAL MATCH (s)-[ct:CITES]->(cl:Text)
RETURN p.name AS 저자, s.name AS 서문, c.name AS 태도, st.evidence AS 근거, cl.name AS 인용경전
ORDER BY s.gid;`;
    case 'chapters':
      return `MATCH (ch:Text)-[r:PART_OF]->(book:Text {gid:'T001'})
RETURN r.order AS 편차, ch.gid AS gid, ch.name AS 편목, ch.name_zh AS 한자명, ch.desc AS 설명
ORDER BY r.order ASC;`;
    case 'audit':
      return `MATCH (n)
WITH n.verified AS 검증상태, count(n) AS 노드수, collect(n.gid) AS GID목록
RETURN 검증상태, 노드수, GID목록
ORDER BY 노드수 DESC;`;
  }
}
