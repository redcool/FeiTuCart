# 周记忆总摘要 — 2026-12_W5（项目 FeiTuCart（FeiTuCart/SimpleFileBrain））

> **覆盖时间段**：2026-12-18 ~ 2026-12-31（共 9 天 · 71 份不可变原档） · **活跃角色**：9 席 · **重跑策略**：支持周内/周后随时重复覆盖刷新
> **本周关键词**：决策 决策#90 / 决策#101 / 决策#94 / 决策#106 / 决策#102 / 决策#96 / 决策#108 / 决策#109 / 决策#110 / 决策#113 · 版本 v0.6.4.0 / v0.1.9.0 / v0.8.1.0 / v1.4.0 / v0.8.8.0 / v0.0.1 / v0.1.4.0 / v0.1.5.0 / v0.5.7.0 / v0.15.0.0

## 1. `[PINNED]` 本周决策、红线与永不遗忘事项（衰变 = 0）
- [PINNED] **标题**: `[P0·决策#90 Wave 1·核心死亡飞车原型] 落地局内废料 Lv1→Lv3 装甲/武器双升级 + 1×/2×/4× 三档自适应赛道 + 五大模式规则闭环 + 清零 Phase 1 P2 遗留（含 H.264 MP4）`（`2026/12/W5/agents/Dev_FeiTuCart/Dev_FeiTuCart_2026-12-18_决策90_Wave1_局内双升级与三档赛道五大模式原型.md`）
- [PINNED] `[P0·决策#90 Wave 1·QA 独立终验] T-CART-20261218-006：局内废料 Lv1→Lv3 双升级 + 1×/2×/4× 三档赛道（含 32 车幽灵防撞）+ 五大模式闭环 + Phase 1 P2 清零独立复测，并录制 QA 版 ≤12MB H.264 MP4`（`2026/12/W5/agents/QA_FeiTuCart/QA_FeiTuCart_2026-12-18_决策90_Wave1_双升级三档赛道五模式独立终验.md`）
- [PINNED] 配合人类主理人拍板的 **决策 #101《废土狂飙 · 死亡飞车》Wave 3**（与 `Dev_FeiTuCart T-CART-20261219-004` 写域完全正交并发），按《总宪章 v1.1 §4》视觉硬门禁，为项目立下**彻底去马里奥化的「废土死亡飞车」统一视觉标杆**（严禁改 `engine/` 代码、0 二进制入 Git、0 盘符、0 晚建…（`2026/12/W5/agents/Art_FeiTuCart/Art_FeiTuCart_2026-12-19_决策101_Wave3_废土死亡飞车赛道HUD与武装突显视觉圣经.md`）
- [PINNED] **标题**: 决策 #96 战线 2 · 废土狂飙 Wave 2：实装中台批次 A 四辆 3D 战车实模（4 轮自转转向 + H1~H4 武装升级挂点）+ 爽快漂移撞击武装手感打磨 + P2 清零（`2026/12/W5/agents/Dev_FeiTuCart/Dev_FeiTuCart_2026-12-19_决策96_战线2_批次A四辆3D战车实装与漂移撞击手感打磨.md`）
- [PINNED] `[P0·决策#96 战线2·QA 独立终验] T-CART-20261219-003：批次 A 四辆 3D 正典战车零拷贝实装（4 轮自转转向 + Socket_H1~H4 升级挂点 + LOD1）+ 三段漂移/撞击手感 + Wave 1 高优 P2 清零独立复测，并录制 QA 版 ≤12MB 实机 MP4`（`2026/12/W5/agents/QA_FeiTuCart/QA_FeiTuCart_2026-12-19_决策96_战线2_Wave2正典战车与手感独立终验.md`）
- [PINNED] `[P0·决策#109·FeiTuCart Wave 4.1] 清零 Wave 4 高感知 P2 精致感毛刺：HUD 击杀横幅与短提示彻底零遮挡（1P/4P 1280×800 & 1920×1080）+ 残血黑烟/喷火油管/路障碎屑与残阳暖感升级 + 稳帧 60 FPS 减负`（`2026/12/W5/agents/Dev_FeiTuCart/Dev_FeiTuCart_2026-12-20_决策109_Wave4_1_P2精致感清零HUD零叠压与黑烟火锥稳帧优化.md`）
- [PINNED] `[P0·决策#109·Wave4.1 精致感清零复测] T-CART-20261220-006：复验 1P/4P×1280×800/1920×1080 HUD 连杀横幅/短提示 0 px² 遮挡 + 残血 #1C1916 浓黑烟/细长火星 + 双层火锥 + 焦褐碎屑 + 降级车体去泛白 + 热路径减负；并判定两项未交付项（残阳暖感升级被回退、FPS 56…（`2026/12/W5/agents/QA_FeiTuCart/QA_FeiTuCart_2026-12-20_决策109_Wave4_1_精致感清零复测.md`）
- [PINNED] `[P0·决策#109·Wave4.1 P1 热修聚焦复测] T-CART-20261220-008：复验标题零交互 30–60s 与 32 车新开页 30s 预热+10s+10s renderer 几何 Δ≈0、createBuffer/deleteBuffer、预热副作用/恢复、共享升级挂件正确性、Wave4.1 已达标项不回归（HUD 0 px²/黑…（`2026/12/W5/agents/QA_FeiTuCart/QA_FeiTuCart_2026-12-20_决策109_Wave4_1_P1几何稳态聚焦复测.md`）
- [PINNED] **优先级**：`P0`（决策 #110 · 人类主理人 `gamebox1` 亲测直批 5 项核心体验与视觉升级！）（`2026/12/W5/agents/Dev_FeiTuCart/Dev_FeiTuCart_2026-12-21_决策110_Wave5_人类亲测5项直批9宫格UI残破道路可撞碎物连续胎痕与驾驶员.md`）
- [PINNED] **发起方**：顶层 `PM`（代表人类主理人 `gamebox1` 拍板决策 #119；排队接力在 Wave 10 推仓后 0ms 自动启动！）（`2026/12/W5/agents/Art_FeiTuCart/Art_FeiTuCart_2026-12-23_决策119_Wave11_失落巨构与磁能废土5生态视觉圣经与科幻HUD规范.md`）
- [PINNED] **标题**: `[P0·决策#117·FeiTuCart Wave 9] 全面暴露全部 10 条赛道供玩家直观选玩 + 落地完整数据驱动赛道条件解锁系统（默认试玩全开放，可一键切正式条件解锁）`（`2026/12/W5/agents/Dev_FeiTuCart/Dev_FeiTuCart_2026-12-23_决策117_Wave9_暴露全部10条赛道可选与数据驱动条件解锁系统.md`）
- [PINNED] 2. 工单追踪表（Wave 8 · 决策 #116 四人切屏专项 · 全部闭环）（`2026/12/W5/agents/_Shared/_Shared_board_2026-12-30.md`）
- [PINNED] 6. Wave 9（决策 #117）收官：QA T-002 PASS（P0=0 / P1=0 / 就绪度 93/100），单口推仓并 `GOAL_SATISFIED`；Wave 10/11/12 已入队自动启动（2026-12-23 14:50）（`2026/12/W5/agents/_Shared/_Shared_board_2026-12-30.md`）
- [PINNED] 8. Wave 10（决策 #118）收官：QA T-006 PASS（P0=0 / P1=0 / Wave 10 就绪度 95/100 / 4P 本地就绪度 95/100；P2-22 CLOSED），单口推仓并 `GOAL_SATISFIED`（2026-12-23 17:55）（`2026/12/W5/agents/_Shared/_Shared_board_2026-12-30.md`）
- [PINNED] 12. Wave 12（决策 #119+#120）收官：QA T-009 PASS（P0=0 / P1=0 / Wave 12 就绪度 94/100 / 4P 本地 94/100；P2-20/21/22/23 CLOSED），单口推仓并 `GOAL_SATISFIED`（夜班决策 2，2026-12-24 01:50）（`2026/12/W5/agents/_Shared/_Shared_board_2026-12-30.md`）

## 2. 本周核心里程碑与关键交付（单跳汇总）
- `2026-12-18` `Art_FeiTuCart` `T-CART-20261218-004` 工单：`T-CART-20261218-004`（`2026/12/W5/agents/Art_FeiTuCart/Art_FeiTuCart_2026-12-18_决策90_Wave1_批次A四阵营标杆战车商业原画.md`）
- `2026-12-18` `Art_FeiTuCart` `T-CART-20261218-007` 工单：T-CART-20261218-007（`2026/12/W5/agents/Art_FeiTuCart/Art_FeiTuCart_2026-12-18_决策90_Wave1_批次A文本门禁返修.md`）
- `2026-12-18` `Designer_FeiTuCart` `T-CART-20261218-003` 工单：T-CART-20261218-003（`2026/12/W5/agents/Designer_FeiTuCart/Designer_FeiTuCart_2026-12-18_决策90_Wave0B_死亡飞车2.0全套经济成长曲线与三档赛道五大模式总案.md`）
- `2026-12-18` `Dev_FeiTuCart` `T-CART-20261218-001` 工单：T-CART-20261218-001 [v0.6.4.0]（`2026/12/W5/agents/Dev_FeiTuCart/Dev_FeiTuCart_2026-12-18_决策90_Phase1_本地1至4人单屏分屏游玩与车辆LOD接入.md`）
- `2026-12-18` `Dev_FeiTuCart` `T-CART-20261218-005` 工单：`T-CART-20261218-005`（`2026/12/W5/agents/Dev_FeiTuCart/Dev_FeiTuCart_2026-12-18_决策90_Wave1_局内双升级与三档赛道五大模式原型.md`）
- `2026-12-18` `QA_FeiTuCart` `T-CART-20261218-006` 工单：T-CART-20261218-006（`2026/12/W5/agents/QA_FeiTuCart/QA_FeiTuCart_2026-12-18_决策90_Wave1_双升级三档赛道五模式独立终验.md`）
- `2026-12-18` `QA_FeiTuCart` `T-CART-20261218-002` 工单：T-CART-20261218-002（`2026/12/W5/agents/QA_FeiTuCart/QA_FeiTuCart_2026-12-18_决策90_Wave2_本地分屏独立复测与QA版4P实录.md`）
- `2026-12-19` `Art_FeiTuCart` `T-CART-20261219-005` 工单：T-CART-20261219-005（`2026/12/W5/agents/Art_FeiTuCart/Art_FeiTuCart_2026-12-19_决策101_Wave3_废土死亡飞车赛道HUD与武装突显视觉圣经.md`）
- `2026-12-19` `Art_FeiTuCart` `T-CART-20261219-001` 工单：`T-CART-20261219-001`（`2026/12/W5/agents/Art_FeiTuCart/Art_FeiTuCart_2026-12-19_决策94_批次B八辆正典战车商业原画.md`）
- `2026-12-19` `Dev_FeiTuCart` `T-CART-20261219-007` 工单：T-CART-20261219-007（`2026/12/W5/agents/Dev_FeiTuCart/Dev_FeiTuCart_2026-12-19_决策101_Wave3_热修_审美硬门禁P1四项修复.md`）
- `2026-12-19` `Dev_FeiTuCart` `T-CART-20261219-004` 工单：T-CART-20261219-004（`2026/12/W5/agents/Dev_FeiTuCart/Dev_FeiTuCart_2026-12-19_决策101_Wave3_真废土死亡飞车赛道HUD与机枪重炮导弹实体武装开火.md`）
- `2026-12-19` `Dev_FeiTuCart` `T-CART-20261219-008` 工单：T-CART-20261219-008（`2026/12/W5/agents/Dev_FeiTuCart/Dev_FeiTuCart_2026-12-19_决策106_Wave3_1_实装6大商业重武GLB与Houdini峡谷拱门断桥地标.md`）
- `2026-12-19` `Dev_FeiTuCart` `T-CART-20261219-002` 工单 `T-CART-20261219-002` — 《废土狂飙》Wave 2：批次 A 四辆 3D 正典战车实装上赛道 + 3C 漂移/撞击/武装打击感健身房 + Wave 1 P2 清零（`2026/12/W5/agents/Dev_FeiTuCart/Dev_FeiTuCart_2026-12-19_决策96_战线2_批次A四辆3D战车实装与漂移撞击手感打磨.md`）
- `2026-12-19` `QA_FeiTuCart` `T-CART-20261219-006` 工单：T-CART-20261219-006（`2026/12/W5/agents/QA_FeiTuCart/QA_FeiTuCart_2026-12-19_决策101_Wave3_去马里奥化审美硬门禁独立终验.md`）
- `2026-12-19` `QA_FeiTuCart` `T-CART-20261219-008` 工单：T-CART-20261219-008（`2026/12/W5/agents/QA_FeiTuCart/QA_FeiTuCart_2026-12-19_决策101_Wave3_热修聚焦复测_G1G2G4与P2.md`）
- `2026-12-19` `QA_FeiTuCart` `T-CART-20261219-003` 工单：T-CART-20261219-003（`2026/12/W5/agents/QA_FeiTuCart/QA_FeiTuCart_2026-12-19_决策96_战线2_Wave2正典战车与手感独立终验.md`）
- `2026-12-20` `Dev_FeiTuCart` `T-CART-20261220-002` 工单：T-CART-20261220-002（`2026/12/W5/agents/Dev_FeiTuCart/Dev_FeiTuCart_2026-12-20_决策106_Wave3_1_P1小修_赛道加速带坡道与路缘去高饱和原色.md`）
- `2026-12-20` `Dev_FeiTuCart` `T-CART-20261220-001` 工单：T-CART-20261220-001（`2026/12/W5/agents/Dev_FeiTuCart/Dev_FeiTuCart_2026-12-20_决策108_Wave4_死亡飞车声景战损连杀与赛道机关情感打磨.md`）
- `2026-12-20` `Dev_FeiTuCart` `T-CART-20261220-007` 工单：T-CART-20261220-007（`2026/12/W5/agents/Dev_FeiTuCart/Dev_FeiTuCart_2026-12-20_决策109_Wave4_1_热修_32车与标题renderer几何持续增长P1修复.md`）
- `2026-12-20` `Dev_FeiTuCart` `T-CART-20261220-009` 工单：T-CART-20261220-009（`2026/12/W5/agents/Dev_FeiTuCart/Dev_FeiTuCart_2026-12-20_决策109_Wave4_1_热修2_预热恢复clobberLOD导致分屏车不可见P1修复.md`）

## 3. 活跃角色周摘要索引
| 角色 | 原档数 | 角色周摘要路径 | 本周要点 |
| --- | ---: | --- | --- |
| `Art_FeiTuCart` | 7（含工单 7） | `2026/12/W5/weekly_summary/Art_FeiTuCart_2026-12_W5.md` | 工单：`T-CART-20261218-004` |
| `Designer_FeiTuCart` | 4（含工单 4） | `2026/12/W5/weekly_summary/Designer_FeiTuCart_2026-12_W5.md` | 工单：T-CART-20261218-003 |
| `Dev_FeiTuCart` | 25（含工单 25） | `2026/12/W5/weekly_summary/Dev_FeiTuCart_2026-12_W5.md` | 工单：T-CART-20261218-001 |
| `QA_FeiTuCart` | 25（含工单 25） | `2026/12/W5/weekly_summary/QA_FeiTuCart_2026-12_W5.md` | 工单：T-CART-20261218-006 |
| `执行PM` | 2（含工单 0） | `2026/12/W5/weekly_summary/执行PM_2026-12_W5.md` | Agent 同步记录 — 废土狂飙·执行PM（`PM_Ops_FeiTuCart` · 项目大脑总控与中台对接唯一出口） |
| `测试` | 1（含工单 0） | `2026/12/W5/weekly_summary/测试_2026-12_W5.md` | Agent 同步记录 — 废土狂飙·测试（`QA_FeiTuCart` · 已继承本项目历史复测报告） |
| `研发` | 1（含工单 0） | `2026/12/W5/weekly_summary/研发_2026-12_W5.md` | Agent 同步记录 — 废土狂飙·研发（`Dev_FeiTuCart` · 已无损继承原 `FeiTuCart` 全部历史记… |
| `策划` | 1（含工单 0） | `2026/12/W5/weekly_summary/策划_2026-12_W5.md` | Agent 同步记录 — 废土狂飙·策划（`Designer_FeiTuCart` · 已继承中台历史策划资产） |
| `艺术` | 1（含工单 0） | `2026/12/W5/weekly_summary/艺术_2026-12_W5.md` | Agent 同步记录 — 废土狂飙·艺术（`Art_FeiTuCart` · 已继承中台视觉总圣经） |

## 4. 本周未清零技术债（W）与待办风险
- **W（不足）**: AI 渲染非正交工程图，侧视图独立生成存在小件细节差异；坐标盒为概念估算 ±0.05 m；VEH-04 Lv3 热熔刃偏亮红。（`2026/12/W5/agents/Art_FeiTuCart/Art_FeiTuCart_2026-12-18_决策90_Wave1_批次A四阵营标杆战车商业原画.md`）
- **W（不足）**:（`2026/12/W5/agents/Dev_FeiTuCart/Dev_FeiTuCart_2026-12-18_决策90_Wave1_局内双升级与三档赛道五大模式原型.md`）
- **W（不足）**：视觉板为设计参考非游戏实机；AI 生图与 Synty 原模型存在质感差；HUD 示例仅示意 1P 布局（4P 需各自适配）；赛道 LookDev 为氛围基准帧，非 1:1 关卡施工图。（`2026/12/W5/agents/Art_FeiTuCart/Art_FeiTuCart_2026-12-19_决策101_Wave3_废土死亡飞车赛道HUD与武装突显视觉圣经.md`）
- **W（不足）**: AI 渲染非正交工程图，侧视独立生成存在小件差异（VEH-09 侧视前轮被履带遮挡、VEH-05 侧视驾驶室为独立造型）；坐标盒为概念估算 ±0.05 m；VEH-12 机械臂锈褐色在保守暖橙统计中占比 7.45%（仍 ≤10%）。（`2026/12/W5/agents/Art_FeiTuCart/Art_FeiTuCart_2026-12-19_决策94_批次B八辆正典战车商业原画.md`）
- **W（限制）**：① 10 赛道仍共用现有 `WastelandTheme` 统一峡谷渲染，未改各关主题美术（差异为 roadWidth/scale/warp/controlPoints/圈数/地形标签/小地图/场景配比；实拍 4 赛道主视觉相近但小地图/路宽/车群/速度不同）；② 模式不持久化：刷新/新开无 URL 回默认 preview（严格模式需 URL 或当页一键切…（`2026/12/W5/agents/Dev_FeiTuCart/Dev_FeiTuCart_2026-12-23_决策117_Wave9_暴露全部10条赛道可选与数据驱动条件解锁系统.md`）
- **W（限制）**：① 选车页 4 卡为 header 紧凑条（每卡约 75×47 显示 512×320 原图，车名以 9px 覆盖在图下沿），未做更大主卡片；② 6 重武一一对应 Cycles 图，其余 6 武器中 shotgun 复用 `wpn_twin_mg`、tar_barrel 用 `item_scrap_crate`、grapple 用 `item_repair_…（`2026/12/W5/agents/Dev_FeiTuCart/Dev_FeiTuCart_2026-12-23_决策118_Wave10_去长安宽泛化与16枚Cycles2D武装战车卡零拷贝实装.md`）
- **W（QA 复测）**：P1-3 残余——4P+32 late/results rAF 5 组独立测量中 2 组 <50（wave8 run1 49.39/meter 45.9；qa-raf 轮 2 46.16/meter 38），其余 54.3–56.4，未稳定达成 late ≥50；新 P2-13（3P/4P 居中 .sp-banner 显示期间遮挡 P2 格 sp-c…（`2026/12/W5/agents/QA_FeiTuCart/QA_FeiTuCart_2026-12-23_决策116_Wave8_4P切屏P1热修复测.md`）
- **W（QA 复测）**：**P1-3 未关闭**——racing mid 多组 <50：QA 独立 5 组 51.71/46.17/46.43/50.62/56.52（3/5 组 <50；samples 最低 43.81；meter 46.1/49.4/46.5；低点 t≈14.8–31.1s 密集群段）；Dev 工具 run1 ②a FAIL（g0 meter 49.9/…（`2026/12/W5/agents/QA_FeiTuCart/QA_FeiTuCart_2026-12-23_决策116_Wave8_P1-3残余热修复测.md`）
- **W（QA 复测）**：`check-4p-racingfix` QA 复跑 16/17（②a body 门禁单帧瞬态误报，登记 **P2-19**，与 P2-15 同源；Dev 自检 17/17 未撞到）；既有活战 flake 本轮两连：geom26 try1 25/26（Lv3 布景 lvStart 一辆 [3,2]）& try2 25/26（late visible…（`2026/12/W5/agents/QA_FeiTuCart/QA_FeiTuCart_2026-12-23_决策116_Wave8_RacingMid密集段热修复测.md`）
- **W（QA 复测）**：新增 P2-20（#track 选项仍用旧显示名：1. 残阳峡谷·南段/3. 断桥裂谷/6. 长安废城 vs 面板 nameZh 南方荒原/森林/长安城市街区；不影响选择/开赛/解锁）；P2-21（1280/1920 第 8 卡 .tc-meta「大型室内研究区，死亡细胞追赶」被省略号截断 sw220>cw211/213；关键字段 name/条件/进…（`2026/12/W5/agents/QA_FeiTuCart/QA_FeiTuCart_2026-12-23_决策117_Wave9_10赛道全暴露与数据驱动解锁终验.md`）
- **W（QA 复测/遗留）**：**P2-22 CLOSED**（锁/开锁/火焰/星形 emoji 全清，0 命中）；**P2-20 仍在**（#track 旧显示名：残阳峡谷·南段/断桥裂谷/旧都废城 vs 面板 南方荒原/森林/锈都废墟街区；不影响选择/开赛/解锁；Wave 11）；**P2-21 仍在**（第 8 卡 .tc-meta 220>211/213 省略号截断…（`2026/12/W5/agents/QA_FeiTuCart/QA_FeiTuCart_2026-12-23_决策118_Wave10_宽泛化与16枚Cycles2D实装终验.md`）
- **W（不足）**：数值为审美目标值，实际观感需 Dev 在实机中按截图微调；Houdini 资产包（manifest）尚未落盘，约定名与最终 `items[].name` 可能需一次对齐；4P 分屏下 2400 粒风沙 + 800 粒扬沙的性能压力需实测监控。（`2026/12/W5/agents/Art_FeiTuCart/Art_FeiTuCart_2026-12-31_决策161_Wave14_沙海狂风峡谷Houdini地形纹理混合与隐性引导视觉规范.md`）

## 5. 底层日摘要与圆桌溯源
- `2026-12-30`（7 份原档）：`2026/12/W5/daily_summary/日摘要_2026-12-30.md`
- `2026-12-31`（11 份原档）：`2026/12/W5/daily_summary/日摘要_2026-12-31.md`
- 周原档完整清单：`2026/12/W5/MANIFEST.md`

---

<!-- HUMAN_PINNED_NOTES_START -->
（人类或 PM 可在此手写补充置顶备注，脚本重复覆盖重算时将原样无损保留本区块）
<!-- HUMAN_PINNED_NOTES_END -->
