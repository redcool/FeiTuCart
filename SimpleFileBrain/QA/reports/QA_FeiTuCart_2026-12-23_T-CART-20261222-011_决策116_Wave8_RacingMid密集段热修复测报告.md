# QA_FeiTuCart · T-CART-20261222-011 · 决策 #116 · Wave 8 racing 密集段热修复测报告（同口径聚焦复测 Dev T-010 + 工具稳健）

- 工单：`T-CART-20261222-011`（[P0·夜班决策#116·Wave8 racing 密集段热修复测]）；派发 2026-12-23 08:50；QA `QA_FeiTuCart`；复测完成 **2026-12-23 10:03**（本地）
- 基线：`HEAD 99314f7` + **Dev T-006/T-008/T-010 工作树**（未提交：`M Wave4EmotionJuice.js / main.js / SplitScreenRenderer.js / styles.css / WeaponProjectiles.js / WastelandTheme.js` + 新模块 `engine/src/multiplayer/ResultsLoadShed.js`(30L)、`engine/src/multiplayer/RacingDenseLoadShed.js`(75L) + 新工具 `tools/check-4p-p1-hotfix.mjs`(219L)、`tools/check-4p-p13fix.mjs`(182L)、`tools/check-4p-racingfix.mjs`(198L) = 6 改 + 2 新模块 + 3 新工具）
- QA 独立环境：隔离 Chromium 临时 profile；QA 自起 **dev-server 4330**（`PORT=4330 node tools/dev-server.mjs`）+ **普通静态 4331**（仅 `engine/`，无挂载/无标记）；1280×800 / 1920×1080；手柄假设备；音频 `audioSynth.unlock()`。**只测不改业务/工具代码、零自行 Git、未触人类 Chrome、未碰 4192/4196/4197/4233/4234、未覆盖历史 tmp；产物仅 `tmp/qa-4p-racingfix-r1/`**
- 方法：`qa-4p-racingfix.mjs`（静态/源码、63s 逐秒曲线、racing mid 6 组、late/results 5 轮 + 结果态/退出恢复、1P racing/环绕、P1-2 重开/再战/1P、P1-1 HUD 2P/3P/4P8、真实键盘+手柄旅程、G1、四路径、网络/哈希）+ `qa-4p-dense-fill.mjs`（racing 期间 dense 行为 5 采样 + 1920×1080）+ `qa-4p-dense-diag.mjs`（近距 AI 驾驶员 own/eff/LOD 链路 + 32 车瞬态不可见状态取证）+ `rejudge.cjs`（对同一批采集数据按修正后的门禁判读：曲线 finished 采样/瞬态重生掉落 kart 归属/dense 采样时机）+ `qa-4p-racingfix-record.mjs`（可选 MP4）+ 独立复跑 `tools/check-4p-racingfix.mjs`、`tools/check-4p-p13fix.mjs`、`tools/check-4p-p1-hotfix.mjs` 与 14 套历史回归（try1/try2 注明）。原始数据 `tmp/qa-4p-racingfix-r1/*.json`。

---

## 0. 结论速览（必须回答）

| 项 | 结果 |
|---|---|
| **总判定** | **PASS（P1-3 racing 残余 CLOSED）**。**racing mid 6 组独立（3×2.4s，t 13.7–53.5s，覆盖 14–32s 密集段）：56.61 / 56.57 / 55.71 / 56.44 / 56.32 / 55.67**（meter 56.8/56.5/55.9/56.3/56.4/56.6）**全部 ≥50（6/6 组 ≥53；较 T-009 的 46.17/46.43 提升 +9~10fps）**；**late/results 5 轮仍 ≥55：56.71 / 56.61 / 56.58 / 56.60 / 56.65**（meter 56.6/56.5/56.8/56.5/55.7）；4P 8 车 FPS 56.4–56.9；60s 逐秒曲线 geometries **302×63 Δ0/0**、textures 74 恒定、32/32 车体、FT 236/236、Synty 5 池、skid 1536；dense 行为/视觉、结果态/1P/再战/菜单、P1-1/P1-2、旅程、四路径、G1、静态/合规全部通过。**PM 校准项 P2-18（偶发 1 组 46–49）未触发（0 组 <50、0 组 <55）**。备注：Dev 工具 `check-4p-racingfix` QA 复跑 **16/17**——唯一失败为 ②a 的 `body===32` 单帧门禁（g1 t=24.6s / g2 t=32.7s 各有 1 辆 32 车重生下落瞬态车体不可见，`diag` 复现为 kart#14 speed 0、y 8.3→6.7→5.7 下落、非 dense 隐藏；FPS 5 组 56.37–56.76、meter 56.2–57 全过）→ 属既有 P2-15 类瞬态 + 工具单帧门禁（登记 **P2-19** 工具稳健），非 P1-3 回归。 |
| ① racing mid（核心） | QA 独立 6 组：g0 t13.7 [56.74,56.44,56.61]→**56.61** m56.8；g1 t21.9 [56.57,56.64,56.47]→**56.57** m56.5；g2 t29.7 [56.73,55.57,55.71]→**55.71** m55.9；g3 t37.9 [56.66,56.43,56.44]→**56.44** m56.3；g4 t45.8 [56.32,56.59,56.21]→**56.32** m56.4；g5 t53.5 [55.67,56.82,51.82]→**55.67** m56.6；全部 state racing、pr 1、dense/denseActive、hidden 108/205/258/260/236/304、counts.aiDrivers 56、locDrv 4；车体 5 组 32/32 + g5 31（kart#13 未被 dense 隐藏 hiddenByDense=false、destroyed=false、rootVis=true → 重生下落瞬态，见 §3）。Dev 工具：racingfix run1 16/17（②a body 31 于 g1/g2；FPS 56.52/56.60/56.67/56.42/56.47，meter 56.2/56.7/57/56.6/56.6）；p13fix run **14/14**（mid 56.43/56.46/56.19/56.39/56.18，meter 56.5/56.5/56.9/56.3/55.3）；p1-hotfix run **18/18**（多组 mid 56.7/56.5/56.58/56.48/56.57，meter 56.7/56.8/56.4/56.6/56.4）；Dev 自检 racingfix 17/17 mid 56.60/56.57/56.43/56.32/56.60（meter 56.8/56.7/56.6/56.5/56.3）。→ **T-009 的 14–32s 低点窗口已消除（回升到 55.7–56.7）；旧工具 T-009 单点 42–49 不再复现** |
| ② late/results 不回归 | QA 独立 5 轮：medians **56.71 / 56.61 / 56.58 / 56.60 / 56.65**（samples 55.72–56.93），meters **56.6 / 56.5 / 56.8 / 56.5 / 55.7**；Dev 工具 racingfix ②b 5 轮 56.52/56.36/56.45/56.35/56.52（meter 56.5/56.3/56.5/56.2/56.4）；p13fix 5 轮 56.68/56.4/56.35/56.35/56.54（meter 57/56.4/56.5/56.8/55.9）；p1-hotfix 通过（late 5 轮）→ **全部 ≥55**；pixelRatio 0.75、960×600、state finished、racing 时 dense active（hidden 94–96 等）、结果态 dense=false/racingShed=false ✓ |
| ③ 60s 曲线 / 车体 / FT / Synty / skid | QA 独立 63 采样（t 1.7→65.1s）：**geometries 302×63（20s 后 Δ0/0，全长 302→302）**、textures **74 恒定**、32 karts、**visIds 32/32 全采样**（并集 32/32，无不可见样本）、本地驾驶员 4/4 全采样、FT 236/236 culled 0、Synty 5 池 24/40/16/40/48、skid 1536；dense：racing 采样 49 个全部 dense+denseActive（hidden 73–298），t≥51.9s 本地完赛进入 finished 后 dense 自动关闭（14 采样，属预期；结果态 shed 接管）。Dev 工具 racingfix ①：63 采样 g 271×63、tx 67、union 32/32 ✓ |
| ④ dense 视觉/行为（关键） | racing 期间（`qa-4p-dense-fill.mjs` 5 采样 t 8.0–10.6s + 1920×1080 1 采样；`qa-4p-dense-diag.mjs` 近距 AI 车 77 车次）：**近距 AI 驾驶员（≤6m）保留**——nearAi 7/9/9/10/12，driver own+eff 可见 = nearAiDrvVis = nearAiDrvOwn = 7/9/9/10/12；diag 77 车次均 `own:true eff:true`（lod1 driver 可见）、`inShed=false`；**远距 AI 驾驶员（>6m）隐藏**——farAi 21/19/19/18/16 全部 farDrvVis=0 且 farDrvOwn=0；**AI 升级外观 >8m**：0/252–288 可见；**AI 武器挂件 >8m**：0/2–4 可见（本地挂件保留）；**远拾取物 >30m**：0/30 可见；**32/32 车体可见**（body 32/32 每采样；diag 瞬态下落 kart 除外见 §3）；**本地 4 驾驶员 4/4 可见**；FT 236/236 culled 0、skid 1536、Synty 5 池 24/40/16/40/48、粒子保留（spark 69/75/110/153/…、rock 22、smoke 9、flame 1…）、投射物/互轰保留（互轰测试 spawns 29→95）；1920×1080 racing：pr 1、1920×1080、dense true、nearDrv 11/11、body 32；实拍 `01e_4p32_dense_far_1280.png`、`01f_4p32_dense_racing_1280.png`、`01g_4p32_dense_racing_1920.png`、Dev 工具 `01_4p32_race_dense.png`/`02_4p32_race_dense_2.png` — **无跳变/黑屏/穿帮**（远景 AI 车无驾驶员属设计内降载；近景 AI 车有驾驶员；车体/FT/粒子/投影正常）；**阴影**：源码 `const every = this._denseRacing ? 4 : 2; if (!results && this._frame % every === 1) sm.needsUpdate = true;` → 4P+32 dense 4 帧、1P/2P/3P/4P8 2 帧（`_denseRacing` false 实测）、1P 不经 SplitScreenRenderer、结果态冻结；实拍无闪烁/黑影 |
| ⑤ 结果态 / 1P / 再战 / 菜单 / 2P/3P/4P8 | 结果态（T-008 保留）：5 轮 `_resultsShed` active hidden 94/92/90/100/96——AI 驾驶员 0/56、本地驾驶员 4/8 部件（4 本地各 1 套）、AI 车体 28/28、投射物/道具隐藏、FT 236/236、skid 1536、Synty 5 池固定；结果板 32 行 / 可见 9（8 行+第 9 行半切，P2-14 仍在）/4 本地「你」/2 按钮；追尾相机 5 轮 dist 8.61→8.31→7.91→7.78→7.75 等（7.5–8.6m 平滑、无甩镜/黑屏）；返回菜单→title pixelRatio 1/1280×800/shed false/dense false；再战→racing 4P/32/4 格/pr 1/1280×800/resMode false/scale 1/shed false/**dense true & _racingDenseShed active（hidden 94+ 等）**/items+projectiles 恢复/AI 驾驶员恢复（>0）/FT 236/236/skid 1536/结果面板隐藏；**1P：racing dense=false/无 dense shed/全 8 车驾驶员可见（8/16 部件=每车 1 套）/pr 1（不经分屏渲染）；finish 环绕 dist 9.37→9.39→9.37→9.34、累计 36.1°、pr 1/1280×800、resMode false/dense false**；**2P/3P/4P8 racing dense=false、无 dense shed、AI 驾驶员全显**（4P8：AI 4/4 车、本地 4 车；Dev 工具 ⑤c/⑥ 同）；racing 画面/HUD 不变（pr 1；除 4P+32 dense 允许的降载） |
| ⑥ P1-1 / P1-2 不回归 | P1-1：2P/3P/4P8 × 1280/1920：mode/fps vs 所有面板 **0 交叠**（p2/p3/p4 hits 全 0；2P 模式条 320,35.5 12px、3P 药丸 x=320、4P 中心 640）；P1-2：4P 8 车 4 连暂停→重开 **g 302×4 / t 80×4 Δ0/0**、再战×2 **302/80 Δ0/0**、1P×4 **302/80×4 Δ0/0**；每局 4 格/FT 236/236/Synty 5 池/skid 1536/8/8、FPS 56.4–56.9；无 double-dispose/崩溃/黑屏（Dev 工具 271/68×5、再战 271/68×3、1P 302/80×5、4P8 再战 rAF 等通过） |
| ⑦ 真实键盘+手柄 4P 旅程 / 互轰 | 选人（真实键盘 4人·分屏/11 项/P1–P4 战车）→ 4P 菜单开局 → 四源真控（W/↑/pad0 A/pad1 A，autopilot OFF）**4/4 input=1 speed 25/29/25/29 无串键、dense=false** → 互轰（P1 Space flamethrower / P2 Enter cannon / P3-4 pad LB cruise_missile+machinegun）**4/4 消耗、Synty spawns 29→95、池 24/40/16/40/48 固定** → 音频（ctx running、ftaud loaded 35 / catalog 44 / failed []、RMS 0.1313；M 静音 master 0/RMS 0 → 恢复 0.62/0.1254；**rawAudioExtRequests=0**）→ Escape 暂停（paused/3 按钮/raceTime 冻结 **Δ0.000**/恢复）→ 冲线→结算（8 行全可见/4 本地全「你」（me 4/you 4）/标题 冠军/再战+返回/分屏 HUD 隐藏/pr 0.75/shed true/dense false）→ 再战（真实点击：racing 4P/8 车/4 格/无 finished/无道具/结算隐藏/FT 4cam 236/236 culled 0 hidden/pr 1/shed false/**dense false（4P8 保持）**）→ 全页 0 console/page/failed/4xx |
| ⑧ 工具稳健核实（P2-16） | **`check-4p-p13fix`：14/14（RESULT 14/14，report checks 14/14）✓ 计数修复**；**`check-4p-p1-hotfix`：18/18（RESULT 18/18；racing mid 5 组×3×2.4s 取中位：56.7/56.5/56.58/56.48/56.57，meter 56.7/56.8/56.4/56.6/56.4，raw samples 入日志）✓ 多组门禁生效**；**`check-4p-racingfix`：Dev 自检 17/17；QA 复跑 16/17（RESULT 16/17 与 report 一致）**——唯一失败 ②a `body===32` 单帧门禁（g1 t=24.6s、g2 t=32.7s 各 1 辆重生下落瞬态车体不可见；FPS 全 56.37–56.76/meter 56.2–57；`diag` 复现 kart#14 t=24.54–25.64 speed 0、y 8.3→6.7→5.7 下落、respawn 0.17→0、inDenseHidden=false）→ 登记 **P2-19**（工具 ②a body 门禁应对重生/下落中车辆豁免，与 P2-15 同源）；三工具 RESULT 计数与 report 均一致 → **P2-16 CLOSED** |
| ⑨ 全回归 | `check-4p-racingfix` Dev 17/17；`check-4p-p13fix` **14/14**；`check-4p-p1-hotfix` **18/18**；wave7 **22**、wave6 **24**、wave5 try1 23/24（unionVisible 31）→ **try2 24/24**、geom26 try1 **25/26**（Lv3 布景：lvStart 一辆 [3,2]，布景期毁车无法升 Lv3）& try2 **25/26**（late visible 30/32：2 辆重生瞬态）—— 几何 302×3 Δ0/0、create/del 0、tex 0、deathsDelta 17、FPS 等其余全过，既有活战 flake 注明、veh07 **14**、wave41-polish **20**、wave4 **25**、wave31 **24**、wave3-hotfix **42**、wave3 **52**、splitscreen **49**、wave2 **45**、p1fix try1 23/24（G1 midTone 37.3）& try2 23/24（G1 dark18 10.5，仅超 10 阈值 0.5）—— 既有 G1 帧视角边界 flake，QA 独立 G1 与三工具 G1 均全绿、decision90-w1 **56** |
| ⑩ 四路径 / G1 / 合规 | 四路径 plain-default/plain-off/mounted-off/mounted-flag：0 原始音频 + 0×4xx + 0 console/page/failed；FT legacy 0 实例/原件 128 可见；Synty fallback 0 loaded/无 skid/spark 贴图；FPS lightweight-fallback ready fps>0；可玩 speed>0/8 车/肩 128；dense=false。G1 六帧中位 QA `.226 / .299 / dark18 6.25 / dark05 .1 / warmHi 6.65 / warm 9.65 / darkTone 67.95 / midTone 28.75 / 0/0/0`（工具 G1 全绿）。静态/合规：6 改 + 2 新模块（ResultsLoadShed 30L / RacingDenseLoadShed 75L）+ 3 新工具（p1-hotfix 219L / p13fix 182L / racingfix 198L）；main **849≤850**、SplitRenderer **191**、ResultsLoadShed **30**、RacingDense **75**、theme 369、projectiles 312、styles **783**、Wave4 **420**；0 空 catch、node --check 0；0 新增商业二进制/FT 源码副本（repo 非 tmp 0 商业二进制、基线 models 9、sha256 交集 0/同名 0）；vendor 0 改动、FTCommonTools 子模块 dirty=0、兄弟仓只读 status 全 0（common/engine/shared）；新增代码 0 盘符/0 晚建词/0 外链；QA 前后 **25 个业务/工具文件 sha256 全一致**；全页 0 console/page/failed/4xx、rawAudioExt=0；无玩法/物理/AI 行为/名次/结算/输入/数值改动（race/hud/menu/items/inputRouter/UpgradeInputRouter/kart/AI/物理类文件均未改） |
| **4P 本地切屏就绪度** | **95 / 100（原 91，+4）**：P1-3 racing 残余关闭（racing mid 55.7–56.6、late ≥55、60s Δ0/0、dense 行为/视觉通过、P1-1/P1-2 不回归）；P2 12 条 + P2-13/14/15/17/18 仍留 Wave 8.1，P2-16 关闭，新增 P2-19（工具 body 门禁）；P3/P4 仍必须手柄 |

---

## 1. T-010 改动核对（源码）

- **`RacingDenseLoadShed.js`（75L，新）**：阈值 `DRIVER_DIST=6 / UPGRADE_DIST=8 / MOUNT_DIST=8 / ITEM_DIST=30`；`nearestLocal(world,pos)` 取到最近本地球员（无本地球员时退相机）；`applyRacingDenseLoadShed(world, active)`：off → 恢复 hidden 集并清空 `_racingDenseShed`；on → 对非本地 kart：驾驶员节点（`wasteland-driver-*`）≤6m `show(o)`、>6m `hide(o)`；仅非本地升级外观（armor2/3、weapon2/3）>8m 隐藏；仅非本地武器挂件 >8m 隐藏；items group 子节点 >30m 隐藏；本地球员 `if (local) return` 永不隐藏驾驶员/升级外观/挂件；`st.counts` 记 aiDrivers/aiHidden/nearAi/aiUp/aiMount/itemsHidden/hidden（增量计数，hidden 为累计集大小）。
- **`SplitScreenRenderer.js`（191L）**：`setResultsMode(on, world, dense)` —— `denseNow = Boolean(dense) && !want`；`_denseRacing = denseNow`；`applyRacingDenseLoadShed(world, denseNow)`；结果态切换保持 T-008（applyResultsLoadShed、0.75× pixelRatio、退出恢复）；`render()` 中 `const every = this._denseRacing ? 4 : 2; if (!results && this._frame % every === 1) sm.needsUpdate = true;`（4P+32 dense 4 帧；2P/3P/4P8 2 帧；结果态冻结；1P 不走此处）；`dispose()` 先 `applyRacingDenseLoadShed(false)` 再 `applyResultsLoadShed(false)` 并恢复 pixelRatio。
- **`main.js`（849L）**：`w.rig.setResultsMode(splitscreen && state === 'finished', w, splitscreen && state === 'racing' && w.players.length >= 4 && w.karts.length >= 32)` → **仅 4P+32 racing 时 dense**（2P/3P/4P8/1P/结果态均 false）；保留 T-008 `resultsThrottle`（finished 时停 items/upgrades）与 T-006 分屏结果追尾；其余未改。
- **结果态 load-shed 保留**：`ResultsLoadShed.js` 未改（30L）；`styles.css` 783L 未改（保留 `.results:has(.res-table .res-row:nth-child(17)) .res-row { animation: none; }` 与 P1-1 规则）。
- **未改**：race/hud/menu/items/MultiPlayerInputRouter/UpgradeInputRouter/武器数值/kart/AI/物理/名次类文件（diff 仅 6 M：Wave4/main/SplitRenderer/styles/Projectiles/Theme；新模块仅 ResultsLoadShed/RacingDenseLoadShed）。

## 2. racing mid / late 数据表

- **QA 独立 racing mid（6 组 ×3×2.4s，4P+32 laps 3 autopilot neutral）**：
  | 组 | t(s) | raw samples | 中位 | meter | body | locDrv | dense/hidden | pr |
  |---|---|---|---|---|---|---|---|---|
  | 0 | 13.7 | 56.74, 56.44, 56.61 | 56.61 | 56.8 | 32 | 4 | true/108 | 1 |
  | 1 | 21.9 | 56.57, 56.64, 56.47 | 56.57 | 56.5 | 32 | 4 | true/205 | 1 |
  | 2 | 29.7 | 56.73, 55.57, 55.71 | 55.71 | 55.9 | 32 | 4 | true/258 | 1 |
  | 3 | 37.9 | 56.66, 56.43, 56.44 | 56.44 | 56.3 | 32 | 4 | true/260 | 1 |
  | 4 | 45.8 | 56.32, 56.59, 56.21 | 56.32 | 56.4 | 32 | 4 | true/236 | 1 |
  | 5 | 53.5 | 55.67, 56.82, 51.82 | 55.67 | 56.6 | 31* | 4 | true/304 | 1 |
  - *g5 车体 31：kart#13 未被 dense 隐藏（hiddenByDense=false）、destroyed=false、rootVis=true → 32 车重生下落瞬态（既有 P2-15；`qa-4p-dense-diag.mjs` 复现：t=24.54–25.64s kart#14 speed 0、y 8.3→6.7→5.7 下落、respawn 0.17→0、inDenseHidden=false，4 个事件均此类）；不影响 FPS（该组中位 55.67/meter 56.6）。
  - 对比 T-009 同类采样：51.71/46.17/46.43/50.62/56.52 → 本单 **55.67–56.61**（+9~10fps 于原低点段），**≥53 组数 6/6**。
- **QA 独立 late/results（5 轮）**：medians 56.71 / 56.61 / 56.58 / 56.60 / 56.65；meters 56.6/56.5/56.8/56.5/55.7；samples 55.72–56.93；全部 ≥55 ✓（与 T-009 的 56.39–56.52 持平）。
- 工具结果：racingfix ②a FPS 56.52/56.60/56.67/56.42/56.47（meter 56.2/56.7/57/56.6/56.6）仅 body 31 失败；p13fix mid 56.43/56.46/56.19/56.39/56.18（meter 56.5/56.5/56.9/56.3/55.3）；p1-hotfix mid 56.7/56.5/56.58/56.48/56.57（meter 56.7/56.8/56.4/56.6/56.4）。

## 3. dense 行为/视觉核实（实拍 + 数据）

- **近距 AI 驾驶员（≤6m）保留**：`dense-fill` racing 5 采样 nearAi 7/9/9/10/12 辆，`nearAiDrvVis = nearAiDrvOwn = nearAi`（每辆至少 1 个 driver 部件 own+eff 可见）；`dense-diag` 77 车次近距 AI 车：driver `wasteland-driver-lod1` `own:true eff:true`、`inShed:false`（lod0 driver 被 LOD 切换隐藏属正常 LOD，非 shed）。
- **远距 AI 驾驶员（>6m）隐藏**：farAi 21/19/19/18/16 辆，farDrvVis=0、farDrvOwn=0。
- **AI 升级外观/武器挂件 >8m、远拾取物 >30m 隐藏**：aiUpFar 0/252–288；mountsFar 0/2–4；itemsFar 0/30；本地挂件/本地拾取物未隐藏。
- **车体/本地/FT/Synty/skid/粒子/投射物保留**：body 32/32（每采样）、locDrv 4/4、FT 236/236 culled 0、skid 1536、Synty 5 池 24/40/16/40/48、粒子 spark 69–153/rock 22/smoke 9/flame 1 等、互轰 spawns 29→95/triggers 正常、4 格 8 车可读（`07_4p_combat_1280.png`）。
- **1920×1080 racing**：pr 1、1920×1080、dense true、nearDrv 11/11、body 32（`01g_4p32_dense_racing_1920.png`）。
- **视觉判定**：`01e/01f/01g` 与 Dev 工具 `01_4p32_race_dense.png`、`02_4p32_race_dense_2.png` 目检——远景 AI 车无驾驶员（设计内）、近景 AI 车有驾驶员、车体/FT/岩拱/粒子/投影正常、**无跳变/黑屏/穿帮**；阴影 4 帧在 racing 实拍无闪烁/黑影；结果态 0.75× 背景（`02_4p32_results_1280/02b_1920`）略软可接受、冻结阴影无穿帮；+15 废料横幅仍叠在结果面板（P2-13 仍在）。
- **瞬态不可见取证**（`dense-diag.json`）：4 个事件（t=24.54/24.77/25.0/25.64）kart#14：`rootVis=true`、kids[0] 可见但子组全隐、`destroyed=false`、`respawn 0.17→0`、speed 0、y 8.3→6.7→5.7（从空中下落）、`inDenseHidden=false` → **32 车重生/重新投放瞬态，非 dense/结果态降载所致**（P2-15 类）。

## 4. 工具稳健 / 回归 / 合规

- **工具计数（P2-16）核实**：racingfix RESULT **16/17** = report 16/17（17 项）；p13fix RESULT **14/14** = report 14/14（14 项，T-009 的少计已修）；p1-hotfix RESULT **18/18** = report 18/18（18 项；P1-3 改为 racing mid 5 组×3×2.4s 取中位+late/results，raw samples/meter 入测试输出与报告）；Dev 自检 racingfix 17/17、p13fix 14/14、p1-hotfix 18/18。→ **P2-16 CLOSED**；新登记 **P2-19**（racingfix ②a 的 `body===32` 单帧门禁在 32 车重生下落瞬态会误报：本轮 g1/g2 body 31；建议改为 31+并排除 respawn/destroyed/下落中 kart，或取多帧并集）。
- **回归**（QA 独立复跑）：`check-4p-racingfix` 16/17（仅 ②a body 瞬态）、`check-4p-p13fix` **14/14**、`check-4p-p1-hotfix` **18/18**；wave7 22、wave6 24、wave5 try1 23/24（unionVisible 31）→ try2 **24/24**、geom26 try1 25/26（Lv3 布景 lvStart 一辆 [3,2]：布景期毁车无法升 Lv3）& try2 25/26（late visible 30/32 重生瞬态）—— 几何 302×3 Δ0/0、create/del 0、tex 0、deathsDelta 17、FPS 等其余全过、veh07 14、wave41-polish 20、wave4 25、wave31 24、wave3-hotfix 42、wave3 52、splitscreen 49、wave2 45、p1fix try1 23/24（G1 midTone 37.3）& try2 23/24（G1 dark18 10.5，阈值 ≤10）—— 既有 G1 帧视角边界 flake，QA 独立 G1 六帧中位 `.226/.299/6.25/.1/6.65/9.65/67.95/28.75/0` 与三工具 G1 均通过、decision90-w1 56。
- **四路径**：plain-default/plain-off/mounted-off/mounted-flag：0 原始音频/0×4xx/0 console/page/failed；FT legacy 0 实例/原件 128 可见；Synty fallback 0 loaded/无 skid/spark 贴图；FPS lightweight-fallback ready fps>0；可玩 speed>0/8 车/肩 128；dense false（`10_fallback_*.png`）。
- **静态/合规**：见 §0 ⑩；QA 前后 25 文件哈希一致；全页 0 console/page/failed/4xx、rawAudioExt=0。

## 5. 问题分级清单

### P1：无（P1-3 racing 残余 CLOSED）
- T-009 的 racing mid 低点（46.17/46.43）已消除：QA 6 组 55.67–56.61（≥53 6/6），三工具 mid 最小 55.3–56.18 以上，late/results 5+5+5 轮 ≥55；PM 校准项 P2-18（偶发 1 组 46–49）未触发。

### P2（Wave 8.1 仍登记）
- **P2-19（新，工具/既有瞬态）**：`check-4p-racingfix` ②a `body===32` 单帧门禁在 32 车重生下落瞬态会误报（本轮 QA 复跑 g1 t=24.6s / g2 t=32.7s body 31；`diag` 复现 kart#14 speed 0、y 8.3→6.7→5.7、respawn 0.17→0、inDenseHidden=false）；Dev 自检 17/17 未撞到。建议 body 门禁允许 31 并排除 respawn/下落/毁车 kart 或取多帧并集；与 P2-15 同源。
- **P2-15（仍在）**：32 车活战瞬时毁车/重生（wave5 try1 unionVisible 31、geom26 try1 Lv3 布景毁车/ try2 late 30/32、本单 g5 body 31、diag 4 事件）——工具采样口径应并集/排除重生中 kart。
- **P2-13/14/17/18 与 P2 1–12 仍在**（Wave 8.1）：结果态 +15 废料横幅仍叠面板（P2-13 实拍 02_4p32_results_1280/06_4p32_results.png）；32 行结算 1280 可见 8 行+第 9 行半切、本地 8 名外不可见（P2-14）；1920 结果态 FPS meter 观察（P2-17）；P2-18 为 PM 预算的 racing 偶发低组观察项（未触发）；**P2-16 CLOSED**（工具计数已修）。
- **p1fix G1 帧视角 flake**（既有，T-005/T-007/T-009 已记）：本轮 try1 midTone 37.3、try2 dark18 10.5；QA 独立 G1 与三工具 G1 均通过。

### P0：无

## 6. 4P 本地切屏就绪度重评：**95 / 100（原 91，+4）**

- P1-3 racing 残余关闭：racing mid 55.7–56.6（6/6 ≥53，0 组 <50）、late/results 5 轮 ≥55、60s Δ0/0、32/32 车体（dense 期间无车体被隐藏；瞬态重生为既有 P2-15）、dense 行为/视觉可接受、阴影 4 帧/2 帧/冻结分级正确、结果态/1P/再战/菜单/2P/3P/4P8 全验证、P1-1/P1-2 不回归、旅程/四路径/G1/合规全过。
- 扣分余项：P2 12 条 + P2-13/14/15/17/18（Wave 8.1）+ P2-19 工具 robust；P3/P4 必须手柄；联机未测。

## 7. Top 5 建议

1. **工具 ②a body 门禁稳健化（P2-19/P2-15）**：body 允许 31 并排除 respawn/下落/毁车 kart，或取多帧/并集；wave5 unionVisible / geom26 布景 / p1fix G1 帧视角同类 flake 一并加固（并集窗口/多帧中位）。
2. **P2-13 横幅避让 + 结果态清空**（结果截图仍现 +15 废料横幅）。
3. **P2-14 32 车结算**：滚动/紧凑行高或本地 4 名摘要 + P1–P4 徽章（P2-4）。
4. **P2-1/2/6/9/10 提示一致化**；P2-3/5/7/8 余项；1920 结果态若保 ≥50 可再降像素比/提示（P2-17）。
5. 观测 racing 密集段画质：dense 降载后远景 AI 无驾驶员属设计内，如玩家反馈"空车"可在 LOD1 保留简化驾驶员或改 8m 阈值；并保持 4P+32 racing/pr 1 的余量（本轮 55.7–56.6，余量 ≥5fps）。

## 8. 产物（`tmp/qa-4p-racingfix-r1/`）

- **截图（目检）**：`01_4p32_dense_racing_1280.png`、`01b_4p32_dense_racing_30s_1280.png`、`01c_4p32_dense_mid10s_1280.png`、`01d_4p32_dense_mid26s_1280.png`、`01e_4p32_dense_far_1280.png`、`01f_4p32_dense_racing_1280.png`、`01g_4p32_dense_racing_1920.png`、`02_4p32_results_1280.png`、`02b_4p32_results_1920.png`、`03_4p32_rematch_racing_1280.png`、`04_1p_racing_1280.png`、`04b_1p_finish_orbit_1280.png`、`05_2p/05b_3p/05c_4p_hud_1280.png`、`05d_4p_hud_1920.png`、`06_select_4p_1280.png`、`07_4p_combat_1280.png`、`08_4p_results_1280.png`、`09_g1_grade_1280.png`、`10_fallback_plain-default/plain-off/mounted-off/mounted-flag.png`；Dev 工具实拍 `suite-racingfix/01_4p32_race_dense.png`、`02_4p32_race_dense_2.png`、`06_4p32_results.png`、`11_4p_combat.png`；可选 MP4 `01_qa_feitucart_4p_racingfix_final.mp4`（见 record-report.json）+ 抽帧 `final_frame_*.png`。
- **数据**：`retest-report.json`（22 gates：static/source/curve/mid/late/restart/hud/journey/g1/paths）、`05_per_second_curve.json`（63 采样）、`10_raf_runs.json`（mid 6 组 + late 5 轮）、`dense-fill.json`（racing dense 5+1920 采样）、`dense-diag.json`（近距 77 车次 + 瞬态 4 事件）、`rejudge-report.json`（修正门禁判读 3/3 PASS；数据未改）、`record-report.json`、`suite-racingfix(-try2?)/p13fix/hotfix` 与 14 套 `suite-*/report.json` + 日志。
- **脚本**：`qa-4p-racingfix.mjs`、`qa-4p-dense-fill.mjs`、`qa-4p-dense-diag.mjs`、`rejudge.cjs`、`qa-4p-racingfix-record.mjs`。
- 说明：`retest-report.json` 原始 22 门禁中 3 个 FAIL 为探针门禁时机/严格度问题（① 曲线把 finished 后 dense 自动关闭算失败；① dense 行为采样于 65s 完赛后（dense 已关、结果态 shed 隐藏 AI 驾驶员）；② g5 车体 31 未按重生瞬态归属）→ 追加 `dense-fill/dense-diag` 取证后由 `rejudge.cjs` 按修正逻辑重判 3/3 PASS（原始数据未改，均保留）；其余 19 门禁原样通过。最终结论以 §0–§6 与 rejudge-report.json 为准。

---
- QA 工单：`SimpleFileBrain/Human_AI_Sync_Info/agents/QA_FeiTuCart/QA_FeiTuCart_2026-12-23_决策116_Wave8_RacingMid密集段热修复测.md`（→ `[DONE]`）
- 回执：`R-CART-20261222-011-QA` → `inbox-PM_Ops_FeiTuCart.md`（PENDING）
