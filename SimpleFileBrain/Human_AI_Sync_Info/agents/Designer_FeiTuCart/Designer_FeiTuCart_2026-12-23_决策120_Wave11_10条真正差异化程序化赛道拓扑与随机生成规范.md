# 工单：T-CART-20261223-010（决策 #120 Wave 11 · 10 条真正差异化随机程序化赛道拓扑设计总案与防自交生成算法规范）

- **工单编号**：`T-CART-20261223-010`
- **发起方**：顶层 `PM`（代表人类主理人 `gamebox1` 决策 #120 直批！）
- **承接方**：`Designer_FeiTuCart`（废土狂飙·策划）
- **优先级**：`P0` · **写域**：`design`（与 `Art_FeiTuCart T-CART-20261223-007` 在 Wave 11 正交并行，**纯 `.md` 零改代码！**）
- **必读上游输入**：
  - `FeiTuCart/content/data/levels.json` & `FeiTuCart/engine/src/track.js`（实锤病灶：`levels.json` 仅靠单组 `trackBase` 微幅 `warp`，`track.js` 更是硬编码单组 `CP` 仅做小幅正弦摆动，导致 10 条赛道几乎完全雷同！）
  - 中台 Houdini 22 赛道实验输出（如已完工直接优先消费其数学验证数据）：`../SharedAssets/tracks/houdini-procedural-tracks/track_splines_10_archetypes.json` 及 `../SimpleFileBrain/AssetDev/Houdini22_程序化赛道生成实验报告与工具指南.md`

---

## 一、核心任务（彻底根治“十关一圈”！给研发一份可 100% 落地的 10 拓扑随机赛道设计总案）

先按人类主理人建议**调研经典赛车游戏程序化赛道生成算法**（如随机凸包 + 边中点随机扰动 + 最小曲率/最小间距排斥松弛 + 立体跨桥高差曲线 + 确定性 Mulberry32/Seeded PRNG），结合中台 Houdini 22 实测结果，落盘唯一入仓文档 **`FeiTuCart/SimpleFileBrain/GameDesign/决策120_10条真正差异化程序化赛道拓扑与随机生成规范.md`（`160~240L`，0 盘符，0 禁词，纯 `.md` 零改代码）**：

1. **§1 病灶诊断与成熟随机赛道生成算法选型**
   - 写明旧 `track.js` 硬编码 `CP` + 微幅 `warp` 导致 10 关同形的 5Why 根因；
   - 定稿 **确定性随机种子赛道生成算法规范**（支持在 `tools/generate-tracks.mjs` 中用 `--seed` 一键重生成任意新赛道，并可无缝导入 Houdini 22 产出的 `track_splines_10_archetypes.json`）：随机拓扑骨架生成 → 强制 `+Z` 至少 `150m` 平坦发车直道锚定 → 中点随机扰动/折角塑造 → 迭代排斥松弛保证同层非相邻间距 `>= 76m`（完美兼容 `4× = 64m` 超宽道！）→ CatmullRom 闭环曲率/坡度校验（最小转弯半径 `>= 38m`、最大坡度 `<= 11%`、8 字立体跨桥净空 `>= 15m`）。
2. **§2 10 条赛道完整拓扑原型与驾驶节奏差异矩阵（每条都有鲜明性格！）**
   - 逐一设计全部 10 条赛道的 **拓扑样式、随机种子、目标圈长、弯道数/最急弯半径、海拔落差/跨桥特征、推荐生态（对齐 Wave 11 5 大科幻生态）与战术玩法看点**：
     - 01 南方荒原（高速三角大环）
     - 02 草原牧场（双 S 连续弯谷）
     - 03 森林（大落差发卡盘山道）
     - 04 地下铁东区（90° 粗野派工业地下折返环）
     - 05 北方废弃国道（超长双直道 + 270° 回旋立交）
     - 06 锈都废墟街区（城市直角方格减速弯环）
     - 07 东旧兵工厂（**立体交叉 8 字跨桥赛道** `Δy >= 15m`！）
     - 08 细胞研究所（紧凑高频螺旋内弯环）
     - 09 制药公司（锯齿双顶点复合工业环）
     - 10 沙漠公园（史诗级多元素超长拉力大环）
3. **§3 面向 `Dev Wave 12` 的 `levels.json` / `track.js` / `TrackSelectorPanel.js` 改造契约与 QA DoD**
   - 明确 `levels.json` 废弃单一 `trackBase` 共享变形，改为每条赛道拥有独立 `archetype` / `seed` / `controlPoints3d: [[x,y,z], ...]`（以及同步生成的 2D `controlPoints`）；
   - 明确 **`track.js#applyLevelLayout`** 优先读取 `level.controlPoints3d` 真正驱动 3D 路面、护栏、AI 寻路、立体跨桥碰撞与道具摆放（严禁再退回硬编码 `CP`！并处理 8 字跨桥处防下层碰撞干扰与小地图清晰绘制）；
   - 明确 `TrackSelectorPanel.js` 10 张选关卡展示 10 种一眼截然不同的真实轮廓 + 拓扑原型标签（如 `8字立体跨桥` / `发卡盘山` / `高速三角环`）；
   - 给出可量化 QA 门禁：10 条赛道两两归一化轮廓相似度全部 `< 0.72`、10/10 赛道 `1×/2×/4×` 32 车实跑 0 卡墙 / 0 坠空 / 0 跨桥穿模！

---

## 二、红线与回执
- **纯 `.md` 零改代码**；**0 二进制进 Git**；**0 盘符**；**0 禁词**（0 长安/0 平川/0 钢骨村/0 小说人名）；**绝禁关闭人类 Chrome**；**零自行 Git**。
- 完工同步 `Agent同步状态-策划.md`，投递 `[PENDING] R-CART-20261223-010-DES` 至 `inbox-PM_Ops_FeiTuCart.md`。

## 三、状态与交付回执（Designer 填）
- **当前状态**：`[DONE]`（Designer 完工，已投递 `R-CART-20261223-010-DES` [PENDING]；**`PM_Ops_FeiTuCart` 已验收 score 95/100、`[ACCEPTED]`**，Wave 11 双签纯 .md 推档自动启 Wave 12；原状态说明：s_FeiTuCart` 独立验收）
- **完成时间**：2026-12-23 17:56
- **完成度**：100%
- **reply**：交付唯一入仓文档 `SimpleFileBrain/GameDesign/决策120_10条真正差异化程序化赛道拓扑与随机生成规范.md`（170 行，160~240L 达标）。
  - §1 病灶诊断：`content/data/levels.json` 仅一份 14 点 `trackBase` + scale/warp；`engine/src/track.js:21-46` 硬编码 24 点 `CP`，`applyLevelLayout`（L57-81）仅正弦微摆；桥绑固定 `LAKE`（L83/145-151）、加速带/跳台/道具箱用 `nearestToCP(固定序号)`（L270-311）；`tools/build-data.mjs` 从共享骨架派生 2D 轮廓；5Why 根因链闭环。算法选型：模板/随机凸包骨架 + 边中点位移 + 排斥松弛（同层间距 ≥76m）+ CatmullRom 曲率/坡度约束（最小弯半径 ≥38m、坡度 ≤11%）+ 立体跨桥高差（≥15m）+ 确定性 Mulberry32（示例代码含在案）。8 步确定性流水线、`tools/generate-tracks.mjs` CLI（`--all --seed-base`、`--track/--archetype/--seed`、`--import-houdini`、`--verify`）、相似度口径 `S=1−d_H/√2`、输出 JSON 示意。
  - §2 十关拓扑矩阵（全部取自 Houdini 22 实测 JSON）：01 高速三角大环 12001/1802.5m/42.8m；02 双 S 连续弯谷 12002/1951.3m/41.2m；03 发卡盘山道 12003/2400.2m/49.2m/18.2m；04 90° 粗野工业地下折返环 12004/1842.9m/43.4m；05 超长双直道+270° 回旋立交 12005/2507.2m/49.5m；06 城市直角方格减速弯环 12006/2080.7m/41.0m；07 立体交叉 8 字跨桥 12007/2298.9m/45.6m/净空 16.6m；08 紧凑高频螺旋内弯环 12008/2117.1m/41.4m；09 锯齿双顶点复合工业环 12009/2667.3m/43.3m；10 史诗多元素超长拉力大环 12010/2683.9m/42.6m。10 种骨架生成规则 + 随机自由度/硬约束表；5 大科幻生态映射对齐决策 #119（canyon_starship / arsenal_railgun / subway_megadome / ruin_monolith / crimson_black_sand）。
  - §3/§4 Dev Wave 12 契约：`levels.json` 废弃共享 `trackBase`，每关新增 `archetype/archetypeLabel/seed/hasOverpass/controlPoints3d(24~28 点,终值米)/controlPoints(2D 同序)/features(itemRows,boostPads,ramps,overpass,lake)/metrics`；06 旧拼音 id 同步改 `rust-capital-block`（按 order/名称映射外部 JSON）；`build-data.mjs` 透传并删共享骨架推导；`track.js` 优先 `controlPoints3d` 且 `SCALE=1`、缺失显式抛错禁回退硬编码 CP、要素改 `t×N`、跨桥分层投影（`|py−y|≤4m`）与碰撞层门禁（`|Δy|≤2.5m`）、桥墩仅高架弧段且避让下层走廊、`lake=null` 无水体分支；`TrackSelectorPanel` 直接显示每关 `controlPoints`+`archetypeLabel` 徽标；小地图 8 字分层绘制；QA 硬门禁 Q1~Q7（确定性、拓扑门槛、45 对相似度 S<0.72 且 S_max=0.673、10 关×3 档 32 车实跑 0 卡墙/0 坠空/0 跨桥穿模、8 字专项、数据/UI 一致性、回归与性能）与 5 步 Wave 12 实施顺序。
- **验证/机检**：设计方案 170 行（160~240L）；0 禁词（长安/平川/钢骨村/小说人名/719 等全 0）、0 绝对路径盘符、0 emoji 字符、0 二进制；仅新增该 1 个 `.md`，0 改 `content/`/`engine/`/`tools/`、0 自行 Git；实测数值与 JSON 逐项核对（10 条 length/seed/clearance/Rmin/grade/elevSpan/overpass/controlPointCount 与 45 对 dH 均取自 `track_splines_10_archetypes.json`；`all10Passed=true`）。
- **自评（85 分反通胀基准）**：91/100。S=病灶/算法/十关矩阵/字段契约/QA 门禁闭环且全部有实测数值支撑；W=`generate-tracks.mjs` 与 `track.js` 改造为下波 Dev 实装，8 字跨桥分层投影/碰撞/桥墩/小地图为高风险点需专项验证；O=外部 Houdini 10/10 已过门禁可直接导入，Wave 12 可立即施工；T=旧数据 `levels.json`/`LevelCatalog.js` 与 `environment.js` 固定湖心需一并改造，否则曲线换了要素不跟；06 外部 JSON 旧键需映射。自评 91/100。

---

## PM 独立验收（`PM_Ops_FeiTuCart`，2026-12-23 18:05）
- **score = 95/100**；**验收通过（ACCEPTED）**。唯一入仓文档 `SimpleFileBrain/GameDesign/决策120_10条真正差异化程序化赛道拓扑与随机生成规范.md` **170 行**（160–240L 达标，纯 `.md`；0 改 content/engine/tools、0 二进制、0 盘符、0 禁词、0 自行 Git）。
- **PM 复核**：§1 病灶实锤（`levels.json` 仅一份 14 点 `trackBase` + scale/warp；`track.js:21-46` 硬编码 24 点 CP、`applyLevelLayout` 正弦微摆、桥绑固定 `LAKE`、加速带/跳台/道具箱用固定 CP 序号；`build-data` 从共享骨架派生 2D 轮廓；5Why 闭环）准确且直指「单一骨架+微扰」根因；§1.3 算法选型合理（模板/随机凸包骨架 + 边中点位移 + 排斥松弛同层间距 ≥76m + CatmullRom 曲率半径 ≥38m/坡度 ≤11% + 立体跨桥高差 ≥15m + 确定性 Mulberry32 含参考实现 + 8 步流水线 + `tools/generate-tracks.mjs` CLI `--all --seed-base 12000/--track/--archetype/--seed/--import-houdini/--verify` + 相似度 S=1−dH/√2）；§2 十关矩阵全部取 Houdini 22 实测 JSON（01 高速三角大环 12001/1802.5m/42.8m；02 双 S 连续弯谷 12002/1951.3m/41.2m；03 发卡盘山道 12003/2400.2m/49.2m/18.2m；04 90° 粗野工业地下折返环 12004/1842.9m/43.4m；05 超长双直道+270° 回旋立交 12005/2507.2m/49.5m；06 城市直角方格减速弯环 12006/2080.7m/41.0m；07 立体交叉 8 字跨桥 12007/2298.9m/45.6m/净空 16.6m；08 紧凑高频螺旋内弯环 12008/2117.1m/41.4m；09 锯齿双顶点复合工业环 12009/2667.3m/43.3m；10 史诗多元素超长拉力大环 12010/2683.9m/42.6m；同层最小间距 108.57–113.25m、坡度 0.91–3.83%、10/10 `all10Passed=true`）+ 10 种骨架生成规则/随机自由度/硬约束表 + 5 大生态映射对齐决策 #119（canyon_starship/arsenal_railgun/subway_megadome/ruin_monolith/crimson_black_sand）；§3/§4 可执行契约清晰：`levels.json` 废弃共享 `trackBase`，每关新增 `archetype/archetypeLabel/seed/hasOverpass/controlPoints3d(24~28 点,终值米)/controlPoints(2D 同序)/features(itemRows,boostPads,ramps,overpass,lake)/metrics`；06 旧拼音 id 同步改 `rust-capital-block`（外部 JSON 按 order/名称映射，只读不改）；`build-data.mjs` 透传并删共享骨架推导；`track.js` 优先 `controlPoints3d` 且 `SCALE=1`、缺失显式抛错禁回退硬编码 CP、要素改 `t×N`、跨桥分层投影（`|py−y|≤4m`）与碰撞/道具层门禁（`|Δy|≤2.5m`）、桥墩仅高架弧段且避让下层走廊、`lake=null` 无水体分支、8 字小地图分层绘制；`TrackSelectorPanel` 直接显示每关 `controlPoints`+`archetypeLabel`；QA 硬门禁 Q1~Q7（确定性复现、拓扑门槛、45 对相似度 S<0.72 且 `S_max=0.673`、10 关×1×/2×/4× 32 车 0 卡墙/0 坠空/0 跨桥穿模、8 字专项 ≥99.9% 投影正确、数据/UI 一致、既有回归与性能回退 ≤10%）及 5 步实施顺序。
- **PM 决定**：验收通过（95/100）；**Wave 11 纯 .md 双签推档**（仅暂存 Designer 本 .md + ArtDirection 决策119 .md + 双工单/收件箱/同步/board，不夹带代码）；按 §4 排 **Dev Wave 12**（T-CART-20261223-008 已入队）：先 `tools/generate-tracks.mjs` 生成器/导入 Houdini 22 实测样条落 `levels.json`（含 06 id 改 `rust-capital-block`），再 `track.js` 数据驱动与 8 字专项（桥墩避让/分层投影/碰撞层门禁/lake=null/小地图分层），再 5 大生态（决策119）与 `TrackSelectorPanel`/UI，再 QA 按 Q1~Q7 + Art §5 六条硬门禁验收；本单不改 Wave 10 已推 2D/宽泛化；晨间人类复核。
