<!-- ft-ticket-id: T-CART-20261220-006 -->
# 工单：T-CART-20261220-006

## 1. Agent
- **角色 ID**：`QA_FeiTuCart`（废土狂飙·测试 · DSH）
- **所属项目**：`FeiTuCart`（废土狂飙）
- **优先级**：`P0`（决策 #109 战线 3 · Wave 4.1「精致感清零」复测）
- **写域**：`test`（**只测不改业务代码**；只写 `tmp/qa-wave41-r1/` 与 `SimpleFileBrain/QA/reports/`；零自行 Git）
- **被验对象**：`T-CART-20261220-005` / `R-CART-20261220-005-DEV`（Dev Wave 4.1，基线 `f45ff2b` / `f3c6c4a`）
- **发起 / 验收人**：`PM_Ops_FeiTuCart`

## 2. 标题
`[P0·决策#109·Wave4.1 精致感清零复测] T-CART-20261220-006：复验 1P/4P×1280×800/1920×1080 HUD 连杀横幅/短提示 0 px² 遮挡 + 残血 #1C1916 浓黑烟/细长火星 + 双层火锥 + 焦褐碎屑 + 降级车体去泛白 + 热路径减负；并判定两项未交付项（残阳暖感升级被回退、FPS 56.5 未达 60）是否阻断 + 9 套回归 + QA MP4`

## 3. 内容
> **⚠️ 安全红线**：**严禁关闭、杀掉或干扰人类打开的任何 Chrome！绝对禁止 `taskkill /IM chrome.exe`！** 只用隔离临时 Chromium（临时 profile、`--headless=new`），只关闭自身子进程。
> **写域红线**：不修改 `engine/`、`content/` 业务代码；不复制任何商业 `.glb/.png/.mp4` 或外部音频进 Git；不改 `../SharedAssets`；不覆盖 `tmp/wave41-selfcheck/` 与历史 QA 目录；本轮产物写 `tmp/qa-wave41-r1/`；零自行 Git；不触碰中台/他仓。

### 0. 输入与基线
- **Dev Wave 4.1 工单/回执**：`SimpleFileBrain/Human_AI_Sync_Info/agents/Dev_FeiTuCart/Dev_FeiTuCart_2026-12-20_决策109_Wave4_1_P2精致感清零HUD零叠压与黑烟火锥稳帧优化.md`
- **Dev 证据（只读）**：`tmp/wave41-selfcheck/` — `report.json` 20/0、`summary.md`、`01–04_hud_*_clear.png`、`05_lowhp_black_smoke_streaks.png`、`06_crate_charred_debris.png`、`07a_flame_warning_ring.png`、`07b_flame_trap_double_cone.png`、`08_g1_warm_chase.png`、`09_32car_fps_memory.png`、`before_*_wave4.png`、`compare_*_before_after.png`、suite 日志
- **Wave 4 QA 基线（只读）**：`tmp/qa-wave4-r1/`（report 166/0、QA MP4 17.291667s/4,014,640 B、20–27 截图、`qa-wave4.mjs`/`qa-wave4-record.mjs`）与报告 `QA_FeiTuCart_2026-12-20_T-CART-20261220-004_决策108_Wave4情感发生器四维终验报告.md`
- **Art 101 §4 / 总宪章 v1.4**：`SimpleFileBrain/ArtDirection/决策101_废土死亡飞车_赛道LookDev与金属HUD及武装突显视觉规范.md` §1~§4
- **重点源码**：`engine/src/gameplay/Wave4EmotionJuice.js`（310L）、`world/DeathRaceHazards.js`（226L）、`models.js`（1668L legacy，仅降级程序车 paint/accent/roughness/clearcoat/envMap 改动）、`world/WastelandTheme.js`（286L，**Dev 尝试微暖后已回退到 Wave4 原值，需 QA 核对与 f45ff2b 无净改动**）、`tools/check-wave41-polish.mjs`（20 项）
- **PM 初审已核**：`main.js` 840≤850；`Wave4EmotionJuice` 310、`DeathRaceHazards` 226（≤420）；0 空 catch；Dev report 20/20 errors 0；Dev 声明既有 8 套 `wave4 25 / wave31-lowpoly 24 / hotfix 42 / wave3 52 / w1 56 / wave2 45 / splitscreen 49 / p1fix 24` 全过（hotfix 首跑 41/42 G4 meanL 0.381、p1fix 首跑 23/24 G1 dark18 10.6 均由主题暖化引起，回退后 42/42、24/24）。**PM 亲眼目检 Dev 9 图**：`01–04_hud_*`（1P/4P×1280/1920：横幅在 y196、popup 在 y254，武器槽/WPN 名/E 开火/4P 顶栏均在，无叠字）、`05_lowhp_black_smoke_streaks`（残血敌车细长火星明显，**但浓黑烟在追尾远景下是否足够可见需 QA 近/远景量化**）、`06_crate_charred_debris`（焦褐小块+细火星，无浅白尘）、`07b_flame_trap_double_cone`（**外暗红/内米金双层锥，观感偏“红白警示锥”而非火焰，需 QA 目检判定质感是否达标**）、`07a_flame_warning_ring`（预警圈清晰）、`08_g1_warm_chase`（**天空/远景仍为 Wave4 米黄，未见残阳暖感升级**）、`compare_*_before_after`（黑烟/碎屑/火锥前后对比）。
- **PM 移交 QA 重点（不预设结论）**：
  1. **HUD 零遮挡**：QA 用自己 DOM `getBoundingClientRect()` 矩形交集在 1P/4P × 1280×800/1920×1080 独立复测：连杀横幅（最长 `🔥 轰碎【…】 +100 废料 · 2 连杀！`）+ 3 种 popup（`+25 废料·撞碎路障` / `+15 废料·极限擦车` / `废油管烈焰·装甲受损`）与 `.hud-item/.item-slot/.item-img/.item-hint/.item-name/.hud-mode/.hud-lap/.hud-standings`、4P `.sp-top/.sp-pnum/.sp-name/.sp-meta/.sp-place/.sp-lap/.sp-item/.sp-item-img/.sp-item-name/.sp-item-count/.sp-mode/.sp-banner` 交集均应 **0 px²**；banner∩popup 0；同时确认下移后不遮路面/玩法关键视野（4P 横幅跨中缝位置是否可接受、是否遮 P1/P2 车或出发信息）并截图目检；检查 4P@1920 下是否仍每格独立（不只全局中央一条）。
  2. **残血黑烟**：来源/颜色 #1C1916/#0F0D0B、0.05s/团、0.52→1.85、alpha .72；96 槽 InstancedMesh 细长火星（`wave4-spark-streaks`，低血 0.15s×4 条）；移除低血 `effects.burst('sparks')` 白星（0.7s 窗口 Effects.add 白星增量 ≤0）；QA 近景/远景（距敌 8–15m 与 25–40m）测烟色/覆盖像素/可见度；如远距黑烟几乎看不见、或仍被亮星/火花盖过 → P2/P1 判级；4P 每格/总量与帧率。
  3. **双层火锥/喷火油管**：`DeathRaceHazards` 外焰 `#9e321f` Cone 1.02×4.3、内芯 `#ffc45a` Cone 0.48×3.25、renderOrder 0/1/2、火焰期每 0.11s 池化黑烟（60m 外不冒）；QA 目检是否比 Wave4 单层橙锥明显更像火焰/更具炽热层次；同时核 3s 预警环、2.5s 火焰、5.5s 周期、扣甲 16、slow、跳字、hits、warning 安全窗、4P 正常不回归；如观感仍像“红白锥/塑料”如实列 P2/P1。
  4. **路障碎屑**：18 片深木/锈铁小块（#4b3422/#2d2017/#5a3324）+ 3 团黑烟 + 18 条 sparkBurst，无浅尘/无大木块；撞碎 +25/爆炸再碎/每圈 reset/4P 正常；目检是否仍是明显“焦褐小块”。
  5. **降级程序化车去泛白**：`models.js` paint×0.82/accent×0.85/roughness .4/clearcoat .7/envMapIntensity .4；无挂载四路径下测程序车 white75/white88/greyLight/meanL 对照 Wave4 QA（white75 22.1%/meanL 0.488）及原 P2 记录是否实质改善；商业 GLB 正典车不受影响（body 材质/颜色与 Wave4 一致）。
  6. **⚠️ 未交付项 A：残阳暖感升级**——Dev 声明尝试暖化 sky/fog/sun 后导致 hotfix G4 4P P2 导弹烟 meanL 0.381>0.32（41/42）与 p1fix G1 dark18 10.6>10（23/24），已**完整回退 `WastelandTheme.js` 到 Wave4 原值**。QA 需：① 核 `WastelandTheme.js` 与 `f45ff2b`/`f3c6c4a` 基线是否 0 净改动（或 `git diff` 确认）；② 对比 `08_g1_warm_chase` 与 Wave4 QA `02_qa_chase_wasteland_*.png`，明确「残阳暖感升级」是否确实未交付；③ 给出**明确判级与建议**：这算 P1（本轮 Mission 明列「残阳暖感升级」未达成，需 Dev 再试安全局部暖化）还是 P2（既有残阳暖感弱 P2 可接受、留 Wave 4.2/后续，G1/G4 门禁优先）？如认为可安全实现，请说明可行边界（只暖天空/地平线色不推高 G4 meanL/G1 dark18）或验证 Dev 暖化方案确实必然破门禁。
  7. **⚠️ 未交付项 B：稳帧 60 FPS 减负**——Dev 报 3×2.4s 中位 1P/4P/32 车 **56.5/56.5/56.5**（Wave4 QA 基线 56.5/57.0/56.4，均值 −0.13），声称 headless ~57 顶；热路径减负已落地（速度线 canvas 仅 resize、失活 0 clear/style、激活 30Hz 重绘、远距 >28m AI 烟雾/尘/火星 0.2–0.3 倍降频、AI 漂移尘 0.30s、远距不写胎印、火星池仅活跃更新）。QA 需：① 在自身环境实测 1P/4P/32 车 FPS（多轮中位/分布/p95 帧时间）并与 Wave4 QA 基线对比，确认无回退和是否有任何增益（帧时间/CPU 侧）；② 判断 headless 是否确为 ~57 上限（例如无头 vsync/调度/CPU 限制；可在同环境跑极简 rAF 基线测试辅助判断）；③ 给出**明确判级与建议**：FPS 未达 60 算 P1（本轮 Mission 明列「稳帧 60FPS 减负」未达成，需继续优化/真实浏览器验证）还是 P2（headless 环境上限、热路径已减负，留真机/后续）？如要再优化，给出可量化的下一步（loading 全量预热/共享几何、模板合并等）。
  8. **32 车稳态**：Dev 新开页先 30s 预热再 10s+10s → renderer geometries +139/+116、textures 0、scene 唯一几何 +8、池固定 512 胎印/24 路障/96 火星/3 油管、压力 +0、0 错误；QA 在最终代码上复测（可同法 30s+10s+10s，或自己的 3.5s+10s+10s 对照）；判断 +116 是否仍是既有套件惰性上传（scene/池/textures 稳定 → P2）还是持续增长（→P1）；说明与 Wave4 QA +2/+3 的差异来源（预热时长/新池/首用上传）。
  9. **回归/合规**：**9 套**在 QA 目录独立复跑——`check-wave41-polish` 20、`check-wave4-emotion-juice` 25、`check-wave31-lowpoly` 24、`check-wave3-hotfix-r1` 42、`check-wave3-deathrace-weapons` 52、`check-decision90-w1` 56、`check-wave2-canon-vehicles` 45、`check-splitscreen` 49、`check-wave31-p1fix` 24；全 0 console/page/failed/4xx；四路径 0 shared/0 音频/0 errors；G1 最终 6 帧中位（Dev：p10 .207/p50 .271/dark18 7.3%/dark05 0/warmHi 6.9/warm 9.9/darkTone 69.1/midTone 27.5/satHigh 9.3/green,pureRed,pureBlue 0）与 Art §4 五门禁复核；0 新音频/商业二进制进 Git；`main.js` 840、新模块 310/226≤420、0 空 catch；`models.js` 仅预期颜色/材质改动、`WastelandTheme.js` 无净改动（或按实际）。
- **环境**：4190 未保证运行；QA 自起独立 dev-server（如 `PORT=4232 node tools/dev-server.mjs`，项目自含 `tools/local-static-dev-server.mjs`，只关自身子进程；先找空闲端口）+ 无 `/shared-assets` 普通静态（如 4233）四路径；不得用 Studio 4173。

### 2. 必测清单（逐项 PASS/FAIL + 证据）
**A. 静态/合规**
1. 行数/空 catch/语法；`main.js ≤850`；`Wave4EmotionJuice ≤420`（Dev 310）、`DeathRaceHazards ≤420`（Dev 226）；`models.js` 改动仅预期的降级车颜色/材质（无其他逻辑变化）；`WastelandTheme.js` 与基线对比（应 0 净改或按 Dev 声明回退）；0 外部音频/0 新商业 GLB/PNG/MP4 进 Git；0 盘符；0 晚建聚落词；QA 前后业务文件 changed=0；源哈希一致。
2. 无挂载四路径 0 shared 请求/0 音频请求/0×4xx/0 console/page/failed/4xx、wave4/4.1 DOM/机关正常、可开赛；12 重武 GLB/Houdini 10 GLB/正典/装景/HUD 不回归。

**B. HUD 零遮挡（PM 首项）**
3. 自己的 DOM 矩形断言 1P/4P × 1280×800/1920×1080：banner + 3 种 popup 与全部 1P HUD 目标 / 4P 全部 `.sp-*`（含 38 项）+ `.sp-mode` + `.sp-banner`（出发）交集 0 px²；banner∩popup=0；实测 popup 文本三选；元素可见性（非 display:none 跳过）；元素位置实测（banner 顶 196、popup 顶 254 左右；如实现不同以实际为准）；4P 是否每格或全局中央一致行为记录。
4. 目检截图：1P 1280/1920、4P 1280/1920 HUD 清晰、WPN 名/E 开火完整、无叠字/截断；下移后是否遮挡车/路面关键画面（4P 中缝横幅 3s 是否遮挡 P1/P2 车——记录观感）；与 Wave4 QA 22/27/22c 对比改善。
5. 连杀横幅/近身 +15/路障 +25/油管 popup 功能仍正常（可能复用 QA 触发方式）；无 console/page/failed。

**C. 质感升级（残血黑烟/火锥/碎屑/降级车）**
6. 残血 <35%：QA 近景（8–15m）与远景（25–40m）烟色/像素覆盖，颜色应属 #1C1916/#0F0D0B 暗烟族（记录 meanV/hex、烟团覆盖面积 vs Wave4 QA #24211d）；sfx：白星移除（Effects.add 增量 ≤0/0.7s）、96 槽 `wave4-spark-streaks` 活跃 12–20 条；目检「一眼看清冒黑烟快炸了」是否成立（远距 05 图烟不明显→记录并 P2/P1 判级）；4P（80–172/32–68 基线）仍正常、不遮 HUD/不压帧；满血对照 0。
7. 喷火油管：目检双层锥（外暗红 #9e321f + 内亮金橙 #ffc45a + 池化黑烟）是否具火焰层次/炽热感（对比 `compare_flame_before_after`）；3s 预警圈清晰；2.5s 火焰；周期/扣甲 16/slow/跳字/hits/warning 安全窗不回归；4P/1P 正常；记录实际观感是否仍偏“红白锥”（若明显不达 Art 质感 → P2/P1）。
8. 路障：18 片焦褐碎屑 + 黑烟 + 细火星（无浅尘/大块）；+25/爆炸/reset/4P；目检接近 QC 06 图。
9. 降级程序车去泛白：四路径下 white75/white88/greyLight/meanL 对照 Wave4 QA（22.1%/9.6%/32.1%/0.488）改善幅度；商业 GLB 车体不受影响；记录残余。
10. 低血/油管/路障/降级车与 Art §4 视觉（暗烟/禁色/高亮）不回归。

**D. 未交付项判级（PM 要求 QA 明确表态）**
11. **残阳暖感升级**：核 `WastelandTheme.js` 是否无净改；对比 08 图与 Wave4 QA 图确认未交付；测 G1/warmHi/warm/midTone 与 G4 meanL（如可能复现 Dev 暖化回退原因）；**给出 P1/P2 明确判定和理由**（P1=本轮 Mission 未达成需 Dev 再试；P2=可接受留后续；或说明为何在 G1/G4 门禁下不可安全实现）；如需再试，给可行约束（如仅天空/地平线色调、不动雾/太阳曝光的实验建议）供 PM 决定。
12. **稳帧 60 FPS 减负**：1P/4P/32 车 FPS 多轮中位/分布/p95 帧时间对照 Wave4 基线 56.5/57.0/56.4；验证热路径减负（canvas idle 0 clear/style、30Hz 重绘、远距 >28m AI 降频、火星池活跃更新）是否真实生效/行为无回归（速度线仍流畅）；判断 headless 是否 ~57 上限（同环境简单 rAF 基线可辅助）；**给出 P1/P2 明确判定和理由**（P1=未达 60 需继续优化；P2=环境上限、优化已落地、留真机/后续）；给出可量化下一步建议。
13. **32 车稳态**：新开页 30s 预热 + 10s+10s（及/或 QA 自身 3.5s+10s+10s）renderer/scene/textures/池/内存趋势；判断是否持续增长（P1）或一次性惰性上传后稳定（P2）；解释 Dev +139/+116 与 Wave4 QA +2/+3 差异；池 512 胎印/24 路障/96 火星/3 油管固定；压力 0 错误。

**E. 回归与 QA 实录**
14. 9 套回归 QA 独立复跑：`check-wave41-polish` 20、`check-wave4-emotion-juice` 25、`check-wave31-lowpoly` 24、`check-wave3-hotfix-r1` 42、`check-wave3-deathrace-weapons` 52、`check-decision90-w1` 56、`check-wave2-canon-vehicles` 45、`check-splitscreen` 49、`check-wave31-p1fix` 24；全 0 console/page/failed/4xx；四路径 0-404/0 音频/0 错误。
15. G1 同口径 6 帧中位 + Art §4 五门禁复核（对照 Wave4 QA 0.217/0.271/7.6%/0/6.4/69.8-27.0-8.1 与 Dev .207/.271/7.3%/0/6.9/69.1-27.5-9.3）。
16. `tmp/qa-wave41-r1/` 截图 ≥6：1P 1280 HUD clear、1P 1920 HUD clear、4P 1280 HUD clear、4P 1920 HUD clear、低血黑烟近/远景、双层火锥（warning+flame）、路障碎屑、降级程序车、G1 追尾；可加对比。
17. QA 版 MP4 `tmp/qa-wave41-r1/01_qa_feitucart_wave41_polish.mp4`：H.264、1280×720、24fps、**≤12MB、≥12s**，覆盖 HUD 干净击杀横幅/短提示（1P+4P）→ 残血黑烟/细火星 → 双层火锥（预警→火焰）→ 路障焦褐碎屑 → 降级车/4P；ffprobe 写 report；抽 ≥8 帧目检。
18. 报告 `SimpleFileBrain/QA/reports/QA_FeiTuCart_2026-12-20_T-CART-20261220-006_决策109_Wave4_1精致感清零复测报告.md`（环境/源哈希、HUD 矩形、黑烟/火锥/碎屑/降级车测量与目检、未交付项 A/B 的明确 P1/P2 判定与理由、32 车稳态、G1/Art §4、9 套回归、四路径、问题分级、R1~R8、SWOT）；回执 **`R-CART-20261220-006-QA`** 至 `inbox-PM_Ops_FeiTuCart.md`；更新 `Agent同步状态-测试.md`。
19. 结论：PASS / FAIL；P0/P1/P2 分级；**必须回答**：HUD 0 px² 是否成立、黑烟远/近景是否达标、双层火锥是否火焰感达标、降级车泛白改善多少、残阳暖感升级未交付判 P1 还是 P2、FPS 未达 60 判 P1 还是 P2、32 车 +116 性质；QA 未改业务代码、零自行 Git、隔离 Chromium 未触人类 Chrome；全程 0 外部音频。

## 4. 状态
- **当前状态**：`[DONE]`（QA 复测完成；结论 FAIL(P1)：182/182 检查通过 + 9 套回归全过 + Art §4 五门禁 PASS；1×P1 = 32 车/标题 renderer 几何持续增长；9×P2；`PM_Ops_FeiTuCart` 已于 2026-12-20 18:57 验收 QA 工作通过 **score 96/100**，采纳 FAIL(P1) 结论并派 Dev 热修 `T-CART-20261220-007`）
- **派发时间**：2026-12-20 18:12
- **完成时间**：2026-12-20 18:55（QA 复测完成）
- **完成度**：100%
- **交付回执**：`R-CART-20261220-006-QA`（PENDING → `inbox-PM_Ops_FeiTuCart.md`）；报告 `SimpleFileBrain/QA/reports/QA_FeiTuCart_2026-12-20_T-CART-20261220-006_决策109_Wave4_1精致感清零复测报告.md`；产物 `tmp/qa-wave41-r1/`（qa-wave41.mjs 182/182、report.json、record-report.json、75 PNG、26 抽帧、10 套 suite）；QA 版 MP4 `tmp/qa-wave41-r1/01_qa_feitucart_wave41_polish.mp4` H.264 High/yuv420p/1280×720/24fps/16.375s/393 帧/3,161,054 B/无音轨

## 5. 评价（SWOT）
- **QA 结论**：FAIL（0 P0 / 1 P1 / 9 P2）；自动化 182/182 通过、Art §4 G1–G5 全 PASS、9 套回归全过（wave41-polish 20 / wave4 25 / wave31 24 / hotfix 42 / wave3 52 / w1 56 / wave2 45 / split 49 / p1fix 24，首跑 23/24 复跑 24/24）。
- **必答**：① HUD 0 px² **成立**（1P 10 项目标 & 4P 28 项/出发 26 项 × 1280×800/1920×1080，banner top196 + 3 popup top254 全部 0 px²，banner∩popup=0，旧 6631.6px²/图标 33.6%/环 36.9%/popup hint 91%/4P@1080 header 58–100% 全消）；② 黑烟 **近景达标**（pool aColor #171412/meanV 0.080 vs Wave4 #24211d/0.128；dark 1.9→2.2、light 0.1→0、white88 不变；add Δ−6 白星移除；96 槽细长火星 active 13/0.15s×4）；**远景 30m 像素差 0 不可辨 → P2**；③ 双层火锥 **机制达标/火焰观感未达**（layers 2 #9e321f/#ffc45a/黑烟 #1c1916、扣甲 16/slow/popup/hits/warning 安全窗/周期 5.5 全过；25 图与 MP4 10.7/11.9s 仍为光滑「红/米白警示锥」→ P2）；④ 降级车 **部分改善**：59 个 MeshPhysicalMaterial env0.4/cc0.7 生效，本次 vehicle-area white75 8.5/white88 4.6/greyLight 15.6/meanL 0.393 vs 22.1/9.6/32.1/0.488（−13.6/−5.0/−16.5/−0.095），但取景敏感（同代码上次 25.1/0.516）且车灯/白件仍白 → P2；⑤ **残阳暖感升级未交付 → P2（可接受留后续）**：WastelandTheme 0 净改，G1/G4 门禁优先、Dev 暖化破 G4 烟 0.381>0.32 与 G1 dark18 10.6>10；给安全约束（亮度中性色相、仅天空/地平线、预算 meanL+≤0.05/dark18+≤2.5/warmHi+≤2.5/warm+≤3、同跑 hotfix+p1fix）；⑥ **FPS 未达 60 → P2（环境上限）**：1P 56.12/4P 56.14/32 56.45（p95 19.2/21.4/20.1ms）vs Wave4 56.5/57.0/56.4；**空页 rAF 56.01、标题 56.18** → headless rAF 上限 ≈56，游戏贴 cap；热路径减负已落地可测（canvas idle clearRect 0/opacity 0、速度线 30Hz 重载 frames 306/FOV 8.42、远距 >28m 烟 0.42×/火星 2 vs 13）；⑦ **32 车 +116 性质 = 持续增长 → P1**：新开页 30s 预热后 +53/+36（503→556→592）、前次 +82/+77；标题零交互 +4/4s（另探针 +30/10s，createBuffer 115/deleteBuffer 0）；隐藏道具/无敌/冻结 karts 仍 +18..+38/10s；scene 唯一几何/纹理/Wave4 池 512/24/96/3 稳定、0 错误 → 非一次性惰性上传（Dev <=160 阈值只是容纳了它），疑既有重生/展示/挂载瞬时 BufferGeometry 未 dispose；QA 预热页 +2/+3 为低活动窗口 → 解释 Dev +139/+116 与 Wave4 QA +2/+3 差异。
- **S**：HUD 零遮挡彻底解决；黑烟近景/细火星/焦褐碎屑/热路径减负落地；G1 受控 0.216/0.278/6.7/0/7.5/11.25/66.8-28.55/5.85 与 Dev/上轮一致；9 套回归全过；四路径 0-404/0 音频/0×4xx/0 console-page-failed。
- **W**：32 车/标题持续几何增长（唯一 P1）；火锥仍警示锥观感；远距黑烟不可辨；降级车仍偏白；G1 自然追尾取景敏感（本次 dark18 9.7 逼近 10；另次 warmHi 11.4/warm 15.3）；p1fix G1 首跑 23/24（相邻深色卡入裁切）复跑 24/24。
- **O**：Dev 修掉 R1 几何释放后即可转 PASS；R2/R3/R4 下一轮 P2 收口；G1 固定机位消除偶发。
- **T**：残阳暖化与 G1/G4 余量冲突；headless 追 60 无收益（空页 56.01）。

### PM 验收评分与复核（`PM_Ops_FeiTuCart`，2026-12-20 18:57）
- **验收结论**：QA 复测工作 **ACCEPTED** · **score = 96 / 100**；**采纳 QA 结论 FAIL(P1)（0 P0 / 1 P1 / 9 P2）**：自动化 182/182 通过 + Art §4 G1–G5 全 PASS + 9 套回归全过（20/25/24/42/52/56/45/49/24）；**唯一 P1 = 32 车与标题页 renderer 几何持续增长**；其余已交付项通过或 P2；未交付 A/B 均判 P2。**PM 决策**：P1 立即派 Dev `T-CART-20261220-007` 热修（几何释放审计 R1：标题零交互 + 32 车持续增长 + createBuffer/deleteBuffer 平衡）；R2–R4 与 P2 留 Wave 4.2。
- **PM 独立复核**：QA `tmp/qa-wave41-r1/report.json` = 182/0、verdict FAIL(P1)；QA 版 MP4 `tmp/qa-wave41-r1/01_qa_feitucart_wave41_polish.mp4` = H.264 1280×720 24fps / 393 帧 / 16.375s / 3,161,054 B；QA 截图/抽帧齐（30/31/32/33 HUD 4 组合、21/21b/21c/21d 黑烟近远对照、25 火锥、09 32 车 fresh、23 碎屑等）。
- **QA 关键实证（PM 采信）**：
  - **P1（唯一阻断）**：32 车新开页 30s 预热后 10s+10s → renderer geometries **+53/+36**（前次 +82/+77）；**标题零交互** `+4/4s`、探针 `+30/10s`；**`createBuffer 115 / deleteBuffer 0`**；scene 唯一几何/textures/池（512 胎印/24 路障/96 火星/3 油管）稳定、0 错误 → **非一次性惰性上传，是持续增长**；疑既有重生/重新挂载/预览展示几何未 dispose（Dev 自测 +139/+116 的“惰性上传”解释被推翻）。
  - **已达标项**：HUD 0 px² 成立（1P 10 项/4P 28 项 × 1280×800/1920×1080，banner y196 + 3 popup y254 全 0；旧 6631.6px²/33.6%/36.9%/91%/58–100% 全消）；残血近景黑烟 `#171412`（meanV 0.080 vs Wave4 `#24211d` 0.128）、白星 addΔ −6、火星 active 13；焦褐碎屑达标；9 套回归全过；G1 受控 0.216/0.278/6.7%/0/7.5/11.25/66.8-28.55-5.85；Art §4 五门禁 PASS。
  - **9 条 P2（PM 接受，登记 Wave 4.2/后续，不在本单热修）**：① 远景 30m 黑烟像素差 0（不可辨）；② 双层火锥仍红/米白锥观感；③ 降级程序车部分改善（材质生效 white75 8.5/meanL 0.393 vs 22.1/0.488，取景敏感/白件仍亮）；④ A 残阳暖感未交付 → P2（G1/G4 优先 + 安全约束）；⑤ B 60FPS → P2（空页 rAF 56.01 / 标题 56.18 vs 游戏 56.12/56.14/56.45，headless 上限 ≈56，减负已落地）；⑥ G1 自然追尾取景敏感（本次 dark18 9.7 逼近 10，另次 warmHi 11.4/warm 15.3）；⑦ p1fix 首跑 23/24 取景偶发、复跑 24/24；⑧ 旧 P2（残阳暖感/菜单小字/星形火花/32 车 4× 拱门 40.4m/单 mesh 武器动画）；⑨ 无声卡主观听审限制。
- **review_swot（PM，评 QA 工作）**：S=识破 Dev「一次性惰性上传」解释并给出硬证据（标题零交互 +4/4s、探针 +30/10s、32 车 +53/+36、createBuffer 115/deleteBuffer 0）锁定唯一 P1；HUD 4 组合矩形独立复测（0 px²）；9 套回归全过；黑烟近景/远景像素对照；A/B 明确 P2 判级（G1/G4 优先、headless ≈56 上限）；QA MP4 16.375s 实拍；W=远景/火锥/降级车/取景敏感等 P2 留后续；p1fix 首跑取景偶发；O=`qa-wave41.mjs` 182 检查 + createBuffer/deleteBuffer/标题探针可入 CI 性能回归；T=几何 P1 若不修将随 32 车/标题长时间运行放大（显存/GC）。
- **交付确认**：T-CART-20261220-006 评审工作闭环（FAIL(P1) 被采纳）；PM 已派 Dev `T-CART-20261220-007`（P1 几何释放审计/共享缓存/正确 dispose）；完成后 QA `T-CART-20261220-008` 聚焦复测几何稳态（标题 30s + 32 车 30s 预热+10s+10s + createBuffer/deleteBuffer + 9 套回归 + Wave4.1 已达标项不回归）→ 全过后 PM 终评 Wave 4.1 并单口推仓。
