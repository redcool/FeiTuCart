// AdaptiveTrackScaler — Decision 90 Wave 1.
// Pure rules for the three track-width tiers and their start grids.
// Upper-bound rule: 1-8 racers -> 1x, 9-16 -> 2x, 17-32 -> 4x.
// Great Escape is locked to 4x with 16-32 racers (AI fills the grid).
import { RACE_MODES } from '../config.js';

export const TRACK_TIERS = Object.freeze({
  1: Object.freeze({ tier: 1, multiplier: 1, widthMeters: 16, lanes: 4, laneWidth: 4, gridCols: 4, gridRows: 2, colGap: 4, rowGap: 7, stagger: 3.5 }),
  2: Object.freeze({ tier: 2, multiplier: 2, widthMeters: 32, lanes: 8, laneWidth: 4, gridCols: 4, gridRows: 4, colGap: 4, rowGap: 6, stagger: 3 }),
  4: Object.freeze({ tier: 4, multiplier: 4, widthMeters: 64, lanes: 16, laneWidth: 4, gridCols: 8, gridRows: 4, colGap: 4, rowGap: 6, stagger: 3 }),
});

export const GHOST_SECONDS = 3.0;

/** Upper-bound belongs to the lower tier (8 -> 1x, 16 -> 2x, 32 -> 4x). */
export function selectTrackTier(racerCount) {
  const n = Math.round(Number(racerCount) || 1);
  if (n <= 8) return 1;
  if (n <= 16) return 2;
  return 4;
}

/** Great Escape forces 4x and at least 16 racers; every other mode keeps the chosen count. */
export function resolveRacerCount({ raceMode = 'cup', racers = 8 } = {}) {
  const requested = Math.round(Number(racers) || 8);
  if (raceMode === 'escape') return Math.min(32, Math.max(16, requested));
  return Math.min(32, Math.max(1, requested));
}

export function resolveTrackTier({ raceMode = 'cup', racers = 8 } = {}) {
  return raceMode === 'escape' ? 4 : selectTrackTier(racers);
}

/**
 * Complete generation spec consumed by track.js createTrack(scene, renderer, level, options)
 * and by RaceModeController / debug probes.
 */
export function buildTrackSpec({ raceMode = 'cup', racers = 8 } = {}) {
  const mode = RACE_MODES.find((m) => m.id === raceMode) || RACE_MODES[1];
  const racerCount = resolveRacerCount({ raceMode: mode.id, racers });
  const tier = resolveTrackTier({ raceMode: mode.id, racers: racerCount });
  const t = TRACK_TIERS[tier];
  // The grid shape is fixed by tier (4x2 / 4x4 / 8x4); a shorter field fills the front rows.
  const rows = t.gridRows;
  return {
    raceMode: mode.id,
    modeLabel: mode.label,
    modeNameZh: mode.nameZh,
    racerCount,
    tier,
    tierLabel: `${tier}x`,
    multiplier: t.multiplier,
    widthMeters: t.widthMeters,
    lanes: t.lanes,
    laneWidth: t.laneWidth,
    ghostSeconds: tier === 4 ? GHOST_SECONDS : 0,
    grid: {
      cols: t.gridCols,
      rows,
      colGap: t.colGap,
      rowGap: t.rowGap,
      stagger: t.stagger,
      racers: racerCount,
    },
  };
}

/** Describe only the tier-facing fields for HUD / probes. */
export function describeTrackSpec(spec) {
  if (!spec) return null;
  return {
    raceMode: spec.raceMode,
    racerCount: spec.racerCount,
    tier: spec.tier,
    tierLabel: spec.tierLabel,
    widthMeters: spec.widthMeters,
    lanes: spec.lanes,
    ghostSeconds: spec.ghostSeconds,
    grid: { ...spec.grid },
  };
}
