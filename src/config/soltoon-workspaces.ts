/**
 * SOLTOON's workspace catalog.
 *
 * This is a product-level grouping of existing World Monitor panels. It does
 * not create new data providers or imply that every panel is enabled in every
 * variant/account. The runtime must still apply the canonical panel registry
 * and entitlement checks before opening a workspace.
 */
export const SOLTOON_WORKSPACES = [
  {
    id: 'world-cockpit',
    title: 'World Cockpit',
    description: 'Global situation overview and event triage',
    panelIds: ['map', 'politics', 'insights', 'strategic-risk', 'live-news', 'cii'],
    defaultVisible: true,
  },
  {
    id: 'live-media-wall',
    title: 'Live Media Wall',
    description: 'Authorized live news and webcam sources',
    panelIds: ['live-news', 'live-webcams', 'windy-webcams'],
    defaultVisible: false,
  },
  {
    id: 'social-pulse',
    title: 'Social Pulse',
    description: 'Public and authorized social signals',
    panelIds: ['telegram-intel', 'x-intel', 'social-velocity', 'media-perspective'],
    defaultVisible: false,
  },
  {
    id: 'science-technology',
    title: 'Science & Technology',
    description: 'Science, AI, software and infrastructure signals',
    panelIds: ['science', 'ai', 'tech', 'github', 'hardware', 'cloud', 'tech-readiness'],
    defaultVisible: false,
  },
  {
    id: 'markets-infrastructure',
    title: 'Markets & Infrastructure',
    description: 'Markets, resources, logistics and infrastructure',
    panelIds: ['markets', 'commodities', 'energy-complex', 'supply-chain', 'global-procurement', 'internet-disruptions'],
    defaultVisible: false,
  },
  {
    id: 'expert-network',
    title: 'Expert Network',
    description: 'Public institutions, publications and sourced expert discovery',
    panelIds: ['thinktanks', 'gov', 'tech', 'science', 'vcblogs'],
    defaultVisible: false,
  },
  {
    id: 'trend-radar',
    title: 'Trend Radar',
    description: 'Cross-domain trend review with transparent evidence',
    panelIds: ['insights', 'gdelt-intel', 'social-velocity', 'markets', 'science', 'github'],
    defaultVisible: false,
  },
  {
    id: 'event-dossier',
    title: 'Event Dossier',
    description: 'Evidence-led event investigation and timeline',
    panelIds: ['investigation-war-room', 'threat-timeline', 'gdelt-intel', 'media-perspective'],
    defaultVisible: false,
  },
  {
    id: 'research-archive',
    title: 'Research Archive',
    description: 'Saved monitors, briefs and reusable research layouts',
    panelIds: ['monitors', 'latest-brief'],
    defaultVisible: false,
  },
] as const;

export type SoltoonWorkspaceId = (typeof SOLTOON_WORKSPACES)[number]['id'];
export type SoltoonWorkspace = (typeof SOLTOON_WORKSPACES)[number];

export function getSoltoonWorkspace(id: string): SoltoonWorkspace | undefined {
  return SOLTOON_WORKSPACES.find((workspace) => workspace.id === id);
}
