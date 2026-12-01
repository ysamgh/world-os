import assert from 'node:assert/strict';
import testRunner from 'node:test';
import { getSoltoonWorkspace, SOLTOON_WORKSPACES } from '../src/config/soltoon-workspaces.ts';

testRunner('SOLTOON workspace catalog has stable unique identifiers', () => {
  const ids = SOLTOON_WORKSPACES.map((workspace) => workspace.id);
  assert.equal(new Set(ids).size, ids.length);
  assert.equal(ids.length, 9);
});

testRunner('every workspace maps to at least one existing panel identifier', () => {
  for (const workspace of SOLTOON_WORKSPACES) {
    assert.ok(workspace.panelIds.length > 0, workspace.id);
    assert.equal(new Set(workspace.panelIds).size, workspace.panelIds.length, workspace.id);
  }
});

testRunner('World Cockpit is the only first-run workspace', () => {
  const firstRun = SOLTOON_WORKSPACES.filter((workspace) => workspace.defaultVisible);
  assert.deepEqual(firstRun.map((workspace) => workspace.id), ['world-cockpit']);
});

testRunner('workspace lookup returns undefined for unknown identifiers', () => {
  assert.equal(getSoltoonWorkspace('not-a-workspace'), undefined);
  assert.equal(getSoltoonWorkspace('world-cockpit')?.title, 'World Cockpit');
});
