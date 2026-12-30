<!-- ft-ticket-id: T-CART-20261218-002 -->
# 工单：T-CART-20261218-002

## 1. Agent
- **角色 ID**：`QA_FeiTuCart`（废土狂飙·测试 · DSH）
- **所属项目**：`FeiTuCart`（废土狂飙）
- **优先级**：`P0`（决策 #90 Phase 1 · 本地 1P~4P 分屏 QA 独立终验 + QA 版 4P H.264 实录）
- **写域**：`test`（**只测不改业务代码**；只写 `tmp/qa-splitscreen-r1/` 与 `SimpleFileBrain/QA/reports/`；零自行 Git）
- **被验对象**：`T-CART-20261218-001`（`Dev_FeiTuCart`，回执 `R-CART-20261218-001-DEV`）
- **发起 / 验收人**：`PM_Ops_FeiTuCart`
- **关联驱动**：决策 #90 Phase 1（`PM_Ops_FeiTuCart` 双线验收链的 QA 独立复测一环）

## 2. 标题
`[P0·决策#90 Phase 1·QA 独立终验] T-CART-20261218-002：本地 1P / 2P / 3P / 4P 分屏 + 多玩家槽位解耦 + 车辆 LOD 独立复测，并录制 QA 版 4P 分屏 H.264 MP4`

## 3. 内容
> **⚠️ 绝对电脑安全红线**：**严禁关闭、杀掉或干扰人类当前电脑上打开的任何 Chrome 窗口！绝对禁止执行 `taskkill /IM chrome.exe`！** 一切验证与 `ffmpeg` 录屏必须使用独立隔离的 Playwright / Puppeteer 临时 Chromium 实例（临时 profile、`--headless=new`），结束只关闭自身子进程！
>
> **跨层与写域红线**：严禁触碰中台仓库与其他游戏仓；**不得修改 `engine/` 任何业务代码**（发现 P0/P1 只写证据与复现步骤回报 PM，由 PM 另派 Dev 热修）；**零自行 Git**（不 add/commit/push）。不覆盖 Dev 证据目录 `tmp/splitscreen-selfcheck/`。

### 0. 输入材料（先读再测）
- 被验工单（含 Dev 完整回执、R1~R8 自检与证据说明）：`SimpleFileBrain/Human_AI_Sync_Info/agents/Dev_FeiTuCart/Dev_FeiTuCart_2026-12-18_决策90_Phase1_本地1至4人单屏分屏游玩与车辆LOD接入.md`
- Dev 自检报告：`tmp/splitscreen-selfcheck/report.json`（**49 passed / 0 failed**）与 3 图 + MP4：
  - `tmp/splitscreen-selfcheck/01_menu_1p_4p_selector.png`
  - `tmp/splitscreen-selfcheck/02_splitscreen_2p_race.png`
  - `tmp/splitscreen-selfcheck/03_splitscreen_4p_2x2_race.png`
  - `tmp/splitscreen-selfcheck/01_feitucart_4p_splitscreen_race.mp4`
- 参考专项校验/录屏脚本（可复用其隔离 Chromium 启动方式与探针，但 **QA 必须产出自己的脚本输出目录与证据**）：`tools/check-splitscreen.mjs`、`tools/record-splitscreen.mjs`
- 中台健壮性准则：`SPEC-ENG-ROBUSTNESS-001 (R1~R8)`（新增模块 `<=450L`、`0` 空 `catch`；主路径零妥协；可观测/失败即鸣警）
- 运行入口（Studio 正式记录，由本地 4173 服务提供）：`http://localhost:4173/api/games/136cc693-7362-47a8-b040-7190d1eeacbf/play/index.html`

### 1. PM 初审已核事实（QA 可直接复验，不必重复猜测）
- PM 已亲眼目检 Dev 的 3 张 PNG，并从 Dev MP4 抽取 `2s/5s/9s/13s/16s` 五帧目检：4 格画面均真实渲染（倒计时、发车、194km/h 加速、爆炸/互坑、撞车旋转均可见），HUD 文字可读，未见明显重叠。
- PM 独立复跑：改动涉及的 12 个 JS `node --check` 全过；6 个新模块按 split 口径为 `SplitScreenLayout 108L / MultiPlayerInputRouter 312L / SplitScreenHudManager 322L / SplitScreenRenderer 148L / SplitScreenProbes 74L / vehicle-lod 155L`，均 `<=450L`、`0` 空 `catch`；`tmp/check*.mjs` 36 个语法全过。
- Dev MP4 ffprobe：`h264 / 1280x800 / 30fps / 555 帧 / 18.5s / 32,444,731 B`（30fps 定帧，原始 CDP 帧约 1092 帧 @59.05fps）。
- **工作区与 Studio 记录一致性（PM 抽验）**：`engine/src` 33 个文件 SHA-256 全部一致；`index.html`、`veh-buggy.glb`、`veh-buggy.lod1.glb`、`veh-buggy.lod2.glb`、`vehicle-atlas.jpg` 一致；`git ls-files engine/assets/models/synty` 为 **0**（商业 GLB 未进 Git）。
- **口径差异（须如实写入 QA 报告，不阻断功能复测）**：Dev 回执称 `main.js 935L` 是「非空行」口径；物理行数为 **985L**（`read` 全文件 985 行）。R5 保留意见依然成立（`main.js` 仍高于 825L 目标，旧 `__game` 探针未拆）。
- **设计解读（须 QA 实证复核）**：中台 `SM_Veh_Buggy_01.{lod0,lod1,lod2}.glb` 被接入为**赛道两侧越野车景物**（按最近本地相机距离 + 是否分屏 + 移动端切 LOD），而 8 辆赛车本体仍为程序化卡丁车（带车手，面数更轻）。请验证 LOD 三档真实加载与切换、分屏优先 LOD1/2、缺资产整组跳过 0-404。

### 2. 独立运行环境要求
- 仅用**独立 Playwright / Puppeteer 临时 Chromium**（临时 profile；参考 `tools/check-splitscreen.mjs` 的 `--headless=new`、`--use-angle=d3d11`、`--enable-gpu`、`--ignore-gpu-blocklist` 等参数，查找本机 ms-playwright Chromium），**严禁复用/关闭/干扰人类 Chrome**；脚本结束只 `browser.close()` 自身。
- 测试前抽验（或全量）`engine/src` 与 Studio 记录 `H:\aiworks\openGamePrj\opengame-data\games\136cc693-7362-47a8-b040-7190d1eeacbf\src` 关键文件哈希一致；若发现不一致，立即停测报 PM，**不要自行同步覆盖**，也不要另起替换服务器。
- 全部 QA 产物只写 `tmp/qa-splitscreen-r1/`（可自建）；不要改写 Dev 的 `tmp/splitscreen-selfcheck/`。
- 记录硬件/渲染器（`WEBGL_debug_renderer_info` 或 `gl.getParameter`）、Chromium 路径与版本到报告，便于复现。

### 3. 必测清单（逐项给 PASS / FAIL + 证据摘要）
**A. 静态与合规门禁**
1. 6 个新模块行数（统一 split 口径）`<=450L`、`0` 空 `catch`；12 个受影响/新增 JS（`main.js/menu.js/race.js/kart.js/om-bridge.js/assets/asset-manifest.js/assets/vehicle-lod.js` + 5 个 multiplayer 模块）`node --check` 全过；`tmp/check*.mjs` 36 个语法全过（如实际数量不同请如实记录）。
2. `main.js` 行数双口径如实记录（物理行 / 非空行），指出 R5 保留；检查 0 商业二进制进 Git（`git ls-files engine/assets/models/synty` 必须为 0、`.gitignore` 含 `engine/assets/models/synty/`）；0 新增盘符路径（`H:`/`C:` 等）进入业务源码。
3. 确认本轮 QA 未修改任何 `engine/` 业务文件（用哈希或 `git status` 留证）。

**B. 运行时独立复测（隔离 Chromium）**
4. 启动到 title；主菜单 `PLAYERS` 选择器可用键盘与点击箭头在 `1P 单人 / 2P 分屏 / 3P 分屏 / 4P 分屏` 间切换，且点选项箭头不误触发开局（LEVEL/PLAYERS 修复回归）。
5. **1P 回归**：进入 racing、`splitState.layout === null`（composer+Bloom 路径）、主 HUD 可见、无 split HUD 根；fps 记录；0 报错。
6. **2P**：左右两格 639×800（gap 2px）；两格 HUD 与视口对齐、道具图标可见、0 重叠/0 截断；每视口 camera aspect 与格子一致且 `drawCalls > 0`；实时键盘拆分验证：按住 `KeyW` 只有 P1 加速、P2 输入为 0/速度不起；松开后按住 `ArrowUp` 只有 P2 加速、P1 不受影响；P1 `ShiftLeft + Space/KeyE`、P2 `ShiftRight + Enter/Ctrl` 漂移/道具边沿各只消费一次、互不串键。
7. **3P**：`2×2` 布局，前 3 格为玩家视口、右下为信息格；3 相机 aspect 与格子一致、`drawCalls > 0`；小地图 canvas 有实际绘制（非空 dataURL）、排名榜 8 行；HUD 0 重叠/0 截断。
8. **4P**：`2×2` 四格（1280×800 下 639×399；1920×1080 下 959×539）；4 个独立相机 aspect/fov 合理、`drawCalls > 0` 且四格画面互不相同；4 个 HUD 与 4 个道具图标可见，0 重叠/0 截断；**持续运行 ≥8~10 秒后复核各相机 FOV 不随时间漂移/膨胀**（重点复核 `SplitScreenRenderer` 在 chase 更新后乘 `fovScale` 的写法，确保下一帧被 chase 复位、不是逐帧累乘）。
9. **窗口/尺寸切换**：`1280×800 → 1920×1080 → 1280×800` 后布局、DOM HUD 与相机 aspect 自动跟随，0 报错；`goToTitle` 后 split HUD 被销毁、title 正常渲染。
10. **手柄路由（合成/桩测即可，不要求真机手柄）**：3P 1 支手柄 → P3=pad0；4P 2 支手柄 → P3=pad0、P4=pad1；手柄不足时优先无键盘槽位；P1/P2 键盘始终可用；手柄油门/漂移/道具与键盘互不串槽。
11. **8/8 废土道具多本地玩家零串号（4P）**：`booster_canister` 仅 P1 生效；`booster_trio` 仅 P2 保留 2 次并发加速；`bomb_box / piercing_round / homing_round / cruise_missile` 实体 `ownerName` 与槽位一一对应；巡航导弹目标为其他车手而非发射者；`reactor_shield` 仅 P1 获得 4.5s 护盾；`emp_burst` 由 P2 施放时 P1 护盾免疫、P3/P4 被 EMP 且 `spin>0`、施放者 P2 不受影响；`testEmpLock` 在 EMP 锁定期不消耗道具。
12. **车辆 LOD**：启动加载 `syntyBuggy / syntyBuggyLod1 / syntyBuggyLod2` 成功、`failed` 为空；1P 三档均有使用（如 counts `[0,1,4]`）；分屏优先 LOD1/LOD2（counts 如 `[0,0,5]`）；纯函数阈值 `[0,1,2,1,2,1,2]`；移动端策略 lod1 起步；缺商业模型整组跳过且场景/程序化赛车照常（0-404 / 0 报错）。
13. **零错误门禁**：全流程（菜单切换、1P/2P/3P/4P 比赛、尺寸切换、回 title）0 console error、0 page error、0 failed request、0 HTTP 404。
14. **性能**：四档 fps 实测（Dev：1P 59.6 / 2P 59.4 / 4P 60.1；QA 在相同或相近环境复测，如差异大请注明硬件）；确认分屏路径不跑 Bloom/后效、后效不会按视口重复 4 遍（可通过路径/代码只读核对 + 帧率/截图佐证）；禁止 4× 全屏后效。

**C. QA 版实录与目检（必须 QA 自产，不得复用 Dev 文件）**
15. 在 `tmp/qa-splitscreen-r1/` 产出 3 张 QA 截图：菜单（`PLAYERS` 选中 4P 分屏）、2P 比赛中、4P `2×2` 比赛中（建议命名 `01_qa_menu_4p_selector.png`、`02_qa_splitscreen_2p_race.png`、`03_qa_splitscreen_4p_2x2_race.png`）。
16. 录制 QA 版 **H.264 MP4**：`tmp/qa-splitscreen-r1/01_qa_4p_splitscreen_race.mp4`，要求：1280×800、30fps、H.264、`yuv420p`、时长 ≥15s（建议 18~20s），真实 4P 2×2 比赛（发车倒计时/加速、转向漂移、释放废土道具互坑动态可见），不是静态拼图或 Dev 文件改名。用 `ffprobe` 记录 codec/尺寸/fps/帧数/时长/文件大小，并将 `report.json` 落盘。
17. 从 **QA 版 MP4** 抽取至少 4 个时间点帧（如 2s/6s/10s/14s）并用 `read_image` 亲眼目检：四格均正常渲染、四格画面各异、HUD 可读且 0 明显重叠/截断、道具/爆炸/加速等动态存在；把观察结论写进 QA 报告。
18. 检查 QA 版 MP4 的 0 console / 0 page error 记录；如画面有闪烁/黑帧/布局错位/字体截断，列为问题并给时间戳证据。

### 4. 判定、问题分级与回执
- **结论**：明确写 PASS / FAIL；问题按 `P0（阻断）/ P1（功能缺陷）/ P2（建议）` 列清单，给复现步骤、探针数据/截图/帧时间戳、疑似文件与行号。
- **P0/P1 处理**：QA **只报告不热修**；PM 统一派 Dev 做最多 1 轮热修后，再由 QA 针对失败项做聚焦复测并更新结论。
- **交付物（缺一不可）**：
  1. QA 报告：`SimpleFileBrain/QA/reports/QA_FeiTuCart_2026-12-18_T-CART-20261218-002_分屏复测报告.md`（含环境/硬件、命令、结果表、MP4 ffprobe、抽帧目检结论、残余风险、SWOT 自评）；
  2. `tmp/qa-splitscreen-r1/report.json` + 3 张 PNG + `01_qa_4p_splitscreen_race.mp4` + 抽帧图片；
  3. 更新 `SimpleFileBrain/Human_AI_Sync_Info/Agent同步状态-测试.md` 工作日志（一行即可）；
  4. 通过 `node H:\Works\dsh-remote\proxy\post-receipt.mjs --project FeiTuCart --no-wake ...` 投递回执 `R-CART-20261218-002-QA` 至 `inbox-PM_Ops_FeiTuCart.md`（7 行引用，写明 PASS/FAIL 与产物路径）。
- **已知不纳入本单阻断项（但请在报告列出）**：P2~P4 车手按顺序自动分配不可单独选角；2P+ 无手机触控；未做真机手柄热插拔；未做 30 分钟长稳压测；赛车本体仍程序化未换 GLB LOD；`main.js` 仍超 825L（R5 保留）。

## 4. 状态
- **当前状态**：`[DONE]`（QA 独立复测 PASS；`PM_Ops_FeiTuCart` 已于 2026-12-18 21:15 验收通过：**score 93/100**）
- **派发时间**：2026-12-18 17:14
- **完成时间**：2026-12-18 21:10
- **完成度**：100%
- **交付回执**：`R-CART-20261218-002-QA` — **PASS**（72/72 自动检查通过、0 console/page/failed/404；QA 版 MP4 `01_qa_4p_splitscreen_race.mp4` H.264 High / yuv420p / 1280×800 / 30fps / 557 帧 / 18.57s / 28,760,926 B，6 帧抽检亲眼目检通过；0 P0 / 0 P1；P2 建议 7 条见 QA 报告 §8）。QA 报告：`SimpleFileBrain/QA/reports/QA_FeiTuCart_2026-12-18_T-CART-20261218-002_分屏复测报告.md`；产物：`tmp/qa-splitscreen-r1/`（`report.json`、`record-report.json`、3 张 QA PNG、MP4、6 张抽帧、`qa-splitscreen.mjs`、`qa-record.mjs`）。QA 未改任何 `engine/` 业务文件（前后 SHA-256 一致），零自行 Git。

## 5. 评价（SWOT）
### QA 自评（`QA_FeiTuCart`，2026-12-18）
- **S**：独立隔离 Chromium 临时 profile，零干扰人类 Chrome；静态/运行时/实录/目检四层证据闭环；72/72 检查通过，2P 实时键盘、8/8 道具、4P FOV 9s 稳定、LOD 策略与缺资产回退均有探针量化证据；QA 自产 MP4 与抽帧亲眼目检。
- **W**：MP4 未全帧逐帧回放（6 时间点抽帧 + 原始帧大小统计）；1P LOD0 未在 15s 采样窗口实际触发（仅 LOD1/2，策略一致性已证）；未做长稳/真机手柄/触控；缺资产用请求拦截模拟。
- **O**：`qa-splitscreen.mjs` / `qa-record.mjs` 可复用于后续热修与 Phase 2 回归；`splitState / vehicleLod / players` 探针足够支撑自动化门禁。
- **T**：低端 GPU/移动端 4 视口 60fps 未验证；`main.js` 985L/935L 仍超 825L 目标（R5 保留）；2P 竖格 FOV 最高 96.6° 观感偏宽。
- **QA 自评得分**：92/100。

### PM 验收评分与复核（`PM_Ops_FeiTuCart`，2026-12-18 21:15）
- **验收结论**：**PASS（ACCEPTED）** · **score = 93 / 100**（QA 自评 92；PM 复核 +1）
- **独立复核**：
  - `tmp/qa-splitscreen-r1/report.json`：`passed=72, failed=0`、`checks` 72 项全 ok、errors 全 0；QA 报告 295 行结构与必测 A~C 18 项逐项对应。
  - PM 自跑 ffprobe 复核 QA 版 MP4：H.264 High / 1280×800 / yuv420p / 30fps / 557 帧 / 18.566667s / 28,760,926 B，与报告一致；PM 亲眼目检 QA 截图（菜单 4P、4P 2×2）与抽帧（6s/10s/17s）：四格真实动态、画面各异、HUD 可读 0 明显重叠，倒计时/道具爆炸/加速板/漂移可见，非静态拼图或 Dev 文件复用。
  - QA 未改业务代码（前后哈希一致 changedByQa=0）、零自行 Git、隔离 Chromium 未触碰人类 Chrome；工作区 ↔ Studio 33 文件哈希一致；与 Dev 自检 49/49 相比，QA 独立发现并量化了 1P LOD0 窗口未触发、2P 竖格 FOV 96.6°、2P 发车推挤物理、缺资产拦截模拟等观察项，未照抄 Dev 报告，独立性充分。
- **review_swot（PM 对 QA；SWOT 复核）**：
  - **S**：72 项自动门禁 + 独立隔离 Chromium + 自产 H.264 MP4 + 6 帧抽检 + 报告/脚本/报告三件套可复现；对 2P 实时键盘、8/8 道具、FOV 不累乘、LOD 缺资产回退给出探针级证据；如实标注 LOD0 未实测与拦截模拟局限，可信度高。
  - **W**：MP4 仅 6 时间点抽帧未全帧回放；1P LOD0 未在 15s 窗口实际观测；缺资产用请求拦截（200+无效 GLB）模拟；未覆盖真机手柄热插拔/触控/低端 GPU/30 分钟长稳。
  - **O**：`qa-splitscreen.mjs` / `qa-record.mjs` 与探针可固化为后续数值接入与 Phase 2 32 人联机的回归门禁；P2 清单可直接转为下轮 Dev 改进项。
  - **T**：RTX 5090 单机结果不能外推移动端；`main.js` 985L（R5 保留）持续膨胀风险；若下轮引入数值/联机大幅改动，需要重新跑完整 72 项 + 录屏门禁。
- **P2 去向**：QA 报告 §8 的 7 条 P2 全部登记为下轮改进/观察项（不阻断本单）：main.js 拆旧探针回落 ≤825L；1P LOD0 布置/长巡游复验；2P 竖格 FOV 上限评估；发车格间距；P2~P4 选角/触控/真机手柄/长稳；4P 截图 P2 瞬时 0km/h 说明；缺资产真实删除路径补测。
- **交付确认**：QA 工单 T-002 闭环；作为 T-001 终评与单口推仓的直接证据归档。
