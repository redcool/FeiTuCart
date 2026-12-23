// Results-state load shedding (T-CART-20261222-008): hide post-race combat visuals and AI drivers while the results
// panel is shown. Local drivers, AI kart bodies, FT scenery, skid marks and the chase camera stay untouched; restored on exit.
export function applyResultsLoadShed(world, on) {
  const w = world;
  if (!w) return null;
  if (!on) {
    const shed = w._resultsShed;
    if (shed?.hidden) for (const o of shed.hidden) o.visible = true;
    w._resultsShed = null;
    return null;
  }
  if (w._resultsShed?.active) return w._resultsShed;
  const hidden = [];
  const hide = (o) => { if (o && o.visible) { o.visible = false; hidden.push(o); } };
  for (const k of w.karts || []) {
    if (k?.isLocalPlayer) continue;
    k.model?.root?.traverse?.((o) => { if (o.name && o.name.startsWith('wasteland-driver-')) hide(o); });
    const v = k?.upgradeVisuals;
    if (v) for (const s of ['armor2', 'armor3', 'weapon2', 'weapon3']) {
      const set = v[s];
      if (set?.children) for (const c of set.children) hide(c);
    }
  }
  if (w.weapons?.mounts) for (const mt of w.weapons.mounts.values()) for (const e of (mt.visuals || [])) hide(e.visual?.root);
  hide(w.weapons?.projectiles?.group);
  hide(w.items?.group);
  w._resultsShed = { active: true, hidden };
  return w._resultsShed;
}
