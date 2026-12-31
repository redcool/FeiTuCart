<!-- ft-ticket-id: T-CART-20261231-004 -->
# 工单：T-CART-20261231-004（决策 #161 Wave 14 · QA T-003 FAIL 退修）

## 1. Agent
- **角色 ID**：`Dev_FeiTuCart`（废土狂飙·研发 · DSH）
- **所属项目**：`FeiTuCart`（废土狂飙）
- **优先级**：`P0`（QA `T-CART-20261231-003` 判 **FAIL 退修**：0 P0 / **P1×3** / P2×3 / P3×5；Wave 14 按 Art 决策 #161 §4 任一 V 硬门禁不过退回返修）
- **写域**：`code`（严格独占 `FeiTuCart/`；严禁改动 `../SharedAssets`、`../FTCommonTools`、`../FTEngine` 及兄弟仓；**0 商业 `.glb/.png/.ftaud/.mp3/.wav/.ogg/.m4a/.flac/.aac/.mp4` 与 0 FT 源码/art-2d/概念图副本进 Git**；0 盘符；0 晚建/禁词；**老 10 条赛道 100% 零改动最高红线**；`main.js ≤850L`、新增/改动模块 ≤320L（既有大文件仅最小适配）、0 空 `catch`；**零自行 Git**；**严禁关闭/干扰人类 Chrome / 禁 `taskkill /IM chrome.exe`**；不碰 4192/4196/4197/4233/4234 等旧监听；不覆盖 `tmp/wave14-sandstorm/`、`tmp/qa-wave14-sandstorm/`、`tmp/qa-wave13-sandstorm/`、`tmp/wave13-sandstorm/`、`tmp/qa-wave12-r1/`、`tmp/wave12-tracks/`、`tmp/wave12-scifi/`、`tmp/qa-wave10-r1/`、`tmp/qa-wave9-r1/`、`tmp/qa-4p-*`、`tmp/wave8-*` 与历史目录；本轮产物写 `tmp/wave14-r2/`）
- **被验对象/输入**：QA `T-CART-20261231-003` FAIL 报告 `SimpleFileBrain/QA/reports/QA_FeiTuCart_2026-12-31_T-CART-20261231-003_决策161_Wave14_Houdini沙海地形视觉与悬架终验报告.md`（回执 `R-CART-20261231-003-QA`）；Art `决策161_Wave14_沙海狂风峡谷Houdini地形纹理混合与隐性引导视觉规范.md`（129 行，PM 95/100）；Dev `T-CART-20261231-002` 现有工作树（Wave 14 未提交，16 非脑文件 = 8 新 + 8 改）；QA 产物 `tmp/qa-wave14-sandstorm/`（只读参考，勿覆盖；含 `_diagArrow*.cjs`/`_snipFlare.js`/`_diag14.json`/`08b~15` 实拍/`_diagDust14.cjs` 等）
- **发起 / 验收人**：`PM_Ops_FeiTuCart`

## 2. 标题
`[P0·决策#161·Wave 14 退修] T-CART-20261231-004：修复 QA T-003 的 3 项 P1 视觉硬门禁——P1-1 箭头牌方向反转/右弯牌背面朝来车（97 块全部错误或不可读）；P1-2 胎痕透明度 0.58/0.46/0.88 过亮（须 0.18–0.24）+ 弯道箭头间距 27m（须 18–25m，取 22–24m）+ 间距 0.717→0.70；P1-3 阵风雾中 far flare/beam `fog:true` 被雾吞没（须 fog:false + 远闪强度）→ 同步修 P2-1 曝光 1.12→0.95–1.05、P2-2 racing 态沙线离地 0.135/0.114/0.182m（须 ≤0.05m，连续原始坐标采样）、P2-3 shader 三通道 top-2 混合；保 V1/V4/V6 与老 10 关零改动、P2-25/26/27 CLOSED；自检/全回归/合规；证据 `tmp/wave14-r2/``

## 3. 内容
> **⚠️ 安全红线**：**严禁关闭、杀掉或干扰人类打开的任何 Chrome！绝对禁止 `taskkill /IM chrome.exe`！** 只用隔离临时 Chromium（临时 profile、`--headless=new`），只关闭自身子进程；**不要碰既有监听进程**（4192/4196/4197/4233/4234 等旧服务勿动）。
> **写域红线**：只改 `FeiTuCart/` 业务代码/数据/工具；**不改 `../SharedAssets`、`../FTCommonTools`、`../FTEngine`**（只读零拷贝）；不复制商业二进制/FT 源码进仓；不覆盖 `tmp/wave14-sandstorm/`、`tmp/qa-wave14-sandstorm/` 等历史目录；本轮产物 `tmp/wave14-r2/`；零自行 Git；不触碰中台/他仓。

### 0. 背景（QA T-003 终验结论）
- QA `T-CART-20261231-003` 判 **FAIL（0 P0 / P1×3 / P2×3 / P3×5；QA 自评 78/100）**：**V1=PASS、V4=PASS、V6=PASS、老 10 关 100% 零改动 PASS、P2-25/26/27 CLOSED、23 套回归全绿、四路径/静态/合规/哈希全过**；但 **V2=FAIL（P1-1）、V3=FAIL（P1-2）、V5=FAIL（P1-3）**，按 Art 决策 #161 §4 任一 V 硬门禁不过→退回返修。QA 评估修复面小（10–20 行），返修后快审可转 PASS 92+。
- **保留项（不得回退）**：V1 4 通道 Splat（1024² 线性、主导 R74.0%/G16.8%/B4.5%/A4.7%、每像素和 255 100%、硬跳 1.63%；4 层 albedo ΔRGB 96/86/173/68；sun #ffb066 2.6/hemi .68/雾 110/300/skyTex/ACES）；V2 其余（0 方块柱：12 门 BoxGeometry 0、引导组 >6m Box 0；24 座 GLB 桁架塔+40 斜桩+2 石拱+3 巨柱+12 灯柱；贴地塔 0.019/其余 0/箭头 0；G06 三层同框）；V4（FT 悬架 8 车/玩家 4 轮压缩/落地 shock ~.93–.96；R1 7.52m/R2 3.37m/R3 2.28m 全落地 fall 0；扬沙 per-kart 直行 11.58/s 漂移 19.86/s 岩床 4.84/s；P2-26/27 CLOSED）；V5 其余（首箱 WPN-03 1560ms、锁定 53.5m 暖琥珀 #d46828 角括号、E 开火 2 枚/4 活跃、尾迹 409.1m/28 点/烟 192–240/火 260、命中 shockwave/fireball/explosions 6→8、missileHits 1/Synty spawns 225、gust 12.21/雾 40.6 131.5/sun 2.05/hemi .56/粒子 2400/op .82/HUD 狂暴风沙 全 PASS）；V6（KeyY 入口、1280 rAF 中位 60.13/1920 60.15、60s 行车 Δ0/0 283/77、重开×4 Δ0/0 278/76、HUD 8 面板 0 重叠、四路径 0 错 0 rawAudio、mounted-flag shared 158 全 200/包 10 全 200、老 10 FT 236 零注入零 Houdini 请求）；老 10（levels/LevelCatalog 与 HEAD a330e99 逐字节一致、选关 11 卡老 10 逐字段差异 0、strict 5/11、规则 44/44）；闭环 6/6（结算 9 项+3 键、再战/换车/主菜单、420s 超时、空投 8 点 4 类×2/30s）。
- **必须修复（P1×3，逐条对照 QA 证据）**：
  1. **P1-1（V2 箭头牌屏显方向反转/右弯牌背面朝来车）**：`OpenWorldGuideProps.js:52-53` 注释假定资产默认箭头朝左、仅右弯 `yaw+π`；QA 去程驾驶员视角实拍（`08b/08d/10d/11d` 左弯 s=61、`10e/11e` 直行 s=142）见未翻转牌正面白色箭头实际朝**右 >** → 25 左弯牌 + 15 直行牌显示右箭头（应 ◀/直行）；57 右弯牌翻转 180° 后以背板/栅条朝来车（`12c/11c` 同投影处无可读箭头）→ 97 块全部错误或不可读（数据层 dir/yaw 内部自洽但与 GLB 资产实际箭头朝向相反）。**修复**：按资产实际朝向取反翻转（左弯翻/右弯不翻）或翻几何贴图；**直行牌改直行标识**（不能继续显示右箭头）；复核：三向驾驶员特写（左弯/直行/右弯，参考 QA `09c–12c` 方式）：97 块全部正面朝来车、箭头方向与行驶方向一致、直行牌为直行标识；可只读参考 `tmp/qa-wave14-sandstorm/_diagArrow*.cjs` 与实拍。
  2. **P1-2（V3 硬门禁未全绿）**：(a) **弯道箭头间距 27m**（规范 18–25m；`GuideProps.js:53 s += curve ? 27 : 48`；直道 48 ✓）→ 改 **22–24m**（落在 18–25m）；(b) **胎痕透明度 dark 0.58 / edge 0.46 / glow 0.88 vs 规范 0.18–0.24**（1.9–2.4 倍；实拍 03/05/07 双胎痕呈明显浅色/奶白虚线偏亮近白线，未达「不画白线/alpha 0.18–0.24」）→ 调至 **0.18–0.24**（dark/edge；glow 亦按 ≤0.24 或与 QA 复核口径一致，不得再奶白近白线；实拍需明显隐性低对比）；(c) **胎痕间距 0.717 vs 0.70**（+0.017 轻微）→ 调 **0.70**（2×0.35m 带宽保持）；其余保留：周期直 12m 弯 5.6m/发光 70% 仅弯道外侧/30% 断续/depthWrite false+polygonOffset。**复核**：实拍双胎痕低对比可辨（非白线）、算法/渲染透明度实测落在 0.18–0.24、弯道步进 22–24m、间距 0.70。
  3. **P1-3（V5 阵风雾中远景闪光/光柱不可见）**：flarePoints 材质 `fog:true`（depthTest=false/additive 但 three 雾因子在 fog 40.6/131.5 下→1 被雾色吞没）、beam 材质 `fog:true`；≥260m 远闪顶点强度仅 0.32；QA G07 325m 投影点 (483,248) 实拍亮度中心 89 vs 周围 8 点 148.2（Δ−59.2，应明显更亮）；15 实拍雾中只有近/中塔与近灯柱、260m+ 远闪光/光柱全消失（晴朗 07/02 可见）。**修复**：far flare 与 beam 材质 **`fog:false`**（保留 depthTest 关/加法/灰雾层），并提高 ≥260m 远闪顶点强度（≥0.32→足够清晰，建议 0.8–1.0）；**复核**：gust 峰值（fogNear ~40/fogFar ~130）下 G07 325m 投影点亮斑中心应比周围 8 点亮 **Δ≥12**（QA 计算方式），实拍雾中可见远闪光/光柱；近/中塔不受影响；不新增每帧分配/不影响 60s Δ0/0 与 FPS。
- **同步修复（P2×3；若低风险一并修，否则说明）**：
  - **P2-1 曝光**：`toneMappingExposure` 实测 1.12（规范 0.95–1.05；`WastelandTheme.js:261` 覆写 1.12，#11 沿用未收敛，+6.7% 超上限）→ #11 收敛至 0.95–1.05（建议 1.0–1.05；仅 #11/openworld 分支，老 10 不改）；复核实测值。
  - **P2-2 V3 沙线贴地**：racing 态顶点离地最大 暗 0.135/边 0.1139/发光 0.1822m（目标 +0.032、门槛 ≤0.05；racing 态 `heightAt` 0.5m 缓存键取整 + float32 边界）；建线用**连续原始坐标采样**（不用 0.5m 缓存高度）→ racing 态最大离地 ≤0.05m（目标 0.032m）；复核。
  - **P2-3 Splat shader 混合**：当前只置零单一最小通道→三通道混合（规范 top-2，第三层仅高度/坡度遮罩修正）；改为 top-2 归一化混合（单通道 smoothstep(.08,.92) 后取前 2 归一，第三层 ≥0.08 只作高度/坡度遮罩修正）；源码审计+实拍无发灰。
- **P3 顺带/记录**：P3-1 胎痕间距 0.717→0.70（随 P1-2 一并）；P3-2 Houdini 高度场峡谷壁横剖面最大抬升 11.2m（Wave13 解析 44m 较低，起伏主体沙丘 45.75m/台地 41.73m，资产如此，V1 ≥4m 通过）记录；P3-3 工单/PM 文案称 17 非脑文件（8 新 + 9 改）实为 **16 非脑文件（8 新 + 8 改；levels.json/LevelCatalog.js 未改）**——PM 已更正；**P3-4** `check-wave13-sandstorm-canyon.mjs` Q6 60s 稳态改为首箱预热+全场锁定/玩家静置（不再行车中测）；QA B 独立 autopilot 驾驶 60s Δ0/0 283/77 补测通过；其余 3 处适配 gust sun<2.3（新 2.6→2.05）/Q5 位置复位/Q2 字段复位不弱化功能门禁——**返修时建议 Q6 恢复/增加行车 60s Δ0/0（或保留静态+补行车）**，工具改动不得削弱判定，并在回执逐项说明；P3-5 triplanar 仅 G 岩层（ny<0.86 起混）、R/B/A 平面世界 UV（可接受，记录）。
- **红线/边界（不变）**：老 10 条赛道 100% 零改动（levels 前 10 条 SHA `6db88fc9…` 逐字节一致、LevelCatalog 与 HEAD 逐字节一致、选关 11 卡老 10 逐字段差异 0、老 10 1×/2×/4× FT236 无 Houdini/OW 注入）；任何改动仅 `trackMode==='openworld_offroad'`/#11 分支；0 商业二进制/0 FT 源码/0 art-2d/概念图副本进 Git、vendor/SharedAssets/兄弟仓只读零拷贝；`rawAudioExtRequests===0`；四路径 0 shared/0-404/0 errors + fallback（plain/plain-off/mounted-off）等价；mounted-flag shared 158/包 10 全 200；`main.js ≤850L`（现 849）、新模块 ≤320L、0 空 catch、node --check 0；禁词/emoji/盘符/晚建词/外链 0；未触人类 Chrome/零自行 Git；QA 前后业务/数据/工具文件 sha 不变（QA 阶段）。
- **自检与回归（新产物 `tmp/wave14-r2/`）**：升级/扩展 `tools/check-wave14-sandstorm-visuals.mjs`（或保留 12/12 并加返修断言）覆盖：P1-1 三向箭头牌特写（左/直/右，97 块正面可读、方向一致、直行直行标识；可读 `tmp/qa-wave14-sandstorm/_diagArrow*.cjs` 方式）；P1-2 透明度实测 0.18–0.24、弯道步进 22–24m、间距 0.70、双胎痕低对比实拍；P1-3 gust 雾中 G07 325m 投影点 Δ≥12 且实拍可见远闪光/光柱；P2-1 曝光 0.95–1.05；P2-2 racing 态沙线离地 ≤0.05m；P2-3 top-2 混合源码/实拍；保留 V1/V4/V6 原断言与 1P 1280/1920 ≥55FPS（目标 ≥60）、60s 行车/静态 geo/tex Δ0/0、重开×4 Δ0/0、四路径 0-404/0 rawAudio、老 10 FT236 0 注入；**23 套回归全绿**（wave14-visuals、wave13-sandstorm 20、wave12-10tracks 16、wave12-scifi 19、wave10 23、wave9 21、splitscreen 49、w1 56、wave2 45、wave3 52、wave31 24、hotfix 3 42、wave4 25、wave5 24、wave6 24、wave7 22、veh07 14、wave41-polish 20、wave41-geom 26、p1fix 24、p13fix 14、p1-hotfix 18、racingfix 17；既有边界 flake 注明 try 与原因）；静态/合规/哈希全过；产物 `tmp/wave14-r2/`：≥8 张 1280×800 实拍（`01_arrow_left_closeup.png`、`02_arrow_straight_closeup.png`、`03_arrow_right_closeup.png`、`04_dash_lines_low_alpha.png`、`05_gust_far_flare_visible.png`、`06_gust_foreground_guide.png`、`07_ramp_dust_lines_racing.png`、`08_terrain_splat_and_exposure.png` + 可选 `09_1920_hud.png`）+ `report.json`/`summary.md` + `reg-*`；回执 **`R-CART-20261231-004-DEV`**；**完成后 PM 亲眼严审 `tmp/wave14-r2/`（三向箭头牌/低透明度虚线/雾中远闪光）→ 放行 QA `T-CART-20261231-005` 复验 V1~V6（重点 P1-1/2/3 + P2-1/2/3 + 未回退项）→ 0 P0/0 P1 且 V1~V6 全 PASS → PM 终评 T-001/T-002/T-004/T-003/T-005、单口推仓 Wave 14 + 中台 `R-UP-FeiTuCart-Wave14-DONE` 回调 + `GOAL_SATISFIED`；绝不对简陋方块/单调平沙/白线/背板牌放水。**

### 2. 必测清单（逐项 PASS/FAIL + 证据）
**A. P1-1 箭头牌方向/正面**（97 块全部正面朝来车；25 左弯 ◀、57 右弯 ▶、15 直行直行标识；三向驾驶员特写）
**B. P1-2 V3**（透明度 dark/edge/glow 0.18–0.24；弯道步进 22–24m；间距 0.70；2×0.35m/周期 12 与 5.6/发光 70% 外侧/30% 断续/depthWrite false+polygonOffset 保持；双胎痕实拍低对比非白线）
**C. P1-3 V5**（far flare/beam `fog:false` + 远闪强度；gust fog 40/130 下 G07 325m 亮斑 Δ≥12；实拍雾中可见远闪光/光柱；近/中引导不受影响；不增每帧分配/60s Δ0/0/FPS）
**D. P2-1 曝光 0.95–1.05（仅 #11）；P2-2 racing 态沙线离地 ≤0.05m（连续原始坐标）；P2-3 top-2 混合（第三层仅遮罩）；P3-1 间距 0.70；P3-4 Q6 行车 60s Δ0/0 恢复/补充，工具适配不削弱**
**E. 未回退项**（V1 Splat/光照/雾；V2 0 方块柱/桁架塔/石拱/巨柱/灯柱；V4 悬架/飞坡 R1/R2/R3/扬沙 per-kart；V5 导弹尾焰/烟/火球/冲击波/锁定/空投；V6 入口 KeyY/1P 1280/1920 ≥55FPS/60s 行车 Δ0/0/重开×4 Δ0/0/HUD 0 重叠/四路径 0-404/0 rawAudio/mounted-flag shared 158/包 10 全 200；老 10 关 100% 零改动 SHA `6db88fc9…`/LevelCatalog 逐字节一致/选关 10 卡差异 0/FT236 零注入；23 套回归全绿；静态/合规/哈希/0 商业二进制/0 FT 源码/0 自行 Git/未触人类 Chrome）
**F. 产物 `tmp/wave14-r2/` ≥8 实拍 + report/summary + reg-* + 回执 `R-CART-20261231-004-DEV`**

## 4. 状态
- **当前状态**：`[DISPATCHED]`（PM 采信 QA T-003 FAIL（P1×3）并派 Dev 退修）
- **派发时间**：2026-12-31 15:45
- **完成时间**：（待 Dev 填写）
- **完成度**：0%
- **交付回执**：（待 Dev 填写）

## 5. 评价（SWOT）
（待 `Dev_FeiTuCart` 回执与 `PM_Ops_FeiTuCart` 复核后填写）
