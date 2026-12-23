<!-- ft-ticket-id: T-CART-20261222-010 -->
# 工单：T-CART-20261222-010

## 1. Agent
- **角色 ID**：`Dev_FeiTuCart`（废土狂飙·研发 · DSH）
- **所属项目**：`FeiTuCart`（废土狂飙）
- **优先级**：`P0`（夜班决策 #116 · **Wave 8 P1-3 racing 残余热修**：4P+32 racing 密集段再降载 + 工具稳健）
- **写域**：`code`（严格独占 `FeiTuCart/`；严禁改动 `../SharedAssets`、`../FTCommonTools`、`../FTEngine` 及兄弟仓；**0 商业 `.glb/.png/.ftaud/.mp3/.wav/.ogg/.m4a/.flac/.aac/.mp4` 进 Git；严禁拷贝 FT 源码**；0 盘符；0 晚建聚落词；`main.js ≤850L`、改动/新增模块 `≤420L`、0 空 `catch`；**零自行 Git**；**严禁关闭/干扰人类 Chrome / 禁 `taskkill /IM chrome.exe`**；不碰 4192/4196/4197/4233/4234 等既有监听；不覆盖 `tmp/qa-4p-p13fix-r1/`、`tmp/wave8-4p-p13fix/`、`tmp/qa-4p-p1fix-r1/`、`tmp/wave8-4p-p1fix/`、`tmp/qa-4p-audit/` 与历史目录；本轮产物写 `tmp/wave8-4p-racingfix/`）
- **被验对象/输入**：QA `T-CART-20261222-009` / `R-CART-20261222-009-QA`（判 FAIL：P1-3 残余·racing mid；late/results 15 轮全 ≥55；4P 就绪度 91/100）；报告 `SimpleFileBrain/QA/reports/QA_FeiTuCart_2026-12-23_T-CART-20261222-009_决策116_Wave8_P1-3残余热修复测报告.md`；产物 `tmp/qa-4p-p13fix-r1/`（只读，不覆盖）
- **发起 / 验收人**：`PM_Ops_FeiTuCart`

## 2. 标题
`[P0·夜班决策#116·Wave8 Racing 残余热修] T-CART-20261222-010：只修 4P+32 racing 14–32s 密集段再降载（按距离隐藏/降级 AI 驾驶员、AI 升级外观、武器挂件、投射物；4P+32 racing 阴影 3–4 帧；FX/拾取物节流或远处 AI 降 LOD；不改物理/AI 行为/名次/结算/输入/玩法；32 车车体 32/32 可见、本地 4 驾驶员可见、4P 互轰可读；1P/2P/3P 不变）+ 工具稳健（check-4p-p13fix RESULT 计数、check-4p-p1-hotfix 单点 mid gate 改多组采样）；目标 racing 5+ 组独立采样全 ≥50 且余量 ≥3fps（建议 ≥53），late/results 15 轮 ≥55 不回归，60s Δ0/0/FT 236/Synty 5 池/skid 1536/4P8 56+/G1/四路径/P1-1/P1-2 不回归；P2-13/14/15/17 与 P2 12 条留 Wave 8.1`

## 3. 内容
> **⚠️ 安全红线**：**严禁关闭、杀掉或干扰人类打开的任何 Chrome！绝对禁止 `taskkill /IM chrome.exe`！** 只用隔离临时 Chromium（临时 profile、`--headless=new`），只关闭自身子进程；**不要碰既有监听进程**（4192/4196/4197/4233/4234 等旧服务勿动）。
> **写域红线**：只改 `FeiTuCart/` 业务代码与自检工具；**不改 `../SharedAssets`、`../FTCommonTools`、`../FTEngine`**（只读零拷贝）；不复制商业二进制/FT 源码进仓；不覆盖 `tmp/qa-4p-p13fix-r1/`、`tmp/wave8-4p-p13fix/`、`tmp/qa-4p-p1fix-r1/`、`tmp/wave8-4p-p1fix/`、`tmp/qa-4p-audit/`、`tmp/wave7-selfcheck/`、`tmp/qa-wave7-r1/` 等历史目录；本轮产物 `tmp/wave8-4p-racingfix/`；零自行 Git；不触碰中台/他仓。

### 0. 输入与基线（HEAD `99314f7` + Dev T-006/T-008 工作树 7 改+2 新工具未提交）
- **QA T-009 报告/回执**：`SimpleFileBrain/QA/reports/QA_FeiTuCart_2026-12-23_T-CART-20261222-009_决策116_Wave8_P1-3残余热修复测报告.md` / `R-CART-20261222-009-QA`；产物 `tmp/qa-4p-p13fix-r1/`（18 PNG + 28 抽帧 + `01_qa_feitucart_4p_p13fix_final.mp4` 11.333333s/136 帧/2,109,896 B + retest/cont/10_raf_runs/05_per_second_curve/record/suite-* JSON + 脚本 `qa-4p-p13fix.mjs`/`qa-4p-p13fix-cont.mjs`/`qa-4p-p13fix-record.mjs`；只读参考口径）
- **T-008 已验收保留（不得回归）**：结果态再降载（`SplitScreenRenderer.setResultsMode` 0.75× 960×600/结果态阴影冻结；`ResultsLoadShed.js` 30L 隐藏 AI 驾驶员/AI 升级外观/武器挂件/投射物/道具、保留本地 4 驾驶员/AI 车体/FT 236/Synty 5 池/skid 1536/追尾相机/结果面板；`main.js` finished 停 items/upgrades；styles 32 行板去 rowIn）——late/results **15 轮全 ≥55**（QA 5 轮 56.43/56.41/56.52/56.46/56.39，meter 56.3/56.1/56.7/56.4/56.4；Dev run1/try2 56.33–56.69，meter 55.9–56.8）；0.75× 可接受、load-shed/退出恢复/1P 环绕/再战全过；T-008 不改 racing 状态，因此 racing mid 仍低。
- **P1-3 racing 残余（本单核心）**：QA 独立 5 组 racing mid **51.71 / 46.17 / 46.43 / 50.62 / 56.52**（3/5 组 <50；samples 最低 43.81；meter 46.1/49.4/46.5；低点 t≈14.8–31.1s 密集群段）；同机 Dev 工具 run1 ②a FAIL（g0 meter 49.9/sample 49.28；g1 median 48.02 @23.7s）→ try2 14/14（53.6–56.47）；旧 `check-4p-p1-hotfix` 单点 mid 历史 42.32/49.03/41.45 vs 本次 18/18（mid 56.17）→ 单点采样 42–56 漂移、真实低点窗口在 racing 中段；**按 QA 工单规则（多组 racing mid <50）P1-3 未关闭**。
- **不回归基线（QA T-009）**：P1-1（2P/3P/4P×1280/1920 mode/fps vs 全部面板 0 交叠；2P 模式条 320,35.5/12px、3P 药丸 x=320、4P 中心 640）；P1-2（4P 8 车 4× 重开 302/80×4 预热后 Δ0/0、再战×2 302/80 Δ0/0、1P×4 302/80×4 Δ0/0；每局 4 格/FT 236/Synty 5 池/skid 1536/8/8；FPS 56.7–56.8）；60s 逐秒 63 采样 QA g 302×63 Δ0/0、tx 78、union 32/32、FT 236/236、Synty 5 池 24/40/16/40/48、skid 1536（Dev 工具 g 271×63/tx 65/63/union 32/32）；4P 8 车 FPS 56.7–56.8；G1 `.224/.299/6.3/.15/7.45/10.6/65.2/31.4/0`；四路径 0；真实键盘+手柄 4P 旅程全过（四源真控 4/4 input=1 无串键、四武器互轰 4/4、spawns 23→101、ftaud loaded 35/catalog 44/RMS 0.1145、M 静音 0→0.6075、rawAudioExt=0、暂停 Δ0.000、结算 8 行/4 你、再战无残留/FT 236/236/pr1）；静态 7 改+2 新工具（main 849≤850、Split 184、ResultsLoadShed 30、theme 369、projectiles 312、styles 783、Wave4 420、tools 213/181）、0 空 catch、node --check 0、0 新增商业二进制/FT 源码副本、vendor/兄弟仓 0 改动、0 盘符/0 晚建词/0 外链、23 文件哈希不变、无玩法/数值/输入/结算逻辑改动。
- **本单要求（只修 racing 残余 + 工具稳健）**：对 **4P+32 racing** 14–32s 密集段再降载（1P/2P/3P、4P 8 车、结果态逻辑不变）；方向自选并给 profiler 依据，例如（非强制）：仅 4P+32 racing 时按距离隐藏/降级 AI 驾驶员（`wasteland-driver-*`）与 AI 升级外观（armor2/3、weapon2/3）、武器挂件视觉、投射物（近距保留）；4P+32 racing 阴影每 3–4 帧共享；远处 AI 降 LOD 或 FX/拾取物节流；**不得改物理/AI 行为/名次/结算/输入路由/玩法/数值**；**32 车车体必须仍可见（32/32 可见，可降细节 LOD 但不得消失）**、本地 4 驾驶员可见、4P 互轰可读（可截图说明）、AI 车体/赛道/FT/Synty/skid 保留；racing 画面/HUD 不变（除允许的 4P+32 降载）、无黑屏/无穿帮；**目标：4P+32 racing 5+ 组独立采样（每组 3×2.4s，覆盖 15–48s 密集段）全 ≥50 且余量 ≥3fps（建议 ≥53、meter ≥50）**；late/results 15 轮 ≥55 不回归；60s geometries Δ0/0（QA 302/Dev 271 平台；20s 后 Δ0/0）、textures 稳定、32/32、FT 236/236 culled 0、Synty 5 池 24/40/16/40/48、skid 1536；4P 8 车 FPS 56+；重开×4/再战×2/1P×4 Δ0/0（P1-2 不回归）；HUD 6 组合零重叠（P1-1 不回归）；G1 六帧中位；四路径 0-404；P2-13/P2-14/P2-15/P2-17/P2 12 条不动。**工具稳健（P2-16）**：修 `tools/check-4p-p13fix.mjs` RESULT 计数少 1（实际 14 项打印 13/13 → 改为准确计数或在 summary 说明；QA 已确认 receipt 14/14=实际项数）；把 `tools/check-4p-p1-hotfix.mjs` 的 ~27s 单点 racing-mid gate 改为多组采样（如 5 组×2.4s，取中位 ≥50；其余 17 项判定不改；报告打印 raw samples）；wave5/geom26/p1fix 阈值与判定不改（既有 flake 注明，工具改进留 Wave 8.1）。
- **自检与回归**：扩展 `tools/check-4p-p13fix.mjs` 或新增 `tools/check-4p-racingfix.mjs`（脚本保留/合并均可，报告写 `tmp/wave8-4p-racingfix/`）：① 4P+32 racing 5+ 组独立采样（raw samples/中位/meter，全 ≥50，建议 ≥53）；late/results 5+ 轮仍 ≥55；② 60s 逐秒曲线 geometries Δ0/0、textures 稳定、32/32、FT 236/236、Synty 5 池、skid 1536；③ 4P 8 车 FPS ≥56；4P 互轰 spawns/triggers、池固定、可读性截图；④ 结果态仍正常（0.75×、res 冻结阴影、结果面板 8 行/本地 4、追尾相机、再战/菜单恢复 ratio 1/可见性、1P 环绕不变）；⑤ P1-1 6 组合零重叠；P1-2 4P×4 重开/再战×2/1P×4 Δ0/0；⑥ 1P/2P/3P/4P 8 车 racing 画面/HUD 不受影响（截图 1P racing、2P/3P HUD）；⑦ G1 六帧中位；⑧ 四路径 0-404；⑨ 截图/产物 `01_4p32_race_dense.png`、`02_4p32_race_dense_2.png`、`03_1p_race.png`、`04_2p_hud_1280.png`、`05_4p_hud_1280.png`、`06_4p32_results.png`、`07_g1_grade.png`、`08_four_paths.logs`、`09_restart_curve.md/json`、`10_raf_runs.md/json`、`report.json`、`summary.md`；可选 Dev MP4（≤12MB/≥10s）。
  - 复跑既有全回归：`check-4p-p13fix` 14/14（或新工具覆盖）、`check-4p-p1-hotfix`（多组 mid gate 改造后 18/18 或说明）、`check-wave7-ftinstance-and-syntyfx` 22、`check-wave6-houdini-and-ftaud` 24、`check-wave5-feel-and-world` 24（已知 union 31 闪烁：按既有记录复跑/注明）、`check-wave41-p1-geometry` 26（已知 32 车活战 flake：按既有记录复跑/注明；QA 本次 26/26）、`check-wave5-veh07-driver` 14、`check-wave41-polish` 20（try2 注明）、`check-wave4-emotion-juice` 25、`check-wave31-lowpoly` 24、`check-wave3-hotfix-r1` 42、`check-wave3-deathrace-weapons` 52、`check-decision90-w1` 56、`check-wave2-canon-vehicles` 45、`check-splitscreen` 49、`check-wave31-p1fix` 24（try2 注明）；G1 wave7 基准 `.231/.300/dark18 5.75` 及 hotfix P2 烟色不回归；四路径 0 `/shared-assets` 0 `/ft-common` 0 `/ft-engine` 0 原始音频 0×4xx 0 错误；静态/合规（main ≤850、改动/新模块 ≤420、0 空 catch、`node --check`、改动文件清单与 diff 行数、0 商业二进制/FT 源码副本进 Git、SharedAssets/FTCommonTools/FTEngine 只读未改、engine/vendor 0 改动、FTCommonTools 子模块 dirty=0、0 盘符/0 晚建聚落词）；回执 `R-CART-20261222-010-DEV`；PM 复核后派 QA `T-CART-20261222-011` 聚焦复测（racing 5+ 组全 ≥50 + late/results 仍 ≥55 + 32 车/本地 4 驾驶员/4P 互轰可读 + 结果态/1P 环绕/重开 Δ0/0/HUD 零重叠/四路径/G1/全回归 + 就绪度重评）。

### 2. 必测清单（逐项 PASS/FAIL + 证据）
**A. 4P+32 racing 密集段 5+ 组独立采样全 ≥50（建议 ≥53、余量 ≥3fps、meter ≥50）；late/results 仍 ≥55**
**B. 60s 逐秒 geometries Δ0/0、textures 稳定、32/32、FT 236/236、Synty 5 池、skid 1536；4P 8 车 FPS ≥56**
**C. 4P 互轰可读、32 车车体/本地 4 驾驶员可见、1P/2P/3P 画面 HUD 不变、结果态与 1P 环绕不回归；G1**
**D. P1-1 HUD 零重叠、P1-2 重开×4/再战×2/1P×4 Δ0/0 不回归；四路径 0-404**
**E. 工具稳健（RESULT 计数/多组 mid gate）+ 全回归/静态/合规/产物/回执**

## 4. 状态
- **当前状态**：`[DISPATCHED]`（PM 依据 QA T-009 FAIL 派发 racing 残余热修）
- **派发时间**：2026-12-23 07:00
- **完成时间**：（待 Dev 填写）
- **完成度**：0%
- **交付回执**：（待 Dev 填写）

## 5. 评价（SWOT）
（待 `Dev_FeiTuCart` 回执与 `PM_Ops_FeiTuCart` 验收后填写）
