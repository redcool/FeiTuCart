// Item / kart probes split out of main.js (R5 debt): behavior-only helpers used by QA and om-bridge.
// Read state through getWorld(); never mutates gameplay except the explicit probe entries below.

export function createItemDebugProbes({ getWorld, PHYSICS }) {
  const worldOf = () => (typeof getWorld === 'function' ? getWorld() : null);

  return {
    // Current driver's booster heat / overheat / top speed.
    kartState: () => {
      const world = worldOf();
      const holder = world?.player ?? world?.karts?.[0] ?? null;
      if (!holder) return null;
      return {
        boosterHeat: Number((holder.boosterHeat ?? 0).toFixed(3)),
        overheatTimer: Number((holder.overheatTimer ?? 0).toFixed(2)),
        boostTimer: Number((holder.boostTimer ?? 0).toFixed(2)),
        boostSource: holder.boostSource ?? null,
        shieldTimer: Number((holder.starTimer ?? 0).toFixed(2)),
        empTimer: Number((holder.empTimer ?? 0).toFixed(2)),
        speed: Math.round(holder.speed ?? 0),
        topSpeed: Math.round(holder._topSpeed?.() ?? 0),
        item: holder.item ?? null,
        itemCount: holder.itemCount ?? 0,
      };
    },
    // All karts: position / spin / shield / item.
    kartList: () => {
      const world = worldOf();
      return (world?.karts ?? []).map((k) => ({
        index: k.index,
        slot: k.isLocalPlayer ? k.playerSlot : null,
        name: k.character?.name ?? null,
        place: k.place ?? null,
        x: Math.round(k.position.x ?? 0),
        z: Math.round(k.position.z ?? 0),
        spinTimer: Number((k.spinTimer ?? 0).toFixed(2)),
        shieldTimer: Number((k.starTimer ?? 0).toFixed(2)),
        empTimer: Number((k.empTimer ?? 0).toFixed(2)),
        boostTimer: Number((k.boostTimer ?? 0).toFixed(2)),
        boosterHeat: Number((k.boosterHeat ?? 0).toFixed(3)),
        overheatTimer: Number((k.overheatTimer ?? 0).toFixed(2)),
        topSpeed: Math.round(k._topSpeed?.() ?? 0),
        item: k.item ?? null,
        itemCount: k.itemCount ?? 0,
      }));
    },
    // One attacker hits the shielded player and should be spun back.
    testShieldReflect: () => {
      const world = worldOf();
      const player = world?.player ?? world?.karts?.[0] ?? null;
      const items = world?.items;
      if (!player || !items || typeof items._hitKart !== 'function') return null;
      const attacker = (world.karts ?? []).find((k) => k && k !== player && (k.spinTimer || 0) <= 0 && (k.invulnTimer || 0) <= 0);
      if (!attacker) return { ok: false, reason: 'no clean attacker' };
      const hitReturn = items._hitKart(player, 'tumble', 'homing_round', attacker);
      return {
        ok: true, shieldActive: (player.starTimer || 0) > 0, hitReturn,
        attackerSpin: Number((attacker.spinTimer ?? 0).toFixed(2)),
        playerSpin: Number((player.spinTimer ?? 0).toFixed(2)),
      };
    },
    // A jammed victim tries to use an item; the item must remain and not be consumed.
    testEmpLock: () => {
      const world = worldOf();
      const items = world?.items;
      const karts = world?.karts ?? [];
      if (!items) return null;
      const victim = karts.find((k) => k && (k.empTimer || 0) > 0 && (k.starTimer || 0) <= 0);
      if (!victim) return { ok: false, reason: 'no jammed victim' };
      victim.item = 'booster_canister';
      const consumed = items._useItem(victim);
      return {
        ok: true, empTimer: Number((victim.empTimer || 0).toFixed(2)),
        consumed: consumed !== false, itemAfter: victim.item ?? null,
        speedFactor: PHYSICS.empSpeedFactor,
      };
    },
    // Give one item to a local slot and use it immediately; returns whether it was actually consumed.
    giveItem: (itemId, slot = 0) => {
      const world = worldOf();
      if (!world?.items) return false;
      const slotIndex = Number.isFinite(Number(slot)) ? Math.max(0, Math.min(3, Math.trunc(Number(slot)))) : 0;
      const holder = (world.players?.length ? (world.players[slotIndex] ?? world.players[0]) : null) ?? world.player ?? world.karts?.[0] ?? null;
      if (!holder) return false;
      holder.item = itemId;
      holder.itemCount = itemId === 'booster_trio' ? 3 : 1;
      const consumed = world.items._useItem?.(holder);
      if (consumed !== false) {
        holder.itemCooldown = 0.28;
        const st = world.items._getState?.(holder);
        if (st) st.cooldown = Math.max(st.cooldown || 0, 0.28);
      }
      return consumed !== false;
    },
    // Deterministic item stepping for headless verification.
    debugStepItems: ({ frames = 180, dt = 1 / 60, isolate = true, stepKarts = false } = {}) => {
      const world = worldOf();
      if (!world?.items) return null;
      const otherKarts = world.karts.filter((kart) => kart && kart !== world.player);
      const savedPositions = otherKarts.map((kart) => ({ kart, x: kart.position.x, z: kart.position.z }));
      if (isolate) for (const entry of savedPositions) entry.kart.position.x += 4000;
      const stepCount = Math.min(1800, Math.max(1, Math.round(frames)));
      const sampleEvery = Math.max(1, Math.round(stepCount / 12));
      const samples = [];
      const holder = world.player ?? world.karts?.[0] ?? null;
      const readKart = () => (holder ? {
        boosterHeat: Number((holder.boosterHeat ?? 0).toFixed(3)),
        overheatTimer: Number((holder.overheatTimer ?? 0).toFixed(2)),
        boostTimer: Number((holder.boostTimer ?? 0).toFixed(2)),
        boostSource: holder.boostSource ?? null,
        shieldTimer: Number((holder.starTimer ?? 0).toFixed(2)),
        empTimer: Number((holder.empTimer ?? 0).toFixed(2)),
        speed: Math.round(holder.speed ?? 0),
        topSpeed: Math.round(holder._topSpeed?.() ?? 0),
      } : null);
      const savedKart = holder ? {
        x: holder.position.x, y: holder.position.y, z: holder.position.z,
        heading: holder.heading,
        vx: holder.velocity.x, vy: holder.velocity.y, vz: holder.velocity.z,
        speed: holder.speed,
        boostTimer: holder.boostTimer, boostStrength: holder.boostStrength, boostSource: holder.boostSource,
        boosterHeat: holder.boosterHeat, overheatTimer: holder.overheatTimer,
      } : null;
      try {
        for (let index = 0; index < stepCount; index += 1) {
          if (stepKarts && holder) holder.update(dt);
          world.items.update(dt, index * dt);
          if (index % sampleEvery === 0) {
            const live = world.items.entities.filter((entity) => entity && !entity.dead);
            samples.push({
              frame: index,
              kart: stepKarts ? readKart() : undefined,
              entities: live.map((entity) => ({
                type: entity.type, phase: entity.phase ?? null,
                targetPlace: entity.target?.place ?? null, ownerPlace: entity.owner?.place ?? null,
                targetName: entity.target?.character?.name ?? null, ownerName: entity.owner?.character?.name ?? null,
                speed: Math.round(Math.hypot(entity.vel?.x ?? 0, entity.vel?.z ?? 0)),
                baseSpeed: Math.round(entity.baseSpeed ?? 0),
                bounces: entity.bounces ?? 0, pierces: entity.pierces ?? 0,
              })),
            });
          }
        }
      } finally {
        for (const entry of savedPositions) {
          entry.kart.position.x = entry.x;
          entry.kart.position.z = entry.z;
        }
        if (stepKarts && holder && savedKart) {
          holder.position.set(savedKart.x, savedKart.y, savedKart.z);
          holder.heading = savedKart.heading;
          holder.velocity.set(savedKart.vx, savedKart.vy, savedKart.vz);
          holder.speed = savedKart.speed;
          holder.boostTimer = savedKart.boostTimer;
          holder.boostStrength = savedKart.boostStrength;
          holder.boostSource = savedKart.boostSource;
          holder.boosterHeat = savedKart.boosterHeat;
          holder.overheatTimer = savedKart.overheatTimer;
        }
      }
      return { stepped: stepCount, seconds: Number((stepCount * dt).toFixed(2)), samples };
    },
    itemEntities: () => {
      const world = worldOf();
      return world?.items?.entities
        ? world.items.entities.filter((e) => e && !e.dead).map((e) => ({
          type: e.type, phase: e.phase ?? null,
          targetPlace: e.target?.place ?? null, ownerPlace: e.owner?.place ?? null,
          targetName: e.target?.character?.name ?? null, ownerName: e.owner?.character?.name ?? null,
          bounces: e.bounces ?? 0, pierces: e.pierces ?? 0,
          speed: Math.round(Math.hypot(e.vel?.x ?? 0, e.vel?.z ?? 0)),
          baseSpeed: Math.round(e.baseSpeed ?? 0),
        }))
        : [];
    },
  };
}
