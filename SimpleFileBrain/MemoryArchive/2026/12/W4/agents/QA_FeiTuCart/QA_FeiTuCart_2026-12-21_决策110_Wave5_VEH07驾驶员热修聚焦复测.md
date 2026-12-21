<!-- ft-ticket-id: T-CART-20261221-004 -->
# 工单：T-CART-20261221-004

## 1. Agent
- **角色 ID**：`QA_FeiTuCart`（废土狂飙·测试 · DSH）
- **所属项目**：`FeiTuCart`（废土狂飙）
- **优先级**：`P0`（决策 #110 · Wave 5 · **P1 热修聚焦复测**：VEH-07 驾驶员可见性）
- **写域**：`test`（**只测不改业务代码**；只写 `tmp/qa-wave5-veh07fix-r1/` 与 `SimpleFileBrain/QA/reports/`；零自行 Git）
- **被验对象**：`T-CART-20261221-003` / `R-CART-20261221-003-DEV`（Dev VEH-07 热修）；关联 `T-CART-20261221-001`（Wave 5）/ `T-CART-20261221-002`（QA FAIL 1 P1）
- **发起 / 验收人**：`PM_Ops_FeiTuCart`

## 2. 标题
`[P0·决策#110·Wave5 热修聚焦复测] T-CART-20261221-004：复验 VEH-07 驾驶员 1P 追尾 LOD0 / 4P P1 格 LOD1 / 侧前 45° / 俯视清晰可见且不穿模不浮空（开舱外露 + 共享座圈）、动画非零、共享几何 16；其它 3 车+fallback 不变；9 套回归 + wave5 24 + geom 26 + QA 35/35 或等效 + 32 车 Δ0/0 + 2P-4P 8/8 + 四路径 + QA 新截图/MP4`

## 3. 内容
> **⚠️ 安全红线**：**严禁关闭、杀掉或干扰人类打开的任何 Chrome！绝对禁止 `taskkill /IM chrome.exe`！** 只用隔离临时 Chromium（临时 profile、`--headless=new`），只关闭自身子进程。**不要碰既有监听进程**（4192/4196/4197/4233/4234 等旧服务勿动）。
> **写域红线**：不修改 `engine/`、`content/` 业务代码；不复制任何商业 `.glb/.png/.mp4` 或外部音频进 Git；不改 `../SharedAssets`；不覆盖 `tmp/wave5-selfcheck/`、`tmp/qa-wave5-r1/`、`tmp/wave5-p1fix/` 与历史目录；本轮产物写 `tmp/qa-wave5-veh07fix-r1/`；零自行 Git；不触碰中台/他仓。

### 0. 输入与基线
- **Dev 热修工单/回执**：`SimpleFileBrain/Human_AI_Sync_Info/agents/Dev_FeiTuCart/Dev_FeiTuCart_2026-12-21_决策110_Wave5_热修_VEH07驾驶员追尾与4P被炮塔车体遮挡P1修复.md`
- **Dev 证据（只读）**：`tmp/wave5-p1fix/` — `report.json` 14/0、`summary.md`、`veh07_1p_chase_lod0.png`、`veh07_1p_chase_lod0_crop.png`、`veh07_4p_p1_lod1.png`、`veh07_side45.png`、`veh07_top.png`、`before_after_veh07.png`、`before_qa_chase.png`、`4p_veh07_p1_full.png`、`reg_4p_p2_veh01.png`、`reg_4p_p3_veh04.png`、`reg_4p_p4_veh10.png`、`reg_4p_all_cells.png`、`reg_fallback_plain.png`、`reg-*` 日志
- **QA T-002 基线（只读）**：`tmp/qa-wave5-r1/`（qa-w5.mjs 35/35、`10_qa_w5_driver_VEH07_lod0_chase.png`、`10b_qa_w5_driver_VEH07_side45.png`、`probe-veh07.cjs`、`probe-veh07-toprear/topfront/sidehigh.png`、`probe-4p-p1-veh07-cell.png`、QA MP4 29.916667s/4,586,413 B/718 帧、74 抽帧）与报告 `QA_FeiTuCart_2026-12-21_T-CART-20261221-002_决策110_Wave5_人类亲测5项终验报告.md`
- **重点源码**：`engine/src/vehicles/WastelandDriverBuilder.js`（**108L**≤320：新增 1 个全仓共享低模座圈 `hatchCollarGeo`（4×8 Torus，局部半径 0.52/0.09），仅 `opts.hatch` 时创建 `driver-hatch-collar`（1 mesh，装甲色金属），共享几何 **15→16（≤16）**）；`engine/src/vehicles/CanonVehicleModelRig.js`（259L≤420）：`DRIVER_SEATS.veh_07_pingchuan_recon` 改显式 `{ y:.64, z:.45, scale:.72, absY:2.10, zAbs:-0.22, hatch:true }`（LOD0/LOD1 同座标），`:describe().driver.hatch` 暴露；VEH-07 LOD0 **20 mesh（19+座圈）/LOD1 9 mesh（8+座圈）**；其它 3 车 VEH-01/04/10 座位 ratio/scale、19/8 mesh、无 hatch 完全不变；fallback 19/无 hatch/旧角色隐藏不变；`tools/check-wave5-veh07-driver.mjs` 新增 14 项；`tools/check-wave5-feel-and-world.mjs` 仅 VEH-07 座位断言按 hatch 承托适配；`main.js` 840 / Wave4EmotionJuice 418 / Destructibles 213 / Theme 365 / Rig 259 / Audio 239 不变
- **PM 初审已核**：`WastelandDriverBuilder` **108**（≤320）；`CanonVehicleModelRig` 259（≤420）；0 空 catch（Dev 声明）；Dev `tmp/wave5-p1fix/report.json` 14/14 errors 0；Dev 自测 `tools/check-wave5-veh07-driver.mjs` **14/14**、`check-wave5-feel-and-world` **24/24**、`check-wave41-p1-geometry` try1 24/26（已知 32 车 +60s 单帧重生 flicker visible 31 与 AI Lv3 战斗首车 [1,1] 时序 flake）→ 按 QA 记录复跑 try2 **26/26**；9 套回归 20/25/24/42/52/56/45/49/24 全过；G1 wave41-polish p10 .224/p50 .302/dark18 6.0/warmHi 7.5/warm 10.5、p1fix p10 .227/p50 .302/dark18 7.3/warmHi 8.0/warm 11.0；hotfix 4P P2 greyLight 3.8/white75 3.3/meanL .292；FPS 1P 56.4/4P 56.7/32 56.6；四路径 0 shared/0 音频/0×4xx/0 console-page-failed；32 车 60s 20+20+20 g297→297→297 Δ0/0、池 1536/24/96/3、2P-4P 8/8、union 32/32；静态 0 新商业 PNG/GLB/MP4/音频入 Git、SharedAssets/FTCommonTools 未动、0 盘符、0 晚建聚落词。
- **Dev 自报根因与修复（QA 独立验证）**：
  - **根因**：VEH-07 旧座位 root y1.572/z −0.2325/scale .64，头心 local 1.97、头顶 2.11；实际炮塔/舱盖网格最高 **2.32–2.33**（Chassis bbox maxY 2.215 未含炮塔），驾驶员被炮塔壳包住 → 1P 追尾 LOD0 / 4P P1 LOD1 仅露极点头盔顶、侧前 45° 不可见。
  - **修复（只 VEH-07）**：开舱外露 + 共享低模座圈 `hatchCollarGeo`（Torus 4×8 段，局部半径 0.52/0.09；`driver-hatch-collar` 1 mesh 装甲色金属）；座位改 `{ y:.64, z:.45, scale:.72, absY:2.10, zAbs:-0.22, hatch:true }`；VEH-07 LOD0 20 mesh / LOD1 9 mesh；其它 3 车 + fallback 不变；`describe().driver.hatch` 暴露。
  - **bbox/承托**：车体最高网格 vTop **2.33**；座圈世界 y **2.328–2.457**（底沿与炮塔顶重叠 0.002，x0/z−0.22 在炮塔壳 z −0.4..0.6 内）；躯干 y **2.107–2.467**（下段在炮塔/舱内、上段穿出座圈顶）；双肩 2.496、围巾 2.546、头心 2.705、头顶 2.870，外露约 **0.54m**；由座圈坐实承托，不浮空/不穿顶/不穿挡风/不出车外；Chassis bbox maxY 2.215，座位/头高高于旧 bbox 按开舱外露如实报告。
  - **动画**：yaw .680 / lean .259 / boost pitch .088 rad 非零；其它车/fallback 动画不变。
  - **Dev 自测 14 项**：1P 追尾 LOD0 头/双肩/围巾射线第一命中均为驾驶员且头不被 HUD 遮挡；4P P1 LOD1 9 mesh 头/双肩/围巾可见；侧前 45° 头+双护目镜+双肩+围巾+躯干可见，`shoulderR` 由 `driver-hatch-collar` 承托；俯视可见；座圈/bbox 断言；共享几何 16；其它 3 车/fallback 回归；0 console/page/failed/HTTP≥400。**限制**：仅 VEH-07 P1；开舱外露；LOD1 精简头肩无护目镜；未改主题/胎印/撞碎物/HUD/audio/玩法/数值；9 条 P2 与 Wave 4.2 未做。
- **PM 亲眼目检 Dev 图**：`veh07_1p_chase_lod0.png`（车顶炮塔上头盔+双肩+围巾+座圈清晰露出，不再被炮塔遮住）；`veh07_4p_p1_lod1.png`（4P P1 格 LOD1 头肩可见）；`veh07_side45.png`（侧前 45° 驾驶员头/护目镜/肩/围巾/座圈清晰，坐于舱口）；`before_after_veh07.png`（前：炮塔/车体遮住仅小头盔点；后：开舱外露头肩围巾座圈）；`4p_veh07_p1_full.png`（4P 四格 P1 VEH-07 驾驶员可见、P2-P4 其它车正常）；`veh07_1p_chase_lod0_crop.png`（头盔/护目镜/围巾/双肩/绿色座圈）。
- **PM 移交 QA 重点（不预设结论）**：
  1. **VEH-07 驾驶员可见性（原 P1 核心）**：用 QA 自己的 `probe-veh07.cjs` 同口径（或等效）复测：**1P 追尾 LOD0**、**4P P1 格 LOD1**（在 4P 真实分屏布局 vehicles[2,0,1,3] P1 格/或确认 VEH-07 所在格）、**侧前 45°**、**side-high/俯视** 下，头盔/双肩/围巾/护目镜（LOD1 精简头肩）**清晰可见且不被炮塔/车体遮挡**（射线第一命中/可见像素对照）；**不穿顶/不穿挡风玻璃/不浮空/不浮出车外**——核座圈 `driver-hatch-collar` 承托（底沿 2.328–2.457 与炮塔顶 2.33 重叠、躯干下段在舱内）、bbox 关系（头高 2.87 高于旧 Chassis bbox 2.215 属开舱外露；是否可接受需 QA 判定，不能浮空/仅头盔贴悬在炮塔顶）；**头部不被 HUD 遮挡**；检查炮塔/炮管是否在动画/转向时穿过驾驶员或驾驶员是否随炮塔（如炮塔转动；若炮塔静态无旋转则记录）；检查阴影/比例/是否像“站车顶”而非坐舱口（观感如实 P2/P1 判级）；**4P LOD1 9 mesh 头肩可见**；1P LOD0 20 mesh；共享几何 16（≤16）；VEH-07 仍保持重装装甲车识别度。
  2. **其它车辆不回归**：VEH-01/04/10 LOD0 19 mesh/LOD1 8 mesh、座位/scale/动画不变、追尾可见（VEH-04/10 清晰）、fallback 19 mesh/旧卡通隐藏/无 hatch/清晰；4P LOD1 驾驶员 8/8；LOD 切换/重生/换车/重开赛驾驶员仍可见；32 车 Δ0/0（新增共享座圈几何不导致每车增长；Dev g297 基线；检查 32 车池/场景几何稳定）；2P/3P/4P 8/8；32/32 早晚可见。
  3. **回归/合规**：`check-wave5-veh07-driver` **14/14**（QA 可独立运行/或等价断言）；`check-wave5-feel-and-world` **24/24**（核其 VEH-07 座位断言 hatch 适配是否合理非弱化）；`check-wave41-p1-geometry` **26/26**（try1 若再现 32 车 +60s 单帧重生 flicker/AI Lv3 首车时序，按既有记录复跑 try2 并如实注明；未改判定/功能）；9 套回归独立复跑 20/25/24/42/52/56/45/49/24；QA 自己的 `qa-w5.mjs` **35/35** 或等效复跑（9 宫格/道路+128 路肩/30 组 3 类撞碎/1536 五触发胎印/32 车 20+20+20 Δ0/0/2P-4P 8/8/FPS/四路径/哈希）；G1/Art §4 不回归；四路径 0 shared/0 音频/0×4xx/0 console/page/failed；静态/边界（main 840/Juice 418/Destr 213/Driver 108/Theme 365/Rig 259/Audio 239；0 空 catch；`node --check`；改动范围仅 `WastelandDriverBuilder.js`/`CanonVehicleModelRig.js` + 新 `tools/check-wave5-veh07-driver.mjs` + `tools/check-wave5-feel-and-world.mjs` 适配 + 文档；`item_box`/styles/WastelandTheme/Wave4EmotionJuice 未动；0 新外部音频/商业 GLB/PNG/MP4 进 Git；0 盘符/0 晚建聚落词；SharedAssets/FTCommonTools 未动；QA 前后业务文件 changed=0；旧检查 512→1536/400→420 仍有效）。
  4. **QA 实录**：`tmp/qa-wave5-veh07fix-r1/` 截图/抽帧 ≥4：① VEH-07 1P 追尾 LOD0（头/肩/围巾/座圈）；② 4P P1 格 LOD1（含 4P 全格）；③ 侧前 45°（头/护目镜/肩/围巾/躯干/座圈）；④ 俯视/side-high；可加 before/after 对照与其它 3 车/fallback 回归；新短 MP4 `tmp/qa-wave5-veh07fix-r1/01_qa_feitucart_wave5_veh07_final.mp4`（H.264/1280×720/≤12MB/**≥10s**，含 VEH-07 追尾/4P/侧前 45° + 其它车/32 车）+ ≥6 抽帧；报告 `SimpleFileBrain/QA/reports/QA_FeiTuCart_2026-12-21_T-CART-20261221-004_决策110_Wave5_VEH07驾驶员热修聚焦复测报告.md`；回执 **`R-CART-20261221-004-QA`** 至 `inbox-PM_Ops_FeiTuCart.md`；更新 `Agent同步状态-测试.md`。
  5. **结论**：PASS / FAIL；若 PASS 明确「T-002 的 1×P1（VEH-07 驾驶员追尾/4P 不可见）已关闭；无新 P1；T-002 的项 1-4、回归、32 车 Δ0/0、2P-4P 8/8、四路径仍通过」，并列剩余 P2（T-002 9 条 + Wave 4.2）；若仍 P1 给可复现证据（视角/成对射线/像素/bbox/源码行）。QA 未改业务代码、零自行 Git、隔离 Chromium 未触人类 Chrome/既有监听。
- **环境**：4190 未保证运行；QA 自起独立 dev-server（如 `PORT=4270 node tools/dev-server.mjs`，项目自含 `tools/local-static-dev-server.mjs`，先探空闲端口；避 4192/4196/4197/4233/4234 等旧服务；若 PORT 不生效以实际监听/日志为准、只关自身子进程）+ 无 `/shared-assets` 普通静态（如 4271）四路径；**`FT_PLAIN_URL` 等 env 必须指向自己的普通静态服务**；不得用 Studio 4173。

### 2. 必测清单（逐项 PASS/FAIL + 证据）
**A. 静态/合规/改动边界**（见上 3）
**B. VEH-07 驾驶员四视角可见性 + 承托/bbox/无穿模浮空 + 动画/共享几何**（见上 1）
**C. 其它 3 车+fallback 不回归 + 32 车 Δ0/0 + 2P-4P 8/8 + 32/32 可见**（见上 2）
**D. 回归/性能/四路径/G1/Art §4/QA 35 或等效**（见上 3）
**E. QA 实录/MP4/报告/回执**（见上 4、5）

## 4. 状态
- **当前状态**：`[DISPATCHED]`（PM 初审热修证据通过，等待 QA 聚焦复测）
- **派发时间**：2026-12-21 23:40
- **完成时间**：（待 QA 填写）
- **完成度**：0%
- **交付回执**：（待 QA 填写）

## 5. 评价（SWOT）
（待 `QA_FeiTuCart` 回执与 `PM_Ops_FeiTuCart` 复核后填写）
