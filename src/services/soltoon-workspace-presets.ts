import { getSoltoonWorkspace } from '@/config/soltoon-workspaces';
import { overlayPanelChoices } from '@/services/tab-store';
import type { PanelConfig } from '@/types';

/**
 * Resolve a SOLTOON workspace against the current panel settings.
 *
 * This produces the panel snapshot consumed by the existing dashboard-tab
 * machinery. It deliberately does not write storage or switch tabs; the UI
 * must pass the result through the existing tab creation/selection flow.
 */
export function resolveSoltoonWorkspacePanels(
  workspaceId: string,
  currentPanelSettings: Record<string, PanelConfig>,
):
  | {
    ok: true;
    workspaceId: string;
    panelSettings: Record<string, PanelConfig>;
    panelOrder: string[];
    unavailablePanelIds: string[];
  }
  | { ok: false; reason: 'unknown_workspace' } {
  const workspace = getSoltoonWorkspace(workspaceId);
  if (!workspace) return { ok: false, reason: 'unknown_workspace' };

  // The map is a dedicated dashboard region, not a panel-grid toggle. Keep
  // its current setting untouched and omit it from the panel order.
  const requestedPanelIds = new Set<string>(workspace.panelIds.filter((id) => id !== 'map'));
  const choices = Object.keys(currentPanelSettings).map((key) => ({
    key,
    on: key === 'map' ? currentPanelSettings[key]!.enabled : requestedPanelIds.has(key),
  }));

  const resolved = overlayPanelChoices(currentPanelSettings, choices);
  const availablePanelIds = new Set(Object.keys(resolved.panelSettings));
  const requestedOrder = workspace.panelIds.filter((id) => id !== 'map' && availablePanelIds.has(id));
  const unavailablePanelIds = workspace.panelIds.filter((id) => id !== 'map' && !availablePanelIds.has(id));

  // overlayPanelChoices returns the complete panel registry order. Put the
  // workspace's declared panels first in their authored order, then retain
  // every other panel after them so users can still re-enable panels later.
  const requestedSet = new Set<string>(requestedOrder);
  const panelOrder = [
    ...requestedOrder,
    ...resolved.panelOrder.filter((id) => id !== 'map' && !requestedSet.has(id)),
  ];

  return {
    ok: true,
    workspaceId: workspace.id,
    panelSettings: resolved.panelSettings,
    panelOrder,
    unavailablePanelIds,
  };
}
