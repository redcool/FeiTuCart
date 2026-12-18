// Decision 90 Wave 1 probes: scrap / upgrades / race modes / track tier.
// Exposed on window.__game through GameDebugBridge; used by tools/check-decision90-w1.mjs and QA.

export function createDecision90Probes({ getWorld } = {}) {
  const worldOf = () => (typeof getWorld === 'function' ? getWorld() : null);
  const kartAt = (world, slot = 0) => {
    const index = Number.isFinite(Number(slot)) ? Math.max(0, Math.min(3, Math.trunc(Number(slot)))) : 0;
    return (world?.players?.length ? (world.players[index] ?? world.players[0]) : null) ?? world?.player ?? world?.karts?.[index] ?? world?.karts?.[0] ?? null;
  };

  return {
    /** High-level snapshot of the current mode, track tier, ghost state and all local players' upgrades. */
    decision90State: () => {
      const world = worldOf();
      if (!world) return null;
      const upgrades = world.upgrades;
      const mode = world.modeController;
      return {
        raceMode: world.raceModeId || null,
        mode: mode?.describe ? mode.describe() : null,
        track: world.trackSpec ? {
          tier: world.trackSpec.tier, tierLabel: world.trackSpec.tierLabel,
          widthMeters: world.trackSpec.widthMeters, racerCount: world.trackSpec.racerCount,
          ghostSeconds: world.trackSpec.ghostSeconds, grid: { ...world.trackSpec.grid },
          actualRoadWidth: world.track?.roadWidth ?? null,
          startPositions: world.track?.startPositions?.length ?? 0,
        } : null,
        upgrades: upgrades ? (world.karts || []).map((k) => ({
          index: k.index, slot: k.isLocalPlayer ? k.playerSlot : null, isLocalPlayer: !!k.isLocalPlayer,
          ...upgrades.getState(k),
        })) : null,
        localUpgrades: (world.players || []).map((k) => upgrades?.getState(k) ?? null),
      };
    },

    /** State of one local player's combat block (armor/weapon/scrap/pending/visuals). */
    upgradeState: (slot = 0) => {
      const world = worldOf();
      if (!world?.upgrades) return null;
      return world.upgrades.getState(kartAt(world, slot));
    },

    /**
     * Grant scrap to a local slot. raw=true bypasses the back-half x1.5 subsidy (deterministic tests);
     * raw=false uses the real addScrap path including the subsidy.
     */
    grantScrap: (amount, slot = 0, { raw = true, source = 'probe' } = {}) => {
      const world = worldOf();
      if (!world?.upgrades) return null;
      const kart = kartAt(world, slot);
      if (!kart) return null;
      const gain = world.upgrades.addScrap(kart, Number(amount) || 0, source, { raw });
      return { gain, state: world.upgrades.getState(kart) };
    },

    /** Trigger a player-key upgrade (armor | weapon); resolves after 0.5s via stepUpgrades or the main loop. */
    triggerUpgrade: (slot = 0, kind = 'armor') => {
      const world = worldOf();
      if (!world?.upgrades) return null;
      const kart = kartAt(world, slot);
      if (!kart) return null;
      return world.upgrades.tryUpgrade(kart, kind);
    },

    /** Deterministically advance upgrades/pending timers (does not step the whole race). */
    stepUpgrades: (frames = 30, dt = 1 / 60, slot = null) => {
      const world = worldOf();
      if (!world?.upgrades) return null;
      const steps = Math.max(1, Math.min(1800, Math.round(frames)));
      for (let i = 0; i < steps; i += 1) world.upgrades.update(dt);
      if (slot != null) return world.upgrades.getState(kartAt(world, slot));
      return (world.players || []).map((k) => world.upgrades.getState(k));
    },

    /** Apply combat damage directly to a kart (probe/tests); returns the damage result. */
    damageKart: (slot, amount, source = 'probe') => {
      const world = worldOf();
      if (!world?.upgrades) return null;
      const kart = kartAt(world, slot);
      if (!kart) return null;
      const attacker = (world.karts || []).find((k) => k && k !== kart) || null;
      return world.upgrades.damageKart(kart, Number(amount) || 0, attacker, source);
    },

    /** Mode-specific deterministic helpers (force checkpoint, force gate, spawn core, step mode time...). */
    modeDebug: (action, payload = {}) => {
      const world = worldOf();
      return world?.modeController?.debugAction?.(String(action), payload) ?? null;
    },

    /** Probe: force the nearest vehicle-LOD distance check for 1P LOD0 evidence (read-only by default). */
    lodProbe: () => {
      const world = worldOf();
      const lod = world?.vehicles?.describe?.() ?? null;
      if (!lod) return null;
      const placements = world.vehicles.placements || [];
      let nearest = Infinity;
      for (const p of placements) {
        if (!p || !p.position && !p.node) continue;
        const pos = p.node?.position || p.position;
        const cam = world.cameras?.[0]?.position || null;
        if (!pos || !cam) continue;
        const d = Math.hypot(cam.x - pos.x, cam.z - pos.z);
        if (d < nearest) nearest = d;
      }
      return { ...lod, nearestCameraDistance: Number.isFinite(nearest) ? Number(nearest.toFixed(1)) : null };
    },
  };
}
