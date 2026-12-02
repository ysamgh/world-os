import assert from 'node:assert/strict';
import testRunner from 'node:test';
import { SOLTOON_WORKSPACES } from '../src/config/soltoon-workspaces.ts';
import {
  getAllSoltoonPanelDataCoverage,
  getSoltoonPanelDataCoverage,
} from '../src/config/soltoon-panel-data-coverage.ts';

testRunner('every catalog panel receives an explicit fail-closed coverage classification', () => {
  const expectedPanelIds = new Set(SOLTOON_WORKSPACES.flatMap((workspace) => workspace.panelIds));
  const coverage = getAllSoltoonPanelDataCoverage();

  assert.equal(coverage.length, expectedPanelIds.size);
  assert.deepEqual(new Set(coverage.map((entry) => entry.panelId)), expectedPanelIds);
  for (const entry of coverage) {
    assert.ok(['traced', 'partial', 'not-traced'].includes(entry.status), entry.panelId);
    assert.ok(entry.notes.length > 0, entry.panelId);
    if (entry.status === 'not-traced') {
      assert.equal(entry.mode, 'unknown', entry.panelId);
      assert.deepEqual(entry.sourceIds, [], entry.panelId);
    }
  }
});

testRunner('World Cockpit critical panels retain evidence-backed classifications', () => {
  assert.equal(getSoltoonPanelDataCoverage('map').mode, 'composite-layers');
  assert.equal(getSoltoonPanelDataCoverage('insights').status, 'traced');
  assert.equal(getSoltoonPanelDataCoverage('live-news').mode, 'live-stream');
  assert.equal(getSoltoonPanelDataCoverage('strategic-risk').status, 'partial');
  assert.equal(getSoltoonPanelDataCoverage('cii').status, 'partial');
  assert.equal(getSoltoonPanelDataCoverage('politics').mode, 'category-news');
});

testRunner('unknown panel IDs fail closed without invented source IDs', () => {
  const result = getSoltoonPanelDataCoverage('made-up-panel');
  assert.equal(result.status, 'not-traced');
  assert.equal(result.mode, 'unknown');
  assert.deepEqual(result.sourceIds, []);
});
