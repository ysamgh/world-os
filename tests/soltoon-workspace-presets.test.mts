import assert from 'node:assert/strict';
import testRunner from 'node:test';
import { getInitialPanelSettingsForVariant, VARIANT_DEFAULTS } from '../src/config/panels.ts';
import { SOLTOON_WORKSPACES } from '../src/config/soltoon-workspaces.ts';
import { resolveSoltoonWorkspacePanels } from '../src/services/soltoon-workspace-presets.ts';

testRunner('World Cockpit resolves to an isolated real panel preset', () => {
  const initial = getInitialPanelSettingsForVariant('full');
  const result = resolveSoltoonWorkspacePanels('world-cockpit', initial);

  assert.equal(result.ok, true);
  if (!result.ok) return;

  assert.equal(result.panelSettings.map?.enabled, initial.map?.enabled);
  for (const panelId of SOLTOON_WORKSPACES[0].panelIds.filter((id) => id !== 'map')) {
    assert.equal(result.panelSettings[panelId]?.enabled, true, panelId);
    assert.ok(result.panelOrder.includes(panelId), panelId);
  }
  assert.equal(result.panelOrder.includes('map'), false);
  assert.equal(result.unavailablePanelIds.length, 0);
  assert.equal(result.panelSettings['science']?.enabled, false);
});

testRunner('workspace resolution does not mutate the active panel snapshot', () => {
  const initial = getInitialPanelSettingsForVariant('full');
  const before = structuredClone(initial);
  resolveSoltoonWorkspacePanels('world-cockpit', initial);
  assert.deepEqual(initial, before);
});

testRunner('unknown workspace identifiers fail closed', () => {
  const initial = getInitialPanelSettingsForVariant('full');
  assert.deepEqual(resolveSoltoonWorkspacePanels('not-a-workspace', initial), {
    ok: false,
    reason: 'unknown_workspace',
  });
});

testRunner('every catalog workspace resolves without missing canonical panels', () => {
  const initial = getInitialPanelSettingsForVariant('full');
  for (const workspace of SOLTOON_WORKSPACES) {
    const result = resolveSoltoonWorkspacePanels(workspace.id, initial);
    assert.equal(result.ok, true, workspace.id);
    if (result.ok) assert.deepEqual(result.unavailablePanelIds, [], workspace.id);
  }
});


testRunner('workspace panels appear first in the exact catalog order', () => {
  const initial = getInitialPanelSettingsForVariant('full');
  for (const workspace of SOLTOON_WORKSPACES) {
    const result = resolveSoltoonWorkspacePanels(workspace.id, initial);
    assert.equal(result.ok, true, workspace.id);
    if (!result.ok) continue;
    const expected = workspace.panelIds.filter((id) => id !== 'map');
    assert.deepEqual(result.panelOrder.slice(0, expected.length), expected, workspace.id);
    assert.equal(new Set(result.panelOrder).size, result.panelOrder.length, workspace.id);
  }
});

testRunner('all workspace presets resolve against every supported product variant', () => {
  for (const variant of Object.keys(VARIANT_DEFAULTS)) {
    const initial = getInitialPanelSettingsForVariant(variant);
    for (const workspace of SOLTOON_WORKSPACES) {
      const result = resolveSoltoonWorkspacePanels(workspace.id, initial);
      assert.equal(result.ok, true, `${variant}:${workspace.id}`);
      if (!result.ok) continue;
      assert.deepEqual(result.unavailablePanelIds, [], `${variant}:${workspace.id}`);
      const expected = workspace.panelIds.filter((id) => id !== 'map');
      assert.deepEqual(result.panelOrder.slice(0, expected.length), expected, `${variant}:${workspace.id}`);
    }
  }
});
