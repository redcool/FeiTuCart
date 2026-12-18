# 工单：`T-CART-20261218-005`

- **agent**: `Dev_FeiTuCart`
- **标题**: `[P0·决策#90 Wave 1·核心死亡飞车原型] 落地局内废料 Lv1→Lv3 装甲/武器双升级 + 1×/2×/4× 三档自适应赛道 + 五大模式规则闭环 + 清零 Phase 1 P2 遗留（含 H.264 MP4）`
- **priority**: `P0`
- **write_domain**: `code`
- **created**: `2026-12-18 21:21`
- **from**: `PM`

---

## 内容

### 一、背景与架构红线
`FeiTuCart` Phase 1（1P~4P 分屏）与 Wave 0B（197 行《死亡飞车 2.0》权威总案）已全绿推送！本单为 **决策 #90 Wave 1 研发线**，与 `Art_FeiTuCart`（批次 A 4 车原画）正交并行推进「技术先跑功能和流程」：
- **权威依据**：`FeiTuCart/SimpleFileBrain/GameDesign/决策90_废土狂飙死亡飞车2.0_全套经济数值与三档赛道五大模式总案.md`（§1~§6）。
- **首顺位工程健壮性硬红线（`SPEC-ENG-ROBUSTNESS-001 R1~R8` + 新版 5 号文档 §4 六维审核）**：
  - 所有新建模块严格单职责 `<= 450L`、`0` 空 `catch`、热路径零每帧对象分配；
  - **必解 R5 历史欠账**：把 `engine/src/main.js` 中的旧 `__game` 调试/探针桥接拆至独立 `engine/src/debug/GameDebugBridge.js`（`<=300L`），使 `engine/src/main.js` 物理行数回落至 **`<= 825L`**！
  - 严禁破坏既有 1P/2P/3P/4P 分屏游玩与 8/8 道具零串号功能；严禁商业二进制进 Git；**绝禁关闭/干扰人类 Chrome / 绝禁 `taskkill /IM chrome.exe`**！

### 二、核心开发交付项（全部实装可玩且可机测！）
1. **局内废料 `S` 与 `Lv1→Lv3` 装甲/武器双升级闭环**（新建 `engine/src/combat/ScrapUpgradeSystem.js` `<=350L`）：
   - 完整落实总案 §3 & §4.1：每辆车独立维护 `armorHp / armorMax / armorLv(1..3) / weaponLv(1..3) / scrapS`；
   - 实现 6 类真实废料来源：撞击破甲（每伤 `+0.30 S`、击穿 `+40 S`）、超越对手（`+15 S`，8s 防刷冷却）、武装击毁（`+80 S`）、连续漂移（`>=1.5s` 后 `4 S/s`）、废料箱拾取（`+10 S`）、落后名次 `> ceil(N/2)` 全来源 `×1.5` 补助；
   - 达线阈值（装甲 `180 S → Lv2` / 再 `500 S → Lv3`；武器 `200 S → Lv2` / 再 `520 S → Lv3`）时，HUD 弹出清晰升级提示，玩家按快捷键（如 `1/Q` 升装甲、`2/R` 升武器，分屏不冲突且支持探针触发）即时触发 0.5s 无减速升级：
     - **真实数值增幅**：装甲上限 `×1.30 / ×1.60` + 减伤；武器伤害 `×1.35 / ×1.80` + 冷却 `×0.90 / ×0.78`；
     - **可见外观进化**：程序化赛车体同步显现对应 `Lv2`（外挂侧钢板/双管强化）与 `Lv3`（全防滚架护板/警示橙高熵武装件）挂件变化，**击毁重生（5s 后最近检查点、2s 无敌）100% 保留等级、废料与外观**！
2. **三档自适应赛道宽度（`1× / 2× / 4×`）与五大比赛模式闭环**（新建 `engine/src/modes/RaceModeController.js` `<=420L` + `engine/src/modes/AdaptiveTrackScaler.js` `<=250L`）：
   - **三档赛道宽度（严格「上界归低档」）**：
     - `1–8 人` → **`1×` 标准道（`16m` 宽）**
     - `9–16 人` → **`2×` 双倍道（`32m` 宽）**
     - `17–32 人` → **`4×` 超宽道（`64m` 宽）+ 起步 3.0s 幽灵防撞（半透明、车车碰撞与武器免伤、可穿车不穿墙）**
     - 赛道几何、护栏、发车阵列（`4×2 / 4×4 / 8×4`）按档位动态生成，AI 自动补位至所选总车数（如 8 / 16 / 32 车），实机帧率稳守 60 FPS 目标！
   - **主菜单新增 `MODE`（5 模式）与 `RACERS`（8 / 16 / 32 车）选择项**，五大模式全部跑通核心规则状态机：
     - ① **淘汰赛**：每 1/4 圈检查点实时淘汰末位 `max(1, floor(alive * 0.25))` 辆直至最后 1 辆；
     - ② **废土战神杯**：3 站积分赛框架（单站积分 `15/12/10/8/6/5/4/3/...` + 击毁加分 + 累计总榜）；
     - ③ **夺取高熵核心**：赛道定时刷新中立核心（持核者极速 `×0.85`、每秒 `+25 分`、送回据点 `+300 分`、被击毁掉落）；
     - ④ **大逃生（锁定 `4× 64m`、16~32 车）**：起跑 15s 后出现醒目移动的**辐射酸尘风暴墙 + 天启机械铁幕追击线**（`26→32 m/s` 递增），4 道阶段闸按名次放行，触幕淘汰；
     - ⑤ **存活赛（180s、每车 2 条命）**：环道周期性激活预警工业机关（废钢碾压/喷火闸门/落石区预警红圈与扣血），按伤害/击毁/存活计分。
3. **清零 Phase 1 QA P2 遗留**：
   - 修复选人页（`01_qa_menu_4p_selector.png`）右下角 `RACE!` 按钮与底部键位提示条重叠压边问题（确保 1280×800 与 1920×1080 下 **0 px 重叠**！）；
   - 拆出 `main.js` 旧 `__game` 探针令 `engine/src/main.js` 物理行数 `<= 825L`；
   - 在自检中补证 1P 贴线触发 `LOD0`（`lodCounts[0] > 0`），并兼容保留既有 `tools/check-splitscreen.mjs` 全绿！

### 三、自检与 MP4 录屏硬要求（绝禁关闭人类 Chrome！）
1. 新增自动化自检脚本 `tools/check-decision90-w1.mjs`（隔离 Chromium 临时 Profile），验证：
   - 局内废料获取 + `Lv1→Lv2→Lv3` 装甲/武器双升级 + 重生保留等级；
   - `1×(8车 16m) / 2×(16车 32m) / 4×(32车 64m + 3s 幽灵防撞)` 动态路宽与 5 模式切换全部 0 console error / 0 page error / 0 HTTP 404；
   - 选人页 `RACE!` 按钮与底部提示条 `overlapArea === 0`；
   - 1P~4P 分屏既有回归 `tools/check-splitscreen.mjs` 全绿 PASS。
2. 输出 `tmp/decision90-w1-selfcheck/`：
   - 至少 3 张高清图：`01_menu_modes_no_overlap.png`、`02_upgrade_lv3_and_hud.png`、`03_4x_32cars_great_escape_storm.png`；
   - **1 支动态 H.264 MP4（`01_decision90_w1_upgrade_and_4x_escape.mp4`，`1280×720 / 24fps / crf 26`，严格控制体积 `<= 12 MB` 方便顶层 PM 直接审片！）**，实拍 `Lv1→Lv3` 升级瞬间外观变化 + `4×` 超宽道 32 车起步幽灵态 + 大逃生风暴追击墙！
3. 零自行 Git（不 `add/commit/push`），0 盘符，0 商业二进制进 Git；完工置 `[REVIEWING]` 并投递 `R-CART-20261218-005-DEV` 至 `inbox-PM_Ops_FeiTuCart.md`。

---

## 状态

- **status**: `[DONE]`（PM 终评通过：**score 91/100**；QA `T-CART-20261218-006` 独立终验 PASS 107/107，0 P0/P1，9 P2 登记下轮）
- **completed_at**: `2026-12-18 22:00`
- **completion**: `100`
- **自评 [0-100]**: `88`
- **PM_Ops 终评 [0-100]**: `91`

## Dev 完工回执（2026-12-18 22:00）

- 交付：`ScrapUpgradeSystem.js` 318L、`AdaptiveTrackScaler.js` 81L、`RaceModeController.js` 407L、`GameDebugBridge.js` 56L、`main.js` 823L（均 <= 限值、0 空 catch）；辅助模块 `ScrapUpgradeVisuals.js` / `EscapeStormSystem.js` / `SurvivalHazardSystem.js` / `CoreCarrierSystem.js` / `ItemDebugProbes.js` / `Decision90Probes.js` 均 <= 450L。
- 自检：`tools/check-decision90-w1.mjs` **56/56 PASS**，既有 `tools/check-splitscreen.mjs` **49/49 PASS**；0 console error / 0 page error / 0 failed request。
- 产物：`tmp/decision90-w1-selfcheck/01_menu_modes_no_overlap.png`、`02_upgrade_lv3_and_hud.png`、`03_4x_32cars_great_escape_storm.png`、`01_decision90_w1_upgrade_and_4x_escape.mp4`（H.264 1280x720 24fps crf26 11.79s，7,766,158 B <=12MB）、`report.json`、`splitscreen-regression/report.json`。
- 关键验证：3 档路宽 16/32/64m、发车阵列 4×2/4×4/8×4；Lv1→Lv3 双升级 0.5s 延迟/无减速/挂件外观；6 类废料来源（撞击破甲/击穿、超越 8s 防刷、武装击毁、漂移、废料箱、落后 ×1.5）；击毁重生 5s + 2s 无敌保留等级/废料/外观；五大模式状态机（淘汰赛 8→6→5→4→3→2→1、战神杯 15/12/10/8/6/5/4/3 + 击毁 +1 + 3 站累计、夺核 +25/s +300 交付/1200 结束、大逃生 15s 起风暴 + 4 闸 32→20→12→6→1、存活赛 180s/2 命/4 类机关）；选人页 1280×800 与 1920×1080 RACE! 与键位条 0px 重叠；1P 贴线 LOD0 证据 `lodCounts=[1,0,4]`（非分屏策略）。
- 边界：原型压缩（战神杯按圈=3 站；废料箱复用现有道具箱拾取；大逃生复用环形赛道并做 4 闸/风暴状态机；夺核同阵营免伤未落地；1P 无头帧率读数波动，报告仅记录 metrics）；零自行 Git（改动留工作区）。

---

## 评价

- **S（优势）**: 
- **W（不足）**: 
- **O（机会）**: 
- **T（威胁）**: 

---

## PM 初审（`PM_Ops_FeiTuCart`，2026-12-18 22:04）
- **初审结论**：功能交付与工程门禁初核达标，**提交 `QA_FeiTuCart` `T-CART-20261218-006` 独立终验**；终评（DONE/score/SWOT）待 QA 回执。
- **PM 独立复核（非仅采信回执）**：
  - 行数（PM 自算物理/非空）：`main.js` **823/771**（`<=825`，R5 闭环）；`ScrapUpgradeSystem 318/299`（≤350）、`AdaptiveTrackScaler 82/74`（≤250）、`RaceModeController 417/393`（≤420）、`GameDebugBridge 56/53`（≤300）；辅助 `ScrapUpgradeVisuals 77`、`EscapeStormSystem 225`、`SurvivalHazardSystem 223`、`CoreCarrierSystem 210`、`ItemDebugProbes 173`、`Decision90Probes 110` 均 ≤450，全部 `0` 空 catch。
  - 20 个受影响/新增 JS `node --check` 全过；`tools/check-decision90-w1.mjs`、`tools/check-splitscreen.mjs` 语法通过。
  - `tmp/decision90-w1-selfcheck/report.json`：`passed=56 failed=0`，`checks` 56 全 ok，errors 全空；`splitscreen-regression/report.json`：`passed=49 failed=0`。
  - Dev MP4 ffprobe（PM 自跑）：`h264 / 1280×720 / 24fps / 283 帧 / 11.791667s / 7,766,158 B ≤12MB`（`yuvj420p`，QA 复核口径）。
  - PM 亲眼目检 3 张 PNG + `preview-02/05.jpg`：选人页 `MODE/RACERS/PLAYERS/RACE!` 布局无重叠；升级 HUD `SCRAP 55 S / ARMOR Lv3 / WEAPON Lv3`；大逃生 HUD `GATE 0/4 / STORM 26 m/s` 与风暴幕墙/车队可见。
  - **测试入口风险（已写入 QA 工单）**：Studio 记录 `136cc693-…`（4173）仍为旧 33 个 src 文件，未含 Wave 1 的 43 个 src 文件；Dev 自检用本地 `http://localhost:4190/`。QA 必须验证当前工作区源码，不得用旧 Studio 记录；如 4190 不在，QA 自起独立 loopback 静态服务器。
- **移交 QA 分级确认的 Dev 自述限制**：战神杯按圈压缩=3 站、废料箱复用道具箱、大逃生复用环道（终点闸 99%）、夺核同阵营免伤未落地、3P/4P 升级未绑手柄、武器射程/破甲系数未全部接入弹体、1P 无头 fps 波动。QA 需逐项实测并给 P1/P2 分级。
- **下一步**：QA 独立终验（`tmp/qa-decision90-w1-r1/`，QA 版 MP4 ≤12MB）→ 若有 P0/P1 由 Dev 最多 1 轮热修 → PM 终评并单口推仓。

### PM 终评（`PM_Ops_FeiTuCart`，2026-12-18 22:46）
- **终评结论**：**PASS → [DONE]** · **score = 91 / 100**（Dev 自评 88；QA 独立终验 PASS 107/107，0 P0/P1，无需热修）
- **终评依据**：
  - QA 报告 `SimpleFileBrain/QA/reports/QA_FeiTuCart_2026-12-18_T-CART-20261218-006_决策90_Wave1复测报告.md`（287 行）：独立隔离 Chromium 复测当前工作区源码（4190 上 44 目标 SHA-256 全一致；Studio 4173 旧版新模块 404 未使用）——**107/107 PASS、0 console/page/failed/404、0 P0/P1**。
  - PM 复核 QA `report.json` 107/0、QA 自产 MP4 `tmp/qa-decision90-w1-r1/01_qa_decision90_w1_upgrade_and_4x_escape.mp4`（PM 自跑 ffprobe：H.264 High / yuv420p / 1280×720 / 24fps / 293 帧 / 12.208333s / 6,813,507 B ≤12MB）并亲眼目检 QA 截图与 1.2s/11s 抽帧。
  - 核心实测（QA 探针级）：6 类废料来源逐项；装甲阈值 180/500、武器 200/520，0.5s 延迟且不减速，护甲 130/160 + 减伤 0.9/0.81，武器伤害 135/180、冷却 0.9/0.78；四组挂件外观可见；击毁 5s 重生 + 2s 无敌保留等级/废料/外观、新局清零；1×/2×/4× = 16/32/64m、阵列 4×2/4×4/8×4、32 车 AI 补位、4× 3s 幽灵防撞（半透明/免伤/穿车不穿墙/到期恢复）；淘汰赛 8→6→5→4→3→2→1、战神杯 3 站积分+击毁上限、夺核 25s/4 据点/×0.85/禁推进器/+25/s/+300/+150/5s 锁/1200 分或 240s、大逃生 15s 起风暴 26→32m/s/20m 铁幕/25 甲每秒/5s 锁武/闸门 32→20→12→6→1、存活赛 180s/2 命/机关 ×1/×2/×4/4 类伤害与预警；菜单 `RACE!` 与键位条 1280×800/1920×1080 overlap=0；1P LOD0 补证；1P~4P 分屏与 8/8 道具回归全 PASS。
  - 工程门禁：`main.js` 物理 822（split 823）/非空 771 ≤825（R5 闭环）；`ScrapUpgradeSystem 317/81/416/55` 与辅助 76~224 均 ≤限值、0 空 catch；19 个受影响/新增 JS + 全量 42 个 engine JS 语法通过；0 商业二进制进 Git、0 盘符、QA 前后 47 文件哈希 changedByQa=0。
- **review_swot（PM）**：
  - **S**：局内废料双升级、三档自适应赛道+32 车幽灵防撞、五大模式状态机全部真实接入主循环并可由探针自动化验证；`main.js` 成功回落 825 以下，旧探针拆分干净；P2 菜单重叠/1P LOD0 补证完成；QA 独立复测 107 项全绿。
  - **W**：9 条 P2 已知限制/原型压缩——武器射程×1.1/1.25 与破甲×1.15/1.35 未接入弹体；废料箱复用道具箱；2P/3P/4P HUD 升级提示键位文案不准确（P2 显示 `Q/1`，P3/P4 无键盘）；战神杯按圈压缩=3 站、站间不重置局内升级、最快圈 +2 未实现；夺核同阵营免友伤/护航未落地；大逃生第 4 闸后 probe 34m/s、终点闸 99%、复用环道单圈、无 20s 军团炮击；存活赛摧毁机关 +20 计分未另加 +20 S；**3P/4P 无手柄升级按键绑定**；32 车 4× 无头 FPS 样本 49.3/47.4/53.0（波动）、4P 48.1fps。
  - **O**：`ScrapUpgradeSystem/RaceModeController` 与 Decision90 探针体系（`decision90State/upgradeState/grantScrap/triggerUpgrade/modeDebug/lodProbe`）可直接驱动 Wave 1.1 补齐与 Wave 2 32 人联机；QA `qa-w1.mjs/qa-w1-record.mjs` 可作回归门禁。
  - **T**：若 3P/4P 被定位为完整核心体验，手柄升级未绑定、同阵营免伤、射程/破甲接入应升 P1 优先修复；32 车/4P 无头 FPS 接近 50，低端 GPU 与移动端未验证；原型压缩项（战神杯、大逃生环道、废料箱）若带入正式版将偏离总案，须在 Wave 2 前定口径。
- **P2 移交**：QA 报告 §8 的 9 条全部登记 Wave 1.1 / Wave 2 改进清单（不阻断 Wave 1 原型验收）；优先序：3P/4P 手柄升级绑定 > 武器射程/破甲接入 > 夺核同阵营免伤 > 其余规则补齐/口径确认。
- **推仓**：本单与 Wave 1 全部改动由 PM 单口 commit & push；Wave 1 双线验收闭环。
