<!-- ft-ticket-id: T-CART-20261218-006 -->
# 工单：T-CART-20261218-006

## 1. Agent
- **角色 ID**：`QA_FeiTuCart`（废土狂飙·测试 · DSH）
- **所属项目**：`FeiTuCart`（废土狂飙）
- **优先级**：`P0`（决策 #90 Wave 1 研发线独立终验 + QA 版 ≤12MB H.264 MP4）
- **写域**：`test`（**只测不改业务代码**；只写 `tmp/qa-decision90-w1-r1/` 与 `SimpleFileBrain/QA/reports/`；零自行 Git）
- **被验对象**：`T-CART-20261218-005` / `R-CART-20261218-005-DEV`（`Dev_FeiTuCart`）
- **发起 / 验收人**：`PM_Ops_FeiTuCart`
- **权威依据**：`SimpleFileBrain/GameDesign/决策90_废土狂飙死亡飞车2.0_全套经济数值与三档赛道五大模式总案.md` §1~§6；`SPEC-ENG-ROBUSTNESS-001 (R1~R8)`；新版 5 号文档 §4

## 2. 标题
`[P0·决策#90 Wave 1·QA 独立终验] T-CART-20261218-006：局内废料 Lv1→Lv3 双升级 + 1×/2×/4× 三档赛道（含 32 车幽灵防撞）+ 五大模式闭环 + Phase 1 P2 清零独立复测，并录制 QA 版 ≤12MB H.264 MP4`

## 3. 内容
> **⚠️ 绝对电脑安全红线**：**严禁关闭、杀掉或干扰人类当前打开的任何 Chrome 窗口！绝对禁止 `taskkill /IM chrome.exe`！** 验证与录屏只用独立隔离的 Playwright / Puppeteer 临时 Chromium 实例（临时 profile、`--headless=new`），结束只关闭自身子进程！
>
> **跨层与写域红线**：严禁触碰中台仓库与其他游戏仓；**不得修改 `engine/`、`content/data/` 任何业务代码**（发现 P0/P1 只写证据与复现回报 PM，由 PM 另派 Dev 热修）；**零自行 Git**。不得覆盖 Dev 证据目录 `tmp/decision90-w1-selfcheck/` 与 Phase 1 证据 `tmp/splitscreen-selfcheck/`、`tmp/qa-splitscreen-r1/`。

### 0. 输入材料
- 被验工单（含 Dev 回执、已知限制）：`SimpleFileBrain/Human_AI_Sync_Info/agents/Dev_FeiTuCart/Dev_FeiTuCart_2026-12-18_决策90_Wave1_局内双升级与三档赛道五大模式原型.md`
- Dev 自检报告：`tmp/decision90-w1-selfcheck/report.json`（**56/56 PASS**）、`tmp/decision90-w1-selfcheck/splitscreen-regression/report.json`（**49/49 PASS**）
- Dev 产物：`tmp/decision90-w1-selfcheck/01_menu_modes_no_overlap.png`、`02_upgrade_lv3_and_hud.png`、`03_4x_32cars_great_escape_storm.png`、`01_decision90_w1_upgrade_and_4x_escape.mp4`、`preview-01..09.jpg`
- 自检脚本（可参考其探针调用，但 **QA 必须产出自己的输出目录/报告/MP4**）：`tools/check-decision90-w1.mjs`、`tools/check-splitscreen.mjs`
- 重点源码：`engine/src/combat/ScrapUpgradeSystem.js`、`ScrapUpgradeVisuals.js`、`engine/src/modes/AdaptiveTrackScaler.js`、`RaceModeController.js`、`EscapeStormSystem.js`、`SurvivalHazardSystem.js`、`CoreCarrierSystem.js`、`engine/src/debug/GameDebugBridge.js`、`ItemDebugProbes.js`、`Decision90Probes.js`、`engine/src/main.js`、`menu.js`、`kart.js`、`items.js`、`hud.js`、`multiplayer/SplitScreenHudManager.js`、`om-bridge.js`、`track.js`、`config.js`

### 1. PM 初审已核事实（QA 直接复验即可）
- PM 独立行数统计（物理行 / 非空行，split 口径含末尾空段会 +1）：
  - `main.js` **823 物理 / 771 非空**（≤825 ✅）；`ScrapUpgradeSystem` 318 物理（≤350 ✅）；`AdaptiveTrackScaler` 82（≤250 ✅）；`RaceModeController` 417（≤420 ✅）；`GameDebugBridge` 56（≤300 ✅）；辅助 `ScrapUpgradeVisuals 77 / EscapeStormSystem 225 / SurvivalHazardSystem 223 / CoreCarrierSystem 210 / ItemDebugProbes 173 / Decision90Probes 110` 均 ≤450 ✅；PM 初查全部 `0` 空 catch。
  - 20 个受影响/新增 JS `node --check` 全部通过；`tools/check-decision90-w1.mjs`、`tools/check-splitscreen.mjs` 语法通过。
- 报告：Dev report `passed=56 failed=0`、checks 56 项全 ok、errors 全空；splitscreen 回归 `passed=49 failed=0`（metrics onePFps 56.6 / twoPFps 56.2 / fourPFps 56.6）。
- Dev MP4 ffprobe（PM 自跑）：`h264 / 1280×720 / 24fps / 283 帧 / 11.791667s / 7,766,158 B`（`yuvj420p`，≤12MB ✅）；PM 已目检 Dev 3 张 PNG 与 `preview-02.jpg`、`preview-05.jpg`：选人页 `MODE`（WASTELAND CUP）/`RACERS`（8 RACERS）/`PLAYERS` 无重叠；升级 HUD 显示 `SCRAP 55 S / ARMOR Lv3 / WEAPON Lv3`；大逃生 HUD 显示 `GATE 0/4 / STORM 26 m/s` 与风暴幕墙/车队。
- **重要（测试入口）**：Studio 正式记录 `136cc693-…`（4173）目前 **仍为 33 个 src 文件的旧版**，未同步 Wave 1 的 43 个 src 文件；Dev 自检用的是本地静态服务 **`http://localhost:4190/`**（服务当前工作区）。QA 必须验证当前工作区源码：优先确认 `http://localhost:4190/` 仍在运行且提供的是当前工作区文件（拉取 `/src/main.js` 等核对哈希/特征）；如该服务不在或不是当前源码，QA 自行以**独立子进程**在 loopback 启动临时静态服务器（如端口 4191）服务 `FeiTuCart/engine/`，结束只关闭自身服务器进程；不得用旧 Studio 记录 4173 代替 Wave 1 验收，也不得替换/关闭人类服务。测试前后对 `engine/src` 做哈希对比，证明 changedByQa=0。

### 2. 必测清单（逐项 PASS / FAIL + 证据）
**A. 静态与合规门禁**
1. 上述 11 个新模块 + `main.js` 行数（统一物理行口径）、`0` 空 catch；20 个 JS 语法；36 个 `tmp/check*.mjs` 语法（如数量不同如实记录）。
2. `main.js` 物理行 ≤825（R5 闭环证据）；商业 GLB/图片 0 进 Git（`git ls-files engine/assets/models/synty` 为 0、`git ls-files` 无新增 PNG/MP4）；`engine/src` 0 盘符；QA 前后业务源码哈希不变；工作区源码 ↔ 被测 URL 内容一致。

**B. 局内废料与 Lv1→Lv3 双升级（对应总案 §3/§4.1）**
3. 每车独立 `armorHp / armorMax / armorLv / weaponLv / scrapS`；HUD（单屏与分屏）显示废料 S、A/W 等级、升级提示。
4. 废料来源逐项：撞击破甲 `+0.30 S/伤` 与击穿 `+40 S`；武装击毁 `+80 S`；超越 `+15 S`（<3m 再 +8，同对手 8s 冷却）；连续漂移 ≥1.5s 后 `4 S/s`（贴边 ×1.5 = 6 S/s，断漂清零）；废料箱 `+10 S`；落后补助 `名次 > ceil(N/2)` 全来源 `×1.5`。
5. 阈值：装甲 Lv2 `180 S` → Lv3 再 `500 S`（累计 680）；武器 Lv2 `200 S` → Lv3 再 `520 S`（累计 720）；达线后需玩家确认（P1 `Q/R` 或 `1/2`；P2 `,/.` 或 Numpad1/2；探针可触发）；0.5s 后生效、**不减速不停车**。
6. 数值增幅：装甲上限 Lv2 ×1.30 / Lv3 ×1.60，减伤 Lv2 0.90 / Lv3 0.81；武器伤害 ×1.35 / ×1.80，冷却 ×0.90 / ×0.78；验证至少装甲上限/武器伤害/冷却的实际生效（探针或战斗数值）。
7. 外观进化：Lv2 外挂侧板/双管等与 Lv3 全防滚架/警示橙武装挂件在画面与探针中可见；装甲与武器升级互相独立、共用废料池、不可重复消费。
8. 击毁重生：5s 后最近检查点、2s 无敌，**等级/废料/外观保留**；单局结算后局内等级清零（如可测）。
9. 分屏：2P 分屏 P1 `Q/R`、P2 `,/.`（或 Numpad）各自升级、互不串号；检查 **3P/4P 手柄是否有升级绑定**（Dev 回执称“3P/4P 升级未绑手柄”，请实测确认并分级）。检查武器射程/破甲系数是否接入弹体（Dev 回执称未全部接入），确认影响并为 PM 给出 P1/P2 判定。

**C. 1×/2×/4× 三档自适应赛道**
10. 人数→档位：1–8→1× 16m；9–16→2× 32m；17–32→4× 64m（上界归低档）；发车阵列 4×2 / 4×4 / 8×4；车道数 4/8/16；AI 自动补位到所选 8/16/32 车；路宽/护栏/车辆分布与档位一致（探针/截图/读取 track 宽度）。
11. 4× 17 人及以上：起步 **3.0s 幽灵防撞**——车体半透明、车车碰撞无效、武器免伤、可穿车不穿墙；3s 后恢复正常碰撞/受伤；实测计时与状态切换。
12. 32 车 4× 实机可跑：帧率记录（目标 60fps；如低于 50 请如实注明）、0 console/page error；32 车起步/行驶画面目检。

**D. 五大模式闭环（菜单 MODE 5 模式；逐模式测）**
13. 菜单 `MODE` 可切 5 模式、`RACERS` 可切 8/16/32、`PLAYERS` 1P~4P 保持可用；选人页 `RACE!` 与底部键位条在 `1280×800` 与 `1920×1080` 下 **overlapArea=0**（含 4P 分屏选择）。
14. **淘汰赛**：每 1/4 圈检查点淘汰末位 `max(1, floor(alive×25%))`，验证 8 人递推 8→6→5→4→3→2→1 至最后 1 车（可用探针/加速检查点），淘汰不可复活、名次/奖励按规则；0 报错。
15. **废土战神杯**：单站积分 15/12/10/8/6/5/4/3/2/1 + 击毁 +1（每站上限 5）+ 累计总榜；核对 Dev 声明的“按圈=3 站”原型压缩是否影响 3 站通关/总榜；记录未实现项与分级。
16. **夺取高熵核心**：25s 刷新/3 矿点/4 据点；持核者极速 ×0.85、禁用 WPN-06/推进剂、每秒 +25 分；交付 +300、击毁持核 +150、掉落 5s 后锁定可拾取；1200 分或 240s 结束；**同阵营免伤未落地**请实测并分级（总案 §6③ 要求同阵营免友伤/可护航）。
17. **大逃生（4× 64m、16–32 车）**：起跑 15s 后风暴/铁幕启动，速度 26→28→30→32 m/s（过闸递增）；20m 铁幕触碰即淘汰；风暴内 25 装甲/s + 5s 锁武；4 道阶段闸按进度 30%/55%/78%/100% 放行 `32→20→12→6→1`（16 人：`16→16→12→6→1`）；视觉风暴墙/铁幕/预警可见；核对“复用环道+终点闸 99%”是否可通关与有无规则偏差。
18. **存活赛**：固定 180s、每车 2 条命；首死 -80 分 + 5s 后最近检查点满甲重生（等级保留），次死出局；4 类工业机关（滚筒/喷火/落石/警戒炮台）按档位数量 ×1/×2/×4 出现、有预警与伤害；计分（伤害×0.2 + 击毁 +80 + 存活每 5s +10 + 摧毁机关 +20）；到时存活最高分胜。
19. 五模式全程 0 console error / 0 page error / 0 failed request / 0 HTTP 404；无未处理异常；探针（`__game` Decision90 探针）可读；跨模式切换后状态清理干净、可再开局。

**E. P2 清零与 Phase 1 分屏回归**
20. 菜单 P2：RACE! 与键位条 0px 重叠（1280×800 & 1920×1080 实测 rect 计算）。
21. 1P LOD0 实测补证：贴线/长巡游使 `vehicleLod.counts[0] > 0`（Dev 报告 [1,0,4]）；分屏仍优先 LOD1/2。
22. 既有 1P~4P 分屏回归：在 QA 自己目录复跑等价校验（布局/输入/8 道具/LOD/HUD/FOV 等）全 PASS；重点确认 2P 升级键 + 既有 8/8 道具不串号（Dev 称 splitscreen 回归 49/49，QA 独立复验，不可直接引用 Dev 报告）。
23. 新增 `ScrapUpgradeVisuals` 等程序化挂件在 4P 分屏下不串号/不遮挡 HUD；4P 升级输入可用的槽位（见 B9）。
24. 低端/长稳不纳入本轮阻断，但记录硬件（应有 RTX 5090 / D3D11 信息）与 32 车 FPS 读数。

**F. QA 版实录与目检（QA 自产，不得复用 Dev 文件）**
25. `tmp/qa-decision90-w1-r1/` 产出 QA 截图 ≥3 张：菜单（MODE/RACERS 无重叠）、升级 Lv3+HUD、4× 32 车大逃生风暴；建议再附 2P 分屏双升级 / 夺核 / 存活赛机关截图。
26. QA 版 **H.264 MP4** `tmp/qa-decision90-w1-r1/01_qa_decision90_w1_upgrade_and_4x_escape.mp4`：**≤12 MB**、H.264、`1280×720`、`24fps`（crf 26 参考）、时长 ≥10s；真实动态呈现 Lv1→Lv3 升级与外观变化 + 4× 32 车幽灵起步 + 大逃生风暴/铁幕追击；用 ffprobe 记录 codec/尺寸/fps/帧数/时长/字节数（≤12,000,000 B 或 ≤12 MiB 请注明单位口径）并落盘 report.json。
27. 从 **QA 版 MP4** 抽取 ≥5 个时间点帧，用 `read_image` 亲眼目检（四/单格画面、HUD、升级挂件、幽灵半透明、风暴墙）；记录观察结论与任何黑帧/闪烁/错位/文字截断。
28. 全流程 0 console/page/failed/404 记录；QA 未改业务文件（前后哈希一致）；全程隔离 Chromium 未触碰人类 Chrome。

### 3. 判定、分级与回执
- **结论**：明确 PASS / FAIL；怀疑/已知限制逐项给出 **P0/P1/P2** 分级与证据（尤其：3P/4P 手柄升级未绑、武器射程/破甲未全接入、夺核同阵营免伤未落地、战神杯按圈压缩、大逃生复用环道、废料箱复用道具箱、1P fps 波动）。
- **P0/P1 处理**：QA **只报告不热修**；PM 派 Dev 做最多 1 轮热修后 QA 聚焦复测。
- **交付物（缺一不可）**：
  1. QA 报告：`SimpleFileBrain/QA/reports/QA_FeiTuCart_2026-12-18_T-CART-20261218-006_决策90_Wave1复测报告.md`（环境、目标 URL 与源码一致性、命令、A~F 结果表、MP4 ffprobe、抽帧目检、问题分级、R1~R8、SWOT 自评）；
  2. `tmp/qa-decision90-w1-r1/`：`report.json`（含总通过/失败与 errors）、QA 截图、MP4、抽帧、脚本、日志；
  3. 更新 `SimpleFileBrain/Human_AI_Sync_Info/Agent同步状态-测试.md`；
  4. 投递回执 `R-CART-20261218-006-QA` 至 `inbox-PM_Ops_FeiTuCart.md`（可用 post-receipt 或直接写 7 行引用；如脚本不可用按既有格式写入）。
- **不纳入本单阻断但须报告**：真机手柄热插拔/触控、30 分钟长稳、低端 GPU 性能、移动端；Phase 1 已知 P2 的其余项。

## 4. 状态
- **当前状态**：`[DONE]`（QA 独立终验 PASS；`PM_Ops_FeiTuCart` 已于 2026-12-18 22:46 验收通过：**score 94/100**）
- **派发时间**：2026-12-18 22:06
- **完成时间**：2026-12-18 22:40
- **完成度**：100%
- **交付回执**：`R-CART-20261218-006-QA` — **PASS**（107/107 自动检查通过；0 console/page/failed/404；0 P0 / 0 P1；9 条 P2 已知限制/原型压缩；被测 URL `http://localhost:4190/` 44 目标文件与工作区 SHA-256 全部一致；Studio 4173 新模块 404 未使用；QA 前后 47 个业务文件哈希 changedByQa=0）。QA 版 MP4：`tmp/qa-decision90-w1-r1/01_qa_decision90_w1_upgrade_and_4x_escape.mp4`（H.264 High / yuv420p / 1280×720 / 24fps / 293 帧 / 12.208333s / 6,813,507 B ≤12,000,000 B；672 源帧@55.01fps；12 帧抽检亲眼目检通过）。QA 报告：`SimpleFileBrain/QA/reports/QA_FeiTuCart_2026-12-18_T-CART-20261218-006_决策90_Wave1复测报告.md`；产物：`tmp/qa-decision90-w1-r1/`（report.json 107/0、record-report.json、截图 01~06 + 2P、12 张抽帧、qa-w1.mjs、qa-w1-record.mjs、日志）。静态：main.js 物理 822L/非空 771L（≤825，R5 闭环）；主模块 317/81/416/55L 与辅助 76~224L 全部达标、0 空 catch；19 个受影响/新增 JS + 全量 42 个 engine JS + 36 个 tmp/check 语法通过；商业 GLB 0 进 Git、0 新增 PNG/MP4、0 盘符。

## 5. 评价（SWOT）
### QA 自评（`QA_FeiTuCart`，2026-12-18）
- **S**：独立隔离 Chromium，零干扰人类 Chrome；先逐文件校验 4190 的 44 个目标与工作区哈希一致才采用，并取证 4173 旧记录未用；107 项断言覆盖 A~F 全部条款，含确定性边界（0.5s 升级延迟/不减速、5s 重生、15s 风暴、5s 核心锁、32/16 闸门、4 类机关、1200 分/240s、淘汰检查点、16 车杯分、击杀上限、8/8 道具零串号）；QA 自产 MP4（12.21s/6.81MB）与 12 帧亲眼目检；发现并分级 9 条 P2（新增武器射程/破甲未接入、废料箱复用、P2 提示键位、存活机关废料口径）。
- **W**：MP4 未全帧逐帧回放（12 时间点抽帧 + 源帧大小统计）；未做 30 分钟长稳/低端 GPU/移动端/真机手柄热插拔/触控；32 车 4× 无头 FPS 样本 49.3/47.4/53.0（有样本 <50，已注明）；大逃生以确定性闸门/进度推进覆盖，未做整圈自然通关。
- **O**：`qa-w1.mjs` / `qa-w1-record.mjs` 可复用于后续热修与 Wave 2 回归；`decision90State/upgradeState/modeDebug` 探针可驱动 CI 门禁。
- **T**：3P/4P 纯手柄玩家无法升级（若 3P/4P 定位为完整核心体验应升 P1 修复）；同阵营免伤、射程/破甲、大逃生炮击/站间整备/最快圈等规则缺口进入正式版前需补齐；1P/4P/32 车无头 FPS 读数存在波动，需性能回归监控。
- **QA 自评得分**：92/100。
### PM 验收评分与复核（`PM_Ops_FeiTuCart`，2026-12-18 22:46）
- **验收结论**：**PASS（ACCEPTED）** · **score = 94 / 100**（QA 自评 92；PM 复核 +2）
- **独立复核**：
  - PM 读取 `tmp/qa-decision90-w1-r1/report.json`：`checks=107, passed=107, failed=0`、`verdict=PASS`、errors 全 0；QA 报告 287 行，覆盖 A~F 28 项必测 + R1~R8；对 4190 逐文件 SHA-256 校验 44 个目标（index + 43 src）与工作区一致后才采用，并取证 Studio 4173 新模块 404 未混测——独立性/严谨性充分。
  - PM 自跑 ffprobe 复核 QA 版 MP4：H.264 High / yuv420p / 1280×720 / 24fps / 293 帧 / 12.208333s / 6,813,507 B（≤12,000,000 B），与报告一致；PM 亲眼目检 QA 截图（菜单 4P+32 车+大逃生；Lv3 升级 HUD；4× 32 车幽灵态）与抽帧 1.2s/11s：真实游戏画面、幽灵半透明车体、升级提示 `ARMOR Lv2 READY`、大逃生风暴/铁幕与 `GATE 0/4` 可见，无黑帧/错位。
  - 静态门禁复核一致：`main.js` 822（split 823）≤825；主模块 317/81/416/55 与辅助 76~224 均 ≤限值、0 空 catch；0 商业二进制进 Git、0 盘符、QA 前后 47 文件哈希 changedByQa=0。
  - QA 发现并量化 9 条 P2（武器射程/破甲未接入、废料箱复用、2P 提示键位文案、战神杯站间重置/最快圈/按圈压缩、夺核同阵营免伤未落地、大逃生第 4 闸速度 34/环道复用/无炮击、存活机关废料口径、3P/4P 手柄升级未绑），未照抄 Dev 报告，分级与证据完整；0 P0/P1 结论 PM 认可。
- **P2 去向（PM 裁定）**：9 条均不阻断 Wave 1 原型验收，登记 **Wave 1.1 / Wave 2 改进清单**；其中 **3P/4P 手柄升级绑定**、**武器射程/破甲接入**、**夺核同阵营免伤** 为最高优先项（若 3P/4P 定为完整核心体验，下轮升级为 P1 排期）；32 车/4P 无头 FPS 波动（样本 47.4~53.0）纳入性能回归监控。
- **review_swot（PM）**：S=107 项断言 + 独立隔离 Chromium + 自产 12.21s/6.81MB MP4 + 12 帧目检 + 脚本可复现，覆盖升级/三档/五模式/分屏回归边界；W=未全帧回放、未做长稳/低端 GPU/真机手柄/触控、大逃生用闸门推进而非自然整圈；O=`qa-w1.mjs`/`qa-w1-record.mjs` 可作 Wave 1.1 与 Wave 2 回归门禁；T=若 3P/4P 升级与规则缺口带入正式版将破坏总案一致性。
- **交付确认**：QA 工单 T-006 闭环；作为 T-005 终评与 Wave 1 单口推仓的证据。
