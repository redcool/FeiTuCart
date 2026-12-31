# QA_FeiTuCart 独立终验报告 · T-CART-20261231-003（决策 #161 Wave 14）

- 工单：`T-CART-20261231-003`（P0；PM 2026-12-31 14:00 放行；纯只读 QA，零业务改动，零自行 Git）
- 被测：`FeiTuCart` Track #11《沙海狂风峡谷》Wave 14（Houdini 起伏地形/4 通道 Splat/三层隐性引导/4 轮悬架/飞坡/扬尘/导弹表现）+ 老 10 条 100% 零回归
- 基线：HEAD `a330e99` + Wave 14 工作树（**实测 8 新 + 8 改 = 16 个非脑业务文件**；工单/PM 文案称 17=8新+9改，`content/data/levels.json` 与 `LevelCatalog.js` 均未改，见 P3-3）
- 终验结论：**FAIL（0 P0 / P1×3 / P2×3 / P3×5；QA 自评 78/100；退回返修 V2/V3/V5 视觉硬门禁，修复面小）**
- 老 10 条零改动红线：**PASS（levels 与 HEAD 逐字节一致，老 10 归一化 SHA `6db88fc9249783c54e8f0ab49df3c1a83deda2ca40695520f039346630fdc5aa`）**
- P2-25（KeyY）/ P2-26（飞坡不腾空）/ P2-27（扬尘不发射）：**全部 CLOSED（独立核实）**
- 回归套件：**23/23 全绿**（Wave 14 新自检 12/12 + 既有 22 套；其中 polish/geom26/p1fix/p1-hotfix 4 套旧 32 车/4P 边界检查抖动经 try2/try3 通过，如实留档；见 §12）
- QA 探针门禁合计：gen 6/6 + A-final 19/19 + B-final **31/37** = **62 门，56 过 / 6 未过**（6 未过对应 P1×3 组与 P2×3）

---

## §0 结论摘要（PM 决策用）

| 维度 | 结论 |
|---|---|
| P0 | **0** |
| P1（阻断推仓/退修） | **3**：P1-1 V2 箭头牌方向反转/右弯牌背面朝来车（97 块全部错误或不可读）；P1-2 V3 硬门禁数值未全绿（弯道箭头间距 27m>25m；胎痕透明度 0.58/0.46/0.88 vs 0.18–0.24，实拍偏亮近白线；间距 0.717 vs 0.70）；P1-3 V5 阵风雾中远景闪光/光柱不可见（材质 fog=true，325m 闪光投影点亮度 89 vs 周围 148，Δ−59） |
| P2 | **3**：P2-1 V1 曝光 1.12（规范 0.95–1.05，WastelandTheme.js:261 沿用）；P2-2 V3 沙线顶点离地最大 0.135/0.114/0.182m（≤0.05 门槛；heightAt 0.5m 缓存键量化，非整体悬浮）；P2-3 材质 shader 只置零单一最小通道→三通道混合（规范 top-2，源审计） |
| P3 | 5 条：胎痕间距 0.717（+0.017）；Houdini 高度场峡谷壁抬升最大 11.2m（较解析 44m 低，如实）；文件数 16≠17；check-wave13 工具 Q6 稳态改为静置（QA 独立行车 60s Δ0/0 已补测）；triplanar 仅 G 层（记录） |
| V1 起伏/Splat/四色可辨/光照 | **PASS**（+P2-1/P2-3/P3-2/P3-5 偏差记录） |
| V2 三层隐性引导 | **FAIL**（P1-1 箭头方向；其余计数/0 方块柱/贴地/同框/位置/间距直道 48m 均 PASS） |
| V3 沙地虚线与箭头间距 | **FAIL**（P1-2 透明度+弯道间距；P2-2 贴地量化；其余周期/带宽/发光/材质 PASS） |
| V4 悬架/飞坡/扬沙 | **PASS**（R1 7.52m / R2 3.37m / R3 2.28m；落地环 ≤24/次；FT 悬架 8 车；扬沙 per-kart 直行 11.58/s、漂移 19.86/s、岩床 4.84/s=0.42×；P2-26/27 CLOSED） |
| V5 导弹/沙暴 | **FAIL**（P1-3 雾中远闪光；导弹尾迹/爆炸/沙暴氛围/远光强度均 PASS） |
| V6 性能/稳态/四路径/入口/老 10 | **PASS**（1P 60.13/60.15 FPS；60s 行车 Δ0/0 283/77；重开×4 Δ0/0 278/76；HUD 0 重叠；四路径 0 错误/0 rawAudio；老 10 FT 236 零注入零 Houdini 请求；KeyY 直达） |
| 就绪度意见 | **Wave 14 暂不推仓**：按 Art 决策 #161 §4「V1~V6 任一硬门禁不过→退回重做」，V2/V3/V5 未过；建议 PM 退修 Dev（改动集中在 `OpenWorldGuideProps.js` 箭头朝向/间距与 far flare 材质 `fog:false`、`OpenWorldSandTrailLines.js` 透明度/间距、`OpenWorldTerrainMaterial.js` top-2、`WastelandTheme`/#11 曝光 1.0；约 10–20 行），返修后 QA 快审即可转 PASS（预计 92+） |
| 4P 既有能力 | 未改动老 10/4P 逻辑；既有 22 套回归含 4P 套件全绿（见 §12） |
| 老 10 条 100% 零改动 | **PASS**（SHA/深比较/生成器/LevelCatalog/选关/实跑三重证据） |

---

## §1 范围、方法与只读约束

- 纯 QA 只读：不修改 engine/content/tools/SharedAssets/兄弟仓；探针脚本与产物全部落 `tmp/qa-wave14-sandstorm/`；16 个业务文件 QA 前后 sha256 一致（`_hashes.before.json` / B-final hashes changed 0）。
- 独立三件套：`genprobe14.cjs`（静态/合规/老 10/生成器/工具审计，6 门）、`qa-wave14-a.mjs` + `rejudgeA14.cjs`（入口/选关/零回归/老 10 抽验/shim，19 门）、`qa-wave14-b.mjs` + `rejudgeB14.cjs`（V1–V6 真机 + 闭环回归，37 门）；另有 `_diag14.cjs`（Houdini 高度场/草稿诊断/Splat 原始 PNG 解码）、`_diagArrow*.cjs`（驾驶员视角箭头牌特写）、`_diagDust14.cjs`（per-kart 扬尘速率）。
- 浏览器：QA 自启隔离 headless Chromium（Playwright Chromium），绝未关/扰人类 Chrome；QA 自有 4360（dev-server）/4361（plain 静态）服务为 QA 进程，收尾已关闭并验端口释放。
- 目检：QA 实拍 **27 张**（1280×800/1920×1080 + 3× 裁切）× 亲眼 read_image；Dev `tmp/wave14-sandstorm/` 6 图只读亲眼目检用于对照（未覆盖）。

---

## §2 静态/合规/资产（gen 6/6 PASS，详 `genprobe14-report.json`）

- 文件：8 新 + 8 改 = 16（详见 §13；`content/data/levels.json`、`engine/src/generated/LevelCatalog.js` 未改）。行数：新模块 46–98 ≤320，`main.js` 849≤850，`menu.js` 460≤460，Track 79 / Wind 117 / Director 60 / Terrain 75 / Hud 94 / check13 117 ≤ 预算；`node --check` 0 错；0 空 catch。
- 合规：禁词 0 / emoji 0 / 新增 engine+content 0 盘符、0 晚建词、0 外链；0 新增或跟踪 Houdini 二进制入 Git（`newBin 0`、`trackedH 0`）；`engine/assets`、`content/assets` clean；`engine/vendor/FTCommonTools` clean；`../FTCommonTools`、`../FTEngine` dirty 0；`../SharedAssets` 非 Git（无 `.git`）。
- 外部包（只读零拷贝）：`../SharedAssets/tracks/houdini-sandstorm-canyon/` 含 manifest(6799B)+7 GLB+heightfield 257²+splat 1024² PNG；**逐项 sha256 与 manifest 一致**；splat/heightfield sha 校验一致；6 件引导道具名齐全（`guide_arrow_signboard / guide_beacon_tower / guide_flare_pylon / guide_cliff_chevron_rail / canyon_arch_rock / canyon_monolith_pillar`，terrain GLB 34,304 三角形）；**仓库内 0 拷贝**。
- 老 10：`levels.json` 与 HEAD `a330e99` **逐字节一致**（`lvIdentical true`），前 10 条归一化 SHA = `6db88fc9…` = HEAD；LevelCatalog 与 HEAD 逐字节一致；`generate-tracks --verify` exit 0/ok/45 对/S_max 0.7103（参考 0.6735）；`--all --dry-run ×2` stdout 哈希一致且老 10 cp3d 不变；`generate-openworld-sandstorm`（tmp 副本）×2 逐字节一致且与仓内一致；旧 10 篡改守卫 exit 1 且文件未动；levels sha 前后不变。
- 工具审计：仅 `tools/check-wave13-sandstorm-canyon.mjs` 被改 8 行——① gust 太阳阈值 `<1.25`→`<2.3`（对应新光照 sun 2.6→2.05，仍判别阵风调暗）；② Q5 首门重置补位置与字段复位（防跨门误计圈）；③ Q2 复位补字段（eliminated/respawn/airborne/spin/hitFreeze 等）；④ Q6 60s 稳态改为「首箱预热 + 全场 AI 锁定/玩家静置」（Δ0/0 断言保留）→ **P3-4**：该稳态不再在行车中测，QA 在 B 探针独立复测「首箱预热后 autopilot 全程驾驶 60s」Δ0/0（283/77 全程不变）PASS。新 `check-wave14-sandstorm-visuals.mjs` 80L/12 项（自检仅作对照）。

---

## §3 老 10 条 100% 零回归（PASS）

- 静态：§2（levels/LevelCatalog 与 HEAD 逐字节一致、生成器/旧 10 篡改守卫）。
- 选关面板（A-final）：11 卡 5×3 @1280/1920；老 10 卡与 Wave 12 QA 基线**逐字段差异 0**（id/name/arch/meta/state/roadPts/hasOverpass/unlocked/svgChildren，矢量点串 10/10 一致）；#11 卡「沙海狂风峡谷 / 大世界·沙海狂风峡谷」默认解锁；Wave 9 strict `10000000001`→完赛 Track1 `11100100001`（5/11）、URL/持久化/切换/reset、规则 4×11=44/44 全过；`#track` 名称同步。
- 实跑抽验（mounted 1/6/7）：races 24.9/20.5/24.7 m/s；FT ft-instance 236/236（vis 102/103/…）；**无任何 Wave14/13 注入**（`isOpenWorld false`、无 director/wind、`wave14Names []`、guide/susp 均 null、`.ow-hud 0`）；6 锈都 cp3d 26/lake null/biome `ruin_monolith`；7 东旧兵工厂 overpass 16.6m/piers；每关 0 错误；该页 **Houdini 包请求 0**；shared 148 全 200、0 4xx、0 rawAudio（B-final PASS）。
- 回归套件（见 §12）：wave13 20/20、wave12-tracks 16/16、wave12-scifi 19/19、wave10 23/23、wave9 21/21、splitscreen 49/49 等全绿。

---

## §4 V1 Houdini 起伏地形 / 4 通道 Splat / 四层可辨 / 光照（PASS + P2-1/P2-3）

- 入口（KeyY 直达，P2-25 复核）：intro #11 8 车 2 圈；pack ready/source shared；`terrainSource 'houdini-terrain-glb'`，**position 101,964 顶点 / index 102,912 = 34,304 三角形**；heightfield 257² minY 0 / maxY 61.4914；共享 Splat 1024²、colorSpace `''`（three `NoColorSpace`，线性）、flipY false、aniso 8、premultiply false、wrap clamp；h.layers `flowing_fine_sand / weathered_red_canyon_cliff / cracked_alkali_riverbed / implicit_track_tire_rut_gravel`；材质 key `ow-splat-top2-triplanar-v1`。
- 起伏：`heightAt` 与 257² 高度场独立双线性复算最大偏差 **0m**（400 点）；80m 视野 12×12（x80–520,z60–500）高差 **45.75m**（0→45.75，门槛≥4m）；峡谷横剖面 9 条（3 段×3 处，±140m 步进 10m）壁面最大抬升 **11.2m**（seg2 f.75 floor 6.1→17.3；**P3-2**：Houdini 高度场峡谷壁较 Wave13 解析地形 44m 低，起伏主体在东/西沙丘与中心台地 41.73m，资产如此，如实记录）；5 区 zoneAt 正确；NaN 0。
- Splat 权重图（QA 以原始 PNG + pngjs 独立解码，避免 canvas 预乘 alpha 丢失权重通道）：4 通道主导占比 **R 74.0% / G 16.8% / B 4.5% / A 4.7%**（均被采样）；每像素 RGBA 和=255 **100%**（RGBA8_NORMALIZED_SUM_255）；均值 [153.2,73.6,18.5,9.6]；相邻硬跳 1.63%（边界，经 smoothstep(0.08,0.92)+双线性+过渡带柔化）；伪彩 `_splat_pseudocolor.png` 亲目检：中心大片 R 流沙、环形 G 崖壁带、B 盐碱斑块、A 环线胎痕带，形状自然无马赛克/方块，符合「4 通道均被采样、≥1024²、无硬边马赛克」。
- 4 层程序化 albedo 256² 均色：R [168,132,83] 暖金流沙 / G [123,62,36] 赤红岩 / B [176,172,159] 冷灰盐碱 / A [108,101,90] 砾石带；两两 ΔRGB 96/86/173/68；层色域 srgb、aniso 8、4 个 uniform uR/uG/uB/uA 全在。运行时 `splatTex` 1024² 线性。**P2-3**：shader 只把单一最小通道置零→三通道同时混合（规范 §1.2 要求 top-2 层，第三层≥0.08 只做高度/坡度修正）；**P3-5**：triplanar 仅 G 层，R/B/A 平面世界 UV（可接受，记录）。
- 四层可辨（1280×800 实拍中心区采样，02/03/04/05）：dune meanRGB [112,80,53] lum .333 warm 33.3% highSat 6.7%；canyon [121,85,55] lum .354 warm 44.4% highSat 25.7%；basin [129,93,60] lum .384 dark 26.4%；tire-band [105,65,35] lum .280 dark 51.2% redBrown 13.5%；四图粉/纯红/纯蓝均 0；层次差（basin 最亮、tire 最暗且红棕最高、canyon 高饱和、dune 暖金）可辨；05b 爆炸近景（[154,123,86]）与 06 G05 四层同框亲眼目检。**「大幅提升/不放水」QA 判断：V1 视觉层面确为大幅跃升（起伏沙丘+赤红层理+盐碱龟裂+砾石胎痕带宽+残阳侧逆光+四层混合而非单调黄沙），但曝光 P2-1 偏高。**
- 光照：sun `#ffb066` 2.6（仰角依据 pos(-380,150,260) ≈18.1°，规范 12–18° 上限附近）、hemi 0.68 `#ffd9a8/#6b4a33`、雾 110/300 `#c99a66`、skyTex 512×256 渐变 `#33474F→#8FA0A0→#E8B36A→#C99A66→#8A6A4E`、ACESFilmic。**P2-1**：`renderer.toneMappingExposure` 实测 **1.12**（规范 §1.2 0.95–1.05；由 `engine/src/world/WastelandTheme.js:261` 覆写 1.12，Wave 14 沿用废土主题曝光，未对 #11 收敛）。02 实拍顶部 6% 行天空均值 [171,177,174]（偏冷灰蓝）vs 地表暖调 warm 33.3%，冷天/暖地对比成立。
- 实拍：02_v1_dune_sand / 03_v1_red_canyon_wall / 04_v1_cracked_basin / 05_v1_tire_rut_band / 05b / 06_v1_G05_four_layer / _splat_pseudocolor（均 1280×800/1024² 亲眼目检）。

---

## §5 V2 三层隐性引导（FAIL：P1-1；其余子项 PASS）

- 0 方块柱：`guideStats {source:'shared', arrows:97, beacons:24, flares:12, chevrons:40, arches:2, monoliths:3, blockPillars:0}`；实际实例数组 97/24/12/40/2/3；**门组 12 门 BoxGeometry 子网格 0**（仅光柱）；引导组内 >6m BoxGeometry 0；场景 `ow-guide-props / ow-sand-guide-lines / ow-beacon-lamps / ow-flare-glows / openworld-wheel-dust / openworld-wind-sand / ow-missile-fx / openworld-terrain` 全部在位；Houdini 引导 GLB 实例化（74 文件大小见 manifest；无纯方块柱）。
- 三层同框（G06 干盐碱视角，投影入画计数）：近景箭头 2（39/65m）+ 沙地虚线车前 60m ✓；中景塔 6（42–381m）；远景灯柱/闪光 2（343/652m）；实拍 06/07 亲眼目检：近景箭头牌+双胎痕虚线、中景锈桁架信标塔（青灯+橙旗+光柱）、远景灯柱/光束/闪点；G05 石拱+巨柱+塔+箭头牌+虚线同框；05 石拱 `canyon_arch_rock` 与两处崖拱（G05/G07 净宽 halfW 18）亲眼可辨。
- 贴地/位置：塔 y 偏差 0–0.019m（基座 −0.15 埋深）、灯柱 0m、斜桩 0m、石拱 0m、巨柱 0m（距路线 297/470/362m ≥60 不可达）；箭头贴地 0m；箭头侧向 |lat| **17.40m**（halfWidth 14 + 3.4 路缘外，不侵入行车线）。
- 数据层方向一致：97 支（右 57 / 左 25 / 直 15）；按「箭头→下一目标门」方位 vs 路线切线独立复算：**符号矛盾 0/97**；直行牌最大偏角 0.243 rad；右/左牌在尖弯处偏移最大 1.385 rad 但符号正确；直线间隔 48m（45–60 ✓）。
- **P1-1（V2 FAIL）箭头牌屏显方向反转 / 右弯牌以背面朝来车**：`OpenWorldGuideProps.js:52-53` 注释假定资产默认箭头朝左、仅右弯 yaw+π；QA 去程驾驶员视角实拍显示未翻转牌正面白色箭头实际朝**右（>）**——08b/08d（左弯 s=61）、10d/11d（驾驶员视角左弯牌）均见清晰「>」；10e/11e 直行牌（s=142）亦见「>」；由此 25 左弯牌显示右箭头（应 ◀）、15 直行牌显示右箭头（误导）；57 右弯牌翻转 180° 后以背面朝向来车，12c/11c 在同投影处仅见橙色背板/栅条、无可读箭头（源审计 DoubleSide 本应镜像为 ◀ 亦与右弯相反）。**结论：97 块全部方向错误或不可读**（数据层 dir/yaw 公式内部自洽，但与 GLB 资产实际箭头朝向相反）。修复：资产箭头按实际朝向取反（左弯 yaw+π / 右弯不翻）或翻转贴图/几何并保证正面朝驾驶员，straight 牌用双向/直行牌；复核：驾驶员视角特写（09c–12c 方式）三向箭头均指向下一门。
- 实拍：06_v1_G05_four_layer、07_v2_three_layer_G06_basin、08b/08d/09c–09e/10c–10e/11c–11e/12c 箭头牌特写与裁切、15 gust G06、05b 爆炸近景（均亲眼目检）。

---

## §6 V3 沙地虚线与箭头间距（FAIL：P1-2a/P1-2b，P2-2、P3-1）

- 贴地（**P2-2**）：racing 状态下暗/亮边/发光三网格顶点离地偏差（y−(heightAt+0.032)）抽样最大 **0.135 / 0.1139 / 0.1822m**（目标 +0.032，门槛 ≤0.05；2000/2000/2130 点级抽样；原因：`heightAt` 0.5m 缓存键取整 + 几何 float32 坐标在陡坡处个别顶点偏移，非整体悬浮/穿模；Dev 自检 909 点测得 0.000m 系缓存态差异）；depthWrite false + polygonOffset −2 + yOffset 0.032，无 z-fight 闪烁（目检 05/06/07 连续帧贴合、无穿模）。
- 双胎痕几何：中心 ±(−0.361 / +0.356)m、**中心间距 0.717m**（规范 0.70，+0.017，**P3-1** 轻微）；带宽暗 0.35–0.38m（规范 0.35）；周期 **直行 12m（10–14✓）/ 弯道 5.6m（4–6✓）**；dashes 568、glowDashes 355（弯道外侧 70% 发光、30% 断续）；发光段 |lat| 14.48–14.78m（≥halfWidth 14 → 仅弯道外侧）；glow 加法混合/depthWrite false；顶点 21156/42312/4260。
- **P1-2b 胎痕透明度**：材质 opacity dark **0.58** / edge **0.46** / glow 0.88（规范 0.18–0.24，实测 1.9–2.4 倍）；暗槽顶点色 (0.102,0.068,0.042) 极暗 + 亮边 (0.60,0.43,0.20)；实拍 03/05/07 双胎痕呈明显浅色/奶白虚线（05b 在日照下中心区 meanRGB [154,123,86]），视觉偏亮近白线，与「不画白线、alpha 0.18–0.24」不符。
- **P1-2a 箭头牌间距**：直线 [48]m（45–60 ✓）；**弯道 [27]m（规范 18–25 ✗，超上限 2m）**；源位置 `OpenWorldGuideProps.js:53 s += curve ? 27 : 48`。

---

## §7 V4 四轮悬架 / 天然飞坡 / 四轮扬沙（PASS；P2-26、P2-27 CLOSED）

- 悬架（mounted）：`source 'FtVehicleSuspensionSystem'`、ftReady true、vehicleCount 8、totalSteps 352、frames 44；玩家 4 轮压缩 [0.55,0.003,0.326,0]（3/4 接地，起点横坡 FT 竖直车身观察者部分轮悬空；其余车 2–4/4）；heave/pitch/roll 运行；动态返回 `k.owSuspSource` 全 8 车，`_owSusp.compression[4]` 均有限；plain/off 四路径回落 `equivalent-4wheel`（0 请求）。注：FT 为观察者（核心位移/圈速/AI 仍走既有 kart 动力学，不改变老 10）。
- 飞坡腾空（P2-26 CLOSED，三处天然坡独立实测，从坡前 46m 以 30m/s 真油门 W 驶向）：**R1 峰值 7.52m**（腾空 17 帧，落地 true，fall 0，落地环 1 次/24 粒，落地后 4 轮压缩 [0.416,0.172,0.079,0]，落地 shock 0.96）；**R2 峰值 3.37m**（10 帧，环 1 次/20 粒）；**R3 峰值 2.28m**（8 帧，环 1 次/16 粒）；三者 >0.8m 门槛与落地环 ≤24/次均 PASS；实拍 11（R2 明显离地）/11b（R3）/11c。
- 四轮扬沙（P2-27 CLOSED）：dune_east（route G02–G03 中点，直行 34.6m/s）`dustEmitted` 增量 119、dustPerKart=65、dustActive 76、自读活跃粒子 76（距地 0.05–1.22m，≤1.25）；色 `#c8a36a`（规范 #C8A36A）/opacity 0.72；池 dust 800（geo 800）/wind 2400（geo 2400）；源头 4 轮位发射（±0.95 右/±1.35 前）。**per-kart 独立速率（`_diagDust14` 以 dustPerKart 增量测，避开全局 stats.dustRate 被后处理 AI 车覆盖的坑）**：直行 **11.58 粒/s**（8–12 ✓）、漂移滑移 0.40 rad≈23° 时 **19.86 粒/s**（12–20 ✓，k.owSlipAngle 为弧度）、岩床（red_canyon 4.84 粒/s = 0.42× 沙地 ✓）；实拍 12b（route 行车，四轮后扬沙暖赭尘团可见、无逆行横幅干扰）。
- 无坠落/NaN/卡死死（三轮全程）；地面/沙丘/岩床物理与 Wave 13 一致（surfaceFactors 未变，dune .88/.85/.62/1.35/1.15）。

---

## §8 V5 导弹尾迹/爆炸/沙暴（FAIL：P1-3；其余 PASS）

- 首箱必出 WPN-03：站上箱 0 → 1560ms 后 `item missile_pod`（count 1）/firstMissile true/HUD「WPN-03 追踪导弹巢」。
- 锁定/开火：目标 53.5m、`lock {hasTarget true, locked true, progress 1}`、label「已锁定 · 53m」、角括号色 `rgb(212,104,40)`（暖琥珀 #d46828，非荧光粉）；按 E → missilesFired 2 / shots 1 / item 清空 / 活跃导弹 4（含 AI）；命中后同时 shockwaves/fireballs/explosions +2（6→8）、missileHits 1 / hits 1 / 目标护甲 53.4、Synty spawns 225。
- 尾迹：可见轨迹线 4 条/28 点/折线长 **409.1m（≥18m）**、trailSpawned 422、trailActive 138、smokeActive 192–240（池 240）、activeMissiles 4；火焰 260/烟 240/轨迹线 6×28/冲击波环 4/火球 4 预分配；爆炸火球+冲击波环+碎片在 05b 实拍亲眼可见（巨大火球/环/橙黑碎片）。
- 实拍 13_v5_missile_storm_trail（阵风中 0:15.80 发射，橙焰团+光晕+锁定「新兵」53m+狂暴风沙 HUD）、14_v5_explosion_fireball_shockwave（实拍爆炸瞬间）、05b_v3_sand_dashes_closeup（爆炸近景：巨大火球/冲击波环/橙黑碎片，亲眼目检）。
- 沙暴氛围：阵风 phase gust/active、风速 12.21、雾 [40.6,131.5] `#ba8f5f`、sun 2.05 / hemi 0.56、风粒 2400、op 0.82、HUD「狂暴风沙 剩 5s / 风速 12.2 m/s · 侧推」；G06 入画塔 2；**P1-3 阵风雾中远景闪光/光柱不可见**：`flarePoints.material {fog:true, depthTest:false, blending:2, order:6}`、`beam material {fog:true, opacity:0.14}`；≥260m 闪光顶点强度 0.32（脉动低）且被雾覆盖：G07 325m 投影点(483,248) 实拍亮度中心 **89** vs 周围 8 点 **148.2（Δ−59.2）**，无任何高光；实拍 15_v5_gust_G06_far_flare 亲目检：雾中只有近/中景塔/旗/近灯柱，260m+ 远景闪光/光柱完全消失（晴朗 07/02 中可见远端光柱/闪点）。未达 V5「雾 40/130 下仍拍到光柱/闪点」。修复：far flare PointsMaterial 与 beam MeshBasicMaterial 设 `fog:false`（或按距离衰减补偿），远闪光在阵风下提亮。

---

## §9 V6 性能 / 稳态 / 重开 / 四路径 / 闭环（PASS）

- 1P 性能与 HUD：1280×800 rAF 60.13/60.12/60.13（中位 **60.13**）；1920×1080 60.12/60.15/60.16（中位 **60.15**），均 ≥55；可见 HUD 8 面板（ow-compass/ow-wind/ow-status/hud-minimap/hud-speedo/item-slot/#ft-fps-hud/hud-standings）@两分辨率 **重叠 0 / 截断 0 / 越界 0 / 横向溢出 false**；实拍 16/17。
- 60s 逐秒稳态（**QA 独立：首箱预热后 autopilot 全程驾驶 60s**）：基线 geo/tex **283/77**；geometries 全程 [283] Δ0；textures 全程 [77] Δ0；karts 8；车体可见 8/8 全样本；state racing 全样本；阵风累计 3；raceTime 23.1→82.2s。
- 重开×4：geo **278/278/278/278**、tex **76/76/76/76**；每局 racing/order 11/gates 0/wind 首阵 12s/elapsed 0.90–0.92s/airdrop 8/results none/pack ready/地形 `houdini-terrain-glb`/悬架 0-0/fx 0/箭头 97 全复位。
- 四路径（#11）：plain-default / plain-off / mounted-off：**shared 0 / Houdini 包 0 / bad 0 / raw 0 / console-page-failed 0**；地形 `fallback-plane`、Splat DataTexture **384**、4 通道、引导 `procedural-fallback`（0 方块柱/97 箭头/24 塔/12 灯柱/40 斜桩/2 拱/3 巨柱）、虚线 568、悬架 `equivalent-4wheel`（ftReady false）、8 车 racing；mounted-flag：shared 158 全 200、**Houdini 包 10 项全 200**、地形 `houdini-terrain-glb`、引导 `shared`、悬架 FT ready、0 错误；四路径均 0 rawAudio/0 4xx（详见 §11 网络）。
- 入口：KeyY → intro #11（P2-25 CLOSED）；点击/KeyG/触摸均 1 次直达；pack 10 项零拷贝请求全 200（manifest+heightfield+splat+terrain+6 GLB；模块缓存重开不再请求）；标题/选关/老 10 入口 A-final 19/19。
- 闭环回归 6/6：①冲线（8 车 2 圈 25 门，state finished/finished true/gatesPassed 25/lap 3/.ow-results block，标题「沙海狂风峡谷 · 结算」，9 统计项齐全：名次#1/总用时/最快圈/击毁数/命中率/空投拾取 0(盾0/甲0/氮0/武器0)/信标门通过 25/12/追踪导弹发射命中/锁定蜂鸣，3 键 restart/vehicle/menu 可见在视口；实拍 20）；②再战一场：intro #11 8 车 2 圈 1P，gates 0/lap 1/wind [12,0,calm]/combat 全 0/airdrop 8/results none/finished 0/item null/悬架 0-0/fx 0/arrow 97；geo/tex 278/77→278/77 Δ0/0；③换车：select 4 车卡 10 opts、.ow-hud 残留 0；④返回主菜单：title、.ow-hud 0、.ow-results 0、标题按钮在；⑤420s 超时：timeout/ended/state finished/results 8/.ow-results block；⑥空投 8 点 4 类×2/30s（shield×2/armor×2/nitro×2/weapon×2）+ 风表 8 条；拾取重甲 Lv 2/箱隐/timer 29.6/picks armor 1。

---

## §10 老 10 实跑与网络（PASS）

见 §3 与 §11（B-final：old10 页 shared 148 全 200、0 4xx、0 rawAudio、Houdini 请求 0）。全部 9 个 QA 页面（v1v2v3 / v4v5 / perf / 四路径 / old10 / loop）console 0、pageerror 0、requestfailed 0、4xx 0、rawAudio 0；mounted 页 shared 请求全 200。

---

## §11 外部 shim / 资源（A-final PASS）

- mounted 老 10：FT ft-instance 236/236（vis 102/103）；`/ft-engine/foundation/ft-instance/*` 全 200；Houdini 包 10 项全 200；0 404。
- 老 10 Houdini 请求 0（不预载共享包）；SharedAssets 只读零拷贝；`engine/vendor` 与兄弟仓 clean；无新增二进制。
- 兄弟仓/SharedAssets 未改（gen/§2）。

---

## §12 回归套件（QA 实跑，23 套；日志 `tmp/qa-wave14-sandstorm/suite-*.log`；最终结果以此为准）

| 套件 | 结果 | 套件 | 结果 |
|---|---|---|---|
| wave14-visuals（新自检） | **12/12** | wave13-sandstorm | **20/20** |
| wave12-10tracks | **16/16** | wave12-scifi | **19/19** |
| wave10 | **23/23** | wave9 | **21/21** |
| splitscreen | **49/49** | decision90-w1（独立拷贝） | **56/56** |
| wave2 | **45/45** | wave3 | **52/52** |
| wave31 | **24/24** | hotfix3 | **42/42** |
| wave4 | **25/25** | wave5 | **24/24** |
| wave6 | **24/24** | wave7 | **22/22** |
| veh07 | **14/14** | wave41-polish | **20/20**（try2；try1 19/20：32 车稳态 uniqueDelta2=13 vs ±12 瞬态挂载容差 +1，边界抖动） |
| wave41-geom | **26/26**（try2；try1 25/26：32 车 AI Lv3 战场 staging 检查抖动，几何 Δ0/0、纹理 0、击杀 14 全正常） | p1fix | **24/24**（try3；try1 23/24 green 0.7、try2 23/24 green 1.0 vs ≤0.6 —— 32 车 4x 帧色 green 采样边界抖动；同查 Dev wave14 首次 4.9→次轮 0.1、Wave13 QA 0.4，非本题改动路径） |
| p13fix | **14/14** | p1-hotfix | **18/18**（try2；try1 17/18：4P results→再战 uniqueG 210→208/uniqueM 194→192 波动 −2，边界抖动） |
| racingfix | **17/17** | | |

- 说明：**23/23 套全绿**；其中 wave14 / wave13 / wave12×2 / wave10 / wave9 / splitscreen / w1 / wave2 / wave3 / wave31 / hotfix3 / wave4 / wave5 / wave6 / wave7 / veh07 / p13fix / racingfix **一次通过**；polish / geom26 / p1fix / p1-hotfix 4 套为**旧 32 车/4P 重载边界检查抖动**（已独立重跑：polish try2 20/20、geom26 try2 26/26、p1fix try3 24/24、p1-hotfix try2 18/18；Wave13 QA 与 Dev wave14 日志亦有同类抖动记录），**非 Wave 14 改动路径/功能回归**、已如实留档（try1/try2/try3 日志与 suite-matrix.json）。工具适配见 §2（P3-4）。
- 套件脚本产物均落 `tmp/qa-wave14-sandstorm/suite-*`（不覆盖 Dev `tmp/wave14-sandstorm/reg-*`）。

---

## §13 产物清单（`tmp/qa-wave14-sandstorm/`）

- 静态/审计：`genprobe14.cjs`、`genprobe14-report.json`、`_tools.diff.txt`、`_hashes.before.json`、`_levels.pristine.json`、`_head_catalog.mjs`、`gen-copy/`、`_w12_baseline.json`、`_splat_pseudocolor.png`、`_splat_stats.json`、`_diag14.json`、`_dustRates.json`。
- 探针：`qa-wave14-a.mjs`/`partA-run.log`/`partA-report.json`/`rejudgeA14.cjs`/`partA-final.json`（19/19）；`qa-wave14-b.mjs`/`partB-run5.log`/`partB-report.json`/`rejudgeB14.cjs`/`partB-final.json`（31/37）；`_diag14.cjs`、`_diagLock*.cjs`、`_diagArrow*.cjs`、`_diagDust14.cjs`、`patch*.cjs`、`_snip*.js`。
- 实拍（QA 自拍，全部亲眼 read_image）：`02_v1_dune_sand.png`、`03_v1_red_canyon_wall.png`、`04_v1_cracked_basin.png`、`05_v1_tire_rut_band.png`、`05b_v3_sand_dashes_closeup.png`、`06_v1_G05_four_layer.png`、`07_v2_three_layer_G06_basin.png`、`08_v2_arrow_right_closeup.png`、`08b_v2_arrow_left_closeup.png`、`08c–08e/09c–09e/10c–10e/11c–11e/12c_arrow_*`（驾驶员视角与 3× 裁切）、`11_v4_ramp_R2_airborne.png`、`11b_v4_ramp_R3_airborne.png`、`12_v4_four_wheel_dust.png`、`12b_v4_four_wheel_dust_route.png`、`13_v5_missile_storm_trail.png`、`14_v5_explosion_fireball_shockwave.png`、`15_v5_gust_G06_far_flare.png`、`16_hud_1280.png`、`17_hud_1920.png`、`18_fallback_plain_1280.png`、`19_old_track_spot_1280.png`、`20_results_1280.png`、`_splat_pseudocolor.png`。
- 套件：`suite-*` 目录与 `suite-*.log`、`suite-matrix.json`（收尾生成）。
- Dev 产物 `tmp/wave14-sandstorm/`（6 图 + report.json + summary.md + reg-*）只读未覆盖；历史 `tmp/qa-wave13-*`/`tmp/wave13-*` 等未动。

---

## §14 发现清单（P0/P1/P2/P3）

| 编号 | 级别 | 位置 | 内容/证据 | 修复建议/复核 |
|---|---|---|---|---|
| **P1-1** | P1·V2 硬门禁 | `OpenWorldGuideProps.js:52-54`（+GLB asset 朝向） | 箭头牌屏显方向反转：未翻转牌（左弯 25 + 直行 15）驾驶员侧正面箭头实测朝右「>」（08b/08d/10d/11d/10e/11e）；右弯 57 块翻转 180° 后以背板/栅条朝来车（12c/11c 同投影无可读箭头）；97 块全部错误或不可读；数据层 dir/yaw 自洽但假定「资产默认箭头朝左」与实际相反 | 按资产实际朝向取反 yaw 翻转（左弯翻、右弯不翻）或翻转几何/贴图；直行牌改用直行标识；复核：09c–12c 方式三向驾驶员特写 |
| **P1-2** | P1·V3 硬门禁未全绿 | `OpenWorldSandTrailLines.js`（透明度/间距）、`OpenWorldGuideProps.js:53`（弯道步进） | a) 弯道箭头间距 **27m**（规范 18–25，超 2m）；b) 胎痕透明度 dark 0.58 / edge 0.46 / glow 0.88（规范 0.18–0.24，1.9–2.4 倍；实拍 03/05/07 呈明显浅色/奶白虚线，偏亮近白线）；c) 胎痕间距 0.717（规范 0.70，+0.017，轻微，记 P3-1）；其余周期 12/5.6、带宽 0.35、发光 70%/30% 仅外侧、depthWrite/polygonOffset 均 PASS | 透明度按 0.18–0.24 重调（或等效视觉亮度）；弯道步进改 22–24m；间距 0.70；复核：材质 opacity/几何间距 + 实拍亮度对比 |
| **P1-3** | P1·V5 硬门禁 | `OpenWorldGuideProps.js:74-75,85-93`（材质）+ 光束 | 阵风雾 40.6/131.5 下 260m+ 远景闪光/光柱不可见：flarePoints `fog:true`、beam `fog:true`（three 雾因子→1 被雾色吞没），75 行远闪顶点强度 0.32，G07 325m 投影点实拍亮度中心 89 vs 周围 148.2（Δ−59.2）；15 实拍无远闪光/光柱；晴朗 07/02 可见 | far flare PointsMaterial 与 beam 材质设 `fog:false`（并保持深度关闭/加法），阵风下远闪脉动峰值可见；复核：gust + G06 视角投影点亮斑 Δ≥12 或 15 重拍肉眼可辨 |
| **P2-1** | P2·V1 | `WastelandTheme.js:261`（#11 沿用） | `toneMappingExposure` 1.12 vs 规范 0.95–1.05（+6.7% 过曝阈值）；ACES 生效、光影整体成立 | #11 场景把曝光收敛到 1.0（或 ≤1.05）；复核 renderer.toneMappingExposure |
| **P2-2** | P2·V3 | `OpenWorldSandCanyonTerrain.heightAt` 0.5m 缓存 + 几何 float32 | racing 状态沙线顶点离地最大 0.135/0.1139/0.1822m（门槛 ≤0.05）；个别陡坡顶点，非整体悬浮/穿模（Dev 909 点 0.000m 系缓存态不同）；视觉贴合可用 | 建线时用连续采样（不取整缓存）或对顶点用 heightAt 原始坐标；复核全顶点 ≤0.05m |
| **P2-3** | P2·V1 源审计 | `OpenWorldTerrainMaterial.js:45-63` | shader 只将单一最小通道置零→三通道同时混合（规范 §1.2 要求 top-2，第三层≥0.08 只做高度/坡度修正）；当前无肉眼发灰证据（4 层可辨通过） | 改为 top-2 混合 + 第三层仅遮罩修正；复核 shader 与 ΔE |
| P3-1 | P3 | `OpenWorldSandTrailLines.js` | 胎痕中心间距 0.717m vs 0.70（+0.017，测量容差内）；widthPos 探针 NaN（源审计外侧 ±0.22 宽 0.06） | 随 P1-2 一并 0.70 |
| P3-2 | P3 | 外部 Houdini 高度场资产 | 峡谷横剖面最大抬升 11.2m（Wave13 解析地形 44m）；起伏主体为沙丘 45.75m/台地 41.73m；V1 起伏门槛（≥4m）通过；资产如此 | 记录；若需更陡崖壁需中台/资产调整（非本题范围） |
| P3-3 | P3 | 工单/PM 文案 | 称 17 非脑文件（8 新 + 9 改）；实测 8 新 + 8 改 = 16（levels/LevelCatalog 未改） | PM 收尾文案更正 |
| P3-4 | P3·工具 | `check-wave13-sandstorm-canyon.mjs` Q6 | 60s 稳态改为首箱预热 + 全场锁定/玩家静置（不在行车中测）；QA 独立 autopilot 驾驶 60s Δ0/0（283/77）已补测；其余 3 处适配（gust sun<2.3、Q5 位置复位、Q2 字段复位）不弱化老 10 功能门禁 | 建议保留行车态稳态或由 QA 独立门禁长期覆盖 |
| P3-5 | P3·观察 | `OpenWorldTerrainMaterial.js:59-60` | triplanar 仅 G 岩层（陡坡 ny<0.86 起混），R/B/A 平面世界 UV；视觉可接受（陡坡 splat 多为 G） | 记录；如需严格全层 triplanar 再议 |

---

## §15 就绪度与 SWOT（QA 自评）

- Wave 14 就绪度自评：**78/100（FAIL 退修）**——功能/结构/性能/老 10/闭环/回归全面达标，核心视觉资产（Houdini 地形、4 通道 Splat、0 方块柱、桁架塔/石拱/巨柱/箭头/虚线/灯柱体系、飞坡/扬尘/四轮悬架、导弹尾迹/爆炸/沙暴）确为**大幅跃升**；但 Art §4 视觉硬门禁 V2（箭头方向）/V3（透明度、弯道间距、贴地量化、间距）/V5（雾中远闪光）未过，按「任一 V 门禁不过→退回重做」判 FAIL。修复清单集中在 5 个文件约 10–20 行，返修后 QA 快审即可转 PASS（预计 92+）。
- **S（优势）**：老 10 三重零改动证据 + 23 套回归全绿；Houdini 101,964 顶点地形 + 1024² 4 通道 Splat（R/G/B/A 74/16.8/4.5/4.7%，每像素和 255）真实混合、四层可辨；0 方块柱；三层同框（近箭头/中塔/远灯柱）投影计数成立；R1/R2/R3 真腾空 7.52/3.37/2.28m；扬沙 per-kart 11.58/19.86/4.84；导弹 409m 尾迹 + 冲击波/火球/碎片；60.13/60.15 FPS 与 60s行车/重开 Δ0/0；KeyY/结算/重开/四路径全通；零业务改动/零自 Git/人类 Chrome 未触。
- **W（不足）**：V2 箭头牌方向与资产实际朝向相反（数据自洽但屏显误导）；V3 胎痕透明度 1.9–2.4 倍规范且偏白、弯道箭头 27m、个别顶点离地 0.18m；V5 far flare/beam 未关雾致阵风下不可见；曝光 1.12；shader top-3。
- **O（机会）**：改动小、定位精确（yaw 翻转判定、fog:false、opacity 0.18–0.24、步进 22–24、曝光 1.0、top-2）；返修后「起伏+4 层混合+三层隐性引导+悬架/飞坡/扬尘+导弹表现」将成为 Big-World 原生赛道模板，可复用于后续赛道。
- **T（威胁）**：若仅调数值不按资产朝向复核箭头牌，隐性引导仍会产生反向误导（尤其右弯翻板背向）；far flare 不关雾则最需要引导的沙暴时刻偏偏失去远层；0.5m 高度缓存量化在更陡地形上会放大贴地偏差（建线/道具/引导共用 heightAt，应统一连续采样）。
- **PM 复核**：（待 `PM_Ops_FeiTuCart` 填写）

---

## §16 结论

- **T-CART-20261231-003 独立终验：FAIL（0 P0；P1×3：P1-1 V2 箭头牌方向、P1-2 V3 透明度/弯道间距、P1-3 V5 雾中远闪光；P2×3：P2-1 曝光 1.12、P2-2 沙线个别顶点 0.18m、P2-3 top-3 混合；P3×5）**。
- 老 10 条 100% 零改动红线 **PASS**；P2-25/26/27 全部 **CLOSED**；V1/V4/V6 与闭环/四路径/性能/老 10/回归 **PASS**。
- 建议：**PM 暂不推仓**，按 §14 修复表退回 `Dev_FeiTuCart` 小修（V2/V3/V5 硬门禁 + P2-1/P2-2/P2-3）；QA 产物已留档，复审只跑受影响门禁 + 全回归复核。
