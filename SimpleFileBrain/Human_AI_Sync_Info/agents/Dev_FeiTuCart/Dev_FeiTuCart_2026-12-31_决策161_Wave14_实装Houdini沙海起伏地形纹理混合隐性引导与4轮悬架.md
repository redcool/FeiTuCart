<!-- ft-ticket-id: T-CART-20261231-002 -->
# 工单：[P0·决策#161 Wave 14·Neon XHigh 视觉与悬架实装] 接入 Houdini 22 起伏地形与 4 通道 Splat + 隐性引导体系（箭头牌/虚线/远处闪光）+ 接入 `FtVehicleSuspensionPhysics` 4 轮悬架与修清 `P2-25/26/27`

## agent
`Dev_FeiTuCart`（发起人：`PM` · 工单号：`T-CART-20261231-002` · 优先级：`P0` · `write_domain: code` · **已切换 Antigravity `gemini-4-neon-xhigh`**）

## 标题
实装 Track #11《沙海狂风峡谷》Wave 14 视觉与手感质变：零拷贝接入中台 Houdini 22 起伏地形/4通道Splat/6件引导道具 + 沙地虚线与远处闪光脉冲 + 接入 `FTEngine v0.15.0.0` 4 轮悬架物理（老 10 赛道 100% 零改动！）

## 内容
待 `PM_Ops_FeiTuCart` 验收 `Art_FeiTuCart T-CART-20261231-001` 且确认中台 `AssetDev T-20261231-002`（`../SharedAssets/tracks/houdini-sandstorm-canyon/`）已落盘后放行执行！

### 最高红线
- **老 10 条赛道 100% 原样不动**（`levels.json` 前 10 条 SHA 逐字节不变、既有 22 套回归全绿）；
- 零拷贝挂载 `../SharedAssets/tracks/houdini-sandstorm-canyon/`（严禁复制任何 `.glb/.png` 进 `FeiTuCart` 仓库！且 `?shared=off` 与无挂载路径具备清晰程序化降级 `0-404`）；
- `rawAudioExtRequests === 0`、新模块 `<= 320L`、`main.js <= 850L`、0 空 `catch`、0 盘符、绝禁关人类 Chrome、0 自行 Git。

### 核心实装清单
1. **接入 Houdini 22 起伏地形与 4 通道 Splat 纹理混合 Shader**：
   - 消费 `../SharedAssets/tracks/houdini-sandstorm-canyon/` 的 Houdini 高度场 + 4 通道 Splat 权重图，在 Track #11 地形材质上实装 4 层程序化微纹理混合（流动波纹细沙 / 赤红风化岩壁 / 龟裂干河床 / 压实胎痕砾石带）与明显高低起伏沙丘/峡谷峭壁；
2. **三层隐性赛道视觉引导全实装（彻底干掉生硬方块立柱！）**：
   - 零拷贝 FT-Instance 实装 Houdini 6 件道具（`guide_arrow_signboard` 间隔反光箭头铁牌、`guide_beacon_tower` 废土能源信标塔、`guide_flare_pylon` 远距灯柱、`guide_cliff_chevron_rail` 断崖斜桩、`canyon_arch_rock` / `canyon_monolith_pillar` 峡谷巨岩）；
   - 实装贴地起伏的**沙地隐性虚线引导带**（随弯道自适应加密）+ **远处周期脉动高空闪光信号**（在狂风沙暴中一眼可见下一目标方向！）；
3. **接入 `FTEngine v0.15.0.0` `FtVehicleSuspensionPhysics`（或等价真 4 轮弹簧阻尼悬架）+ 根治 Wave 13 `P2-25/26/27`**：
   - 真正实现起伏沙丘压震、飞坡明显腾空跃起与落地悬架压缩震颤（彻底修清 `P2-26` 飞坡不腾空）；
   - 实装随车速与沙地漂移滑移角联动的**四轮滚滚扬沙尾尘粒子**（彻底修清 `P2-27` 扬沙尾尘不发射）；
   - 顺手修清 `P2-25`（`KeyY` 快捷响应）与强化导弹拖曳焰尾/爆炸视觉表现！
4. **自检与高清实拍自审**：
   - 升级 `tools/check-wave13-sandstorm-canyon.mjs`（或新增 `check-wave14-sandstorm-visuals.mjs`）验证 Houdini 4 通道 Splat、引导道具 0 方块、沙地虚线与远处闪光、飞坡腾空高度 `>0.8m`、扬沙粒子发射 `>0`、1P `>=55 FPS`、`60s Δ0/0`、四路径 `0-404`、老 10 关零变动；
   - 留档 `tmp/wave14-sandstorm/` 4~6 张 `1280×800` 高清实拍并亲自 `read_file(high)` 严审（视觉不到标杆绝不交差！），投递 `[PENDING]` 回执 `R-CART-20261231-002-DEV`！

## 状态
- **当前状态**：`[DONE]`（2026-12-31 13:54 研发自检与全回归完成，待 PM/QA Wave14 独立终验）
- **创建时间**：`2026-12-31 11:20`
- **完成时间**：`2026-12-31 13:54`
- **完成度 [0-100]**：`（发起方 PM/QA 验收后打分）`
- **交付回执**：`[PENDING] R-CART-20261231-002-DEV`（已投递 `inbox-PM_Ops_FeiTuCart.md`）；证据 `tmp/wave14-sandstorm/`（6 张 1280×800 实拍 + report.json + summary.md + 全回归日志）。

## 研发自检与交付摘要
- **V1 Houdini 起伏地形/4 通道 Splat**：`OpenWorldHoudiniPack.js`（86L）零拷贝预载 manifest/257×257 高度场/1024 RGBA Splat/terrain.glb/6 引导 GLB（#11 启动前 await，10 项 `/shared-assets` 全 200，模块缓存）；`OpenWorldTerrainMaterial.js`（72L）+ `OpenWorldSandCanyonTerrain.js`（75L）使用 GLB 地形 101,964 位置顶点/34,304 三角 + 双线性高度场（0–61.49m，80m 高差 18m），4 通道 `smoothstep(.08,.92)` 归一 top-2 + 陡坡 triplanar + 4 层程序化 albedo/roughness，残阳 `#FFB066` 2.6/15°、hemi 0.68、天空渐变、雾 110-300→阵风 40-130 `#B58B5C`；`?shared=off`/无挂载 0 请求 → 解析 256² 平面 + 384² DataTexture 四通道 Splat。
- **V2/V3 三层隐性引导**：`OpenWorldGuideProps.js`（98L）+ `OpenWorldGuideFallback.js`（59L）+ `OpenWorldSandTrailLines.js`（46L）：97 箭头铁牌（57 右/25 左/15 直，暖琥珀 DoubleSide）、24 座 15m beacon 塔（G1–G12 各 2，0 纯方块柱）、40 段斜桩、G05/G07 石拱×2、3 巨柱、12 座 22m 灯柱（6s 脉冲 + depthTest off 加性高空闪点 + 60m 光柱）、568 段双胎痕虚线（2×0.35m/0.72m 间距/直 12m 弯 5.6m 周期/355 段弯道琥珀光，909 采样顶点贴地偏差 0.0000m ≤0.05m）；fallback 合并 6 类低模为 InstancedMesh、计数一致 0 方块。
- **V4 悬架/飞坡/扬沙（P2-26/27）**：`OpenWorldSuspension.js`（82L）动态加载 `/ft-engine/physics/FtVehicleSuspensionPhysics.js`（仅 mounted+shared），8 车 FT 4 轮弹簧阻尼（压缩/接地/车身 heave-pitch-roll/落地环）；fallback 等价 4 轮 observer（0 请求）；R1/R2/R3 坡顶弹道，实测 R2 峰值 1.80m、R3 1.90m（>0.8m），落地环每次 8–24 粒；`SandstormWindSystem.js`（117L）修复 `dustAcc` 永不回写 → 四轮 800 池扬沙（软沙 8–12/s + 滑移≥20° ≤20/s、硬地 ×0.42、接地/速度>6 才发、`dustPerKart`、贴地≤1.25m、阵风偏）+ 2400 风沙；实测 dune 1175 粒/dustActive 82/rate 12、8 车均 >0。
- **V5 P2-25 与导弹**：`menu.js` KeyY 直达 #11；`OpenWorldFx.js`（63L）火焰 260/烟 240 Points + 6 条 28 点历史橙红延迟轨迹线 + 4 冲击波环 + 4 火球，仅 `item:explode` #11 订阅；实拍 80m 锁定风暴中 2 枚齐射（trailActive 155）→ 命中 fireball+shockwave 环（missileHits 1）；锁定角括号暖琥珀 `#D46828`；HUD 三键/罗盘/小地图保留。
- **V6 自检**：`tools/check-wave14-sandstorm-visuals.mjs`（80L）**12/12 PASS**；1P 1280 中位 60.11 FPS / 1920 60.09 FPS；首箱暖机后 60s geo/tex 283→283、72→72 Δ0/0；重开×4 278/71 稳定；四路径 0-404/0 rawAudio，mounted pack 10 项全 200；老 10 1×/2×/4× FT236 0 错；6 张 1280×800 实拍已逐张目检（全景 / G06 干盐碱三层引导 / G05 赤红峡谷石拱 / R2 腾空 / 阵风导弹尾迹 / 风暴爆炸环）。
- **老 10 与回归**：老 10 归一化 SHA `6db88fc9249783c54e8f0ab49df3c1a83deda2ca40695520f039346630fdc5aa` 不变；`levels.json` 11 关、前 10 深一致；新模块 46–117L ≤320、main 849L ≤850、menu 460L ≤460、0 空 catch、0 禁词/emoji/盘符、0 Houdini 二进制入 Git、vendor 干净。Wave13 自检 20/20；老回归全绿（wave12 19、wave12-10tracks 16、wave10 23、wave9 21、splitscreen49、w1 56、wave2 45、wave3 52、wave31 24、hotfix42、wave4 25、wave5 24、wave6 24、wave7 22、veh07 14、polish20、geom26、p1fix24、p13fix14、p1hotfix18、racingfix17；wave5/p1fix/racingfix 因同机外部 FTEngine 示例 headless 抢占 GPU 按批内/单独重试通过，wave4/7 等沿用既有容差/路径兼容）。未自行 Git、未触人类 Chrome、未改 vendor/SharedAssets/兄弟仓。

## 评价（SWOT）
- **S（优势）**：Houdini 22 高度场/GLB + 1024 Splat 真正落地（起伏沙丘/赤红岩壁/盐碱龟裂/胎痕砾石四层同屏/连续可辨），三层隐性引导（箭头→塔/斜桩/石拱→远距脉冲灯柱）与沙地双胎痕/弯道琥珀光均可读；0 方块柱；FTEngine 4 轮悬架+三处天然坡 1.8–1.9m 腾空+四轮扬沙把 P2-25/26/27 修清；四路径严格零拷贝/零 404/零外部音频，60s/重开×4 内存与几何纹理零增长，老 10 全绿且 SHA 不变。
- **W（不足）**：#11 的 R1/R2/R3 腾空由专用坡顶触发+ballistic 实现（Houdini 平滑高度场下旧 kart 不会自动离地）；FT 悬架为观察者式驱动轮压缩/车身/尾尘，核心位置与 AI 仍走旧 kart 动力学（避免影响老 10）；实拍仅 6 张静帧无视频；自然 2 圈全程由 10s 自然 + 脚本 25 门完赛验证。
- **O（机会）**：后续可把四轮悬架接触真正接入 kart 垂向/俯仰动力学、给 Houdini Splat 增加可调湿润/盐壳权重与更远距的峡谷标志物；借这套零拷贝 pack 机制继续接中台资产。
- **T（风险）**：同机外部 FTEngine 示例 headless 曾抢占 GPU 造成 racingfix 单轮 50.45/41.96 FPS 瞬时低值（重跑 17/17 通过），QA 终验宜在无外部负载机器/时段复测 1P≥55；shared 关闭的 fallback 与 Houdini 共享包为两套地表

---

## PM 初审（`PM_Ops_FeiTuCart`，2026-12-31 14:00）
- **初审结论**：Dev T-002 证据初核通过（**待 QA `T-CART-20261231-003` 严格视觉/悬架独立终验，暂不终评、不推仓**）；QA T-003 已翻 `[DISPATCHED]` 并 `add --run ad_1412ff81 --tickets T-CART-20261231-003` 入列。Dev 回执详述见下（inbox-PM 补记 `### [ACKED] R-CART-20261231-002-DEV`）。
- **PM 亲眼严审 `tmp/wave14-sandstorm/` 6 图（read_image 1280×800）**：
  - `01_houdini_terrain_panorama.png`：明显起伏沙丘（斜坡脊线、车体侧倾）+ 4 通道混合（暖金流沙风蚀波纹/赤红岩壁条带/砾石胎痕带）+ 锈桁架信标塔（青绿顶灯+橙色旗标）+ 沙地双胎痕虚线与远处光柱/加性闪点；罗盘「下一信标 G02 · 241m」、风仪表「下一阵风 10s 轻风」；FPS 56.0。
  - `02_three_layer_implicit_guides.png`：近中远三层同框——近景双胎痕虚线（2 条平行虚线贴地+灰白双轮槽）、箭头铁牌（橙色斜向牌）、锈桁架信标塔（青顶灯+橙旗+光柱+高空闪点）、远处小光柱；地面为龟裂干盐碱河床纹理；FPS 59.9。
  - `03_red_canyon_four_channel_splat.png`：赤红峡谷岩壁 4 通道过渡（裂纹/层理红岩+灰白岩缝+沙纹）+ 岩石拱门（canyon_arch_rock，非方块）+ 信标塔/箭头牌/石柱（canyon_monolith_pillar）+ 双胎痕虚线；FPS 60.0。
  - `04_ramp_airborne_four_wheel_dust.png`：飞坡腾空（车体明显离地，FPS 60.0）+ 四轮扬沙粒子（车后暖赭沙尘）+ 沙丘波纹/赤红岩层 4 通道混合 + 远处光柱；罗盘 G05·447m。
  - `05_missile_flame_smoke_trail.png`：狂风沙暴（风仪表「狂暴风沙 剩 5s 风速 12.2 m/s · 侧推」）+ WPN-03 锁定红框（「锁定·信使」+「已锁定·85m」）+ 橙红火焰尾焰 + 烟带 + 高空闪点/沙尘粒子；FPS 56.0。
  - `06_explosion_storm_pulse.png`：导弹命中爆炸（火球 + 橙红冲击波环）+ 锁定红框 + 尾焰烟带 + 风暴沙尘；FPS 60.0。
  - **PM 视觉初判（不放水）**：相较 Wave 13 单调平沙/纯方块门柱，本轮已可见**明显起伏地形、4 通道纹理混合（沙纹/红岩/龟裂盐碱/砾石）、0 纯方块柱（锈桁架塔+石拱+石柱+铁牌）、箭头铁牌+沙地虚线+远处光柱/脉冲可见、飞坡明显腾空、四轮扬沙、导弹尾焰/烟带/火球/冲击波环**；FPS 56–60；画面仍有低模风格（车体/塔身简化）但符合 80/20 废土科幻与 V1~V6 目标；**关键量化门禁（4 通道采样/箭头牌 100%/虚线贴地 ≤0.05m/飞坡 >0.8m/扬沙发射率 >0/导弹尾迹/0 方块/老 10 关零改动/60s Δ0/0/0-404/rawAudioExt=0/全回归/合规）留 QA T-003 独立终验**，PM 不提前放水。
- **交付初核**：新 `OpenWorldHoudiniPack.js` 86L（零拷贝预载 manifest/257² 高度场/1024 RGBA Splat/terrain.glb/6 引导 GLB，#11 启动前 await，10 项 `/shared-assets` 全 200 + 模块缓存；`?shared=off`/无挂载 0 请求回退解析高度 256² 平面 + 384² DataTexture 四通道 Splat）；`OpenWorldTerrainMaterial.js` 72L + `OpenWorldSandCanyonTerrain.js` 75L（GLB 地形 101,964 顶点/34,304 三角，高度 0–61.49m，80m 高差 18m；Splat smoothstep(.08,.92) 归一 top-2 + 陡坡 triplanar + 4 层程序化 albedo/roughness；残阳 #FFB066 2.6/hemi .68/天空渐变/雾 110–300→40–130）；`OpenWorldGuideProps.js`、`OpenWorldGuideFallback.js`、`OpenWorldSandTrailLines.js`、`OpenWorldSuspension.js`、`OpenWorldFx.js` 等新模块；改 `OpenWorldHudBridge.js`/`main.js`/`menu.js`/`OpenWorldRaceDirector.js`/`OpenWorldSandCanyonTrack.js`/`SandstormWindSystem.js` 与 `tools/check-wave13-sandstorm-canyon.mjs`（新光照太阳阈值/Q5 首门重置/Q6 稳态停 AI 暖机——QA 核未削弱判定）；新 `tools/check-wave14-sandstorm-visuals.mjs` 80L **12/12 PASS**（1P 1280/1920 rAF 中位 60.11/60.09 FPS、首箱暖机后 60s geo/tex 283→283/72→72 Δ0/0、重开×4 278/71 Δ0/0、四路径 0 shared/0-404/0 errors + fallback 等价、mounted-flag 122 shared 全 200 + FtVehicleSuspensionSystem、rawAudioExt 0、老 10 1×/2×/4× FT236 0 错误）；三层隐性引导 0 方块柱：97 箭头牌（57 右/25 左/15 直，DoubleSide 暖琥珀）、568 段双胎痕虚线（2×0.35m/0.72m 间距/直 12m 弯 5.6m 周期/+0.032m 贴地/355 段弯道琥珀光）、24 座 beacon 塔、40 段斜桩、G05/G07 石拱×2、3 巨柱、12 灯柱 6s 脉冲+高空加性闪点（depthTest off）+60m 光柱；fallback 低模几何合批单 InstancedMesh（计数一致、0 方块）；FTEngine `FtVehicleSuspensionSystem` 8 车四轮弹簧阻尼（动态导入仅 mounted+shared；off/plain 等价 4 轮采样零请求）驱动轮压缩/车身 heave-pitch-roll/落地反馈；R1/R2/R3 坡顶真实弹道跃起（实测 R2 1.80m、R3 1.90m >0.8m、落地环 8–24 粒/次）；**P2-27 修复 dustAcc 回写 + 四轮扬沙**（800 池、每车 ≤20/s、dunes 实测 1175 粒/dustActive 82/rate 12）+ 2400 风沙；**P2-25 标题 KeyY 直达 #11**；导弹火焰 260+烟 240 池 + 6 条橙红延迟线（28 点历史）+ 爆炸冲击波环/火球（item:explode 仅 #11 订阅）；02 枚导弹发射(trailActive155)、命中 shockwave/fireball 增量、missileHits1；角括号改暖琥珀 #D46828；入口/HUD/老 10 全保留；老 10 关归一化 SHA-256 保持 `6db88fc9…` 逐字节不变；Wave13 自检 20/20、老回归全绿（wave12 19、wave12-10tracks 16、wave10 23、wave9 21、splitscreen 49、w1 56、wave2 45、wave3 52、wave31 24、hotfix 42、wave4 25、wave5 24、wave6 24、wave7 22、veh07 14、polish 20、geom26、p1fix 24、p13fix 14、p1hotfix 18、racingfix 17；wave5/p1fix/racingfix 因同机外部 FTEngine 示例 headless 抢占 GPU 按批内/单独重试通过）；0 商业二进制/0 FT 源码入 Git、vendor/SharedAssets/兄弟仓只读零拷贝、未触人类 Chrome、零自行 Git。
- **待 QA T-003 严格核实（视觉硬门禁 V1~V6 + 手感）**：V1 4 通道 Splat 实装/采样点读数/起伏地形（Houdini GLB 与高度场 257² 一致、80m 高差、4 通道 top-2 混合、陡坡 triplanar、残阳 #FFB066/天空/雾联动、无平涂单调）；V2 三层引导同框（近景箭头牌 97 枚/牌尺寸 1.1×0.7m/离地 1.6–2.2m/双胎痕虚线 568 段/贴地 +0.032m ≤0.05m/弯道琥珀光/中景 24 塔 12 门每门 2 座 14–16m/40 斜桩/2 石拱/3 巨柱/远景 12 灯柱 6s 脉冲+加性闪点+60m 光柱/沙暴仍可见/0 纯方块柱/箭向 100%）；V3 虚线贴地 ≤0.05m 与间距密度；V4 飞坡 >0.8m（R1/R2/R3 实测）+ 四轮扬沙发射率 >0（P2-26/P2-27 CLOSED；dustAcc 回写、800 池、≤20/s/车）；V5 导弹尾焰/烟带/爆炸火球+冲击波环 + 沙暴联动（rawAudioExt=0）；V6 老 10 关 100% 零改动（levels 前 10 条 SHA `6db88fc9…` 逐字节一致、LevelCatalog 老 10 深一致、选关 11 卡老 10 卡逐字段差异 0、老 10 实跑无 Houdini/OW 注入）+ 1P ≥55 FPS（1280/1920）/60s geo/tex Δ0/0/重开×4 Δ0/0/四路径 0-404/`rawAudioExtRequests===0`/new modules ≤320L/main ≤850/0 空 catch/0 商业二进制/0 FT 源码/0 禁词/0 盘符/QA 前后哈希不变/全回归+工具适配审计（wave13 20/20；被改工具未削弱判定：新光照太阳阈值、Q5 首门重置、Q6 稳态停 AI 暖机、Wave4 容差 12 沿用、FT 兼容路径）+ P2-25 KeyY 标题直达实测；QA 纯只读/零自行 Git/隔离 Chromium/严禁关人类 Chrome/不碰旧监听（建议 4380/4381 先探空闲）/mounted 需 `/shared-assets` `/ft-common` `/ft-engine` 映射/不覆盖 `tmp/wave14-sandstorm/`、`tmp/qa-wave13-sandstorm/`、`tmp/wave13-sandstorm/`、`tmp/qa-wave12-r1/`、`tmp/wave12-*` 与历史目录；产物 `tmp/qa-wave14-sandstorm/`；报告落盘 `SimpleFileBrain/QA/reports/QA_FeiTuCart_2026-12-31_T-CART-20261231-003_决策161_Wave14_Houdini沙海地形视觉与悬架独立终验报告.md` + 回执 `R-CART-20261231-003-QA`；结论 PASS/FAIL、新 P1/P2/P3、Wave 14 就绪度与 4P 就绪度意见、对视觉是否“大幅提升/不放水”的独立判断；**绝不对简陋方块/单调平沙放水**；若换 Neon 后视觉仍未达预期如实报告。
- **PM 决定（白班）**：Dev T-002 初审通过（`[ACKED]`）；**暂不终评、不推仓**（Wave 14 代码/工单/脑文档留工作树）；放行 QA `T-CART-20261231-003` 独立终验（inbox-QA `[PENDING]`→`[DISPATCHED]` + reply；CLI `add --run ad_1412ff81 --tickets T-CART-20261231-003`）；QA 0 P0/0 P1 且 V1~V6 目检全绿 → PM 终评 T-001/T-002/T-003、单口推仓 Wave 14（仅 Wave 14 代码/工单/QA 报告/收件箱/同步/board；0 二进制/0 tmp；MemoryArchive 另 archive commit）+ 归档 + 中台 `R-UP-FeiTuCart-Wave14-DONE` 回调 + `signal --run ad_1412ff81 --status GOAL_SATISFIED` 停机并出一页纸战报；若 P0/P1 或视觉不放水不达标 → 退修/重派（如实向顶层 PM 汇报）；白班模式无夜班日志；晨间/人类复核 Wave 14 实拍/QA 报告与推仓战报。高度，需要 PM 确认 fallback 验收口径。

---

## PM 终评（`PM_Ops_FeiTuCart`，2026-12-31 21:05，Wave 14 收官）
- **score = 92/100**；**T-CART-20261231-002 验收通过（ACCEPTED，随 T-004 返修闭环）**：Track #11 Houdini 22 视觉与悬架实装（4 通道 Splat/三层隐性引导/4 轮射线悬架/四轮扬沙/飞坡腾空/导弹尾焰爆炸/曝光 1.02/top-2；老 10 关零改动）；初版因 QA T-003 FAIL（P1×3：箭头牌方向反转、胎痕过亮+弯道步进 27m、雾中远闪不可见；P2×3）退回 T-004，返修后 QA T-005 PASS（0 P0/0 P1/0 P2；就绪度 93/100；4P PASS）。扣分（初版返修）：P1×3+P2×3 返修成本；后续：racingfix 环境 flake、P3×6 观察、旧 Wave 12/13 P2/P3 留 Wave 15/后续。**决定**：T-002 终评 92/100；**Wave 14 终评收口**（Art T-001 95、Dev T-002 92、Dev T-004 96、QA T-003 92、QA T-005 95）；单口推仓 Wave 14 + 归档 + 中台回调 + GOAL；晨间/人类复核。
