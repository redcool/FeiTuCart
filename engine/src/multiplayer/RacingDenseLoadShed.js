// 4P+32 racing dense-pack load shedding (T-CART-20261222-010): hide far AI drivers, AI upgrade visuals and AI weapon
// mount visuals by distance to the nearest local player. Local drivers/mounts, AI kart bodies, scenery, FT, skid and FX stay.
const DRIVER_DIST = 6;
const UPGRADE_DIST = 8;
const MOUNT_DIST = 8;
const ITEM_DIST = 30;

function nearestLocal(world, pos) {
  let best = Infinity;
  for (const p of world.players || []) {
    const q = p?.position; if (!q) continue;
    const dx = pos.x - q.x, dy = (pos.y || 0) - (q.y || 0), dz = pos.z - q.z;
    const d = Math.sqrt(dx * dx + dy * dy + dz * dz);
    if (d < best) best = d;
  }
  if (!Number.isFinite(best)) for (const c of world.cameras || []) {
    const q = c?.position; if (!q) continue;
    const dx = pos.x - q.x, dy = (pos.y || 0) - (q.y || 0), dz = pos.z - q.z;
    const d = Math.sqrt(dx * dx + dy * dy + dz * dz);
    if (d < best) best = d;
  }
  return best;
}

export function applyRacingDenseLoadShed(world, active) {
  const w = world;
  if (!w) return null;
  if (!active) {
    const old = w._racingDenseShed;
    if (old?.hidden) for (const o of old.hidden) o.visible = true;
    w._racingDenseShed = null;
    return null;
  }
  let st = w._racingDenseShed;
  if (!st) st = w._racingDenseShed = { hidden: new Set(), active: true };
  const hide = (o) => { if (o && o.visible) { o.visible = false; st.hidden.add(o); } };
  const show = (o) => { if (o && st.hidden.has(o)) { o.visible = true; st.hidden.delete(o); } };
  let aiDrivers = 0, aiHidden = 0, nearAi = 0, aiUp = 0, aiMount = 0;
  for (const k of w.karts || []) {
    const local = Boolean(k?.isLocalPlayer);
    const d = nearestLocal(w, k.position);
    const nearDriver = d <= DRIVER_DIST;
    if (!local && nearDriver) nearAi += 1;
    k.model?.root?.traverse?.((o) => {
      if (!o.name || !o.name.startsWith('wasteland-driver-')) return;
      if (local) return;
      aiDrivers += 1;
      if (nearDriver) show(o); else if (o.visible) { hide(o); aiHidden += 1; }
    });
    if (!local) {
      const v = k.upgradeVisuals;
      if (v) for (const s of ['armor2', 'armor3', 'weapon2', 'weapon3']) {
        const set = v[s];
        if (!set?.children) continue;
        if (d > UPGRADE_DIST) for (const c of set.children) { if (c.visible) { hide(c); aiUp += 1; } }
        else for (const c of set.children) show(c);
      }
    }
  }
  if (w.weapons?.mounts?.size) for (const [k, mt] of w.weapons.mounts) {
    const far = !k?.isLocalPlayer && nearestLocal(w, k.position) > MOUNT_DIST;
    for (const e of (mt.visuals || [])) {
      const r = e.visual?.root; if (!r) continue;
      if (far) { if (r.visible) { hide(r); aiMount += 1; } } else show(r);
    }
  }
  let itemsHidden = 0;
  for (const holder of (w.items?.group?.children || [])) {
    const far = nearestLocal(w, holder.position) > ITEM_DIST;
    if (far) { if (holder.visible) { hide(holder); itemsHidden += 1; } } else show(holder);
  }
  st.counts = { aiDrivers, aiHidden, nearAi, aiUp, aiMount, itemsHidden, hidden: st.hidden.size };
  return st;
}
