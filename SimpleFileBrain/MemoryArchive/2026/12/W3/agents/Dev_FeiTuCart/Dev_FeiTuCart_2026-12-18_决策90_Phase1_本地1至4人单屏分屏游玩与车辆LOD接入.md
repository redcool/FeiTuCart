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
- **当前状态**：`[DISPATCHED]`
- **派发时间**：2026-12-18 10:08
- **完成时间**：（待填）
- **完成度**：0%

## 5. 评价（SWOT）
（待 `Dev_FeiTuCart` 完工自评与 `PM_Ops_FeiTuCart` 独立复测评分后填写）
