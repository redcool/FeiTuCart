# 决策 101 Wave 3｜废土死亡飞车 · 赛道 LookDev + 金属 HUD 定稿 + 6 大重武挂装突显视觉规范

> 作者：`Art_FeiTuCart`｜工单：`T-CART-20261219-005`｜日期：2026-12-19｜纯 `.md`｜`<=180L`
> 上游真源：决策 #101 Wave 3（人类主理人拍板：彻底去模板卡通化、做出真正废土死亡飞车）· 《总宪章 v1.1 §4》视觉硬门禁（精美 Lowpoly 模型 + 精美游戏 UI + 配套废土场景氛围）· `canon/08` v2.0（大寂灭后 30 年，第一代聚落尚未建立）· 决策 90 §7。
> 视觉参考板（仓外）：`../SharedAssets/art-concepts/FeiTuCart/决策101_废土死亡飞车_赛道氛围金属HUD与6大重武突显视觉板.png`（1920×1080）。
> 支材（仓外）：`../SharedAssets/art-concepts/FeiTuCart/decision101_visual_bible/`（2 张赛道 LookDev + 6 张重武挂载渲染 + `manifest.json`）。
> 适用：`Dev_FeiTuCart`（T-CART-20261219-004 实装对齐）· `QA_FeiTuCart`（视觉硬门禁复审）· 商业资产仅本地 `/shared-assets` 零拷贝，0 二进制入 Git。

## 1. 残阳废土死亡峡谷 · 赛道 LookDev 色盘与光照

### 1.1 60 / 30 / 10 色盘锁

| 占比 | 层 | 色值 | 赛道用途 |
|---|---|---|---|
| 60% | 焦土 / 裂纹柏油 | `#2A2622` 焦土褐黑 · `#151413` 裂纹柏油 · `#3A322A` 砂石 | 路面、路肩、峡谷土石、远景山体（占画面 50–60%） |
| 30% | 锈铁工业 / 废车 / 集装箱 | `#7A5337` 锈褐 · `#6E7780` 冷钢 · `#4C564A` 褪色军绿 | 护栏、集装箱、废车残骸、路障、灯杆、路牌（25–35%） |
| 10% | 暖橙功能高光 | `#FFB454` 尾焰/警示灯 · `#F09C38` 琥珀灯 · `#FFE0A3` 枪口火芯 | 仅夕阳、警示灯、尾焰、枪口火光（≤10%） |

- **废除清单**：亮绿草坪/绿色植被、卡通红白砖看台/红白棋盘格、高饱和纯色（纯红/纯绿/纯蓝）、荧光粉紫、亮面塑料与糖果圆角、任何旧模板卡通元素。
- 锈褐色仅作结构色（金属锈、焊缝、废车外壳），不得整屏泛黄；暖橙只作功能高光，不做大面积天空铺底。

### 1.2 光照与后处理

- **主光**：夕阳 2800K 低角度（仰角 8–15°）沿峡谷纵深打亮路面裂缝与车体侧面；**辅光**：冷钢 6500K 轮廓光勾车体与护栏边缘；**大气**：暖尘雾 `#B98A5A` 浓度 8–14%（远山大气透视，能见度 ≥120m 雾化收束）。
- **渲染**：`ACESFilmicToneMapping`；曝光中性；暗部亮度 ≥18% 不发死黑；哑光材质 `roughness ≥ 0.65`（金属 0.35–0.55）；Bloom 阈值 ≥0.85、强度 ≤0.35，禁止刺眼荧光。
- **天空**：暖琥珀 `#D98A3C` → 尘褐 `#7A5238`，地平线 `#E8B06A`；无二次元渐变、无极光、无粉紫。
- **视角**：第三人称追尾 56° FOV；路面裂纹/砂石/油渍层次 3 级（近景裂缝、中景修补块、远景色带）。

### 1.3 38 件 Synty Apocalypse Kit 零拷贝映射（`../SharedAssets/glb/synty-modular-kit/apocalypse/`）

| 组 | 数 | GLB 清单 | 赛道用法 / 尺度 |
|---|---|---|---|
| 赛道地面 | 4 | `SM_Env_Road_01` · `SM_Env_RoadPiece_Damaged_01` · `SM_Env_Sidewalk_Straight_01` · `SM_Env_Grass_Tuft_01` | Road_01 贴地 y=0 路基；Damaged_01 每 40–60m 交错裂缝段；Sidewalk 仅路肩/维修平台低权重；Grass_Tuft 禁用绿草（剔除或仅作枯黄低饱和替换，占比 0） |
| 集装箱 / 路卡 / 掩体建筑 | 14 | `SM_Bld_Bunker_Wall_Container_x2_01` · `SM_Bld_Door_Barricaded_01` · `SM_Bld_Quarantine_Tent_01` · `SM_Bld_Diner_01` · `SM_Bld_House_01` · `SM_Bld_House_02` · `SM_Bld_Shop_Small_01` · `SM_Bld_Bunker_Wall_Caution_Door_01` · `SM_Bld_Bunker_Wall_Concrete_x1_02` · `SM_Bld_Bunker_Wall_Concrete_x2_01` · `SM_Bld_Bunker_Wall_Metal_Door_x2_01` · `SM_Bld_Bunker_Ceiling_Concrete_02` · `SM_Bld_Bunker_Concrete_Floor_01` · `SM_Bld_Bunker_Stairs_Single_01` | 集装箱/路卡/掩体置于赛道外侧 4–8m，远中景 40–120m；每 100m 一处视觉锚点（集装箱堆/路卡）；废弃小屋/餐吧作远景剪影（低权重）；掩体墙面段 50–70m 节点；集装箱 6.0×2.6m 基准 |
| 围栏 / 路障 / 警示 | 7 | `SM_Bld_Industrial_Beam_Fence_01` · `SM_Prop_Barrier_Concrete_Broken_01` · `SM_Prop_Fence_02` · `SM_Prop_Sandbag_Wall_03` · `SM_Prop_Sign_Danger_01` · `SM_Prop_Wall_Quarantine_BarbedWire_02` · `SM_Prop_Wall_Quarantine_Base_01` | 路障/警示牌每 12–20m 沿路肩（高 0.8–1.0m / 2.2–2.6m）；铁丝网/围栏在赛道外侧 3–5m，弯道外侧与近道口加密；沙袋墙作路口掩体 |
| 废车残骸 | 4 | `SM_Prop_Car_Wrecked_Rusted_01` · `SM_Prop_Car_Wrecked_Stack_01` · `SM_Prop_Car_Wrecked_SUV_01` · `SM_Prop_Car_Wrecked_Van_01` | 路侧 5–10m，每 60–90m 一组；不得侵入行驶区；车长 4.2–4.8m；锈褐/暗红归 30% 结构色 |
| 灯具 / 工业杂物 | 9 | `SM_Prop_LightPole_01` · `SM_Prop_Floodlights_01` · `SM_Prop_Barrel_Nuke_01` · `SM_Prop_BarrelStack_01` · `SM_Prop_BarrelStack_02` · `SM_Prop_Crate_Large_02` · `SM_Prop_Dumpster_01` · `SM_Prop_Rubble_Concrete_01` · `SM_Prop_Skip_Large_01` | 灯杆 30–50m 交错（灯罩自发光暖橙 `#FFB454`，高亮像素 ≤10%）；废油桶/大木箱/垃圾箱/废料斗贴路肩 2–5m；瓦砾在弯道外侧作视觉引导 |

- **挂载**：经 `tools/dev-server.mjs` 的 `/shared-assets` 零拷贝消费，同类用 `InstancedMesh` 控 DrawCall；缺挂载时静默回退程序化锈铁低模，严格 0-404 / 0 console error。
- **尺度基准**：车宽 2.0–2.4m；护栏 0.8–1.0m；集装箱 6.0×2.6m；灯杆 6–8m；路牌 2.2–2.6m。山体/崖壁用暖褐低饱和材质，禁荧光绿植。

## 2. Synty Apocalypse HUD 120 PNG 映射（`../SharedAssets/ui/synty-apocalypse-hud/`）

> 总库 120 PNG（frames 18 / bars 16 / buttons 16 / slots 16 / icons 38 / decals 16；全量清单见该目录 `manifest.json`）。核心映射如下：

| 区域 | 资源（PNG，相对 `synty-apocalypse-hud/`） | 用途与色彩规则 |
|---|---|---|
| 主菜单 / 车库主框 | `frames/SPR_Apocalypse_Box_MetalWiresLrg01.png` | 大尺寸主界面框；外框保留做旧金属原色，内垫 `#141618` |
| 面板 / 弹窗 | `frames/SPR_Apocalypse_Box_Rusty01.png` · `frames/SPR_HUD_Frame_Lrg.png` · `frames/SPR_HUD_Frame_Border_Grunge_Med.png` | 车库/结算/设置；边框不加亮、不描霓虹 |
| 护甲条 / 血条 | `bars/SPR_Apocalypse_Bar_MetalRusty01.png`（底框）+ `bars/SPR_Apocalypse_Bar_Metal01.png`（填充） | 填充渐变 `#E06A2B → #FFB454`；数值 `#FFF2D6`；≤25% 变 `#E06A2B` 警示闪 |
| 顶部指南针 | `bars/SPR_HUD_Compass_Bar_Left.png` · `bars/SPR_HUD_Compass_Bar_Right.png` | 顶部居中左右对称；刻度文字 `#F2EDE2` |
| 冷却 / 装填环 | `bars/SPR_HUD_LoadingRing.png` | 武器装填/技能冷却，进度橙 `#FFB454` |
| 按钮 | `buttons/SPR_Apocalypse_Box_Toothy01.png`（主行动：开始赛事/确认）· `buttons/SPR_Apocalypse_Box_Toothy02.png`（警示/退出/重置）· `buttons/SPR_HUD_Line_Pickup.png`（拾取横幅） | 按钮文字 `#FFF2D6`；禁亮绿/亮蓝/高对比网页风 |
| 武器 / 道具槽 | `slots/SPR_Apocalypse_Box_RustyNode03.png`（当前武器/稀有高亮）· `slots/SPR_Apocalypse_Box_RustyNode01.png`（常规）· `slots/SPR_HUD_InactiveItem.png`（空/未解锁） | 图标内缩居中 70%；拾取时槽位 0.25s 弹跳 1.08× |
| 速度表 / 战术盘 | `slots/SPR_Apocalypse_Dial_Rusty01.png` + `slots/SPR_HUD_DialRing_Lrg.png` | 速度数字 `#FFB454`，单位 `#E8E2D6` |
| 小地图 | `slots/SPR_HUD_Map_Circle_Lrg.png` | 做旧圆框 + 深底 `rgba(12,14,16,.78)`；玩家/敌车/队友点 `#FFF2D6` / `#FFB454` / `#9FB08F` |
| 武器图标 | `icons/ICON_SM_Wep_AssaultRifle_01.png`→WPN-01 重机枪 · `ICON_SM_Wep_SniperRifle_01.png`→WPN-02 75mm 重炮 · `ICON_SM_Wep_RPG_01_Mil.png`→WPN-03 导弹巢 · `ICON_Inventory_Armor.png` / `ICON_Status_Armor.png`→WPN-04 冲击盾 · `ICON_SM_Wep_ChainSaw_01.png`→WPN-05 链锯大剑 · `ICON_Map_Fire.png`→WPN-06 烈焰喷射器 | 战术补：`ICON_SM_Wep_Shotgun_01_Apoc.png`→WPN-11 霰弹炮；`ICON_SM_Prop_Mine_01.png`→WPN-08 布雷；`ICON_SM_Prop_GasCan_01.png`→WPN-10 酸油；`ICON_Map_Lightning.png`→WPN-07 EMP；`ICON_SM_Prop_Ammo_Box_01.png`→弹药补给箱 |
| 状态图标 | `icons/ICON_Status_Health01.png` · `icons/ICON_Status_Armor.png` | 生命 / 护甲状态图标（`#FFB454` 着色） |
| 受击 / 准星 / 特效 | `decals/SPR_UI_FX_Damage_Vignette.png` · `SPR_UI_FX_Damage_Direction.png` · `SPR_HUD_Reticle_Circle_Med.png` · `SPR_UI_ParticleFX_HitLines.png` · `SPR_UI_FX_Background_Vignette.png` · `SPR_HUD_Comms_Scanlines.png` · `SPR_Background_HazardStripes.png` · `SPR_Background_Square_Tile_Grunge_Lrg_01.png` | 受击边缘红 ≤0.35 透明度且仅 0.15s；准星 α≤0.65；扫描线 ≤0.08；暗角常驻；黄黑斜纹仅边角装饰 |

- **降级样式（无挂载时）**：哑光做旧金属 `#23272C` / `#3A322A` 底 + `#FFB454` 高光 + `#7A5337` 锈边，1px 内阴影 + 2px 铆钉点；彻底告别高对比网页风、亮绿卡通条与圆角糖果按钮。
- **文字**：保持清晰中文（车名/武装名/等级/速度/名次）；字体 `Noto Sans SC` + `Bahnschrift`，1080p 最小 14px；禁止残留旧模板英文标题与卡通称呼。
- **安全**：商业 PNG 仅本地零拷贝，0 二进制入 Git；4P 分屏时每玩家 HUD 独立槽位，不串武器/不串色。
- 本板取用 42 张（frames/bars/buttons/slots/icons/decals），完整 120 张见 HUD `manifest.json`。

## 3. 6 大重武挂装突显（`Socket_H1~H4`）与开火 / 爆炸色彩标尺

| 编号 | 武器 | Socket | 视觉比例与构造锚点 | 拾取高亮 | 枪口 / 开火 | 命中 / 爆炸 |
|---|---|---|---|---|---|---|
| WPN-01 | 重机枪（双联转管） | H1 车顶 | 占位 ≈0.6× 车宽；双联六管 + 焊钢防盾 + 弹链盒 | `#FFB454` 外发光 + `#FFF2D6` 白边 | 芯 `#FFE6B0` / 主 `#FFB454` / 边 `#E06A2B`，0.06s 交替；曳光金橙 0.12×2.5m | 金属火花 `#FFE6B0/#FFB454` + 1 帧白闪；弹壳 `#F09C38` 稀疏 3–5 粒 |
| WPN-02 | 75mm 加农重炮 | H1 车顶 | 炮管 ≈0.55× 车长；多孔制退器 + 自动弹鼓；后坐 0.25m | `#FFB454` + `#FFD28A` 警示条 | 芯 `#FFF1D6` / 焰 `#FFB454` / 外 `#E06A2B`，0.12s + 1.5m 冲击环 | 3m 火球 `#FFB454→#E06A2B` + 暗烟 `#2A2622` 0.5s + 冲击环 `#FFD28A` |
| WPN-03 | 追踪导弹巢 | H1 / H3 侧翼 | 6 联方箱 ≈0.95× 车宽；赤红导引环 `#B03A2E` + 液压仰角架 | `#FFB454` + `#FFF2D6`；锁定框 `#F09C38` | 尾焰 `#FFD28A→#FFB454` + 烟迹 `#6B5A45`/`#3A322A` | 4m 火球 `#FFB454→#E06A2B` + 白闪 0.08s |
| WPN-04 | 液压冲击盾 | H2 车头 | V 盾 ≈1.05× 车宽；带刺铆接钢板 + 双液压柱 + 橙 V 纹 | `#FFB454` + 铆钉白高光 | 展开 1.2s 冲锋光弧 `#FFD28A`；免伤帧白闪 0.1s | 撞飞火花 `#FFE6B0/#FFB454` + 0.3s 冲击环 `#FFB454` |
| WPN-05 | 链锯大剑（双侧） | H3 两侧 | 单刃 ≈0.7× 车长；链齿冷钢 `#AEB6BD` + 锈褐锯身 + 橙导槽 | `#FFB454` + `#FFF2D6` 白边 | 锯刃火花 `#FFB454` + 金属火星 `#FFD28A` | 40ms 顿帧 + 1 帧白闪；Lv3 热熔刃暗红 `#C23A22→#7A1F12`（非霓虹） |
| WPN-06 | 烈焰喷射器（双管） | H4 车尾 | 双联大口径喷口；橙热环 + 黄黑警示条；喷焰 3–4m | `#FFB454` + `#FFF2D6` 白边 | 芯 `#FFF1D6` / 中 `#FFB454` / 外 `#E06A2B`；0.3s 加力尾焰拉长 + FOV 推拉 | 灼烧 1.5s `#FFB454` 橙色跳字 + 烟 `#2A2622` |

- **突显规则**：撞补给箱拾取后，3D 实体武器必须在对应 `Socket_H1~H4` **立即弹出**（0.25s 缩放 `0 → 1.08 → 1`），带 `#FFB454` 外发光 + 1.5px `#FFF2D6` 描边 + 枪口/能量微光；HUD 同步大号武器槽（RustyNode03 + 图标）与中文名横幅（Line_Pickup）；耗尽/被击毁自动收起；AI 敌车同规则。
- **全局 VFX 色带**：热芯 `#FFF1D6/#FFE6B0` → 主色 `#FFB454` → 外焰/冲击 `#E06A2B` → 暗烟 `#2A2622/#3A322A`。赤红 `#B03A2E` 仅限导弹导引环与敌方警示；`#9FB08F` 仅限友方/队友标识。
- **禁色**：纯红 `#FF0000`、纯绿、荧光青、粉紫；卡通星形/圆泡/爱心爆炸；单帧高亮 VFX 面积 ≤10%；白闪 ≤2 帧；命中火花 4–12 粒；爆炸火球半径 1.5–4m；烟尘颗粒 opacity ≤0.6。
- 6 武挂载渲染（仓外支材 `WPN-0X_*_挂载渲染.png`）与批次 A/B 实车渲染为造型参考；载体仅示意，Socket 坐标以决策 90/94 建模锚点文档为准。

## 4. QA 视觉硬门禁（复审清单）

1. **赛道**：0 亮绿草坪 / 0 红白砖看台 / 0 高饱和原色 / 0 粉紫霓虹；60/30/10 目测成立；暗部 ≥18%；有暖橙夕阳 + 尘雾 + 峡谷层次。
2. **HUD**：真实消费 Synty HUD PNG（至少主框/护甲条/武器槽/图标/按钮/装填环）；无挂载走哑光 CSS 降级且 0-404 / 0 console error；旧模板英文标题清零；中文文字清晰无溢字/重叠。
3. **6 重武**：拾取后 0.25s 内对应 Socket 出现 3D 实体并高亮（暖橙 + 白边）；HUD 武器槽图标与中文名可见；耗尽/击毁收起；4P 各玩家不串号。
4. **开火 VFX**：枪口火光/火焰/烟尘/爆炸符合 §3 色带；无纯红/纯绿/粉紫/卡通特效；爆炸含火球 + 暗烟 + 冲击环；不遮挡驾驶视线。
5. **合规**：0 商业 PNG/GLB 入 Git（`/shared-assets` 零拷贝）；0 盘符；0 晚建聚落词；0 自行 Git；未干扰人类 Chrome；隔离 Chromium 复审。

## 5. 交付物与自检

- 仓外视觉板：`../SharedAssets/art-concepts/FeiTuCart/决策101_废土死亡飞车_赛道氛围金属HUD与6大重武突显视觉板.png`（1920×1080，1,763,972 B，SHA-256 `2b44a226a23e6c8ce937ef693ce279431e701ff43e398fbd87b458867b903584`）。
- 支材：`../SharedAssets/art-concepts/FeiTuCart/decision101_visual_bible/`（`track_lookdev_v1_curved_canyon.png`、`track_lookdev_v2_sunset_straight.png`、`WPN-01..06` 挂载渲染 6 张、`manifest.json`）。
- 合成素材：真实 Synty HUD PNG 42 张；批次 A 实车渲染 VEH-01 Lv2 / VEH-07 Lv1 / VEH-04 Lv2 + 批次 B 交付渲染 VEH-08 Lv1 / VEH-03 Lv2 / VEH-02 Lv2（载体示意）；赛道氛围 2 张与 6 武装渲染为 Agnes AI（`agnes-image-2.5-flash`）真实生图，逐张 `read_image` 目检通过（无绿草、无粉紫、无卡通）。
- 自检：视觉板全图 + HUD 局部 + 6 武卡已 `read_image` 审检；无溢出告警、无文字重叠/截断；页脚与本文档禁词 0 命中（晚建聚落词/旧纪年/他作专名）；0 盘符；0 改 `engine/`；0 二进制入 Git；0 自行 Git；未干扰人类 Chrome。

## 6. SWOT 与后续

- **S**：一套视觉真源同时锁定赛道/HUD/6 大重武；全部映射到现成商业资产与实车渲染，Dev 可照表对齐、QA 可逐条复核。
- **W**：视觉板为设计参考非游戏实机；AI 生图与 Synty 模型存在质感差；HUD 示例仅示意 1 种 1P 布局（4P 需各自适配）。
- **O**：可复用于主菜单/车库/结算/选车页，并为后续青岩/白河/平川/长安生态提供 60/30/10 色盘模板与套件映射范式。
- **T**：若 Dev 降级样式使用高饱和颜色或混入旧模板色，会破坏统一感；若跳过 `/shared-assets` 零拷贝则会违反商业资产红线；需 QA 按 §4 硬门禁复审。
- **后续**：`Dev_FeiTuCart` 按本规范实装 → `QA_FeiTuCart` 逐条复审 → 人类主理人终审以本板为审美准绳。
