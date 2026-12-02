import { SOLTOON_WORKSPACES } from '@/config/soltoon-workspaces';

export type PanelDataCoverageStatus = 'traced' | 'partial' | 'not-traced';
export type PanelDataMode =
  | 'composite-layers'
  | 'category-news'
  | 'ai-snapshot'
  | 'risk-score-rpc'
  | 'live-stream'
  | 'unknown';

export interface SoltoonPanelDataCoverage {
  panelId: string;
  status: PanelDataCoverageStatus;
  mode: PanelDataMode;
  /** Source IDs are included only when the panel's actual dependency is verified. */
  sourceIds: readonly string[];
  notes: string;
}

const WORLD_COCKPIT_COVERAGE: Record<string, Omit<SoltoonPanelDataCoverage, 'panelId'>> = {
  map: {
    status: 'partial',
    mode: 'composite-layers',
    sourceIds: [],
    notes: 'Composite of enabled map layers. Trace each active layer separately; a single map freshness clock is invalid.',
  },
  politics: {
    status: 'partial',
    mode: 'category-news',
    sourceIds: [],
    notes: 'Category NewsPanel uses configured digest/feed resolution. Global RSS health is not category-specific freshness.',
  },
  insights: {
    status: 'traced',
    mode: 'ai-snapshot',
    sourceIds: [],
    notes: 'Validated server snapshot exposes generatedAt, briefProvider and cited source URLs/publication times where supplied.',
  },
  'strategic-risk': {
    status: 'partial',
    mode: 'risk-score-rpc',
    sourceIds: [],
    notes: 'Canonical risk-score RPC is cached. Current panel freshness chips are global feed health, not complete risk-score dependency coverage.',
  },
  'live-news': {
    status: 'traced',
    mode: 'live-stream',
    sourceIds: [],
    notes: 'Live channel playback state is separate from RSS transport freshness.',
  },
  cii: {
    status: 'partial',
    mode: 'risk-score-rpc',
    sourceIds: [],
    notes: 'Country scores preserve upstream computedAt. The existing two-source risk hard-gate is not a complete CII dependency manifest.',
  },
};

const NOT_TRACED: Omit<SoltoonPanelDataCoverage, 'panelId'> = {
  status: 'not-traced',
  mode: 'unknown',
  sourceIds: [],
  notes: 'Panel loader and provider dependencies have not yet been traced. Do not infer source or freshness claims from its name.',
};

/**
 * Returns an explicit audit classification for every panel in the SOLTOON
 * catalog. This describes implementation evidence, not live provider health.
 */
export function getSoltoonPanelDataCoverage(panelId: string): SoltoonPanelDataCoverage {
  const coverage = WORLD_COCKPIT_COVERAGE[panelId] ?? NOT_TRACED;
  return { panelId, ...coverage };
}

/** Deduplicated catalog view, preserving workspace and panel order. */
export function getAllSoltoonPanelDataCoverage(): SoltoonPanelDataCoverage[] {
  const panelIds = new Set(SOLTOON_WORKSPACES.flatMap((workspace) => workspace.panelIds));
  return [...panelIds].map(getSoltoonPanelDataCoverage);
}
