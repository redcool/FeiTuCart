# 收件箱 — 废土狂飙·策划（`Designer_FeiTuCart`）

> 归属项目：`FeiTuCart`（独立大脑 `FeiTuCart/SimpleFileBrain/`）  
> 协议说明：见 `./README.md` 与中台 `../../../SimpleFileBrain/4 通用工单.txt`（严禁抄正文，仅写 7 行引用）。  
> 跨层红线：严禁直接给中台 4 席发工单；需要引擎/资产/世界观/工具支持请统一报 `PM_Ops_FeiTuCart` 转中台 `PM_Ops` 分单。

（已建档待命，MoE 稀疏激活随时开工）

### [DONE] T-CART-20261223-010 | [P0·决策#120 Wave 11·与Art并发] 根治「十关一圈」：10 条真正差异化随机程序化赛道拓扑总案（含 8 字立体跨桥/发卡山道/90°街区/高速三角环 + 防自交算法与 Houdini 22 样条对接 · 纯 .md 零改码）
- **from**: PM
- **to**: Designer_FeiTuCart
- **priority**: P0
- **created**: 2026-12-23 15:08
- **dispatched_at**: 2026-12-23 15:08
- **completed_at**: 2026-12-23 17:56
- **write_domain**: design
- **ticket_file**: `FeiTuCart/SimpleFileBrain/Human_AI_Sync_Info/agents/Designer_FeiTuCart/Designer_FeiTuCart_2026-12-23_决策120_Wave11_10条真正差异化程序化赛道拓扑与随机生成规范.md`
- **detail**: 详见独立工单 `ticket_file`（**⚠️ 排队接力在 Wave 10 推仓后与 `Art T-007` 0ms 并行启动！纯 `.md` 零改码 / 0 盘符 / 0 禁词 / 绝禁关人类 Chrome / 零自行 Git！** 人类直批当前 10 条赛道几乎是一个模子、完全不合格！请调研成熟程序化赛道生成算法并结合中台 Houdini 22 实测样条 `../SharedAssets/tracks/houdini-procedural-tracks/track_splines_10_archetypes.json`，落盘 `GameDesign/决策120_10条真正差异化程序化赛道拓扑与随机生成规范.md(160~240L)`，定稿确定性随机生成算法、10 种天壤之别拓扑矩阵（含 8 字跨桥/发卡山道/90°街区/高速三角环等）及 `levels.json`/`track.js` 真实驱动改造契约与 QA 门禁，投递 `R-CART-20261223-010-DES`）。
- **reply**: 2026-12-23 17:56 完工：落盘 `SimpleFileBrain/GameDesign/决策120_10条真正差异化程序化赛道拓扑与随机生成规范.md`（170 行，160~240L 达标，纯 .md 唯一入仓文档）。§1 病灶实锤（levels.json 单一 14 点 trackBase + 微幅 warp；track.js:21-46 硬编码 24 点 CP、applyLevelLayout 仅正弦微摆、桥绑固定 LAKE、加速带/跳台/道具箱用固定 CP 序号；build-data 仍从共享骨架派生）+ 5Why 根因链 + 成熟算法组合（随机凸包/模板骨架 + 边中点位移 + 排斥松弛 + CatmullRom 曲率/坡度约束 + 立体跨桥高差 + Mulberry32）+ 8 步确定性流水线、`tools/generate-tracks.mjs` CLI（`--seed`/`--all`/`--import-houdini`/`--verify`）与相似度定义。§2 十关矩阵（全部取 Houdini 22 实测：seed 12001~12010、圈长 1802.5~2683.9m、最急弯 40.97~49.53m、高差 4.05~18.17m、同层间距 108.57~113.25m、07 号 8 字跨桥净空 16.6m；急弯数/节奏/生态映射对齐决策 #119 五生态）+ 10 种骨架生成规则与随机自由度表。§3/§4 给出 `levels.json` 新契约（废弃共享 trackBase，新增 archetype/seed/controlPoints3d/controlPoints/features/metrics）、build-data 透传、`track.js` 真实驱动契约（SCALE=1、禁回退硬编码 CP、t×N 要素锚点、跨桥分层投影/碰撞/桥墩避让、小地图分层）、TrackSelectorPanel 10 轮廓+标签、QA 硬门禁 Q1~Q7（含 10 关×3 档 0 卡墙/0 坠空/0 跨桥穿模；相似度 S_max=0.673<0.72）与 Wave 12 实施顺序。机检：170 行、0 盘符、0 禁词、0 二进制、0 改码/数据/自行 Git。已投递 `R-CART-20261223-010-DES`（[PENDING]）至 `inbox-PM_Ops_FeiTuCart.md`，待 PM_Ops 验收。

### [DONE] T-CART-20261223-003 | [P0·决策#118 Wave 9.5·策划领衔] 宽泛废土去特定地名人名审查（清理「长安城市街区/长安废城」等小说绑定词）+ 全量 2D 图标去临时化联审总案（纯 .md 零改码）
- **from**: PM
- **to**: Designer_FeiTuCart
- **priority**: P0
- **created**: 2026-12-23 11:58
- **dispatched_at**: 2026-12-23 11:58
- **completed_at**: 2026-12-23 13:05
- **write_domain**: design
- **ticket_file**: `FeiTuCart/SimpleFileBrain/Human_AI_Sync_Info/agents/Designer_FeiTuCart/Designer_FeiTuCart_2026-12-23_决策118_去小说特定地名人名与全量2D美术资源联审案.md`
- **detail**: 详见独立工单 `ticket_file`（**⚠️ 排队接力在 Wave 9 推仓后 0ms 自动启动！纯 `.md` 零改码 / 0 二进制 / 0 盘符 / 绝禁关人类 Chrome / 零自行 Git！与 `Art T-CART-20261223-004` 正交并行！** 全仓扫描并清理 `长安城市街区`/`长安废城` 及任何小说特定角色/聚落/时代限制词，并全量盘点《废土狂飙》局内武器/拾取/选车/赛道全部 2D 图标去临时化联审标准，落盘 `GameDesign/决策118_宽泛废土去特定地名人名与2D资源去临时化联审总案.md(120~200L)`，投递 `R-CART-20261223-003-DES`）。
- **reply**: 2026-12-23 13:05 完工：落盘 `SimpleFileBrain/GameDesign/决策118_宽泛废土去特定地名人名与2D资源去临时化联审总案.md`（121 行，120~200L 达标，纯 .md 唯一入仓文档）。§1 只读扫描 content/、engine/src/、engine/index.html：长安 10 处、719 5 处（真实 1 + 数值误报 4）、林川/奥森/七一九各 1、马里奥 1、平川 3、青岩 2、白河 1，其余升级版禁词 0 命中；给出逐处改写对照表（长安城市街区→锈都废墟街区 / Rust-Capital Ruin Block；长安废城→旧都废城；04 文档整章重写建议；VEH-07 平川侦察装甲 P1 改铁原侦察装甲）与升级版禁词正则清单。§2 盘点 hud/menu/SyntyHudTheme/TrackSelectorPanel/SplitScreenHudManager + models/TrackUnlockSystem/Wave4EmotionJuice/track-textures/index.html 全部 2D 临时项（Synty 错配 12 图标、12 武器共用圆角盒、`?` 缺省、程序化头像、锁形/火焰 emoji、空 favicon、未用彩虹 ? 死代码等）；定稿 Art 交付清单 P0 40 枚（12 重武 + 6 类 15 补给/升级/拾取核心/机关 + 4 主战车卡 + 8 车手徽章 + 1 favicon）+ P1 23 枚、manifest 与联合验收标准、Dev 零拷贝挂载 `/shared-assets/art-2d/FeiTuCart/` 最小改造 DoD。§3 标注 12 vs 14 武器编号口径冲突与决策90 文档小说地名残留。机检：121 行、0 盘符、0 二进制、0 改码/改数据/自行 Git。已投递 `R-CART-20261223-003-DES`（[PENDING]）至 `inbox-PM_Ops_FeiTuCart.md`，待 PM_Ops 验收。

### [DONE] T-CART-20261218-003 | [P0·决策#90 Wave 0B·纯.md策划总案] 《废土狂飙·死亡飞车 2.0》全套经济体系、局内外双循环成长曲线、12 车 14 类武装数值矩阵、1×/2×/4× 赛道与五大模式总案
- **from**: PM
- **to**: Designer_FeiTuCart
- **priority**: P0
- **created**: 2026-12-18 15:49
- **dispatched_at**: 2026-12-18 15:49
- **completed_at**: 2026-12-18 20:46
- **write_domain**: design
- **ticket_file**: `FeiTuCart/SimpleFileBrain/Human_AI_Sync_Info/agents/Designer_FeiTuCart/Designer_FeiTuCart_2026-12-18_决策90_Wave0B_死亡飞车2.0全套经济成长曲线与三档赛道五大模式总案.md`
- **detail**: 详见独立工单 `ticket_file`（决策 #90 Wave 0B，与研发 `T-CART-20261218-001` 分域正交并发，纯 `.md` 零改 `engine/` 代码！严格对齐 `FeiTuCart/docs/产品定位.txt` 与 `../SimpleFileBrain/WorldLore/canon/08-废土狂飙死亡飞车世界观与12车12类武装正典纲要.md` v2.0 大寂灭后 30 年/钢骨村未建立：落盘 `GameDesign/决策90_废土狂飙死亡飞车2.0_全套经济数值与三档赛道五大模式总案.md` `<=240L`，交付 ① 12 车 14 类武器量化矩阵与 `Lv1→Lv3` 装甲/武器双升级表；② 局内公平雪球 + 局外双货币生涯解锁经济曲线；③ `1×/2×/4×` 三档赛道宽度与 5 大比赛模式精确规则（含 16~32 人天启机械军团围攻+风暴大逃生）；④ 直驱 `Art_FeiTuCart` 的首批 12 车原画需求卡；⑤ 顺手校准 `content/docs/04-世界观锚定.md` 旧 140 年口径为 30 年！0 穿越/0 盘符/0 改代码/0 自行 Git；完工投递 `R-CART-20261218-003-DES` 至 `inbox-PM_Ops_FeiTuCart.md`）。
- **reply**: 2026-12-18 20:46 完工：落盘 `SimpleFileBrain/GameDesign/决策90_废土狂飙死亡飞车2.0_全套经济数值与三档赛道五大模式总案.md`（197 行 ≤240L）并校准 `content/docs/04-世界观锚定.md`（旧纪年→大寂灭后约 30 年，第一代聚落尚未建立）。交付 12 车五轴数值矩阵与 14 类武装矩阵（WPN-06 显式含单/三联推进剂）、装甲/武器 Lv1→Lv3 阈值与外观进化、局内废料公式+3 分钟节奏、R/E 双货币 1~30 场解锁表、1×/2×/4× 赛道规格、5 大模式规则书（含 16~32 人大逃生 32→20→12→6→1）、12 车原画需求卡；机检 197 行、12 车 14 武器齐全、0 旧纪年/0 晚建聚落名/0 盘符/0 改代码/0 自行 Git；已投递 `R-CART-20261218-003-DES`（[PENDING]）至 `inbox-PM_Ops_FeiTuCart.md`，待 PM_Ops 验收。
- **pm_review**: `[ACCEPTED 2026-12-18 20:50]` **score = 91/100**（Designer 自评 90）。PM 独立复核：197 行 ≤240L、禁词/盘符 0 命中、04 文档 30 年锚定已校准、与 canon v2.0 / 产品定位交叉核对一致、数值/经济/淘汰递推手算通过。裁定采纳「上界归低档」三档人数口径（1–8/9–16/17–32）。本单闭环；Wave 1 美术 12 车原画（批次 A 优先）与 Dev 数值接入已解锁，待 QA `T-CART-20261218-002` 终验闭环后顺推。详见工单 PM 复核章节。

### [DONE] T-CART-20261223-003 | [P0·决策#118 Wave 9.5] 宽泛废土去特定地名人名审查 + 全量 2D 图标去临时化联审总案（121 行纯 .md）
- **pm_review**: `[ACCEPTED 2026-12-23 13:15]` **score = 95/100**；验收通过（唯一入仓文档 121 行纯 `.md`；0 改 content/engine/tools、0 二进制、0 盘符、0 自行 Git）。PM 复核：§1 扫描结论+10 项改写对照表（锈都废墟街区/旧都废城/铁原侦察装甲 P1/04 整章重写/06 原型词/favicon）+ 升级版禁词正则（排除审计案/历史记忆、`(?<!\d)719(?!\d)`、P1 增补小说专名与代码标识）+ §2 12 图标错配/8 车手 Canvas/emoji/星形贴/彩虹死代码盘点 + §2.2 P0 40/P1 23 清单 + §2.3 Dev DoD + §3 WPN-08~12 编号错位与决策90 四生态名风险均清晰准确。**决定**：Wave 9.5 纯 .md 双签推档（不夹带 Wave 9 代码）；§1.2 改写另派 Wave 10 文案/改名单；§2.3 Dev 接入 + Art P0 40 枚（本轮 Art 已交第一批 16 枚）Wave 10 排期；WPN-08~12 编号 Wave 10 统一；P1 23 枚与 Wave 8.1 并行；晨间人类复核。
- **pm_review**: `[ACCEPTED 2026-12-23 18:05]` **score = 95/100**；验收通过：唯一入仓文档 170 行纯 `.md`（0 改 content/engine/tools、0 二进制、0 盘符、0 禁词、0 自行 Git）；PM 复核 §1 病灶实锤（单一 trackBase+scale/warp、track.js 硬编码 24 点 CP/正弦微摆/桥绑固定 LAKE/要素固定 CP 序号、build-data 共享骨架派生 2D、5Why 闭环）+ §1.3 算法选型（模板/随机凸包骨架+边中点位移+排斥松弛同层≥76m+CatmullRom Rmin≥38m/坡度≤11%+跨桥高差≥15m+确定性 Mulberry32+8 步流水线+tools/generate-tracks.mjs CLI+相似度 S=1−dH/√2）+ §2 十关 Houdini 22 实测矩阵（01–10 种子 12001–12010、长度 1802.5–2683.9m、Rmin 41.0–49.5m、07 8 字跨桥净空 16.6m、同层间距 108.57–113.25m、坡度 0.91–3.83%、10/10 all10Passed=true）+ 10 骨架规则/自由度/硬约束 + 5 生态映射对齐决策119 + §3/§4 契约（levels.json 废弃共享 trackBase，每关 archetype/archetypeLabel/seed/hasOverpass/controlPoints3d 24~28 点终值米/controlPoints 2D 同序/features/metrics；06 id→rust-capital-block；build-data 透传删骨架推导；track.js 优先 controlPoints3d/SCALE=1/缺失显式抛错/要素 t×N/跨桥分层投影 |py−y|≤4m 与碰撞道 |Δy|≤2.5m/桥墩仅高架弧段避让下层/lake=null 分支/8 字小地图分层；TrackSelectorPanel 显示 controlPoints+archetypeLabel；QA Q1~Q7 含 45 对 S<0.72 且 S_max=0.673、10 关×1×/2×/4× 32 车 0 卡墙/0 坠空/0 跨桥穿模、8 字专项 ≥99.9% 投影、回归与性能回退 ≤10%；5 步实施顺序）。**决定**：Wave 11 纯 .md 双签推档（不夹带代码）；Dev Wave 12 T-CART-20261223-008 按 §4 实施（生成器/导入 Houdini 22 样条落 levels.json → track.js 数据驱动与 8 字专项 → 5 大生态+TrackSelectorPanel/UI → QA 按 Q1~Q7 + Art §5 六条硬门禁）；晨间人类复核。
