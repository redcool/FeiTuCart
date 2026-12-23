<!-- ft-ticket-id: T-CART-20261222-011 -->
# 工单：T-CART-20261222-011

## 1. Agent
- **角色 ID**：`QA_FeiTuCart`（废土狂飙·测试 · DSH）
- **所属项目**：`FeiTuCart`（废土狂飙）
- **优先级**：`P0`（夜班决策 #116 · **Wave 8 racing 密集段热修聚焦复测**；复测通过后重评 4P 本地切屏就绪度）
- **写域**：`test`（**只测不改业务/工具代码**；只写 `tmp/qa-4p-racingfix-r1/` 与 `SimpleFileBrain/QA/reports/`；零自行 Git）
- **被验对象**：`T-CART-20261222-010` / `R-CART-20261222-010-DEV`（Dev racing 密集段再降载 + 工具稳健；工作树 6 改 + 2 新代码模块 + 3 新工具）；对照 `T-CART-20261222-009` / `R-CART-20261222-009-QA`（FAIL P1-3 残余·racing mid；late/results 15 轮 ≥55；就绪度 91/100）
- **发起 / 验收人**：`PM_Ops_FeiTuCart`

## 2. 标题
`[P0·夜班决策#116·Wave8 racing 密集段热修复测] T-CART-20261222-011：同口径聚焦复测 Dev T-010「4P+32 racing 按距离降载 + 阴影 4 帧 + 工具稳健」——racing mid 5+ 组独立采样全 ≥50（建议 ≥53、meter ≥50；Dev 5 组 56.32–56.60）、late/results 5+ 轮仍 ≥55（Dev 56.14–56.75）、4P 8 车 ≥56、60s 逐秒 geometries Δ0/0（Dev 271×63）、textures 稳定、32/32 车体、FT 236/236、Synty 5 池、skid 1536；视觉/行为核实（AI 驾驶员 >6m、AI 升级外观/武器挂件 >8m、远拾取物 >30m 隐藏；近距 AI 驾驶员保留、本地 4 驾驶员 4/4、32/32 车体可见、FT/Synty/skid/粒子/投射物保留、4P 互轰可读、无跳变/黑屏/穿帮；4P+32 dense racing 阴影 4 帧、1P/2P/3P/4P8 仍 2 帧、结果态冻结、T-008 0.75× 保留、1P 环绕 ratio1、再战恢复 dense/ratio1、菜单 title ratio1）；工具稳健核实（p13fix RESULT 14/14、p1-hotfix 18/18、racingfix 17/17）；P1-1/P1-2 不回归；真实键盘+手柄 4P 旅程/互轰/暂停/冲线/结算/再战；全回归/四路径/G1/合规；重评 4P 就绪度（原 91/100）；P2-18/P2-13/P2-14/P2-15/P2-16/P2-17 + P2 12 条留 Wave 8.1`

## 3. 内容
> **⚠️ 安全红线**：**严禁关闭、杀掉或干扰人类打开的任何 Chrome！绝对禁止 `taskkill /IM chrome.exe`！** 只用隔离临时 Chromium（临时 profile、`--headless=new`），只关闭自身子进程；**不要碰既有监听进程**（4192/4196/4197/4233/4234 等旧服务勿动）。
> **写域红线**：不修改 `engine/`、`tools/` 业务/工具代码（只读）；不复制任何商业 `.glb/.png/.ftaud/.mp4` 或 FT 源码进 Git；不改 `../SharedAssets`、`../FTCommonTools`、`../FTEngine`（只读零拷贝）；不覆盖 `tmp/wave8-4p-racingfix/`、`tmp/qa-4p-p13fix-r1/`、`tmp/wave8-4p-p13fix/`、`tmp/qa-4p-p1fix-r1/`、`tmp/wave8-4p-p1fix/`、`tmp/qa-4p-audit/`、`tmp/wave7-selfcheck/`、`tmp/qa-wave7-r1/` 与历史目录；本轮产物写 `tmp/qa-4p-racingfix-r1/`；零自行 Git；不触碰中台/他仓。

### 0. 输入与基线（HEAD `99314f7` + Dev T-006/T-008/T-010 工作树 6 改 + 2 新模块 + 3 新工具未提交）
- **Dev 工单/回执**：`SimpleFileBrain/Human_AI_Sync_Info/agents/Dev_FeiTuCart/Dev_FeiTuCart_2026-12-23_决策116_Wave8_RacingMid密集段再降载_工具稳健.md` / `R-CART-20261222-010-DEV`（自评 96）
- **Dev 证据（只读）**：`tmp/wave8-4p-racingfix/` — `01_4p32_race_dense.png`、`02_4p32_race_dense_2.png`、`03_1p_race.png`、`04_2p_hud_1280.png`、`05_4p_hud_1280.png`、`06_4p32_results.png`、`07_g1_grade.png`、`08_four_paths.logs`、`09_restart_curve.md/json`、`10_raf_runs.md/json`、`05_geo_curve.json`、`11_4p_combat.png`、`12_1p_finish_orbit.png`、`report.json`、`selfcheck.log`、`summary.md`、`reg-*`
- **QA 上次复测基线（只读）**：`tmp/qa-4p-p13fix-r1/` 与报告 `SimpleFileBrain/QA/reports/QA_FeiTuCart_2026-12-23_T-CART-20261222-009_决策116_Wave8_P1-3残余热修复测报告.md`；脚本参考 `qa-4p-p13fix.mjs`/`-cont.mjs`/`-record.mjs`、`qa-4p-raf`
- **改动（6 改 + 2 新模块 + 3 新工具，均未提交）**：
  - 新 `engine/src/multiplayer/RacingDenseLoadShed.js`（**75L**）：仅 `state==='racing' && 4 本地玩家 && 32 车` 时按最近本地玩家距离隐藏 AI 驾驶员（`wasteland-driver-*` **>6m**，近距保留）、AI Lv2/Lv3 升级外观（**>8m**）、AI 武器挂件视觉（**>8m**）、远拾取物 holder（**>30m**）；本地 4 驾驶员/本地挂件、**32/32 车体**、FT 236/236、Synty 5 池、skid 1536、粒子特效、投射物全部保留。
  - `engine/src/multiplayer/SplitScreenRenderer.js`（**191L**）：`setResultsMode(on, world, dense)` 每帧更新 dense，**4P+32 dense racing 阴影每 4 帧共享**（1P/2P/3P/4P8 仍每 2 帧、结果态仍冻结、T-008 0.75×/ResultsLoadShed 全保留）。
  - `engine/src/main.js`（849 物理行≤850 工具计）：同一行多传 dense 条件（不增行）。
  - 既有保留：`ResultsLoadShed.js` 30L、`Wave4EmotionJuice.js` 420L、`WastelandTheme.js` 369L、`WeaponProjectiles.js` 312L、`styles.css` 783L。
  - 工具稳健（P2-16）：`tools/check-4p-p13fix.mjs` 182L（修复 RESULT 计数少 1 → 14/14）；`tools/check-4p-p1-hotfix.mjs` 219L（单点 ~27s racing-mid gate → 独立 4P+32 laps3 页 5 组×3×2.4s 取中位 ≥50；其余 17 项判定不变 → 18/18）；新 `tools/check-4p-racingfix.mjs` 198L（17/17）。
- **Dev 自测（`tmp/wave8-4p-racingfix/`）**：`check-4p-racingfix` **17/17 PASS**（`RESULT 17/17 passed; fatal=no; errors=[]`）；racing mid 5 组独立（3×2.4s，t16.1–49.2s）中位 **56.60/56.57/56.43/56.32/56.60**、meter 56.8/56.7/56.6/56.5/56.3（全 ≥55；QA T-009 残余 51.71/46.17/46.43/50.62/56.52），每组 body 32/32、本地驾驶员 4/4、dense=true、pixelRatio 1；late/results 5 轮 **56.63/56.39/56.14/56.75/56.39**（meter 56.5/56.7/56.2/56.0/56.4）；结果态 0.75×/960×600/AI drivers 0/本地 4/AI bodies 28/28/行 32 总/9 可见/4 本地/restart+menu 可点、菜单→title ratio1、再战→4P/32 racing ratio1/dense 重新启用；1P 环绕 ratio1/dist 9.36→9.39→9.39；60s 逐秒 63 点 geometries **271×63 Δ0/0**、textures 67 恒定、32/32、FT 236/236、Synty 5 池 24/40/16/40/48、skid 1536；4P 8 车 `g=271×5/t=66×5`、再战 271×3、FPS 56.56/meter 56.6/dense=false；1P×4 `g=302×5/t=74×5`；P1-1 6 组 overlap 0；4P 互轰 spawns 13→100/triggers 14/池固定；G1 `.220/.299/6.85/.1/6.95/10/67.25/29.35`；四路径 0 请求/0 错误；静态 Split 191/ResultsLoadShed 30/RacingDense 75/styles 783/theme 369/projectiles 312/main 849/0 空 catch/node --check/0 商业/0 FT 副本/vendor 0 脏/FTCommonTools/FTEngine 干净/SharedAssets 只读/0 盘符/0 晚建词。
- **Dev 全回归**：wave7 22、wave6 24、wave5 24(try1)、veh07 14、wave41-polish 20(try1)、wave4 25、wave31 24、hotfix 42、wave3 52、w1 56、splitscreen 49 全绿；wave2 45(**try2**；try1 仅 `weapon kill` burst 0 偶发)、p1fix 24(**try2**；try1 仅 G1 随机暗帧 p10 .175/dark18 10.9)、wave41-p1-geometry **try4 26/26**（try1/2 25/26 为 8Hz 毁车重生闪烁 late 可见 31/32、try3 23/26 为 title zero-interaction 30s 窗口 g+6/textures+3/createBuffer 22，state=title；均既有活战/title flake，未改阈值/判定；QA T-009 本次 26/26）。
- **profiler**：密集段同机开/关 **draw calls 955 vs 1544（−38.1%）**、triangles −0.9%；dense 隐藏对象 124–216、near AI 5/0/3/7/5。
- **PM 初审**：自核 改动仅 6 改（`Wave4EmotionJuice.js`、`main.js`、`SplitScreenRenderer.js`、`styles.css`、`WeaponProjectiles.js`、`WastelandTheme.js`）+ 新 `ResultsLoadShed.js` 30L、`RacingDenseLoadShed.js` 75L + 3 新工具（`check-4p-p1-hotfix` 219L、`check-4p-p13fix` 182L、`check-4p-racingfix` 198L）；main 849 物理行（≤850 工具计）、Split 191、ResultsLoadShed 30、RacingDense 75、styles 783、theme 369、projectiles 312、Wave4 420；0 空 catch；`selfcheck.log` 末行 `RESULT 17/17 passed; fatal=no; errors=[]`；**PM 目检 Dev 4 图**：`01_4p32_race_dense.png`（4P+32 密集段 4 格车群/车体仍在/FT/特效、FPS 56.8）、`02_4p32_race_dense_2.png`（4P+32 密集段远距车群、车体可见、FPS 56.6）、`11_4p_combat.png`（4P 互轰四武器/爆炸/烟/火星可读、FPS 55.7）、`06_4p32_results.png`（结果态 8 行+第 9 行半切、本地 1/2/6 名高亮、背景 0.75×、FPS 56.6；P2-14/P2-13 仍现）。
- **Dev 限制/注明（QA 核实）**：AI 驾驶员 >6m、升级/挂件 >8m、拾取物 >30m 隐藏（近距 AI 驾驶员 ≤6m 保留；本地 4 驾驶员/32 车体/FT/Synty/skid/粒子/投射物保留）；4P+32 racing 阴影每 4 帧共享（2P/3P/4P8 2 帧、1P 不变、结果态冻结）；未隐藏投射物（密集段 0–4 个，池无 active 标记避免误显示）；空闲环境 racing 5 组 56.3–56.6（接近帽），QA 并发下若仍偶发 <50 可再下调阈值/隐藏远投射物；未生成可选 MP4；4P 互轰为调试触发（真实键鼠/手柄由 splitscreen 49/49 覆盖）；P2-13/14/15/17 与 P2 12 条未动。
- **PM 移交 QA 重点（不预设结论；顶层 PM 校准：硬封顶不再加轮，若仅偶发无头中段波动降 P2-18 放行推仓）**：
  1. **racing mid（核心）**：QA 独立 5+ 组（每组 3×2.4s，覆盖 15–50s，含 14–32s 密集段）**全 ≥50**（建议 ≥53、meter ≥50；Dev 5 组 56.32–56.60）；late/results 5+ 轮仍 **≥55**（Dev 56.14–56.75）；4P 8 车 FPS ≥56；60s（20+20+20s+）逐秒 geometries **Δ0/0**（Dev 271×63；QA 上次 302×63）、textures 稳定（Dev 67）、32/32 车体、FT 236/236 culled 0、Synty 5 池 24/40/16/40/48、skid 1536；**若仅偶发 1 组 46–49 而其余达标，如实记录 raw samples/meter/组数**（PM 将按校准决定 P2-18 或退修；不再加轮）。
  2. **视觉/行为核实**：4P+32 racing 密集段：AI 驾驶员 >6m/升级外观+武器挂件 >8m/远拾取物 >30m 隐藏后——近距 AI 驾驶员 ≤6m 保留、本地 4 驾驶员 4/4 可见、**32/32 车体仍可见**（车体不消失）、FT/Synty/skid/粒子/投射物保留、4P 互轰可读（四武器/爆炸/烟/可读截图）；隐藏/出现是否有跳变/穿帮/黑屏；4P+32 dense racing 阴影 4 帧（1P/2P/3P/4P8 仍 2 帧、1P 不经 SplitScreenRenderer、结果态冻结）无闪烁/黑影；T-008 结果态（0.75× 960×600/AI drivers 0/本地 4/AI bodies 28/28/行 32 总/9 可见/4 本地/追尾相机）保留；1P finish 环绕 ratio1/dist 变化；再战→4P/32 racing ratio1/dense 重新启用/FT/Synty/skid 恢复；菜单→title ratio1；2P/3P/4P8 dense=false；racing 画面/HUD 不变（除 4P+32 dense 允许的降载）；确认无物理/AI 行为/名次/结算/输入/数值改动。
  3. **工具稳健核实（P2-16）**：`check-4p-p13fix` 实际 RESULT 14/14（report 14/14 一致）；`check-4p-p1-hotfix` 多组 mid gate 18/18（5 组×3×2.4s 取中位、raw samples/meter 入报告）；`check-4p-racingfix` 17/17；实际项数/日志一致。
  4. **P1-1/P1-2 不回归**：2P/3P/4P×1280/1920 `.sp-mode`/FPS 药丸/全部面板 0 交叠；4P 8 车 4× 暂停→重开 + 结算→再战×2 + 1P×4 Δ0/0（Dev 271×5/66×5、271×3、1P 302×5/74×5；QA 独立复跑）；每局重建完整；无 double-dispose/崩溃/黑屏。
  5. **真实键盘+手柄 4P 旅程/互轰**：选人→4P→四源真控（W/↑/pad0 A/pad1 A 无串键）→互轰（四武器 consumed + Synty spawns/triggers + 池固定 + ftaud 35/RMS/M 静音恢复 + rawAudioExt=0）→暂停（raceTime 冻结 Δ0）→冲线→结算（8 行/4 本地/0.75×/shed）→再战/重开（pr1/dense 恢复/无残留/FT 236/236）→全页 0 console/page/failed/4xx。
  6. **全回归/静态/合规/产物**：`check-4p-racingfix` 17/17、`check-4p-p13fix` 14/14、`check-4p-p1-hotfix` 18/18；wave7 22、wave6 24、wave5 24（try2 注明）、geom26 26（try2 注明；已有活战 flake）、veh07 14、wave41-polish 20（try2 注明）、wave4 25、wave31 24、wave3-hotfix 42、wave3 52、splitscreen 49、wave2 45（try2 注明）、p1fix 24（try2 注明）、decision90-w1 56；四路径 0 `/shared-assets` 0 `/ft-common` 0 `/ft-engine` 0 原始音频 0×4xx 0 错误、回落原件可见可玩；静态/合规（main 849≤850、Split 191、ResultsLoadShed 30、RacingDense 75、theme 369、projectiles 312、styles 783、Wave4 420、tools 219/182/198、0 空 catch、node --check；改动仅 6 改+2 新模块+3 新工具（+文档）；0 商业 `.glb/.png/.ftaud/.mp3/.wav/.ogg/.m4a/.flac/.aac/.mp4` 与 0 FT 源码副本进 Git；engine/vendor 0 改动、FTCommonTools 子模块 dirty=0、兄弟仓只读未改；0 盘符/0 晚建聚落词；QA 前后业务/工具文件 sha256 不变；QA 零业务代码修改、零自行 Git、隔离 Chromium 未触人类 Chrome/既有监听）；QA 产物 `tmp/qa-4p-racingfix-r1/`：截图 ≥6（4P+32 dense racing 1280+1920、4P+32 dense 近景/远景、4P 互轰、4P+32 结果态、1P racing/finish、2P/3P HUD、G1/fallback）+ racing mid 5+ 组与 late/results 5+ 轮 raw samples/中位/meter 表 + 60s 逐秒曲线 + 再战/菜单恢复 ratio/dense 证据 + 可选 QA MP4 `01_qa_feitucart_4p_racingfix_final.mp4`（H.264/1280×720/≤12MB/≥10s）+ ≥8 抽帧；报告 `SimpleFileBrain/QA/reports/QA_FeiTuCart_2026-12-23_T-CART-20261222-011_决策116_Wave8_RacingMid密集段热修复测报告.md`；回执 **`R-CART-20261222-011-QA`**；结论 PASS/FAIL：**必须回答** P1-3 racing 残余是否关闭（racing mid 5+ 组全 ≥50、late/results ≥55）、结果态/1P/重开/2P/3P/4P8 是否不回归、dense 视觉是否可接受、P1-1/P1-2 是否不回归、有无新 P1/P2、4P 本地就绪度新分（原 91/100；预期 ≥94–95）、P2-18/P2-13/14/15/16/17 + P2 12 条仍留 Wave 8.1；若 P1 未关闭给可复现证据（raw samples/meter/截图/文件/源码行）。

### 2. 必测清单（逐项 PASS/FAIL + 证据）
**A. 4P+32 racing mid 5+ 组全 ≥50（建议 ≥53、meter ≥50）+ late/results ≥55 + 4P 8 车 ≥56 + 60s Δ0/0/32/32/FT 236/Synty 5 池/skid 1536**
**B. dense 视觉/行为（AI 驾驶员 >6m、升级/挂件 >8m、远拾取物 >30m 隐藏；近距/本地 4 驾驶员/32 车体/FT/Synty/skid/互轰可读；阴影 4 帧；结果态 0.75× 保留；1P 环绕；再战/菜单恢复；2P/3P/4P8 dense=false）**
**C. 工具稳健（p13fix 14/14、p1-hotfix 18/18、racingfix 17/17）；P1-1 HUD 零重叠、P1-2 4× 重开/再战×2/1P×4 Δ0/0 不回归**
**D. 真实键盘+手柄 4P 旅程/互轰/暂停/冲线/结算/再战/FT 236/0 错误/rawAudioExt=0**
**E. 全回归/四路径/G1/静态/合规/产物/MP4/报告/回执 + 4P 就绪度重评**

## 4. 状态
- **当前状态**：`[DISPATCHED]`（PM 初审 Dev T-010 通过，等待 QA 聚焦复测）
- **派发时间**：2026-12-23 08:50
- **完成时间**：（待 QA 填写）
- **完成度**：0%
- **交付回执**：（待 QA 填写）

## 5. 评价（SWOT）
（待 `QA_FeiTuCart` 回执与 `PM_Ops_FeiTuCart` 复核后填写）
