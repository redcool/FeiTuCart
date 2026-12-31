# 角色周记忆摘要 — `Dev_FeiTuCart`（2026-12_W5 · 项目 FeiTuCart（FeiTuCart/SimpleFileBrain））

> **覆盖日期**：2026-12-18 ~ 2026-12-31（共 8 天 · 25 份原档） · **涉及版本**：v0.6.4.0 / v0.1.9.0 / v0.8.1.0 / v1.4.0 / v0.15.0.0 · **实测**：72/72 PASS / 56/56 PASS / 49/49 PASS / 107/107 PASS

## 本周核心交付
- `2026-12-18` `T-CART-20261218-001` 工单：T-CART-20261218-001（`2026/12/W5/agents/Dev_FeiTuCart/Dev_FeiTuCart_2026-12-18_决策90_Phase1_本地1至4人单屏分屏游玩与车辆LOD接入.md`）
- `2026-12-18` `T-CART-20261218-005` 工单：`T-CART-20261218-005`（`2026/12/W5/agents/Dev_FeiTuCart/Dev_FeiTuCart_2026-12-18_决策90_Wave1_局内双升级与三档赛道五大模式原型.md`）
- `2026-12-19` `T-CART-20261219-007` 工单：T-CART-20261219-007（`2026/12/W5/agents/Dev_FeiTuCart/Dev_FeiTuCart_2026-12-19_决策101_Wave3_热修_审美硬门禁P1四项修复.md`）
- `2026-12-19` `T-CART-20261219-004` 工单：T-CART-20261219-004（`2026/12/W5/agents/Dev_FeiTuCart/Dev_FeiTuCart_2026-12-19_决策101_Wave3_真废土死亡飞车赛道HUD与机枪重炮导弹实体武装开火.md`）
- `2026-12-19` `T-CART-20261219-008` 工单：T-CART-20261219-008（`2026/12/W5/agents/Dev_FeiTuCart/Dev_FeiTuCart_2026-12-19_决策106_Wave3_1_实装6大商业重武GLB与Houdini峡谷拱门断桥地标.md`）
- `2026-12-19` `T-CART-20261219-002` 工单 `T-CART-20261219-002` — 《废土狂飙》Wave 2：批次 A 四辆 3D 正典战车实装上赛道 + 3C 漂移/撞击/武装打击感健身房 + Wave 1 P2 清零（`2026/12/W5/agents/Dev_FeiTuCart/Dev_FeiTuCart_2026-12-19_决策96_战线2_批次A四辆3D战车实装与漂移撞击手感打磨.md`）
- `2026-12-20` `T-CART-20261220-002` 工单：T-CART-20261220-002（`2026/12/W5/agents/Dev_FeiTuCart/Dev_FeiTuCart_2026-12-20_决策106_Wave3_1_P1小修_赛道加速带坡道与路缘去高饱和原色.md`）
- `2026-12-20` `T-CART-20261220-001` 工单：T-CART-20261220-001（`2026/12/W5/agents/Dev_FeiTuCart/Dev_FeiTuCart_2026-12-20_决策108_Wave4_死亡飞车声景战损连杀与赛道机关情感打磨.md`）
- `2026-12-20` `T-CART-20261220-007` 工单：T-CART-20261220-007（`2026/12/W5/agents/Dev_FeiTuCart/Dev_FeiTuCart_2026-12-20_决策109_Wave4_1_热修_32车与标题renderer几何持续增长P1修复.md`）
- `2026-12-20` `T-CART-20261220-009` 工单：T-CART-20261220-009（`2026/12/W5/agents/Dev_FeiTuCart/Dev_FeiTuCart_2026-12-20_决策109_Wave4_1_热修2_预热恢复clobberLOD导致分屏车不可见P1修复.md`）
- `2026-12-20` `T-CART-20261220-005` 工单：T-CART-20261220-005（`2026/12/W5/agents/Dev_FeiTuCart/Dev_FeiTuCart_2026-12-20_决策109_Wave4_1_P2精致感清零HUD零叠压与黑烟火锥稳帧优化.md`）
- `2026-12-21` `T-CART-20261221-003` 工单：T-CART-20261221-003（`2026/12/W5/agents/Dev_FeiTuCart/Dev_FeiTuCart_2026-12-21_决策110_Wave5_热修_VEH07驾驶员追尾与4P被炮塔车体遮挡P1修复.md`）

## `[PINNED]` 关键决策与红线
- [PINNED] **标题**: `[P0·决策#90 Wave 1·核心死亡飞车原型] 落地局内废料 Lv1→Lv3 装甲/武器双升级 + 1×/2×/4× 三档自适应赛道 + 五大模式规则闭环 + 清零 Phase 1 P2 遗留（含 H.264 MP4）`
- [PINNED] **标题**: 决策 #96 战线 2 · 废土狂飙 Wave 2：实装中台批次 A 四辆 3D 战车实模（4 轮自转转向 + H1~H4 武装升级挂点）+ 爽快漂移撞击武装手感打磨 + P2 清零
- [PINNED] `[P0·决策#109·FeiTuCart Wave 4.1] 清零 Wave 4 高感知 P2 精致感毛刺：HUD 击杀横幅与短提示彻底零遮挡（1P/4P 1280×800 & 1920×1080）+ 残血黑烟/喷火油管/路障碎屑与残阳暖感升级 + 稳帧 60 FPS 减负`
- [PINNED] **优先级**：`P0`（决策 #110 · 人类主理人 `gamebox1` 亲测直批 5 项核心体验与视觉升级！）
- [PINNED] **标题**: `[P0·决策#117·FeiTuCart Wave 9] 全面暴露全部 10 条赛道供玩家直观选玩 + 落地完整数据驱动赛道条件解锁系统（默认试玩全开放，可一键切正式条件解锁）`

## 未清零技术债（W）
- **W（不足）**:
- **W（限制）**：① 10 赛道仍共用现有 `WastelandTheme` 统一峡谷渲染，未改各关主题美术（差异为 roadWidth/scale/warp/controlPoints/圈数/地形标签/小地图/场景配比；实拍 4 赛道主视觉相近但小地图/路宽/车群/速度不同）；② 模式不持久化：刷新/新开无 URL 回默认 preview（严格模式需 URL 或当页一键切…
- **W（限制）**：① 选车页 4 卡为 header 紧凑条（每卡约 75×47 显示 512×320 原图，车名以 9px 覆盖在图下沿），未做更大主卡片；② 6 重武一一对应 Cycles 图，其余 6 武器中 shotgun 复用 `wpn_twin_mg`、tar_barrel 用 `item_scrap_crate`、grapple 用 `item_repair_…

---

<!-- HUMAN_PINNED_NOTES_START -->
（人类或 PM 可在此手写补充置顶备注，脚本重复覆盖重算时将原样无损保留本区块）
<!-- HUMAN_PINNED_NOTES_END -->
