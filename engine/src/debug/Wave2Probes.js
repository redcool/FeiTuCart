// Decision 96 Wave 2 probes: canon vehicle rig / LOD / sockets, juice feel state, upgrade inputs.
import { vehicleList } from '../vehicles/CanonVehicleCatalog.js';
import { getCanonAssetState } from '../vehicles/CanonVehicleAssets.js';
import { describeUpgradeInputs } from '../gameplay/UpgradeInputRouter.js';

export function createWave2Probes({ getWorld, getMenu } = {}) {
  const worldOf = () => (typeof getWorld === 'function' ? getWorld() : null);
  const menuOf = () => (typeof getMenu === 'function' ? getMenu() : null);
  const localKart = (world, slot = 0) => {
    const i = Math.max(0, Math.min(3, Number(slot) || 0));
    return (world?.players?.length ? (world.players[i] ?? world.players[0]) : null) ?? world?.player ?? world?.karts?.[i] ?? null;
  };

  return {
    canonVehicleState: () => {
      const world = worldOf();
      const karts = (world?.karts || []).map((k) => {
        const model = k?.model || null;
        const rig = model?.canonRig || null;
        return {
          index: k.index, slot: k.isLocalPlayer ? k.playerSlot : null, isLocalPlayer: !!k.isLocalPlayer,
          name: k.character?.name ?? null, vehicleCode: k.vehicle?.code ?? rig?.vehicleDef?.code ?? null,
          vehicleIndex: k.vehicleIndex >= 0 ? k.vehicleIndex : null,
          modelKind: model?.isCanonVehicle ? 'canon' : 'procedural',
          rig: rig && typeof rig.describe === 'function' ? rig.describe() : null,
          visible: Boolean(model?.root?.visible),
        };
      });
      return {
        assets: getCanonAssetState(),
        catalog: vehicleList(),
        menu: menuOf()?.settings ?? null,
        fallbackCount: karts.filter((k) => k.modelKind !== 'canon').length,
        canonCount: karts.filter((k) => k.modelKind === 'canon').length,
        karts,
      };
    },

    vehicleRigProbe: (slot = 0) => {
      const world = worldOf();
      const kart = localKart(world, slot);
      if (!kart) return null;
      const rig = kart.model?.canonRig;
      return {
        slot: kart.playerSlot, vehicleCode: kart.vehicle?.code ?? null, modelKind: kart.model?.isCanonVehicle ? 'canon' : 'procedural',
        stats: kart.stats ? { ...kart.stats } : null,
        rig: rig && typeof rig.describe === 'function' ? rig.describe() : null,
        position: { x: +Number(kart.position?.x || 0).toFixed(2), y: +Number(kart.position?.y || 0).toFixed(2), z: +Number(kart.position?.z || 0).toFixed(2) },
        speed: +Number(kart.speed || 0).toFixed(2),
      };
    },

    juiceState: (slot = null) => {
      const world = worldOf();
      const juice = world?.juice;
      if (!juice || typeof juice.describe !== 'function') return null;
      if (slot == null) return juice.describe();
      const kart = localKart(world, Number(slot));
      return { ...juice.describe(kart), driftLevel: kart?.driftLevel ?? 0, drifting: !!kart?.drifting, boostTimer: +Number(kart?.boostTimer || 0).toFixed(2), driftCols: world.effects?.driftCols?.map((c) => `#${c.getHexString()}`) ?? null };
    },

    upgradeInputState: () => {
      const world = worldOf();
      const router = world?.inputRouter;
      return {
        policy: describeUpgradeInputs(),
        router: router && typeof router.describe === 'function' ? router.describe() : null,
        onePlayerGamepad: typeof window !== 'undefined' && typeof window.__ftInputController === 'function' ? Boolean(window.__ftInputController()?.gamepadConnected) : false,
        slots: (world?.players || []).map((p) => ({ slot: p.playerSlot, armorLv: p.combat?.armorLv ?? null, weaponLv: p.combat?.weaponLv ?? null, pending: p.combat?.pending?.kind ?? null })),
      };
    },

    weaponFactorProbe: () => {
      const world = worldOf();
      const karts = (world?.players?.length ? world.players : (world?.karts || []).slice(0, 1)).map((k) => ({
        slot: k.isLocalPlayer ? k.playerSlot : null, armorLv: k.combat?.armorLv ?? null, weaponLv: k.combat?.weaponLv ?? null,
        damageFactor: typeof k.weaponDamage === 'function' ? k.weaponDamage(1) : null,
        cooldownFactor: typeof k.weaponCooldownFactor === 'function' ? k.weaponCooldownFactor() : null,
        rangeFactor: typeof k.weaponRangeFactor === 'function' ? k.weaponRangeFactor() : null,
        armorPenFactor: typeof k.weaponArmorPenFactor === 'function' ? k.weaponArmorPenFactor() : null,
        faction: k.faction ?? null,
      }));
      return {
        karts,
        friendlyFire: Boolean(world?.upgrades?.friendlyFire),
        entities: (world?.items?.entities || []).filter((e) => e && !e.dead).map((e) => ({
          type: e.type, ownerSlot: e.owner?.isLocalPlayer ? e.owner.playerSlot : null,
          rangeFactor: e.rangeFactor ?? 1, life: +Number(e.life || 0).toFixed(2),
        })),
      };
    },
  };
}
