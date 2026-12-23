<!-- ft-ticket-id: T-CART-20261223-002 -->
# 工单：T-CART-20261223-002

## 1. Agent
- **角色 ID**：`QA_FeiTuCart`（废土狂飙·测试 · DSH）
- **所属项目**：`FeiTuCart`（废土狂飙）
- **优先级**：`P0`（决策 #117 · **Wave 9 独立终验**：全部 10 条赛道可视化选关 + 数据驱动条件解锁系统）
- **写域**：`test`（**只测不改业务/工具代码**；只写 `tmp/qa-wave9-r1/` 与 `SimpleFileBrain/QA/reports/`；零自行 Git）
- **被验对象**：`T-CART-20261223-001` / `R-CART-20261223-001-DEV`（Dev Wave 9，自评 95，21/21 自检）；对照 `R-CART-20261223-WAVE9-RECOVER`（中台自愈告警：Dev 已完工待审、Wave 9 尚未 QA 推仓）
- **发起 / 验收人**：`PM_Ops_FeiTuCart`

## 2. 标题
`[P0·决策#117·Wave 9 独立终验] T-CART-20261223-002：隔离 Chromium 复验 Dev T-001 全部 10 条赛道可视化选关（SVG 轮廓/信息/解锁条件）+ 数据驱动条件解锁（默认试玩全开放；strict 锁定→完赛解锁→all 恢复；URL ?unlock=strict/all；一键切换；localStorage 战绩推进；结算解锁徽标）+ 10/10 赛道实跑 0 错误 + 1280/1920 面板零溢出 + Wave 8 4P 零退化 + 四路径 0-404/G1/全回归/静态合规；报告与回执 R-CART-20261223-002-QA`

## 3. 内容
> **⚠️ 安全红线**：**严禁关闭、杀掉或干扰人类打开的任何 Chrome！绝对禁止 `taskkill /IM chrome.exe`！** 只用隔离临时 Chromium（临时 profile、`--headless=new`），只关闭自身子进程；**不要碰既有监听进程**（4192/4196/4197/4233/4234 等旧服务勿动）。
> **写域红线**：不修改 `engine/`、`content/`、`tools/` 代码（只读）；不复制任何商业 `.glb/.png/.ftaud/.mp4` 或 FT 源码进 Git；不改 `../SharedAssets`、`../FTCommonTools`、`../FTEngine`（只读零拷贝）；不覆盖 `tmp/wave9-selfcheck/`、`tmp/qa-4p-racingfix-r1/`、`tmp/qa-4p-p13fix-r1/`、`tmp/qa-4p-p1fix-r1/`、`tmp/qa-4p-audit/`、`tmp/wave8-*`、`tmp/wave7-selfcheck/`、`tmp/qa-wave7-r1/` 与历史目录；本轮产物写 `tmp/qa-wave9-r1/`；零自行 Git；不触碰中台/他仓。

### 0. 输入与基线（HEAD `d9e588f` Wave 8 + Wave 9 Dev 工作树 9 个代码/数据/工具文件 + Wave 9.5 纯 .md 文档）
- **Dev 工单/回执**：`SimpleFileBrain/Human_AI_Sync_Info/agents/Dev_FeiTuCart/Dev_FeiTuCart_2026-12-23_决策117_Wave9_暴露全部10条赛道可选与数据驱动条件解锁系统.md` / `R-CART-20261223-001-DEV`（自评 95）
- **Dev 证据（只读）**：`tmp/wave9-selfcheck/`（`summary.md`、`report.json`、10 张 PNG、四路径日志、MP4 `1_qa_feitucart_wave9_alltracks.mp4` 14s/0.343MB、`reg-*`、`reg-results.json`）
- **改动（9 文件，未提交）**：① `content/data/levels.json` 10/10 补齐 `unlock {type,target,descZh}`（always / racesCompleted 1、3 / top3Count 1、3 / kills 5、15 / wins 1、3 / escapeSurvived 1 或完赛 6）→ `node tools/build-data.mjs` 重建 `engine/src/generated/LevelCatalog.js`（仅 levels/LevelCatalog；10 ID/顺序/14 控制点/路宽/地形/配色/场景/敌人保持）；② 新增 `engine/src/gameplay/TrackUnlockSystem.js`（工具计 223/实际 222≤240）：`DEFAULT_UNLOCK_ALL_PREVIEW=true`；localStorage `tkr-career-stats-v1` 持久化 `racesCompleted/wins/top3Count/kills/escapeSurvived`（读写失败 console.warn 内存降级、0 空 catch）；**默认试玩全开放**；模式为会话/URL 作用域不持久化（每次新加载默认 preview；UI 一键 `🔓 试玩全开放 ↔ 🔒 正式条件解锁`；`?unlock=strict`/`?unlock=all` 强制）；`recordFinish(world,results)` 以 `world.race` WeakSet 去重累计战绩并返回 `newlyUnlocked[]`（strict 有新解锁注入 `.res-panel .res-unlock-badge`，不改 HUD/结果布局）；`window.__game.trackUnlocks()` 返回 `{mode,modeLabel,defaultPreviewAll,stats,levels[{id,unlocked,conditionMet,rule,descZh,progress}],newlyUnlocked,lastRecord}` + setMode/toggleMode/resetProgress；③ 新增 `engine/src/ui/TrackSelectorPanel.js`（工具计 214/实际 213≤300）：选关页 `.sel-header` 新增「全部 10 条赛道」按钮（不进 `.opts`/无 `.opt` 类，旧 11 项 `.opt` 选择器 100% 不变）；全屏 `role=dialog` 5×2 十卡：`01~10`+`nameZh`+真实 `controlPoints` 归一化 SVG 轮廓+`路宽 Xm · N 圈 · surfaceZh`+解锁态/正式条件/进度（preview 试玩开放 · 正式条件 · 进度 x/y；strict 未解锁/已解锁）；鼠标点击卡可选并回填 `#track`/关掉面板/关闭按钮/Esc；④ `engine/src/menu.js`、`engine/src/main.js`（≤850）、`engine/src/styles.css`、`engine/src/debug/GameDebugBridge.js`、`tools/check-wave9-all-tracks-and-unlocks.mjs` 接线与自检。
- **Dev 自测**：新 `tools/check-wave9-all-tracks-and-unlocks.mjs` **21/21 PASS**；10/10 赛道实跑（speed>0/无黑屏/关卡主题）；默认 preview 10/10 selected 可选；strict Track1 解锁、Track2–10 锁定不可误启；完赛进度推进 + Track2 解锁 + 结算徽标；URL `?unlock=all`/`strict`；一键切回；1280×800 & 1920×1080 面板 0 溢出；四路径 0/0/0/0；G1；Wave 8 4P 不回归；全回归绿（wave41-polish try4、geom try2、racingfix try2 注明）；Dev MP4 14s/0.343MB；静态合规（main ≤850、新模块 ≤240/≤300、0 空 catch、0 商业/0 FT 源码副本、vendor/子模块/兄弟仓干净、0 盘符/0 晚建词）。
- **PM 初审（`[ACKED]`）**：Dev T-001 证据初核通过；待 QA 独立终验。Wave 8 已推仓 `09e74ae`/`d9e588f`；Wave 9 尚未推仓；**Wave 9.5（Designer T-003 / Art T-004，纯 .md 双签）在同工作树并行，已单独推档；QA 勿混提**（只读代码/数据/工具 9 文件，不动 Wave 9.5 文档/SharedAssets 艺术资产）。
- **PM 移交 QA 重点（不预设结论）**：
  1. **默认试玩全开放（核心）**：全新加载（无 `?unlock`、清 localStorage/新 profile）→ 选关页「全部 10 条赛道」按钮存在且不破坏旧 11 项 `.opt`；打开面板 10/10 卡可见（5×2）、每卡 `nameZh`+SVG 轮廓+路宽/圈数/surface+解锁态（试玩开放）+正式条件+进度；默认 10/10 可选（鼠标点击任一卡回填 `#track` 并关面板/面板关闭按钮/Esc）；**逐条 10/10 实跑**：start race→racing→speed>0、无黑屏/console/page 错误/4xx、赛道主题/控制点与所选一致（可用 `window.__game.trackUnlocks`/当前 track id）、结束返回；10 条各一次；全页 0 console/page/failed/4xx、rawAudioExt=0。
  2. **strict 条件解锁**：`?unlock=strict`（或一键切「正式条件解锁」）→ Track1 解锁可选；Track2–10 锁定（`unlocked=false`），点击锁定卡不可选中/不可开赛（或明确阻止并提示正式条件+进度 x/y）；**逐条遍历 strict 10 卡**确认只有已达标解锁；用 debug/真实流程完成 Track1 1 场（strict 下）→ `localStorage tkr-career-stats-v1` racesCompleted+1/wins/top3Count 等推进；若掌握 `window.__game.trackUnlocks()`/可注入 stats（QA 自行按 `__game` API 或 localStorage 预置，不修改业务代码）验证：`racesCompleted>=1` 解锁 Track2（`unlocked=true`，可开赛）；kills/top3/wins/escape 规则按 levels.json 逐条抽验（至少 Track2 racesCompleted 1、Track3 top3Count 1 或按实际 unlock 表；用预置 stats 遍历 10 条规则判定与进度文本一致）；strict 下新解锁 → 结算 `.res-panel .res-unlock-badge` 出现且不破坏结果布局（1280/1920）；**模式不持久化**：strict 后重新加载（无 URL）回默认 preview；URL `?unlock=all` 强制全开放；一键切换 `toggleMode`/UI 按钮 strict↔all 生效；`resetProgress` 清战绩后 strict 回锁定。
  3. **选关面板 UI/响应式**：1280×800 & 1920×1080：5×2 十卡完整可见/无溢出/无截断（中文名/条件/进度/按钮）、SVG 轮廓可辨（10 条赛道形状不同）、滚动行为（若内容高于视口）、关闭按钮/Esc 可关、鼠标点卡可选中并回填 `#track`；旧选关 11 项 `.opt` 仍工作（旧回归 splitscreen/wave31 等）；锁定态视觉（无 emoji 则可接受；TrackSelectorPanel 若仍含锁/开锁 emoji 按 Designer 审计 P2 记录）。
  4. **URL/状态机**：`?unlock=strict`/`?unlock=all` 参数生效且不破坏其它参数/页面；`window.__game.trackUnlocks()` 字段齐全（mode/modeLabel/defaultPreviewAll/stats/levels 10 项/newlyUnlocked/lastRecord）；`recordFinish` 去重不重复计数（同 race 多次 finish 只计一次）；localStorage 损坏/不可写时内存降级不崩（可测 localStorage 抛错/清除）。
  5. **Wave 8 4P 零退化**：2P/3P/4P×1280/1920 HUD 零重叠（P1-1）；4P 8 车 4× 重开/再战×2/1P×4 Δ0/0（P1-2）；4P+32 racing dense 距离降载/racing mid 5 组全 ≥50（P1-3；可简化：跑 2-3 组 confirm ≥50）、结果态 0.75×/结果板/追尾/1P 环绕/再战 dense 恢复；真实键盘+手柄 4P 旅程简版（选人→4P→四源真控无串键→互轰→暂停→结算→再战）；四路径 0/0/0/0、G1；全回归（`check-wave9-all-tracks-and-unlocks` 21/21、`check-wave7` 22、`check-wave6` 24、`check-wave5` 24 try2 注明、`check-wave41-p1-geometry` 26 try2 注明、veh07 14、polish 20 try2 注明、wave4 25、wave31 24、hotfix 42、wave3 52、`check-decision90-w1` 56、wave2 45、splitscreen 49、p1fix 24 try2 注明、racingfix 17（try2 注明）、p13fix 14、p1-hotfix 18；既有 flake 未改阈值/判定）。
  6. **静态/合规/产物**：改动 9 文件（`content/data/levels.json`、`engine/src/generated/LevelCatalog.js`、`engine/src/gameplay/TrackUnlockSystem.js` 新、`engine/src/ui/TrackSelectorPanel.js` 新、`engine/src/menu.js`、`engine/src/main.js`（≤850）、`engine/src/styles.css`、`engine/src/debug/GameDebugBridge.js`、`tools/check-wave9-all-tracks-and-unlocks.mjs` 新）；TrackUnlockSystem ≤240、TrackSelectorPanel ≤300、0 空 catch、node --check、0 盘符/0 晚建词（钢骨村/避风谷/140年/赛博等）；0 商业 `.glb/.png/.ftaud/.mp3/.wav/.ogg/.m4a/.flac/.aac/.mp4` 与 0 FT 源码副本进 Git；engine/vendor 0 改动、FTCommonTools 子模块 dirty=0、兄弟仓只读未改；**Wave 9.5 纯 .md（Designer 121 行 + ArtDirection 87 行）与 SharedAssets 16 枚 2D 资产未被 Wave 9 改动/混入**（核对工作树）；QA 前后业务/数据/工具文件 sha256 不变；QA 零业务代码修改、零自行 Git、隔离 Chromium 未触人类 Chrome/既有监听；不覆盖历史 tmp。
  7. **QA 实录/报告**：`tmp/qa-wave9-r1/` 截图 ≥8：选关面板 1280/1920（10 卡全显/轮廓/条件进度）、默认 preview 10 卡可选、strict Track1 解锁+Track2–10 锁定、完赛解锁 Track2+徽标、URL all 恢复、10 赛道实跑各 1 张（或 10 合 1 拼图）+ 2-3 代表图、Wave 8 4P 回归图、G1/fallback；10 赛道实跑数据表（track id/名称/speed/errors/selected）；strict 规则 10 条判定表+进度文本；面板溢出测量表；可选 QA MP4 `01_qa_feitucart_wave9_final.mp4`（H.264/1280×720/≤12MB/≥10s：选关面板→10 卡→strict 锁定→完赛解锁→徽标→10 赛道快剪） + ≥8 抽帧；报告 `SimpleFileBrain/QA/reports/QA_FeiTuCart_2026-12-23_T-CART-20261223-002_决策117_Wave9_10赛道全暴露与数据驱动解锁终验报告.md`；回执 **`R-CART-20261223-002-QA`**；结论 PASS/FAIL：**必须回答** 默认 10/10 可选可跑（0 错误）、strict 锁定/解锁/进度/徽标/URL/一键切换/不持久化、面板 1280/1920 零溢出、Wave 8 4P 零退化、四路径 0-404、G1、全回归、静态合规；有无新 P1/P2；Wave 9 就绪度评分；P2 清单留 Wave 10/Wave 8.1。

### 2. 必测清单（逐项 PASS/FAIL + 证据）
**A. 默认 preview 10/10 可选可跑（5×2 卡/SVG 轮廓/信息/进度/旧 11 项不变/10 条实跑 0 错误）**
**B. strict 解锁：Track1 解锁、Track2–10 锁定不可误启；完赛战绩推进+解锁 Track2+结算徽标；10 条规则与进度抽验；URL all/strict；一键切换；不持久化；localStorage 损坏降级**
**C. 1280/1920 面板零溢出/无截断/可关/可选中回填；Wave 8 4P 零退化（HUD 零重叠/重开 Δ0/0/racing mid ≥50/结果态/1P/再战）；真实键盘+手柄 4P 简版**
**D. 四路径 0/0/0/0；G1；全回归（wave9 21 + wave7 22 + wave6 24 + wave5 24 + geom26 + veh07 14 + polish 20 + wave4 25 + wave31 24 + hotfix 42 + wave3 52 + w1 56 + wave2 45 + splitscreen 49 + p1fix 24 + racingfix 17 + p13fix 14 + p1-hotfix 18）**
**E. 静态/合规/产物/MP4/报告/回执 + Wave 9 就绪度评分**

## 4. 状态
- **当前状态**：`[DISPATCHED]`（PM 初审 Dev T-001 通过，待 QA 独立终验；Wave 9.5 推档后排队启动）
- **派发时间**：2026-12-23 13:20
- **完成时间**：（待 QA 填写）
- **完成度**：0%
- **交付回执**：（待 QA 填写）

## 5. 评价（SWOT）
（待 `QA_FeiTuCart` 回执与 `PM_Ops_FeiTuCart` 复核后填写）
