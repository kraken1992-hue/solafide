import test from 'node:test';
import assert from 'node:assert/strict';
import { CHILGEUK_GRAPH } from '../data/chilgeukSnapshot';
import {
  buildSafeCypherQuery,
  computeGraphLayout,
  filterNodes,
  getNeighborhood,
  getPresetSubgraph,
  getVerificationSummary,
} from './knowledgeGraph';

test('parses exact 27 nodes and 28 relationships from Chilgeuk snapshot', () => {
  assert.equal(CHILGEUK_GRAPH.nodes.length, 27);
  assert.equal(CHILGEUK_GRAPH.edges.length, 28);
});

test('computes accurate verification summary matching the actual JSON snapshot', () => {
  const summary = getVerificationSummary(CHILGEUK_GRAPH.nodes, CHILGEUK_GRAPH.edges);
  assert.equal(summary.nodeCounts['확인'], 5);
  assert.equal(summary.nodeCounts['부분 확인'], 1);
  assert.equal(summary.nodeCounts['확인 필요'], 21);
  assert.equal(summary.edgeCounts['확인'], 8);
  assert.equal(summary.edgeCounts['확인 필요'], 20);
  assert.equal(summary.labelCounts.Person, 5);
  assert.equal(summary.labelCounts.Text, 15);
  assert.equal(summary.labelCounts.Concept, 4);
  assert.equal(summary.labelCounts.Place, 3);
  assert.deepEqual(summary.isolatedGids, ['C007']);
});

test('filters nodes by class, verification, query, and favorites', () => {
  const people = filterNodes(CHILGEUK_GRAPH.nodes, { label: 'Person' });
  assert.equal(people.length, 5);

  const partial = filterNodes(CHILGEUK_GRAPH.nodes, { verified: '부분 확인' });
  assert.equal(partial.length, 1);
  assert.equal(partial[0].properties.gid, 'T002');

  const search = filterNodes(CHILGEUK_GRAPH.nodes, { query: '복오' });
  assert.equal(search.length, 1);
  assert.equal(search[0].properties.gid, 'T007');

  const favs = filterNodes(CHILGEUK_GRAPH.nodes, {
    onlyFavorites: true,
    favoriteGids: ['P001', 'P004'],
  });
  assert.equal(favs.length, 2);
});

test('retrieves directed neighborhood for T001 and P002', () => {
  const p002Neighbors = getNeighborhood('P002', CHILGEUK_GRAPH.nodes, CHILGEUK_GRAPH.edges);
  const gids = p002Neighbors.map((entry) => entry.node.properties.gid).sort();
  assert.deepEqual(gids, ['L001', 'T002']);

  const t001Neighbors = getNeighborhood('T001', CHILGEUK_GRAPH.nodes, CHILGEUK_GRAPH.edges);
  const chapterCount = t001Neighbors.filter((n) => n.edge.label === 'PART_OF').length;
  assert.equal(chapterCount, 7);
});

test('generates finite coordinates for all preset layouts', () => {
  const presets = ['all', 'prefaces', 'chapters', 'geography'] as const;
  for (const preset of presets) {
    const sub = getPresetSubgraph(CHILGEUK_GRAPH.nodes, CHILGEUK_GRAPH.edges, preset);
    assert.ok(sub.nodes.length > 0);
    const positions = computeGraphLayout(sub.nodes, preset, 960, 560);
    for (const node of sub.nodes) {
      const pos = positions[node.properties.gid];
      assert.ok(pos, `missing position for ${node.properties.gid} in ${preset}`);
      assert.ok(Number.isFinite(pos.x) && Number.isFinite(pos.y));
      assert.ok(pos.x >= 0 && pos.x <= 960);
      assert.ok(pos.y >= 0 && pos.y <= 560);
    }
  }
});

test('builds 42N44-safe Cypher query using WITH alias ordering', () => {
  const q = buildSafeCypherQuery('authors');
  assert.match(q, /WITH p\.gid AS person_gid/);
  assert.match(q, /ORDER BY person_gid, text_gid;/);
});
