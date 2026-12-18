// 分屏探针模块：把 __game 的 players / splitState / vehicleLod / setAutopilot 入口独立出来，
// 避免继续把新调试逻辑塞进 main.js；纯读取（setAutopilot 写 debug 开关），不改变游戏规则。

export function createSplitScreenProbes({ getWorld, getDebug } = {}) {
  const worldOf = () => (typeof getWorld === 'function' ? getWorld() : null);

  return {
    // 每个本地槽位的状态（名次 / 圈数 / 速度 / 道具 / 是否自动驾驶）。
    players: () => (worldOf()?.players ?? []).map((player, slot) => {
      const world = worldOf();
      return {
        slot,
        name: player.character?.name ?? null,
        place: player.place ?? null,
        lap: player.lap ?? null,
        speed: Math.round(player.speed ?? 0),
        item: player.item ?? null,
        itemCount: player.itemCount ?? 0,
        finished: Boolean(player.finished),
        autopilot: Boolean(world?.playerAIs?.get?.(player)),
        x: Math.round(player.position?.x ?? 0),
        z: Math.round(player.position?.z ?? 0),
      };
    }),

    // 分屏总探针：每视口的玩家状态 + 布局矩形 + 相机 + 最近一次渲染 drawCalls / triangles + HUD + 输入绑定。
    splitState: () => {
      const w = worldOf();
      if (!w) return null;
      const layout = w.splitLayout;
      const rigProbe = w.rig && typeof w.rig.probe === 'function' ? w.rig.probe(w.players ?? []) : [];
      return {
        players: (w.players ?? []).map((player, slot) => ({
          slot,
          name: player.character?.name ?? null,
          place: player.place ?? null,
          lap: player.lap ?? null,
          speed: Math.round(player.speed ?? 0),
          item: player.item ?? null,
          itemCount: player.itemCount ?? 0,
          finished: Boolean(player.finished),
          autopilot: Boolean(w.playerAIs?.get?.(player)),
          x: Math.round(player.position?.x ?? 0),
          z: Math.round(player.position?.z ?? 0),
          viewport: layout?.playerCells?.[slot] ?? null,
          camera: rigProbe[slot]?.camera ?? null,
          render: rigProbe[slot]?.stats ?? null,
        })),
        layout: layout ? {
          width: layout.width, height: layout.height, columns: layout.columns, rows: layout.rows, gap: layout.gap,
          cells: layout.playerCells,
          infoCell: layout.infoCell,
        } : null,
        hud: w.splitHud ? { visible: w.splitHud.root?.style.display !== 'none', slots: w.splitHud.slots?.length ?? 0, info: Boolean(w.splitHud.infoEl) } : null,
        input: w.inputRouter && typeof w.inputRouter.describe === 'function' ? w.inputRouter.describe() : null,
      };
    },

    // 车辆 LOD：可用模型、各 LOD 计数、当前策略。
    vehicleLod: () => {
      const world = worldOf();
      return world?.vehicles?.describe ? world.vehicles.describe() : null;
    },

    // 仅验证脚本使用：开启/关闭本地玩家自动驾驶（玩家试玩时默认 false，界面不暴露）。
    setAutopilot: (enabled) => {
      const debug = typeof getDebug === 'function' ? getDebug() : null;
      if (!debug) return false;
      debug.autopilot = Boolean(enabled);
      return debug.autopilot;
    },
  };
}
