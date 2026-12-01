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

  const requestedPanelIds = new Set<string>(['map', ...workspace.panelIds]);
  const choices = Object.keys(currentPanelSettings).map((key) => ({
    key,
    on: requestedPanelIds.has(key),
  }));

  const resolved = overlayPanelChoices(currentPanelSettings, choices);
  const availablePanelIds = new Set(Object.keys(resolved.panelSettings));
  const unavailablePanelIds = workspace.panelIds.filter((id) => !availablePanelIds.has(id));

  return {
    ok: true,
    workspaceId: workspace.id,
    panelSettings: resolved.panelSettings,
    panelOrder: resolved.panelOrder,
    unavailablePanelIds,
  };
}
