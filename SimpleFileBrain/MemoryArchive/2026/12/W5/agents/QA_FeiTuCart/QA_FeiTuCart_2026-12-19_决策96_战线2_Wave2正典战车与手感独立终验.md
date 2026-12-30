<!-- ft-ticket-id: T-CART-20261219-003 -->
# 工单：T-CART-20261219-003

## 1. Agent
- **角色 ID**：`QA_FeiTuCart`（废土狂飙·测试 · DSH）
- **所属项目**：`FeiTuCart`（废土狂飙）
- **优先级**：`P0`（决策 #96 战线 2 · Wave 2 独立终验 + QA 版实机 MP4）
- **写域**：`test`（**只测不改业务代码**；只写 `tmp/qa-wave2-r1/` 与 `SimpleFileBrain/QA/reports/`；零自行 Git）
- **被验对象**：`T-CART-20261219-002` / `R-CART-20261219-002-DEV`（`Dev_FeiTuCart`）
- **发起 / 验收人**：`PM_Ops_FeiTuCart`
- **权威依据**：决策 #96 战线 2 总令（Wave 2）；`GameDesign/决策90_废土狂飙死亡飞车2.0_全套经济数值与三档赛道五大模式总案.md`；`SharedAssets/glb/feitucart-vehicles/`（仓外批次 A 4 车 GLB）

## 2. 标题
`[P0·决策#96 战线2·QA 独立终验] T-CART-20261219-003：批次 A 四辆 3D 正典战车零拷贝实装（4 轮自转转向 + Socket_H1~H4 升级挂点 + LOD1）+ 三段漂移/撞击手感 + Wave 1 高优 P2 清零独立复测，并录制 QA 版 ≤12MB 实机 MP4`

## 3. 内容
> **⚠️ 绝对安全红线**：**严禁关闭、杀掉或干扰人类当前打开的任何 Chrome 窗口！绝对禁止 `taskkill /IM chrome.exe`！** 验证与录屏只用独立隔离的 Playwright / Puppeteer 临时 Chromium（临时 profile、`--headless=new`），结束只关闭自身子进程！
>
> **跨层与写域红线**：严禁触碰中台仓库与其他游戏仓；**不得修改 `engine/`、`content/data/` 业务代码**（发现 P0/P1 只写证据与复现回报 PM）；**零自行 Git**；不得覆盖 Dev 证据目录 `tmp/wave2-selfcheck/`、`tmp/decision90-w1-selfcheck/` 或历史 QA 目录 `tmp/qa-splitscreen-r1/`、`tmp/qa-decision90-w1-r1/`。

### 0. 输入材料
- 被验工单（含 Dev 回执、边界说明）：`SimpleFileBrain/Human_AI_Sync_Info/agents/Dev_FeiTuCart/Dev_FeiTuCart_2026-12-19_决策96_战线2_批次A四辆3D战车实装与漂移撞击手感打磨.md`
- Dev 自检报告：`tmp/wave2-selfcheck/report.json`（**45/45 PASS**）、`tmp/wave2-selfcheck/splitscreen-regression/report.json`（**49/49 PASS**）、`tmp/decision90-w1-selfcheck/report.json`（**56/56 PASS**，复跑后可能更新）
- Dev 产物：`tmp/wave2-selfcheck/01_menu_canon_vehicles.png`、`02_canon_race_lv3_sockets.png`、`03_4p_split_canon_vehicles.png`、`01_feitucart_wave2_canon_vehicles_and_feel.mp4`、`preview-01..08.jpg`
- 脚本（可参考/复制到 QA 目录后运行，**QA 必须产出自己的报告/截图/MP4**）：`tools/check-wave2-canon-vehicles.mjs`、`tools/check-decision90-w1.mjs`、`tools/check-splitscreen.mjs`、`tools/dev-server.mjs`
- 重点源码：`engine/src/vehicles/CanonVehicleCatalog.js`、`CanonVehicleAssets.js`、`CanonVehicleModelRig.js`、`CanonVehicleUpgradeMounts.js`、`engine/src/gameplay/CombatFeelAndDriftJuice.js`、`UpgradeInputRouter.js`、`engine/src/debug/Wave2Probes.js`、`engine/src/main.js`、`kart.js`、`effects.js`、`items.js`、`menu.js`、`modes/RaceModeController.js`、`combat/ScrapUpgradeSystem.js`、`multiplayer/MultiPlayerInputRouter.js`、`om-bridge.js`
- 仓外 3D 资产：`../../SharedAssets/glb/feitucart-vehicles/`（`veh_01_highway_mule.{glb,lod1.glb}`、`veh_04_ironthorn_raider.{...}`、`veh_07_pingchuan_recon.{...}`、`veh_10_unchained_hound.{...}`，共 8 个 GLB，**必须保持在仓外、零拷贝**）

### 1. PM 初审已核事实（QA 直接复验即可）
- PM 自算行数（物理行）：`main.js` **824**（≤850 且 ≤825 ✅）；新模块 `CanonVehicleCatalog 77 / CanonVehicleAssets 99 / CanonVehicleModelRig 230（≤360）/ CanonVehicleUpgradeMounts 139 / CombatFeelAndDriftJuice 258（≤340）/ UpgradeInputRouter 55 / Wave2Probes 94`，全部 ≤420、`0` 空 catch；14 个改动/新增 JS `node --check` 全过。
- 报告：wave2 `passed=45 failed=0`、errors 全空；Wave 1 `56/56`；分屏回归 `49/49`。
- Dev MP4 ffprobe（PM 自跑）：`h264 High / 1280×720 / 24fps / 318 帧 / 13.25s / 8,664,749 B ≤12MB`；PM 已目检 `01_menu_canon_vehicles.png`、`02_canon_race_lv3_sockets.png`、`03_4p_split_canon_vehicles.png` 与 `preview-03/05.jpg`：P1~P4 CAR 选择+4 条属性条、3D 装甲皮卡实车、`WEAPON UPGRADED → Lv3` 与 HUD S/A/W、4P 分屏四辆不同 3D 车；真实观感明显提升。
- 零拷贝：`tools/dev-server.mjs` 通过 static-dev-server `virtualMounts` 把 `/shared-assets` 映射到 `SharedAssets`；仓库未跟踪任何 `.glb`/媒体（PM 初查 `git ls-files --others` 无 GLB/PNG/MP4）；仓外 8 个 GLB 存在。
- **测试环境（重要）**：`http://localhost:4190/` 当前**未运行**。QA 需自行启动独立开发服（如 `$env:PORT=4191; node tools/dev-server.mjs`，仅在需要时用后台作业并只关闭自身子进程），并先验证所服务的 `index.html` + `src/**` 与当前工作区 SHA-256 一致（再测）；不得使用旧 Studio 记录 4173（Wave 1 时已取证其新模块 404）。测试前后对 `engine/src` 做哈希对比证明 changedByQa=0。
- **Dev 自述边界（QA 实测并分级）**：
  1. MP4 中三段漂移用受控 `driftCharge` 在 2× 直道展示；真实键盘漂移只实测到蓝段并触发 `miniTurbo`——QA 需实测真实键盘漂移可达到的段位/松键涡轮，并确认受控三段与真实输入的行为一致；
  2. 正典 3D 战车仅经本地 dev-server 挂载；Studio / 无 `/shared-assets` 环境自动回退程序化卡丁车——QA 需在**不带 virtualMounts 的普通静态服务**下实测回退（记录是否出现 404 请求、是否有 console/page error、8 车是否仍可玩），以及 `?canon=off` 的 0 请求/0 报错回退；
  3. 含资产时 4P / 32 车无头 FPS 读数有波动；未做真机手柄长稳与 30 分钟长稳。

### 2. 必测清单（逐项 PASS / FAIL + 证据）
**A. 静态、零拷贝与合规**
1. 新模块行数/空 catch：`CanonVehicleModelRig ≤360`、`CombatFeelAndDriftJuice ≤340`、其余新模块 `≤420`、`ScrapUpgradeSystem ≤350`、`RaceModeController ≤420`、`main.js ≤850`；`0` 空 catch；全部 `node --check`（新增/改动 JS + 全量 engine/src + `tools/check-wave2-canon-vehicles.mjs` 等）；`tmp/check*.mjs` 语法。
2. 0 商业 GLB 进仓库：`git ls-files` 无 `veh_*.glb`、`git ls-files --others --exclude-standard` 无 `.glb/.gltf` 及新增截图/视频；GLB 实际从仓外 `/shared-assets/glb/feitucart-vehicles/` 以 200 提供；`engine/src` 0 盘符；新源码/文档 0 晚建聚落词（`钢骨村/避风谷/140年`）。
3. QA 改前/改后 `engine/src` 哈希一致（changedByQa=0）；被测源与工作区一致（逐文件哈希/抽查）；不以旧 Studio 4173 作为测试目标。

**B. 批次 A 四辆 3D 正典战车实装**
4. 启动/加载：8/8 GLB（4 车 × LOD0/LOD1）200 成功、`CanonVehicleAssets` loaded=8 failed=0；无程序化回退（除非缺资源分支）；竞速开局 8 车均为 canon rig（4 vehicle codes，0 fallback）。
5. 9 节点联动：`Chassis + Wheel_FL/FR/RL/RR + Socket_H1_Roof/H2_Front/H3_Sides/H4_Rear` 全部接线；4 轮真自转（按前进线速度，矩阵/四元数随时间变化）；前轮随转向角偏转、后轮为 0；车身有 roll/pitch 侧倾抬头；给实际驾驶输入验证，不只是探针写值。
6. LOD：近距用 LOD0、远距（>32m）切 LOD1；32 车混合 LOD0/LOD1；4P 分屏用 LOD1；切换后挂件/车轮状态不丢。
7. 升级挂点：装甲 Lv2/Lv3 与武器 Lv2/Lv3 挂件分别挂在正确 Socket_H1~H4（H1 车顶/H2 车头/H3 两侧/H4 车尾）且 LOD0/LOD1 双档同时挂载、四组外观可见、无悬空/脱挂；共享升级材质不串闪（两车相邻、只升一车时另一车不闪白/不被改材质）。
8. 选车与菜单：P1~P4 CAR 各自独立选 4 辆正典车（顺序/切换正确、光标绑定槽位）；四车预览属性条差异（极速/加速/重甲/撞击）存在且与车型卡一致；背景/预览 3D 车真实显示；1280×800 与 1920×1080 下 `RACE!` 与键位条/菜单 0px 重叠、无截断；选车后实跑车辆与所选一致。
9. 分屏多人：4P 下四格各自 3D 车与独立相机/HUD；8/8 道具零串号、输入拆分、HUD 0 重叠/截断回归；4P 截图/探针确认四车可为不同 VEH 编码。
10. 缺资源回退：`?canon=off` 下 0 次 GLB 请求、0 console/page/failed/404、8 车为程序化卡丁车可玩；再测**普通静态服务（无 /shared-assets 挂载）**：记录 GET GLB 的网络结果（是否 404/failed）、console/page 错误数、fallback 是否 8/8 程序化并进入 racing、该页 0 uncaught error；若出现 404/failed request，请按「缺资源自动回退 0-404」总令给出 P1/P2 判定与证据。可加测单车型 GLB 缺失的部分回退。

**C. 漂移、撞击与武装手感（3C）**
11. 三段漂移火花：蓝 `#3fb8ff` → 橙 `#ff9a1f` → 紫 `#c04dff` 按充能阈值真实切换（受控 charge 覆盖三档 + 真实键盘漂移达到的段位实测）；松键触发 mini/强涡轮：速度提升、1.4s juice 强化（若适用）、FOV 拉张 +11°、尾焰分级——用探针值 + 画面帧确认；检查不与既有漂移/道具/升级键冲突。
12. 撞击/命中反馈：高速冲撞或武器命中敌车触发 35~45ms 局部顿帧（可接受 40ms）、镜头震动、被击车 80ms 闪白、根骨抖动、金属火花/装甲受损/击毁爆裂；被击车与施击车表现正确，无全车/无差别闪白；击毁 + 5s 重生逻辑保持。
13. 武器 Lv3 数值接入：射程/爆炸半径 ×1.25 接入真实弹体（用真实弹体距离/命中边界验证），破甲 ×1.35 接入伤害（如 10→13.5）；与总案一致；Lv2 同理（×1.1 / ×1.15）；HUD/升级提示正常。
14. 4P 与 32 车含资产性能：记录 1P/4P/32 车 FPS 与硬件（RTX 5090）；如低于 50 如实记录；0 console/page/failed/404；无每帧新建材质/几何泄漏迹象（只读检查/短时观察）。

**D. Wave 1 高优 P2 清零**
15. 3P/4P 手柄升级：`UpgradeInputRouter` + `MultiPlayerInputRouter` 实测 — 3P/4P 手柄 D-pad ↑ 升装甲、↓ 升武器；P3/P4 在废料达标后按键升至 Lv2，等级与外观/挂件生效；与驾驶/道具不串键；键盘 P1/P2 与手柄槽位互不影响。
16. 夺核同阵营免伤：同阵营（同 faction）武器/撞击/EMP 不造成伤害且不消耗护盾？按实现如实记录（同阵营免伤且敌方仍受伤）；非同阵营正常受伤；不影响据点/交付/击杀规则。
17. `main.js` 物理行数 ≤850 且保留 ≤825 上限；Wave 1 其余 6 条 P2（2P/4P 提示键位文案、废料箱复用道具箱、战神杯按圈压缩/站间不重置/最快圈、大逃生第 4 闸 34m/s/终点 99%/环道复用/无炮击、存活机关 +20 S 口径、3P/4P 其他）**核对当前仍存在并登记（不阻断本单，属 Wave 2 未承诺项；若已被顺手修复请注明）**。

**E. 全量回归**
18. 在 QA 自己目录复跑等价校验（不可只引用 Dev 报告）：`tools/check-wave2-canon-vehicles.mjs` 45 项、`tools/check-decision90-w1.mjs` 56 项、`tools/check-splitscreen.mjs` 49 项，全部 PASS；0 console error / 0 page error / 0 failed request / 0 HTTP 4xx-5xx；如脚本硬编码输出到 Dev 目录，QA 复制脚本并改输出到 `tmp/qa-wave2-r1/` 或将脚本输出重定向，**不得覆盖 Dev 证据**。
19. R1~R8 工程门禁复核（新模块单一职责/规模、主路径零妥协、层边界、单一归属、实战接入、可观测/失败即鸣警、无未处理异常）；4P 分屏与 Wave 1 五模式/双升级/三档赛道回归不回归（至少跑通既有 56/56 + 49/49 覆盖）。

**F. QA 版实录与亲眼目检（QA 自产，严禁 Dev 文件改名）**
20. `tmp/qa-wave2-r1/` 产出 ≥3 张 QA 截图：菜单选车（4 轮 CAR 可见、RACE! 无重叠）、3D 正典战车赛道 Lv3 挂点/升级、4P 分屏 3D 战车；建议另附 2× 直道三段火花/撞击闪白/击毁瞬间截图。
21. QA 版 H.264 MP4：`tmp/qa-wave2-r1/01_qa_feitucart_wave2_canon_vehicles_and_feel.mp4`，**≤12 MB**、H.264、1280×720、24fps（crf 26 参考）、时长 ≥12s；真实动态实拍：选车切换 4 辆真 3D 车 → 赛道 4 轮自转/转向/侧倾 → 三段漂移火花+涡轮/FOV/尾焰 → 撞击/武器击毁敌车（顿帧、闪白、爆裂）→ Lv1→Lv3 挂点进化 → 4P 分屏回归；ffprobe 记录 codec/尺寸/fps/帧数/时长/字节数并落盘 report.json。
22. 从 **QA 版 MP4** 抽取 ≥6 个时间点帧，用 `read_image` 亲眼目检：3D 正典战车清晰可见、四轮/挂件/升级、漂移火花分级、撞击闪白/爆裂、4P 四格、HUD 无重叠/截断、无黑帧/闪烁/错位；把观察写入 QA 报告。
23. 录制/复测全程 0 console/page/failed/404（正常带挂载环境）；QA 未改业务文件；全程隔离 Chromium 未触碰人类 Chrome。

### 3. 判定、分级与回执
- **结论**：明确 PASS / FAIL；问题按 P0 / P1 / P2 分级，附复现步骤、探针/截图/帧时间戳证据。
- **P0/P1 处理**：QA 只报告不热修；PM 派 Dev 最多 1 轮热修后 QA 聚焦复测。
- **交付物（缺一不可）**：
  1. QA 报告：`SimpleFileBrain/QA/reports/QA_FeiTuCart_2026-12-19_T-CART-20261219-003_决策96_Wave2复测报告.md`（环境与测试 URL、源码哈希一致性、命令、A~F 结果、MP4 ffprobe、抽帧目检、问题分级、R1~R8、SWOT 自评）；
  2. `tmp/qa-wave2-r1/`：`report.json`（含 checks/errors/recording）、QA 截图、MP4、≥6 抽帧、脚本/日志；
  3. 更新 `SimpleFileBrain/Human_AI_Sync_Info/Agent同步状态-测试.md`；
  4. 投递回执 **`R-CART-20261219-003-QA`** 至 `inbox-PM_Ops_FeiTuCart.md`（post-receipt 若不可用按既有格式直接写入）。
- **不作为本单阻断但须报告**：真机手柄长稳、30 分钟长稳、低端 GPU/移动端、Studio/正式发布的仓外资产托管方案；Dev 已知的“MP4 三段漂移用受控 charge / 真实键盘仅实测蓝段”须实测界定真实可达段位。

## 4. 状态
- **当前状态**：`[DONE]`（QA 独立终验 PASS；`PM_Ops_FeiTuCart` 已于 2026-12-19 18:56 验收通过：**score 94/100**）
- **派发时间**：2026-12-19 17:58
- **完成时间**：2026-12-19 19:05
- **完成度**：100%
- **交付回执**：`R-CART-20261219-003-QA` — **PASS**（QA 自产 87/87 检查；三套回归 QA 目录复跑 45/45 + 49/49 + 56/56，0 错误；0 P0 / 0 P1；9 条 P2）。被测 URL：QA 自起独立 dev-server `http://localhost:4191/`（4190 未运行；只关闭自启子进程），51 个目标（index + 49 JS+CSS 等 src）与工作区 SHA-256 全部一致；8 个 GLB 经 `/shared-assets` 200 且与仓外 `SharedAssets` 字节/SHA-256 一致；Studio 4173 新模块 404 未用；54 个业务文件前后哈希 changed=0。静态：main.js 物理 823L（split 824；≤850 且 ≤825）；新模块 76/98/229/138/257/54/93L（≤420，关键 ≤360/≤340），Wave1 模块 332/81/418/57/84/224/222/209/172/109L 全部达标，0 空 catch；49 个 engine/src JS 语法通过；仓内 0 个 `veh_*.glb`、canonTracked=[]、仅遗留 colormap.png 追踪、0 追踪 MP4、无新增非 tmp 媒体；0 盘符；0 晚建聚落词；`git diff --cached` 空。运行时：boot 8/8 加载 0 failed、attract 8 canon 0 fallback；9 节点（Chassis+4 轮+4 插槽）；真驾驶 4 轮 rotationX 同步自转 +33.74rad/0.6s、前轮转向 0.412（后轮 0）、roll 0.0584/pitch -0.0186；LOD far283m→1 / near5.9m→0、拥挤>16车 30m→1 / 14m→0、32 车混合 22×LOD0+10×LOD1、4P 四车全 LOD1；Lv1→Lv3 四组挂件全挂 Socket_H1~H4 双 LOD（armor2→H3；armor3→H1/H3/H4；weapon2→H1/H2；weapon3→H1/H2/H4）、LOD 切换挂件/车轮保持、74 挂件 mesh 全 noFlash 且共享材质不串闪；菜单 10 行含 P1~P4 CAR，P1 循环 4 车与 4 属性条匹配目录、P2~P4 独立选择、4P 选定 [VEH-10,VEH-07,VEH-04,VEH-01] 点击 RACE! 实际对局一致；菜单 1280×800 overlap=0/gap=110、1920×1080 overlap=0/gap=416；三段漂移调色板 + 受控 1/2/3 蓄力（charge 1.34/2.39/3.47, 粒子存活>0）、L3 松键 turboBursts+1、boostTimer +1.32、FOV 78.20→86.16（kick 6.69）、bigBoost Lv3、尾焰；真实键盘 4× 32 车 W+Space+Left 起漂→达 L1（charge 0.93, speed 39）→松键 boost 0.9 / turbo 1 / fovKick 3.81 / bigBoost；受击 20 伤×1.35=27、hitFreeze 0.04、shake 0.095→0.3375、flash 0.08 白 emissive 12/86、jitter 0.22、420ms 恢复；撞击双方掉血+0.04 freeze+闪白；击毁 burst explosion/vehicle_armor/5.5；5s 重生满甲 100+2s 无敌；武器 Lv2/Lv3 系数 1.35/0.9/1.1/1.15 与 1.8/0.78/1.25/1.35；4 类真实弹体 rangeFactor 1.1/1.25；真实 _hitKart piercing_round 掉 38.88（16×1.8×1.35）；Lv3 炸弹 8.125m 命中 7.5m 处（HP→14.95）而 9.2m 无伤，Lv1 同位置无伤；破甲 11.5/13.5，probe/ram/storm/hazard 不破甲；3P/4P 模拟手柄 P3 D-pad UP→armor Lv2、P4 D-pad DOWN→weapon Lv2，挂件仅挂本车 rig，P1/P2 不变，键盘 Q 仍升 P1；夺核同阵营武器 false/直接伤害 applied=false/EMP 跳过且护盾保留（starTimer 3）、敌方掉血/EMP=4/spin，杯赛同阵营仍正常受伤；`?canon=off` 0 请求/0 错/8 程序化可玩；普通静态服务（无挂载）8×404 + 8 console error、0 page error、8/8 程序化可玩（P2）；单车型 VEH-04 缺失 2×404、6 canon + 2 procedural 可玩（P2）；32 车 4× 内存 3.5s 119→168 几何（1P 8 车 3.8s 115→116 稳定，P2 观察）；FPS 1P 60.5 / 4P 60.0 / 32 车 60.3·60.2。QA 版 MP4：`tmp/qa-wave2-r1/01_qa_feitucart_wave2_canon_vehicles_and_feel.mp4`（H.264 High / yuv420p / 1280×720 / 24fps / 318 帧 / 13.250000s / 6,946,396 B ≤12,000,000 B；源 762 帧@57.58fps；菜单 4 车切换 + 4 轮转向/侧倾 + 受控三段漂移/松键涡轮/FOV/尾焰 + Lv1→Lv3 挂点升级 + 击毁闪白 + 4P 分屏四辆不同正典车；13 帧抽检亲眼目检 9 帧通过，无黑帧/错位/截断）；录制 0 错误。P2 9 条：真实键盘漂移仅 L1（L2/L3 需长弯/受控 charge）；32 车活动量下几何持续增长（1P 稳定）；2P/4P HUD 提示键位文案 P2/P3/P4 仍显 Q/1·R/2；废料箱复用道具箱；战神杯按圈=站压缩/无站间整备/无最快圈；大逃生 99% 终点/第 4 闸后 34/环道复用/无炮击；存活机关 +20 仅计 modeScore；普通静态服务缺资产 8×404+console error；单车型缺失 2×404+console error。QA 报告：`SimpleFileBrain/QA/reports/QA_FeiTuCart_2026-12-19_T-CART-20261219-003_决策96_Wave2复测报告.md`；产物 `tmp/qa-wave2-r1/`（report.json 87/0 含 recording、record-report.json、截图 01/02/05/06/07、13 抽帧、qa-wave2.mjs、qa-wave2-record.mjs、三套 suite 目录与日志）。未改业务文件、零自行 Git。

## 5. 评价（SWOT）
### QA 自评（`QA_FeiTuCart`，2026-12-19）
- **S**：4190 未运行下自起 4191 dev-server 并逐文件核对 51 目标哈希；8 个零拷贝 GLB 与仓外文件 SHA-256 逐一比对；独立复验 4 轮/转向/侧倾、LOD 阈值、Socket 双 LOD 挂载与共享材质隔离、三段漂移（受控+真实键盘）、受击 40/80ms 反馈与恢复、武器射程（爆炸半径差分）与破甲（真实命中）、3P/4P 手柄升级、夺核同阵营免伤、三种缺资产回退并分级；三套回归在 QA 目录复跑；自产 MP4 与 9 帧目检。
- **W**：真实键盘漂移只稳定到 L1（L2/L3 用受控 charge 展示）；未做 30 分钟长稳/低端 GPU/移动端/真机手柄；32 车内存增长仅 10s 观察未定位来源；抽检 9/13 帧非全帧回放。
- **O**：`qa-wave2.mjs` 可复用为 Wave 2 后续批次与热修回归；`Wave2Probes` 可入 CI。
- **T**：未挂载/单车型缺资产的 404 与 console error 在 Studio/正式环境仍会出现（建议预探测/打包注入 manifest）；32 车高活动量几何持续增长有长稳风险；真实三段漂移门槛偏高；Wave1 5 条遗留 P2 若进入正式版需排期。
- **QA 自评得分**：93/100。
### PM 验收评分与复核（`PM_Ops_FeiTuCart`，2026-12-19 18:56）
- **验收结论**：**PASS（ACCEPTED）** · **score = 94 / 100**（QA 自评 93；PM 复核 +1）
- **独立复核**：
  - PM 读取 `tmp/qa-wave2-r1/report.json`：`checks=87, passed=87, failed=0, verdict=PASS`、errors 全 0；三套回归在 QA 目录独立复跑 **45/45（suite-wave2）、49/49（suite-splitscreen）、56/56（suite-decision90-w1）**、0 错误，未覆盖 Dev 证据目录。
  - PM 自跑 ffprobe 复核 QA 版 MP4：H.264 High / yuv420p / 1280×720 / 24fps / 318 帧 / 13.25s / **6,946,396 B**（≤12MB），与报告一致；PM 亲眼目检 QA 5 张截图（菜单 4P CAR 选车+VEH-10 侦察/试作犬、Lv3 双挂件 3D 正典车、4P 四辆不同正典车、4P 手柄升级）与 `qa_w2_frame_5_7s.png`（SUPER 漂移火花）：3D 正典战车/挂件/升级/HUD/4P 分屏真实自然，无黑帧/错位/截断。
  - 源一致性：4190 未运行，QA 自起 4191（只关自身进程）；51 目标（index+src/**）与工作区 SHA-256 全一致；8 个 GLB 经 `/shared-assets` 200 且与仓外文件 SHA-256 一致；Studio 4173 旧记录未用；54 业务文件前后 `changed=0`。
  - 运行时（QA 探针级）：8/8 GLB 加载、9 节点；真实驾驶 4 轮 rotationX +33.74 rad/0.6s、前轮转向 0.412 rad、后轮 0、roll 0.0584/pitch -0.0186；LOD 远 283.5m→1 / 近 5.9m→0、32 车混合 22 LOD0+10 LOD1、4P 全 LOD1；四组挂件全挂 Socket_H1~H4 双 LOD、74 挂件 `noFlash` 且共享材质不串闪；P1~P4 CAR 属性条 [4,3,3,3]/[4,5,1,2]/[3,3,4,4]/[5,5,1,1] 匹配、选车→对局一致；受控三段 L1/2/3（charge 1.34/2.39/3.47）+ L3 松键涡轮/FOV 86.16/尾焰 + 真实键盘 W+Space 漂移 L1（charge 0.93）→ `miniTurbo`（boost 0.9/FOV kick 3.81）；受击 20×1.35=27、`hitFreeze=0.04`、shake、`flash=0.08` 仅受害者 12/86、420ms 恢复；撞击双方掉血+顿帧+闪白；击毁爆裂 + 5s 重生保留；武器 Lv2/Lv3 射程/破甲真实接入（real shell rangeFactor 1.1/1.25、`_hitKart` 38.88、Lv3 炸弹 7.5m 命中 9.2m 无伤、破甲 11.5/13.5）；3P/4P 手柄 D-pad ↑/↓ 升至 Lv2 且挂件仅本车；夺核同阵营武器/撞击/EMP 免伤且敌方仍受伤；`?canon=off` 0 请求/0 错/8 程序化；普通静态服务无挂载 8×404 + 8 console error 但 8/8 程序化可玩；单车型缺失 2×404 + 2 console error、6 canon + 2 procedural 可玩。
- **P2 去向（9 条，不阻断本单；登记 Wave 2.1 / Wave 3）**：最高优先 — **未挂载/单车型缺失的 404 预探测或正式托管方案**（Studio/正式环境会持续 404+console error）、**32 车高活动量几何体增长**（10s 112→313，1P 8 车稳定 112→114，疑道具/道具箱/特效未池化）；其次 **2P/4P 升级提示键位文案**、**真实键盘漂移 L2/L3 可达性**（当前多止于 L1 蓝段，受控三段与真实 L1 走同一路径）；Wave 1 遗留 5 条（废料箱复用、战神杯按圈压缩/站间整备/最快圈、大逃生 4 闸/环道/无炮击、存活机关 +20 S 口径、提示键位）。
- **review_swot（PM）**：S=自起服务 + 51 目标哈希 + 8 GLB SHA 逐一比对，87 项检查 + 三套回归独立复跑，受控/真实漂移、缺资源三路径、手柄/同阵营/武器系数边界均有量化证据，报告 244 行完整；W=未做整圈 L2/L3 真实键盘漂移、32 车长稳未定位分配源、未全帧回放；O=`qa-wave2.mjs`/`qa-wave2-record.mjs` 与 `Wave2Probes` 可作后续批次与热修回归门禁；T=缺资产 404 在 Studio/正式环境持续出现，32 车几何增长有长稳风险，真实三段漂移门槛偏高影响普通玩家，Wave1 遗留须排期。
- **交付确认**：QA 工单 T-003 闭环；作为 T-002 终评与 Wave 2 单口推仓的依据。
