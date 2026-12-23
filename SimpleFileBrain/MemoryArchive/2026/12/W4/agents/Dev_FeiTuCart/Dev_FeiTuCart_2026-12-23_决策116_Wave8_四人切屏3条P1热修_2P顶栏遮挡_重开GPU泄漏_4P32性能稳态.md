<!-- ft-ticket-id: T-CART-20261222-006 -->
# 工单：T-CART-20261222-006

## 1. Agent
- **角色 ID**：`Dev_FeiTuCart`（废土狂飙·研发 · DSH）
- **所属项目**：`FeiTuCart`（废土狂飙）
- **优先级**：`P0`（夜班决策 #116 · **4P 切屏 3 条 P1 聚焦热修**：2P 顶栏遮挡 / 重开 GPU 线性泄漏 / 4P+32 帧率与稳态）
- **写域**：`code`（严格独占 `FeiTuCart/`；严禁改动 `../SharedAssets`、`../FTCommonTools`、`../FTEngine` 及兄弟仓；**0 商业 `.glb/.png/.ftaud/.mp3/.wav/.ogg/.m4a/.flac/.aac/.mp4` 进 Git；严禁拷贝 FTCommonTools/FTEngine 源码**；0 盘符；0 晚建聚落词；`main.js ≤850L`、改动/新增模块 `≤420L`、0 空 `catch`；**零自行 Git**；**严禁关闭/干扰人类 Chrome / 禁 `taskkill /IM chrome.exe`**）
- **被验对象/输入**：QA `T-CART-20261222-005` / `R-CART-20261222-005-QA`（P0=0 / P1=3 / P2=12，4P 本地就绪度 76/100）；报告 `SimpleFileBrain/QA/reports/QA_FeiTuCart_2026-12-22_四人切屏多人体验专项深度体检报告.md`；产物 `tmp/qa-4p-audit/`（只读，不覆盖）
- **发起 / 验收人**：`PM_Ops_FeiTuCart`

## 2. 标题
`[P0·夜班决策#116·Wave8 4P 切屏 P1 热修] T-CART-20261222-006：修 2P 顶栏 .sp-mode 遮挡 P2 .sp-top（2354 px² → 0）、修「暂停→重新开始 / 再战一场」每局 +9 geometries/+2 textures 线性泄漏（4 次重开与再战首局预热后 Δ0/0）、修 4P+32 车 60s 稳态（几何 257→273 +16 → Δ0/0/预热后平台）与帧率（rAF 中位 38.69 → ≥50fps）；只修 3 条 P1，P2 12 条留 Wave 8.1`

## 3. 内容
> **⚠️ 安全红线**：**严禁关闭、杀掉或干扰人类打开的任何 Chrome！绝对禁止 `taskkill /IM chrome.exe`！** 只用隔离临时 Chromium（临时 profile、`--headless=new`），只关闭自身子进程；**不要碰既有监听进程**（4192/4196/4197/4233/4234 等旧服务勿动）。
> **写域红线**：只改 `FeiTuCart/` 业务代码与自检工具；**不改 `../SharedAssets`、`../FTCommonTools`、`../FTEngine`**（只读零拷贝 `/shared-assets` `/ft-common` `/ft-engine`）；不复制任何商业 `.glb/.png/.ftaud/.mp3/.wav/.ogg/.m4a/.flac/.aac/.mp4` 或 FT 源码进仓；不覆盖 `tmp/qa-4p-audit/`、`tmp/wave7-selfcheck/`、`tmp/qa-wave7-r1/` 与历史目录；本轮产物写 `tmp/wave8-4p-p1fix/`；零自行 Git；不触碰中台/他仓。

### 0. 输入与基线（HEAD `99314f7`，Wave 7 已推送）
- **QA 体检报告**：`SimpleFileBrain/QA/reports/QA_FeiTuCart_2026-12-22_四人切屏多人体验专项深度体检报告.md`（§P1 3 条、§P2 12 条、§7 就绪度 76/100、Top 5 精修单）
- **QA 证据（只读，**先读**）**：`tmp/qa-4p-audit/` — `02_2p_race_1280.png`（P1-1 实拍：顶部 `.sp-mode` 压 P2 左上身份栏）、`04_4p_race_1280.png`/`04b_4p_cell_P*_1280_2x.png`、`04c_4p_combat_1280.png`、`05_4p_race_1920.png`、`06_4p_pause_1280.png`、`07_4p_results_1280.png`/`07b_4p_results_1920.png`、`08_4p_restart_1280.png`、`09_4p_16car_1280.png`、`10_4p_32car_1280.png`、`01_qa_feitucart_4p_splitscreen_audit.mp4`（11.333333s/136 帧/2,154,112 B）、`audit-report.json`、`focus-report.json`（`restartCycle`、`fourP32Curve`、`fpsRaf`）、`pad-report.json`、`upgrade-report.json`、`hud-geom-report.json`、`results-report.json`、`record-report.json`、脚本 `qa-4p-audit.mjs`/`qa-4p-focus.mjs`/`qa-4p-pad.mjs`/`qa-4p-record.mjs`（**QA 脚本只读参考口径，不要改 QA 文件**）
- **QA 体检通过项（不得回归）**：真实键盘+手柄走通选人（11 项/4 人·分屏/P1–P4 战车独立/无溢出）→2P（竖屏 639×800、fovScale 1.15、W/↑ 分控 + Space/Enter 各自开火、FT 2cam 236/236）→3P（信息格小地图 dataLen 11337+8 行排名、1pad→P3、FT 3cam 236/236）→4P（1280 2×2 639×399/1920 959×539、相机 aspect 匹配、四源真控 W/↑/pad0 A/pad1 A 4/4 input=1 无串键、P1 Q 与 P3 pad↑ 装甲 1→2、Space/Enter/pad LB 4/4 道具消耗、Synty spawns 增长、ftaud 35/catalog 44/failed[]/BGM boss/RMS 0.073–0.082/M 静音 0→恢复 0.1958、rawAudioExtRequests=0）→暂停（Escape/START、raceTime 冻结 Δ0、3 按钮、恢复）→冲线（P1–P3 后仍 racing、P4→finished→3.8s→结算 8 行/4 本地全列、再战/返回）→FT 2/3/4/4+16/4+32 cam **236/236 全 active 零误裁**（splitMode=true cameraCount=n）、原件隐藏 7/7、新精模 23+Synty 5 池固定、skid 1536、全页 0 console/page/failed/4xx、0 原始音频后缀。
- **3 条 P1（本单全部范围）**：
  1. **P1-1｜2P 顶部模式/时间条遮挡 P2 身份栏（2354 px²）**：`.sp-mode`（271×39 @ x505..775, y16..55）压住 P2 格 `.sp-top`（x667..774, y33..69，P2 徽章/名字被遮；名次/圈数不受影响；3P/4P 无此遮挡，但 3P `.sp-mode` 骑分隔线 9.2px 字小 → P2-8 留 Wave 8.1）。**要求**：2P/3P/4P × 1280×800 & 1920×1080 下 `.sp-mode` 与所有格 HUD（`.sp-top/.sp-meta/.sp-item/.sp-speed/.sp-combat/.sp-drift/.sp-banner`）、FPS 药丸与全部 HUD 面板 **overlap=0 px²**（尤其 `.sp-mode ∩ .sp-top = 0`），且 `.sp-mode` 仍可读、不遮 P2 身份；3P/4P 现有位置/尺寸不回归（如必须移动请同步保证零重叠与可读性，并截图 2P/3P/4P × 1280/1920）。
  2. **P1-2｜重开/「再战一场」GPU 资源线性泄漏**：4 连「暂停→重新开始」4P 8 车每局 racing 3.2s 采样：`geometries 277→286→295→304（+9/次）`、`textures 77→79→81→83（+2/次）`；场景 `uniqueG=207/uniqueM=191` 恒定、FPS 56.5–56.8；结算页「再战一场」`337→346 / 75→77` 同样 +9/+2。**要求**：定位并补全 world 级 GPU 资源 dispose（world 创建的 geometry/material/texture 全部释放，共享缓存/全局材质不误删、不双释放；旧 world 引用清空），使 **4P 8 车 4×「暂停→重新开始」**与**结算→「再战一场」×2** 在首局预热后 `renderer.info.memory.geometries/textures` **Δ0/0**（或稳定回落到首局基线并逐局 Δ0/0；给出逐局序列与 uniqueG/uniqueM 恒定证据），FPS 不回退（≥56）；每次重开仍完整重建：4 格 HUD、FT 4cam 236/236、Synty 5 池、skid 1536、8/8 车可见、FT/Synty/skid 不泄漏不缺失；1P 重开 ×4 同步验证 Δ0/0；重开 ftaud 待手势（P2-10）不改（注明）。**加回归门禁**：任何新 world 资源必须随 dispose 释放。
  3. **P1-3｜4P+32 车极限混战性能/稳态未达标**：60s 曲线 `geometries 257→跌至 273（+16，41s 后平台化）`、textures 68 稳定；**FPS 27–46（rAF 中位 38.69，samples 30.82/38.69/41.46；meter 40.4–53.4；审计末段 27.03；实录 23.5）**；FT 4cam 236/236、32/32 可见。**要求**：找出并消除 60s 内 late geometry/material 创建（逐项定位 +16 来源，如 LOD/残骸/爆炸/碎屑/延迟上传/按需池扩容；改为预热/固定池/按需复用），**4P+32 车 20+20+20s 稳态 geometries Δ0/0**（如确需预热，须在首 20s 内完成并在报告列逐秒曲线，20s 后 Δ0/0）；textures 稳定；**rAF 中位 ≥50fps（1280×800，headless；给出 raw samples + FPS meter）**（目标 ≥50，尽力 55+；如硬件/headless 上限无法 50 须给 profiler 归因与可执行下一步，不得静默降级）；32/32 可见、FT 236/236 零误裁、Synty 5 池 24/40/16/40/48 固定、skid 1536、4 源输入/互轰/结算不回归；**4P 8 车 FPS 保持 56+**；G1 六帧中位不回归；不得为性能删玩法/特效到明显缺失（可按 4P/32 车分屏场景做 LOD/阴影/粒子节流，但须保留 4P 互轰可读性并截图说明）。
- **范围外（本单不做，P2 12 条留 Wave 8.1）**：选人键位图例矛盾、暂停仅单人 CONTROLS_HTML（无分屏/手柄/升级 Q/R）、2P 左右竖屏布局与 4P 横格不一致、4P 选人仅选一角色（P2–P4 自动顺延无提示）、结算 4 行全标"你"无 P 槽位/标题只按 P1/无各玩家名次摘要、`.sp-banner` 无 P# 且 race:end 残留、`.sp-prompt` 四格恒示 P1 提示、3P `.sp-mode` 骑分隔线（若修 P2 时顺带处理可在此说明但非必需）、重开 ftaud 待手势、结算行动画 ~1s、HUD 盒模型重叠整理、P3/P4 必须 2 手柄（输入设计，不改）。
- **自检与回归**：
  - 新增 `tools/check-4p-p1-hotfix.mjs`（或等效）：① 2P/3P/4P × 1280×800/1920×1080 `.sp-mode` vs `.sp-top`/全部格 HUD/FPS 药丸 vs 全部面板 `overlap=0 px²`（几何投影精确量测，打印 2P `.sp-mode`/`.sp-top` 矩形与交集 0）；② 4P 8 车 4×「暂停→重新开始」与「再战一场」×2 逐局 `renderer.info.memory.geometries/textures` 序列（首局预热后 Δ0/0）、uniqueG/uniqueM 稳定、8/8、FT 4cam 236/236、Synty 5 池、skid 1536；1P 重开 ×4 Δ0/0；③ 4P+32 车 20+20+20s 曲线（geometries Δ0/0、textures 稳定、rAF raw samples/中位≥50、FPS meter、32/32、FT 236/236、Synty 5 池、skid 1536）；④ 4P 8 车 FPS；⑤ G1 六帧中位；⑥ 四路径 0-404/0 原始音频/0 错误；⑦ MP4/截图证据存在。
  - 截图/产物 `tmp/wave8-4p-p1fix/`：`01_2p_hud_1280.png`、`01b_2p_hud_1920.png`、`02_3p_hud_1280.png`、`02b_3p_hud_1920.png`、`03_4p_hud_1280.png`、`03b_4p_hud_1920.png`、`04_restart_curve.md/json`（4 连重开 + 再战）、`05_4p32_curve.md/json`（60s 曲线 + fps raw）、`06_4p32_race.png`、`07_4p_combat_1280.png`、`08_g1_grade.png`、`09_four_paths.logs`、`report.json`、`summary.md`；可选 Dev MP4 `wave8_4p_p1fix.mp4`（≤12MB/≥10s，含 2P HUD 修复/4P 重开/4P+32）。
  - 复跑既有全回归：`tools/check-wave7-ftinstance-and-syntyfx.mjs` **22/22**、`check-wave6-houdini-and-ftaud` 24、`check-wave5-feel-and-world` 24、`check-wave41-p1-geometry` 26/26（已知 32 车 AI Lv3 战斗 flake：按既有记录复跑 try2 并注明；未改判定）、`check-wave5-veh07-driver` 14、`check-wave41-polish` 20、`check-wave4-emotion-juice` 25、`check-wave31-lowpoly` 24、`check-wave3-hotfix-r1` 42、`check-wave3-deathrace-weapons` 52、`check-decision90-w1` 56、`check-wave2-canon-vehicles` 45、`check-splitscreen` 49、`check-wave31-p1fix` 24；G1 六帧中位 wave7（`.231/.300/dark18 5.75` 基准）及 hotfix 4P P2 烟色不回归；四路径 0 `/shared-assets` 0 `/ft-common` 0 `/ft-engine` 0 原始音频 0×4xx 0 错误；静态（main ≤850、改动/新模块 ≤420、0 空 catch、`node --check`；改动文件清单；0 商业二进制/FT 源码副本进 Git；SharedAssets/FTCommonTools/FTEngine 只读未改；engine/vendor 0 改动；FTCommonTools 子模块 dirty=0；0 盘符；0 晚建聚落词；QA 前后业务文件 changed=0 由 QA 复核）。
  - 回执 `R-CART-20261222-006-DEV`；PM 复核后派 QA `T-CART-20261222-007` 聚焦复测（同批 `qa-4p-audit.mjs`/`qa-4p-focus.mjs` 口径：2P/3P/4P×1280/1920 全 HUD 零重叠、4× 重开/再战 Δ0/0、4P+32 60s Δ0/0 + rAF≥50、四源真控/互轰/暂停/结算/再战/FT 236 零误裁/无回归、4P 就绪度重评）。

### 2. 必测清单（逐项 PASS/FAIL + 证据）
**A. P1-1 2P/3P/4P × 1280/1920 HUD 零重叠（`.sp-mode` vs `.sp-top` 等）**
**B. P1-2 4P 4× 暂停→重新开始 + 结算→再战 geometries/textures Δ0/0（首局预热后）；1P 重开 ×4 Δ0/0**
**C. P1-3 4P+32 车 20+20+20s geometries Δ0/0、rAF 中位≥50、textures 稳定、32/32、FT 236/236、Synty 5 池、skid 1536**
**D. 既有通过项不回归（四源真控/互轰/暂停/冲线/结算/再战/FT 2/3/4 cam/1920/0 错误/rawAudioExtRequests=0）**
**E. 全回归/静态/合规/产物/MP4/回执**

## 4. 状态
- **当前状态**：`[DISPATCHED]`（PM 依据 QA T-005 体检派发 3 P1 聚焦热修）
- **派发时间**：2026-12-23 00:40
- **完成时间**：（待 Dev 填写）
- **完成度**：0%
- **交付回执**：（待 Dev 填写）

## 5. 评价（SWOT）
（待 `Dev_FeiTuCart` 回执与 `PM_Ops_FeiTuCart` 验收后填写）
