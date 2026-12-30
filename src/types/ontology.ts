export type NodeLabel = 'Person' | 'Text' | 'Concept' | 'Place';

export type VerificationStatus = '확인' | '부분 확인' | '확인 필요';

export type GraphPreset = 'all' | 'prefaces' | 'chapters' | 'geography';

export interface GraphNodeProperties {
  gid: string;
  name: string;
  name_zh?: string;
  class: NodeLabel;
  desc: string;
  verified?: VerificationStatus;
  // Person properties
  role?: string;
  lifespan?: string;
  origin?: string;
  // Text properties
  type?: string;
  date?: string;
  note?: string;
  signature?: string;
  opening_excerpt?: string;
  title_variants?: string;
  // Concept properties
  tradition?: string;
  category?: string;
  // Place properties
  kind?: string;
}

export interface GraphNode {
  id: string;
  labels: NodeLabel[];
  label: NodeLabel;
  properties: GraphNodeProperties;
}

export interface GraphEdge {
  id: string;
  label: string;
  sourceId: string;
  targetId: string;
  sourceGid: string;
  targetGid: string;
  properties: {
    evidence?: string;
    verified?: VerificationStatus;
    order?: number;
  };
}

export interface CharacterPersona {
  gid: string;
  titleKo: string;
  archetype: string;
  quote: string;
  accentHex: string;
  imageUrl?: string;
  motif: 'astrolabe' | 'plum' | 'spectacles' | 'scroll' | 'chrysanthemum';
  chapterOrder?: number;
  viceOvercome?: string;
  virtueName?: string;
}

export interface MaidenTheme {
  gid: string;
  order: number;
  nameKo: string;
  nameZh: string;
  vice: string;
  virtue: string;
  quote: string;
  archetype: string;
  accentHex: string;
  softBgHex: string;
  motif: 'crown' | 'mirror' | 'coin' | 'flame' | 'tea' | 'lotus' | 'wing';
}

export interface StudentOntologyProject {
  id: string;
  student: string;
  department: string;
  title: string;
  summary: string;
  classes: string[];
  keyQuestion: string;
  scale: string;
  accentHex: string;
}

export interface NodePosition {
  x: number;
  y: number;
}
