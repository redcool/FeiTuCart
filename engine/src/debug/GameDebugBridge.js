// GameDebugBridge — the window.__game test / QA surface moved out of main.js (R5).
// main.js owns runtime state; this bridge only exposes getters and explicit probe helpers.
import { createSplitScreenProbes } from '../multiplayer/SplitScreenProbes.js';
import { createItemDebugProbes } from './ItemDebugProbes.js';
import { createDecision90Probes } from './Decision90Probes.js';
import { createWave2Probes } from './Wave2Probes.js';
import { createWave3Probes } from './Wave3Probes.js';
import { trackUnlocks } from '../gameplay/TrackUnlockSystem.js';

export function createGameDebugBridge(deps) {
  const {
    getState, getWorld, getMods, getDebug, audio, hud, menu, renderer, camera, bus, PHYSICS,
    describeAssetState, enableStatistics, getStatistics, startRaceWithDefaults, startRace, goToTitle,
    skipIntro, getErrors, fpsMeter,
  } = deps;
  const worldOf = () => getWorld();

  return {
    get state() { return getState(); },
    get world() { return getWorld(); },
    get mods() { return getMods(); },
    audio, hud, menu, renderer, camera, bus,
    assets: () => describeAssetState(),
    enableStatistics,
    fpsMeter: () => (typeof fpsMeter === 'function' ? fpsMeter() : null),
    statistics: () => getStatistics(),
    trackUnlocks: () => ({
      ...trackUnlocks.describe(),
      setMode: (mode) => { trackUnlocks.setMode(mode); return trackUnlocks.describe(); },
      toggleMode: () => { trackUnlocks.toggleMode(); return trackUnlocks.describe(); },
      resetProgress: () => trackUnlocks.resetProgress(),
    }),
    ...createItemDebugProbes({ getWorld: worldOf, PHYSICS }),
    ...createSplitScreenProbes({ getWorld: worldOf, getDebug }),
    ...createDecision90Probes({ getWorld: worldOf }),
    ...createWave2Probes({ getWorld: worldOf, getMenu: () => menu }),
    ...createWave3Probes({ getWorld: worldOf, getMenu: () => menu, getRenderer: () => renderer }),
    level: () => {
      const w = worldOf();
      return w && w.level ? { id: w.level.id, nameZh: w.level.nameZh, roadWidth: w.level.roadWidth, scale: w.level.scale } : null;
    },
    scenery: () => {
      const w = worldOf();
      return w && w.scenery ? { totalCount: w.scenery.totalCount, placements: w.scenery.placements } : null;
    },
    scifi: () => {
      const w = worldOf();
      return w ? { biome: w.track?.biomeId || null, biomeState: w.theme?.biomeState || null, megastructures: w.megastructures?.describe?.() || null, fx: w.wave4?.scifiFx?.describe?.() || null } : null;
    },
    startRace: (s = {}) => startRaceWithDefaults(s),
    goToTitle,
    skipIntro: skipIntro,
    errors: () => getErrors(),
    /** Put the player on its final lap just behind the line; drive on to finish. */
    toFinalLap() {
      const w = worldOf();
      if (!w || !w.player) return;
      w.race.debugSetLap(w.player, w.race.laps);
      if (w.race.laps > 1) bus.emit('race:finalLap', {});
    },
    /** Instantly finish the player's race in the current place. */
    finishPlayer() {
      const w = worldOf();
      if (!w || !w.player) return;
      w.race.debugSetLap(w.player, w.race.laps + 1);
      w.race._finish(w.player);
    },
    PHYSICS,
    debug: getDebug(),
  };
}
