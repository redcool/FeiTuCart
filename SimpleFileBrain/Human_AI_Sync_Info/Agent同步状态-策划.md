# Agent 同步记录 — 废土狂飙·策划（`Designer_FeiTuCart` · 已继承中台历史策划资产）

> **架构定位**：本项目 5 席小队专职策划，独占维护 `FeiTuCart/SimpleFileBrain/GameDesign/`（不再与其他项目反复切脑！）。  
> **当前代码基线**：`../../` **v0.0.1.x (`6c7c068`)** · **跨层红线**：严禁直接联系中台 4 席，跨层需求统一报 `PM_Ops_FeiTuCart` 转中台 `PM_Ops`。

## 1. 已无损继承至本大脑的专属设计案（`GameDesign/`）
- （此前为维护/轻量项目，通用切片规划见中台 `../../../SimpleFileBrain/GameDesign/其他三项目首版玩法切片规划.md`）
- **2026-12-18 · 决策 #90 Wave 0B**：`GameDesign/决策90_废土狂飙死亡飞车2.0_全套经济数值与三档赛道五大模式总案.md`（197 行，≤240L）——12 车五轴数值矩阵、14 类武装矩阵、装甲/武器 Lv1→Lv3 双升级、局内公平雪球 + 局外 R/E 双货币 1~30 场生涯解锁、1×/2×/4× 三档赛道、五大模式规则书（含 16–32 人大逃生）、12 车原画需求卡；同步校准 `content/docs/04-世界观锚定.md` 至「大寂灭后约 30 年（第一代聚落尚未建立）」。
- **2026-12-23 · 决策 #118 Wave 9.5**：`GameDesign/决策118_宽泛废土去特定地名人名与2D资源去临时化联审总案.md`（121 行，120~200L 达标）——全仓文案宽泛化只读扫描与逐处改写对照表 10 项（长安城市街区→锈都废墟街区、长安废城→旧都废城、04 文档整章重写建议等）、升级版禁词正则清单；全量 2D 资源去临时化盘点（Synty 错配 12 图标/通用圆角盒/程序化头像/锁形与火焰 emoji/空 favicon/未用彩虹问号死代码等）；Art 正式交付清单 P0 40 枚 + P1 23 枚、60/30/10 暖废土规范、manifest 与联合验收标准；Dev 零拷贝挂载 `/shared-assets/art-2d/FeiTuCart/` 最小改造 DoD；标注引擎 12 武器与决策90 14 类编号错位等风险。本单为唯一入仓 `.md`，0 改码/改数据/二进制/自行 Git。
- **2026-12-23 · 决策 #120 Wave 11**：`GameDesign/决策120_10条真正差异化程序化赛道拓扑与随机生成规范.md`（170 行，160~240L 达标）——病灶实锤与 5Why、随机骨架+边中点位移+排斥松弛+CatmullRom 曲率/坡度约束+立体跨桥+Mulberry32 确定性生成流水线与 `tools/generate-tracks.mjs` CLI；10 关差异化拓扑矩阵（Houdini 22 实测 seed 12001~12010/圈长 1802.5~2683.9m/最急弯 40.97~49.53m/高差 4.05~18.17m/同层间距 108.57~113.25m/07 号 8 字跨桥净空 16.6m）+ 10 种骨架生成规则与随机自由度表 + 5 大生态映射（决策 #119）；`levels.json` 新契约（archetype/seed/controlPoints3d/controlPoints/features/metrics、废弃共享 trackBase）、`build-data`、`track.js` 真实驱动（SCALE=1、禁回退硬编码 CP、t×N 要素、跨桥分层投影/碰撞/桥墩/小地图）、`TrackSelectorPanel` 10 轮廓+标签、QA 硬门禁 Q1~Q7（45 对相似度 S<0.72 且 S_max=0.673；10 关×3 档 0 卡墙/0 坠空/0 跨桥穿模）与 Wave 12 实施顺序。唯一入仓 `.md`，0 改码/数据/二进制/盘符/禁词/自行 Git。

## 2. 中台公共只读规范库（直接复用，严禁重复造轮子）
- 正典世界观真源：`../../../SimpleFileBrain/WorldLore/canon/`（严守真名「张远」「王猛」、合规地名与「天启」称谓）
- 军迷向硬核机制种子库：`../../../SimpleFileBrain/GameDesign/军迷向硬核机制种子库.md`
- 标准防眩晕 3rd 摄影机规范与 H3 提示词：`../../../SimpleFileBrain/GameDesign/标准第三人称防眩晕摄影机控制规范与H3试玩提示词.md`
- 钢骨村 GW & RPG 共用 H3 目标场景标杆：`../../../SimpleFileBrain/GameDesign/钢骨村_GameWorld与RPG共用目标场景H3标杆视频提示词与迭代蓝图.md`
- MiniMax H3 玩法切片手册：`../../../SimpleFileBrain/GameDesign/MiniMax-H3玩法纵向切片使用手册.md`

## 3. 工作日志
- **2026-12-08**：完成从旧中台 `GameDesigner` 的项目记忆无损交接，待命随时激活开工。
- **2026-12-18 20:46**：完成 `T-CART-20261218-003`（决策 #90 Wave 0B，纯 `.md`）。交付《决策90_废土狂飙死亡飞车2.0_全套经济数值与三档赛道五大模式总案.md》（197 行 ≤240L，自评 90/100）并校准 `content/docs/04-世界观锚定.md` 旧纪年 → 大寂灭后约 30 年（第一代聚落尚未建立）。机检：设计案 0 命中旧纪年/晚建聚落名/晚建生态名/绝对路径盘符，12 车 14 武器与五模式/原画卡齐全；0 改 `engine/`、0 改 `content/data/`、0 自行 Git。工单置 `[DONE]`，已投递 `R-CART-20261218-003-DES`（[PENDING]）至 `inbox-PM_Ops_FeiTuCart.md`，待 PM_Ops 验收（本机未检索到 post-receipt 脚本，按既有回执格式手写入箱）。
- **2026-12-23 13:05**：完成 `T-CART-20261223-003`（决策 #118 Wave 9.5，纯 `.md`）。交付《决策118_宽泛废土去特定地名人名与2D资源去临时化联审总案.md》（121 行，120~200L 达标，自评 90/100）。机检：只读扫描 `content/`、`engine/src/`、`engine/index.html` 命中 `长安`10/`719`5（真实1+数值误报4）/`林川`1/`奥森`1/`七一九`1/`马里奥`1/`平川`3/`青岩`2/`白河`1，其余升级版禁词 0；2D 盘点覆盖 hud/menu/SyntyHudTheme/TrackSelectorPanel/SplitScreenHudManager 及联动文件；Art 清单 P0 40 枚 + P1 23 枚；仅新增该 1 个 `.md`，0 改码/改数据/二进制/绝对路径盘符/自行 Git。工单置 `[DONE]`，已投递 `R-CART-20261223-003-DES`（[PENDING]）至 `inbox-PM_Ops_FeiTuCart.md` 并同步本文件，待 PM_Ops 验收。
- **2026-12-23 17:56**：完成 `T-CART-20261223-010`（决策 #120 Wave 11，纯 `.md`）。交付《决策120_10条真正差异化程序化赛道拓扑与随机生成规范.md》（170 行，160~240L 达标，自评 91/100）。机检：0 禁词（长安/平川/钢骨村/小说人名/719 等全 0）、0 绝对路径盘符、0 emoji 字符、0 二进制；仅新增该 1 个 `.md`，0 改 `content/`/`engine/`/`tools/`、0 自行 Git；实测数值逐项核对 Houdini 22 JSON（10/10 `all10Passed=true`，45 对 dH 0.4617~1.1128，换算 S_max=0.673<0.72）。工单置 `[DONE]`，已投递 `R-CART-20261223-010-DES`（[PENDING]）至 `inbox-PM_Ops_FeiTuCart.md` 并同步本文件，待 PM_Ops 验收。
