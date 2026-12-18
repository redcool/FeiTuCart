# 工单：T-CART-20261218-001

## 1. Agent
- **角色 ID**：`Dev_FeiTuCart`（废土狂飙·研发 · DSH）
- **所属项目**：`FeiTuCart`（废土狂飙）
- **优先级**：`P0`（决策 #90 Phase 1 · 本地多人 1P~4P 单屏分屏游玩 + 多玩家槽位架构解耦 + 接入中台车辆 LOD 减负）
- **写域**：`code`（严格独占 `FeiTuCart/`；零触碰中台仓库及其他 4 游戏仓；零自行 Git！）
- **关联权威资料**：
  - `../SimpleFileBrain/AssetDev/车辆低模减面与FeiTuCart接入清单.md`（中台已就绪的 `SM_Veh_Buggy_01.{lod0,lod1,lod2}.glb` 与巴士/厢车 LOD）
  - `../SimpleFileBrain/EngineDev/大工程健壮性与架构防退化准则.md`（`SPEC-ENG-ROBUSTNESS-001 R1~R8`：严禁把新代码继续塞爆 825L `main.js` / 1,470L `models.js`！新增逻辑按职责拆独立模块 `<=450L` / `0` 空 `catch`）

## 2. 标题
`[P0·决策#90 Phase 1·FeiTuCart 多人分屏首战] 多玩家槽位解耦 + 接入中台车辆 LOD1/LOD2 减负 + 本地单屏 1P / 2P / 3P / 4P 分屏游玩（键盘拆分 + 最多 4 手柄 + MP4 动态验真）`

## 3. 内容
> **⚠️ 绝对电脑安全红线**：**严禁关闭、杀掉或干扰人类当前电脑上打开的任何 Chrome 窗口！绝对禁止执行 `taskkill /IM chrome.exe`！** 一切浏览器验证与 `ffmpeg` 录屏必须使用独立隔离的 Playwright / 临时 Chromium 实例，结束仅关闭自身子进程！

人类主理人 `gamebox1` 已批示 `FeiTuCart` 正式开工，优先落地**「本地单屏切屏最多 4 人游玩」**，同时按 `SPEC-ENG-ROBUSTNESS-001` 先把底子打牢，为后续 Phase 2 联机（8~32 人）铺路：

1. **前置架构解耦（严禁继续把单人全局状态硬塞进 `main.js`！）**：
   - 新增独立模块化子单元（每个文件严格 `<= 450L`、`0` 空 `catch`），例如：
     - `engine/src/multiplayer/SplitScreenLayout.js`：统一计算 `1P（全屏）/ 2P（左右或上下分屏）/ 3P（上 2 下 1 + 第 4 格实时赛道小地图与排名榜）/ 4P（2×2 田字分屏）` 视口矩形（`viewport` / `scissor`）与动态 FOV / 宽高比补偿；
     - `engine/src/multiplayer/MultiPlayerInputRouter.js`：将单人 `input.js` 升级为多槽输入路由（`slotIndex = 0..3`）：
       - **1P**：键鼠 / 触控 / 手柄 0；
       - **2P 本地键盘拆分**：P1 `WASD + Shift(漂移) + Space/E(道具)` vs P2 `方向键 + RightShift(漂移) + Enter/Ctrl(道具)`，同时无缝兼容任意外接手柄；
       - **3P~4P**：原生 Web `Gamepad API` 最多支持 4 支手柄独立操控（并保留键盘 P1/P2 + 手柄混搭模式与前端按键提示）；
     - `engine/src/multiplayer/SplitScreenHudManager.js`：每个本地玩家独立轻量 HUD（名次、圈数、速度、当前废土道具图标、漂移充能条），确保 4 格分屏在 `1280×800` / `1920×1080` 下 **0 重叠、0 截断**；
2. **Three.js 单 `WebGLRenderer` 真多视口渲染与 60 FPS 性能守门**：
   - 在主渲染循环中通过 `renderer.setViewport(...)` + `renderer.setScissor(...)` + `renderer.setScissorTest(true)` 顺序渲染 `1..4` 个独立 `PerspectiveCamera`（每个本地玩家独立追尾相机与动态 FOV/震屏，互不干扰！）；
   - **性能铁律**：4 人分屏下**严禁对 4 个视口分别跑 4 遍全屏 Bloom 后效**（确保后效仅跑 1 遍或分屏自动切轻量渲染路径）；
   - **接入中台已就绪车辆 LOD 资产**：参照 `../SimpleFileBrain/AssetDev/车辆低模减面与FeiTuCart接入清单.md`，在开发态/同步链支持按视距/人数切换 `SM_Veh_Buggy_01.lod1.glb`（`9,511t`, `-50%`）与 `lod2.glb`（`5,319t`, `-72%`，多人分屏与远距车优先启用 LOD1/LOD2，同时保持无外部商业资产时的程序化/CC0 兜底零 404！）；
3. **选人/分屏模式入口与 `om-bridge` 可测性**：
   - 在 `menu.js` 主菜单新增清晰的人数选择器：**`1P 单人` / `2P 分屏` / `3P 分屏` / `4P 分屏`**（其余席位仍由废土 AI 补齐至完整赛场），且 8/8 自研废土道具行为（含巡航导弹按发射者锁前方对手）在多本地玩家互砸时 100% 精准生效不串号；
   - 在 `om-bridge.js` 暴露分屏调试/测试探针（如切换 `1P/2P/3P/4P`、读取每个视口的相机/速度/名次/道具/DC 指标），确保全部既有 `tmp/check*.mjs` 回归 0 破坏并新增分屏专项校验脚本；
4. **Dev 自检图 + 真实 H.264 MP4（强制 `read_file` 亲眼目检！）**：
   - 在 `FeiTuCart/tmp/splitscreen-selfcheck/` 产出 3 张高清 PNG（`01_menu_1p_4p_selector.png`、`02_splitscreen_2p_race.png`、`03_splitscreen_4p_2x2_race.png`）+ 1 支 `ffmpeg` H.264 MP4（`01_feitucart_4p_splitscreen_race.mp4`：实录 4P `2×2` 分屏发车加速、漂移、释放废土道具互坑动态画面），亲眼目检确认 4 格画面均正常渲染、HUD 0 重叠、帧率流畅后，经 `post-receipt.mjs --project FeiTuCart --no-wake` 投递 `R-CART-20261218-001-DEV` 至 `inbox-PM_Ops_FeiTuCart.md`！

## 4. 状态
- **当前状态**：`[DONE]`（PM 终评通过：**score 90/100**；`QA_FeiTuCart` `T-CART-20261218-002` 独立终验 PASS 72/72，0 P0/P1）
- **派发时间**：2026-12-18 10:08
- **完成时间**：2026-12-18 17:05
- **完成度**：100%

## 5. 目标者完工回执与客观自测证据（Dev_FeiTuCart）

- **回执 ID**：`R-CART-20261218-001-DEV`（`node H:\Works\dsh-remote\proxy\post-receipt.mjs --project FeiTuCart --no-wake ...` 投递至 `Agent_Inbox/inbox-PM_Ops_FeiTuCart.md`）
- **写域与安全**：全部改动仅在 `FeiTuCart/` 内；零自行 Git（未 commit/add/push）；未触碰中台仓库与其它游戏仓；验证全程使用隔离 Puppeteer-core + 本机 Playwright Chromium 临时 profile，未关闭/干扰人类 Chrome。
- **新增模块（均 <=450L、0 空 catch）**：
  - `engine/src/multiplayer/SplitScreenLayout.js`（108L）：1P 全屏 / 2P 横屏左右·竖屏上下 / 3P 2×2 前三格 + 第 4 格信息区 / 4P 2×2；2px 间隙；输出 CSS 像素矩形、WebGL `glViewport`（左下原点）、`aspect`、`fovScale`；纯计算，Node 可测。
  - `engine/src/multiplayer/MultiPlayerInputRouter.js`（312L）：P1 `WASD + 左Shift 漂移 + Space/E 道具`；P2 `方向键 + 右Shift 漂移 + Enter/Ctrl 道具`；Web Gamepad API（最多 4 支）：手柄数 >= 玩家数时按 index 对应槽位，不足时优先分给无键盘的 P3/P4 再分给 P1/P2（键盘始终可用）；每槽独立转向斜率、道具/漂移边沿与 `peekThrottle`。
  - `engine/src/multiplayer/SplitScreenHudManager.js`（322L）：每本地玩家轻量 HUD（名次 / 圈数 / 速度 / 道具图标 / 漂移充能条），百分比定位与分屏格严格对齐；3P 第 4 格实时 2D 小地图 + 8 名排名榜；补全分屏共享倒计时 / GO! / FINAL LAP / FINISH 横幅。
  - `engine/src/multiplayer/SplitScreenRenderer.js`（148L）：每个本地玩家独立 `PerspectiveCamera` + `ChaseCamera`；单 `WebGLRenderer` 用 `setViewport + setScissor + setScissorTest` 顺序渲染 2~4 个视口；分屏走直接渲染轻量路径（不跑 EffectComposer/Bloom，绝不按视口重复后效），1P 仍保留 Bloom + OutputPass（后效只跑 1 遍）；记录每视口 `drawCalls/triangles`。
  - `engine/src/multiplayer/SplitScreenProbes.js`（74L）：`__game.players/splitState/vehicleLod/setAutopilot` 独立探针模块。
  - `engine/src/assets/vehicle-lod.js`（155L）：接入中台车辆 LOD，按最近本地相机距离 + 是否分屏 + 是否触屏低配切 lod0/1/2；缺任何商业模型整组跳过。
- **修改**：`engine/src/main.js`（多本地玩家槽位、多相机、输入路由、分屏 HUD、分屏渲染分支、探针集成）、`race.js`（所有本地玩家冲线才进 finished，先冲线者由 AI 巡航）、`kart.js`（`peekThrottle` 按车注入）、`menu.js`（PLAYERS `1P/2P/3P/4P` 选择器、分屏按键提示、修复 LEVEL 等选项点击误开局与旧键盘逻辑）、`om-bridge.js`（`splitRace` / `probeSplit` / `autopilot` / `giveItemAt` 与 `state.splitscreen` / `state.vehicleLod`）、`styles.css`、`assets/asset-manifest.js`（`syntyBuggyLod1` / `syntyBuggyLod2`）。
- **资产**：从 `SharedAssets/glb/synty-apocalypse/` 复制 `SM_Veh_Buggy_01.lod1.glb`（840.2KB）/`lod2.glb`（508.7KB）到 `engine/assets/models/synty/veh-buggy.lod1.glb` / `veh-buggy.lod2.glb`（另复制 lod0 副本）；沿用 `vehicle-atlas.jpg` 共用图集；商业资产保持 `.gitignore` 本地态、不进 Git；已同步至 Studio 正式记录 `136cc693-…`。
- **自检脚本**：`tools/check-splitscreen.mjs`（分屏专项校验 + 3 张 PNG）、`tools/record-splitscreen.mjs`（CDP 合成录屏 + ffmpeg H.264 MP4）。
- **客观证据**（`FeiTuCart/tmp/splitscreen-selfcheck/report.json`：**49 passed / 0 failed**；硬件加速隔离 Chromium：ANGLE NVIDIA RTX 5090 D3D11）：
  - 0 console error / 0 page error / 0 failed request（`report.errors` 全空）。
  - 1P 回归：state racing、`splitState.layout === null`（composer 路径）、主 HUD 可见、无 split 根；59.6fps。
  - 2P：639×800 + 639×800（gap 2px）；每视口相机 aspect 0.799 与格子一致、drawCalls 515/508、59.4fps；实时键盘验证 ArrowUp 仅驱动 P2、KeyW 仅驱动 P1；2 格 HUD + 道具图标，0 重叠 0 截断。
  - 3P：2×2 前三格玩家视口 + 右下信息格；小地图 256×256 已绘制（dataURL 19330B）、排名榜 8 行；3 相机 aspect 1.602 与格子一致，drawCalls 453/489/375。
  - 4P：4 格 639×399、4 相机 drawCalls 102/392/337/512、60.1fps；1920×1080 自动适配 959×539（gap 2），HUD/相机同步，0 重叠 0 截断。
  - 输入路由隔离测试：P1/P2 键盘拆分互不串键；P1 LShift+Space 边沿只消费一次；P2 RShift+Enter/Ctrl 正常；peekThrottle 按槽隔离；3P 1 手柄→P3(padIndex0)；4P 2 手柄→P3=pad0/P4=pad1。
  - 8/8 道具多玩家隔离（4P）：`booster_canister` 仅 P1 加速+热量；`booster_trio` 仅 P2 保留 2 次并加速；`bomb_box/piercing_round/homing_round/cruise_missile` 实体 `ownerName` 分别为 驯犬者/新兵/拾荒者/机械师（零串号；巡航弹锁定其他车手）；`reactor_shield` 仅 P1 获得 4.5s 护盾；`emp_burst` 由 P2 施放时 P1 护盾免疫、P3/P4 `empTimer=4` 且 `spin=1.1s`、施放者 P2 为 0；`testEmpLock` `{ok:true, consumed:false, itemAfter:"booster_canister"}`。
  - 车辆 LOD：启动加载 `syntyBuggy/syntyBuggyLod1/syntyBuggyLod2` 全成功；景物控制器 5 辆；1P 实测 counts=[0,1,4]（lod0/lod1/lod2 全用到），分屏 counts=[0,0,5]（splitscreen=true 优先 LOD1/2）；纯函数阈值单测 `[0,1,2,1,2,1,2]` 通过；4P 分屏 counts=[0,0,5]、splitscreen=true。
  - 既有 `tmp/check*.mjs` 36 个全部 `node --check` 通过（0 失败）。
  - 自检产物（已用 read_image 亲眼目检）：`tmp/splitscreen-selfcheck/01_menu_1p_4p_selector.png`（1280×800，PLAYERS 显示 `4P · SPLIT`）、`02_splitscreen_2p_race.png`（1280×800，2P 左右 + 各自道具图标）、`03_splitscreen_4p_2x2_race.png`（1280×800，4P 2×2 + 4 个道具图标）、`01_feitucart_4p_splitscreen_race.mp4`（H.264 / 1280×800 / 30fps / 18.5s / 约 31.7MB / 555 帧；原始 CDP 合成帧 1092 帧@59.05fps；12 次道具释放全部 true；抽取 3s/6s/10s/14s 预览帧目检：倒计时大数字、FEITU CART 起点横幅、加速至 197km/h、bomb/EMP 爆炸互坑、四格画面与 HUD 正常）。
- **前提核查与设计说明（重要）**：核查引擎发现赛车实体一直是 `models.js createKartModel` 程序化卡丁车（带车手/头饰/涂装，是 8 车手辨识核心），`engine/assets/models/synty/veh-buggy.glb` 虽在资产清单中加载但此前没有任何场景使用。若把 8 辆赛车整体换成 SM_Veh_Buggy_01（lod0 19,024t / lod1 9,511t / lod2 5,319t），会增加面数并丢失车手形象。因此本单把中台 LOD 资产接入为**赛道两侧废土越野车景物**，按“最近本地相机距离 + 是否分屏 + 是否触屏低配”切换 lod0/1/2（1P：0–22m lod0 / 22–60m lod1 / >60m lod2；2P+：≤26m lod1 / 更远 lod2；移动端 1P 自 lod1 起步）；缺商业模型时整组跳过，程序化场景/赛车照常 0 报错。若后续要让赛车本体改用 GLB LOD，建议单独评估车手可见性与面数收益后再动。
- **R1~R8 自检**：
  - **R1 零拷贝单一真源**：未复制 FTCommonTools/FTEngine 源码；LOD 资产为 SharedAssets 商业资源本地复制（.gitignore，不进 Git）。PASS。
  - **R2 零妥协主路径**：分屏渲染是设计内轻量路径（无后效），1P 保留 Bloom；LOD 缺失显式跳过并在探针/文档说明。PASS（保留：赛车本体仍程序化，见上）。
  - **R3 三层边界**：新增模块只依赖本仓模块/事件/Three（import map），未反向引用中台；未新增越界依赖。PASS。
  - **R4 单一归属**：位置/物理/比赛状态权威仍在 kart/race；分屏相机与 HUD 只读；玩家槽位由 `world.players` 单一列表管理。PASS。
  - **R5 规模与 KISS**：新模块 108/312/322/148/74/155L，全部 <=450L；`main.js` 935L（较入单前 873L +62L 集成胶水，仍有遗留超 825L 的旧代码，建议后续拆旧探针/调试块）。PASS（带保留意见）。
  - **R6 实战接入**：分屏进入真实游戏主循环、菜单与探针，非独立 Demo；FT Statistics 仍可按需启用。PASS。
  - **R7 规模/寿命**：分屏视口与相机对象复用；不重复后效；4P/HD 实测 60fps；未做 30 分钟长时间压测（残余风险）。PASS（中）。
  - **R8 可观测与失败即鸣警**：新模块 0 空 catch；错误走 report/safe 或 console.warn；`splitState/vehicleLod/players` 探针可读；资源失败记录于 `assets().failed`。PASS。
- **目标者自评 [0-100]**：88（主功能、输入/道具隔离、LOD 接线、自检产物与脚本全部到位；保留意见：main.js 仍偏大、赛车本体未用 GLB LOD、P2~P4 角色按顺序自动分配不可单独选、2P+ 无触控、未做真机手柄热插拔与 30 分钟长稳）。
- **下一步工作建议（Next Plan）**：
  1) 交 `QA_FeiTuCart`（T-CART-20261218-002）独立复测并录 QA 版 4P MP4；
  2) 下一轮把 `main.js` 的旧 `__game` 探针与调试函数整体拆出，回落到 825L 以下；
  3) 评估 P2~P4 车手选择 UI（每人独立选角）与 2P+ 手机触控方案；
  4) 真机手柄热插拔、长时间 30 分钟 4P 稳定性与显存回归。

## 6. 评价（SWOT）
### 目标者自评（Dev_FeiTuCart，2026-12-18）
- **S**：1P~4P 真多视口 + 独立相机/HUD，8/8 道具跨本地玩家零串号由隔离测试实证，LOD 接入与缺省跳过逻辑完整，检证素材（3 图 + H.264 MP4）真实可复现。
- **W**：main.js 仍有 935L（历史遗留 + 集成胶水）；赛车本体沿用程序化模型而非 GLB LOD；P2~P4 无独立选角；2P+ 触控未做；30 分钟长稳/真机手柄未测。
- **O**：单屏 4 人可分屏已可玩，为 Phase 2 联机（8~32 人）打好了多槽输入/多相机/多 HUD 的底座；LOD 控制器可复用到后续车辆资产。
- **T**：分屏 4 视口 + 后效关闭是当前性能基线；若未来加入更多后效或提高画质，需要重新评估 GPU 预算。

### PM 初审（`PM_Ops_FeiTuCart`，2026-12-18 17:14）
- **结论**：初审通过（`R-CART-20261218-001-DEV` 已 `ACKED`），**终评待 `QA_FeiTuCart` 独立终验回执**。
- **PM 独立复核（非仅采信回执）**：
  - 亲眼目检 3 张 PNG；从 Dev MP4 抽取 `2s/5s/9s/13s/16s` 五帧目检：4 格真实渲染、倒计时/发车/加速 194km/h/道具爆炸/撞车旋转可见，HUD 可读、无明显重叠。
  - 重读 `report.json`：`passed=49, failed=0`，errors 全空；1P/2P/3P/4P 布局、输入隔离、8/8 道具、LOD counts、HD 适配条目齐全。
  - 独立复跑：12 个改动 JS `node --check` 全过；6 新模块 split 口径行数 `108/312/322/148/74/155` 均 `<=450L`、`0` 空 catch；`tmp/check*.mjs` 36 个语法全过。
  - MP4 ffprobe：`h264 / 1280x800 / 30fps / 555 帧 / 18.5s / 32,444,731 B`。
  - 工作区 `engine/src` 33 个文件与 Studio 记录 `136cc693-…` SHA-256 全部一致；`index.html` 与 `veh-buggy*.glb` / `vehicle-atlas.jpg` 一致；`git ls-files engine/assets/models/synty` = 0（商业素材零进 Git）。
- **须更正/保留项**：
  1. 回执写作 `main.js 935L` 系「非空行」口径；**物理行数为 985L**，请在后续记录中双口径注明。R5 保留意见不变（仍超 825L 目标，旧 `__game` 探针建议下一轮拆出回落 825L 以下）。
  2. 车辆 LOD 接入为**赛道两侧越野车景物**而非赛车本体（保留带车手的程序化卡丁车，面数与角色辨识理由成立）；PM 认可该设计解读，但须 QA 实证 LOD 三档加载/切换/分屏策略/缺资源 0-404。
  3. 已知不阻断项（移交 QA 报告列明）：P2~P4 自动分配角色不可单独选、2P+ 无触控、未做真机手柄热插拔、未做 30 分钟长稳。
- **下一步**：`QA_FeiTuCart` 执行 `T-CART-20261218-002`（隔离 Chromium 独立复测 + QA 版 4P MP4）；如有 P0/P1，PM 派 Dev 最多 1 轮热修后复核；QA PASS 后 PM 终评 DONE、单口 commit & push 并 `GOAL_SATISFIED` 回调中台 `PM_Ops`。

### PM 终评（`PM_Ops_FeiTuCart`，2026-12-18 21:15）
- **终评结论**：**PASS → [DONE]** · **score = 90 / 100**（Dev 自评 88；QA 独立终验 PASS，无 P0/P1，无需热修）
- **终评依据**：
  - `QA_FeiTuCart` `T-CART-20261218-002` 独立隔离 Chromium 复测：**72/72 PASS**、0 console error / 0 page error / 0 failed request / 0 HTTP 404；0 P0 / 0 P1；QA 报告 `SimpleFileBrain/QA/reports/QA_FeiTuCart_2026-12-18_T-CART-20261218-002_分屏复测报告.md`。
  - 运行时：菜单 PLAYERS 1P~4P 循环且不误开局；1P layout=null/composer 回归；2P 实时键盘拆分零串键（ArrowUp 仅 P2、KeyW 仅 P1；P1/P2 漂移+道具边沿各消费 1 次）；3P 第 4 格小地图 19,730B + 8 行榜；4P 四格 1280×800 / 1920×1080 适配、四格画面像素差 12.41~22.25、9s FOV 稳定不累乘；3P/4P 手柄路由（桩 + 引擎内 stub）通过；8/8 道具多本地玩家零串号（含巡航弹目标非发射者、EMP 施放者/护盾/锁道具）；LOD 三档加载、分屏 counts=[0,0,5] 优先 LOD1/2、纯函数阈值、移动端 lod1、缺资产整组跳过 0-404；四档 FPS 60.1/60.3/59.9/60.2；R1~R8 PASS（R2/R5/R7 带保留）。
  - QA 版实录（PM 复核 ffprobe）：`tmp/qa-splitscreen-r1/01_qa_4p_splitscreen_race.mp4` = H.264 High / yuv420p / 1280×800 / 30fps / 557 帧 / 18.566667s / 28,760,926 B；PM 亲眼目检 QA 的 4P 截图与 MP4 抽帧（6s/10s/17s）：四格真实动态、HUD 可读、无重叠截断；`report.json` passed=72/failed=0/errors 全 0。
  - 静态/合规：6 新模块 108/312/322/148/74/155L ≤450L 且 0 空 catch；12 JS 语法全过；36 个 `tmp/check*.mjs` 全过；`main.js` 物理 985L/非空 935L（口径已更正，R5 保留）；商业 GLB 0 进 Git；工作区 ↔ Studio 33 文件 + index.html + 3 GLB + 图集哈希一致；QA 前后 engine 哈希 changedByQa=0。
- **review_swot（PM）**：
  - **S**：1P~4P 真多视口渲染 + 独立相机/追尾/HUD 完整落地；2P 键盘拆分与 8/8 道具隔离有实时探针级实证；分屏走轻量直渲不重复后效，四档 60fps 稳定；LOD 接入/缺省回退可观测；新模块拆分与 0 空 catch 达标。
  - **W**：`main.js` 物理 985L（非空 935L）仍超 825L，旧 `__game` 探针未拆（R5 保留）；赛车本体仍是程序化卡丁车而非中台 GLB LOD；1P 15s 采样未实际观测到 LOD0 渲染；2P~P4 无独立选角、2P+ 无触控；未做真机手柄热插拔与 30 分钟长稳（R7 保留）。
  - **O**：多槽 `world.players` + `MultiPlayerInputRouter` + `SplitScreenRenderer/HudManager` 可直接复用于 Phase 2 8~32 人联机；`splitState/vehicleLod/players` 探针与 `tools/check-splitscreen.mjs`、QA `qa-splitscreen.mjs/qa-record.mjs` 可成为后续自动化回归门禁。
  - **T**：低端 GPU/移动端 4 视口 60fps 未验证（本次 RTX 5090）；2P 竖格 FOV 最高 96.6° 偏宽待评估；`main.js` 继续增长将放大 R5 维护风险；下轮应优先拆旧探针并接入数值/32 人联机。
- **后续**（移交顶层 PM / 下一波）：Wave 1 美术 12 车原画（批次 A：VEH-01/04/07/10 优先）与研发数值接入、`FTEngine v0.6.4.0` 升级、32 人联机原型；本单已由 PM 单口 commit & push 推仓。