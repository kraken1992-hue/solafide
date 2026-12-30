import { useMemo, useState } from 'react';
import { Search } from 'lucide-react';
import {
  LABEL_KO,
  REFINEMENT_HIGHLIGHTS,
  STUDENT_PROJECTS,
} from '../data/chilgeukSnapshot';
import { GraphNode, NodeLabel, VerificationStatus } from '../types/ontology';
import { filterNodes, VerificationSummary } from '../utils/knowledgeGraph';

interface ArchiveAndAuditProps {
  nodes: GraphNode[];
  summary: VerificationSummary;
  onSelectNode: (node: GraphNode) => void;
}

export function ArchiveAndAudit({ nodes, summary, onSelectNode }: ArchiveAndAuditProps) {
  const [query, setQuery] = useState('');
  const [labelFilter, setLabelFilter] = useState<NodeLabel | 'All'>('All');
  const [verifiedFilter, setVerifiedFilter] = useState<VerificationStatus | 'All'>('All');

  const filteredNodes = useMemo(
    () =>
      filterNodes(nodes, {
        query,
        label: labelFilter,
        verified: verifiedFilter,
      }),
    [nodes, query, labelFilter, verifiedFilter],
  );

  const verifiedPct = Math.round((summary.nodeCounts['확인'] / summary.totalNodes) * 100);
  const partialPct = Math.round((summary.nodeCounts['부분 확인'] / summary.totalNodes) * 100);
  const pendingPct = 100 - verifiedPct - partialPct;

  return (
    <section
      id="archive"
      className="border-t border-[var(--border-hairline)] bg-[var(--bg-subtle)]/50 py-20"
    >
      <div className="mx-auto max-w-[1200px] px-6 space-y-20">
        {/* Audit Section */}
        <div id="audit">
          <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
            <div className="max-w-2xl">
              <p className="text-xs font-medium text-[var(--accent-cinnabar)]">
                데이터 정합성 · 전수 감사 대조표
              </p>
              <h2 className="mt-2 font-serif-display text-3xl font-bold tracking-tight text-[var(--text-primary)] md:text-4xl">
                검증 현황과 정제 기록
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-[var(--text-secondary)]">
                보고서 원문의 검증 분포를 실시간 집계로 표시합니다. 검색어와 클래스·검증 상태
                필터로 27개 노드를 바로 대조해 볼 수 있습니다.
              </p>
            </div>
          </div>

          {/* Live Verification Bar */}
          <div className="mt-8 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-6">
            <div className="grid grid-cols-1 gap-6 md:grid-cols-[1.2fr_1fr] md:items-center">
              <div>
                <p className="text-xs text-[var(--text-muted)]">전체 노드 검증 분포 (총 {summary.totalNodes}개)</p>
                <div className="mt-3 flex h-3 w-full overflow-hidden rounded-full bg-[var(--bg-subtle)]">
                  <div
                    style={{ width: `${verifiedPct}%` }}
                    className="bg-[#3D7169]"
                    title={`확인 ${summary.nodeCounts['확인']}개`}
                  />
                  <div
                    style={{ width: `${partialPct}%` }}
                    className="bg-[#B8893A]"
                    title={`부분 확인 ${summary.nodeCounts['부분 확인']}개`}
                  />
                  <div
                    style={{ width: `${pendingPct}%` }}
                    className="bg-[#D4C7BD]"
                    title={`확인 필요 ${summary.nodeCounts['확인 필요']}개`}
                  />
                </div>
                <div className="mt-3 flex flex-wrap items-center gap-x-6 gap-y-1 text-xs text-[var(--text-secondary)]">
                  <span>
                    <strong className="font-mono-data text-[#2F6A52]">
                      {summary.nodeCounts['확인']}개
                    </strong>{' '}
                    확인 (관계 {summary.edgeCounts['확인']}건)
                  </span>
                  <span>
                    <strong className="font-mono-data text-[#9B6D1F]">
                      {summary.nodeCounts['부분 확인']}개
                    </strong>{' '}
                    부분 확인 (T002)
                  </span>
                  <span>
                    <strong className="font-mono-data text-[#625C53]">
                      {summary.nodeCounts['확인 필요']}개
                    </strong>{' '}
                    확인 필요 (관계 {summary.edgeCounts['확인 필요']}건)
                  </span>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-x-6 gap-y-3 border-t border-[var(--border-hairline)] pt-5 text-xs md:border-t-0 md:border-l md:pt-0 md:pl-6">
                {REFINEMENT_HIGHLIGHTS.map((item) => (
                  <div key={item.title}>
                    <p className="font-medium text-[var(--text-primary)]">{item.title}</p>
                    <p className="mt-1 leading-relaxed text-[var(--text-muted)]">{item.tag}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Search & Filter Toolbar */}
          <div className="mt-6 flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
            <div className="relative w-full md:max-w-sm">
              <Search
                className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[var(--text-muted)]"
                aria-hidden="true"
              />
              <label htmlFor="audit-search" className="sr-only">
                노드 검색
              </label>
              <input
                id="audit-search"
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="GID, 이름, 한자명, 설명 검색..."
                className="h-10 w-full rounded-md border border-[var(--border-hairline)] bg-[var(--bg-surface)] pr-4 pl-10 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:border-[var(--accent-cinnabar)] focus:outline-none"
              />
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <label htmlFor="audit-class-filter" className="sr-only">
                클래스 필터
              </label>
              <select
                id="audit-class-filter"
                value={labelFilter}
                onChange={(e) => setLabelFilter(e.target.value as NodeLabel | 'All')}
                className="h-10 rounded-md border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-3 text-xs font-medium text-[var(--text-primary)] focus:border-[var(--accent-cinnabar)] focus:outline-none"
              >
                <option value="All">모든 클래스 ({nodes.length})</option>
                <option value="Person">인물 ({summary.labelCounts.Person})</option>
                <option value="Text">문헌 ({summary.labelCounts.Text})</option>
                <option value="Concept">개념 ({summary.labelCounts.Concept})</option>
                <option value="Place">장소 ({summary.labelCounts.Place})</option>
              </select>

              <label htmlFor="audit-verified-filter" className="sr-only">
                검증 상태 필터
              </label>
              <select
                id="audit-verified-filter"
                value={verifiedFilter}
                onChange={(e) => setVerifiedFilter(e.target.value as VerificationStatus | 'All')}
                className="h-10 rounded-md border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-3 text-xs font-medium text-[var(--text-primary)] focus:border-[var(--accent-cinnabar)] focus:outline-none"
              >
                <option value="All">모든 검증 상태</option>
                <option value="확인">확인 ({summary.nodeCounts['확인']})</option>
                <option value="부분 확인">부분 확인 ({summary.nodeCounts['부분 확인']})</option>
                <option value="확인 필요">확인 필요 ({summary.nodeCounts['확인 필요']})</option>
              </select>
            </div>
          </div>

          {/* 27-Node Audit Table */}
          <div className="mt-4 overflow-hidden rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)]">
            <div className="overflow-x-auto">
              <table className="w-full min-w-[680px] border-collapse text-left text-sm">
                <thead>
                  <tr className="border-b border-[var(--border-hairline)] bg-[var(--bg-subtle)]/70 text-xs font-medium text-[var(--text-secondary)]">
                    <th className="px-4 py-3">GID</th>
                    <th className="px-4 py-3">클래스</th>
                    <th className="px-4 py-3">명칭 / 한자명</th>
                    <th className="px-4 py-3">검증 상태</th>
                    <th className="px-4 py-3">설명 및 유의 사항</th>
                    <th className="px-4 py-3 text-right">상세</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--border-hairline)]">
                  {filteredNodes.length === 0 ? (
                    <tr>
                      <td
                        colSpan={6}
                        className="px-4 py-10 text-center text-sm text-[var(--text-muted)]"
                      >
                        조건에 일치하는 노드가 없습니다. 검색어나 필터를 초기화해 보세요.
                      </td>
                    </tr>
                  ) : (
                    filteredNodes.map((node) => {
                      const p = node.properties;
                      return (
                        <tr
                          key={p.gid}
                          className="transition-colors hover:bg-[var(--bg-subtle)]/40"
                        >
                          <td className="font-mono-data px-4 py-3 text-xs font-medium text-[var(--text-primary)]">
                            {p.gid}
                          </td>
                          <td className="px-4 py-3 text-xs text-[var(--text-secondary)]">
                            {LABEL_KO[node.label]}
                            {p.type ? ` · ${p.type}` : p.kind ? ` · ${p.kind}` : ''}
                          </td>
                          <td className="px-4 py-3 font-medium text-[var(--text-primary)]">
                            {p.name}
                            {p.name_zh && (
                              <span className="ml-1.5 text-xs font-normal text-[var(--text-muted)]">
                                {p.name_zh}
                              </span>
                            )}
                          </td>
                          <td className="px-4 py-3 text-xs">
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
                          </td>
                          <td className="max-w-md px-4 py-3 text-xs leading-relaxed text-[var(--text-secondary)]">
                            {p.desc}
                          </td>
                          <td className="px-4 py-3 text-right">
                            <button
                              type="button"
                              onClick={() => onSelectNode(node)}
                              className="whitespace-nowrap text-xs font-medium text-[var(--accent-cinnabar)] underline-offset-4 hover:underline"
                            >
                              보기
                            </button>
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>

        {/* Companion Workshop Projects Library */}
        <div className="border-t border-[var(--border-hairline)] pt-16">
          <div className="max-w-2xl">
            <p className="text-xs font-medium text-[var(--accent-cinnabar)]">
              학부생 온톨로지 설계 실습 · 동아리 서고
            </p>
            <h2 className="mt-2 font-serif-display text-3xl font-bold tracking-tight text-[var(--text-primary)]">
              함께 기획된 9개의 지식그래프 세계
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-[var(--text-secondary)]">
              첨부된 실습 기획안에 수록된 다양한 학과의 온톨로지 프로젝트들입니다. 문학,
              애니메이션, 공연 산업, AI 생태계, 족보까지 저마다의 질문과 관계망을 담고 있습니다.
            </p>
          </div>

          <div className="mt-8 grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
            {STUDENT_PROJECTS.map((proj) => (
              <article
                key={proj.id}
                className="flex flex-col justify-between rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-6"
              >
                <div>
                  <p className="text-xs text-[var(--text-muted)]">
                    {proj.department} · {proj.student} · {proj.scale}
                  </p>
                  <h3 className="mt-2 font-serif-display text-lg font-bold text-[var(--text-primary)]">
                    {proj.title}
                  </h3>
                  <p className="mt-2 text-xs leading-relaxed text-[var(--text-secondary)]">
                    {proj.summary}
                  </p>
                </div>

                <div className="mt-5 border-t border-[var(--border-hairline)] pt-3 text-xs">
                  <p className="text-[var(--text-muted)]">핵심 질문</p>
                  <p className="mt-1 leading-relaxed text-[var(--text-primary)]">
                    {proj.keyQuestion}
                  </p>
                  <p className="mt-3 font-mono-data text-[11px] text-[var(--text-muted)]">
                    {proj.classes.join(' · ')}
                  </p>
                </div>
              </article>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
