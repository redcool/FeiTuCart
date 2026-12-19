<!-- ft-ticket-id: T-CART-20261219-006 -->
# 工单：T-CART-20261219-006

## 1. Agent
- **角色 ID**：`QA_FeiTuCart`（废土狂飙·测试 · DSH）
- **所属项目**：`FeiTuCart`（废土狂飙）
- **优先级**：`P0`（决策 #101 Wave 3 · 去马里奥化/真废土死亡飞车 · 审美硬门禁终验 + QA 版实机 MP4）
- **写域**：`test`（**只测不改业务代码**；只写 `tmp/qa-wave3-r1/` 与 `SimpleFileBrain/QA/reports/`；零自行 Git）
- **被验对象**：`T-CART-20261219-004` / `R-CART-20261219-004-DEV`（`Dev_FeiTuCart`）
- **视觉准绳**：`T-CART-20261219-005` / `Art_FeiTuCart` 的 `SimpleFileBrain/ArtDirection/决策101_废土死亡飞车_赛道LookDev与金属HUD及武装突显视觉规范.md` §1~§4 与仓外视觉板
- **发起 / 验收人**：`PM_Ops_FeiTuCart`

## 2. 标题
`[P0·决策#101 Wave3·审美硬门禁 QA 终验] T-CART-20261219-006：彻底去马里奥化（中文/Synty金属HUD/残阳废土峡谷）+ 12类武装与6大重武 3D 实体突显真实开火 + 4P 互轰 + Wave2 P2 预探测/池化独立复测，并录制 QA 版 ≤12MB 实机 MP4`

## 3. 内容
> **⚠️ 绝对安全红线**：**严禁关闭、杀掉或干扰人类当前打开的任何 Chrome 窗口！绝对禁止 `taskkill /IM chrome.exe`！** 验证与录屏只用独立隔离的 Playwright / Puppeteer 临时 Chromium（临时 profile、`--headless=new`），结束只关闭自身子进程！
>
> **跨层与写域红线**：严禁触碰中台仓库与其他游戏仓；**不得修改 `engine/`、`content/data/` 业务代码**（发现 P0/P1 只写证据与复现回报 PM）；**零自行 Git**；不得覆盖 Dev 证据目录 `tmp/wave3-selfcheck/`、`tmp/wave2-selfcheck/`、`tmp/decision90-w1-selfcheck/` 或历史 QA 目录 `tmp/qa-wave2-r1/` 等。
> **本轮核心是审美与体验硬门禁**：不能只看断言 PASS；必须用 QA 自己的实机截图/抽帧对照视觉板与规范 §4 五条门禁逐条判 PASS/FAIL，并独立测量画面亮度/色占比（如暗部是否死黑、是否仍有绿草坪/红白看台/高饱和橙墙/粉紫），不得照抄 Dev 的目检结论。

### 0. 输入材料
- 被验工单（Dev 回执与边界）：`SimpleFileBrain/Human_AI_Sync_Info/agents/Dev_FeiTuCart/Dev_FeiTuCart_2026-12-19_决策101_Wave3_真废土死亡飞车赛道HUD与机枪重炮导弹实体武装开火.md`
- Art 规范与视觉板：`SimpleFileBrain/ArtDirection/决策101_废土死亡飞车_赛道LookDev与金属HUD及武装突显视觉规范.md`（§1 色盘/光照/38 GLB 映射、§2 HUD 120 PNG 映射与中文/降级、§3 6 大重武 Socket 与 VFX 色带、§4 QA 视觉硬门禁 5 条）；仓外 `../SharedAssets/art-concepts/FeiTuCart/决策101_废土死亡飞车_赛道氛围金属HUD与6大重武突显视觉板.png`（1920×1080）与 `decision101_visual_bible/`（2 LookDev + 6 重武渲染 + manifest）
- Dev 产物：`tmp/wave3-selfcheck/` — `01_main_menu_wasteland.png`、`02_wasteland_chase.png`、`03_weapons_montage.png`（03a~03f）、`04_4p_split_deathrace.png`、`00_title.png`、`05_fallback_shared_off.png`、`01_feitucart_wave3_deathrace_weapons.mp4`、`report.json`、`splitscreen-regression/report.json`、`preview-01..10.jpg`
- 脚本：`tools/check-wave3-deathrace-weapons.mjs`、`tools/check-decision90-w1.mjs`、`tools/check-wave2-canon-vehicles.mjs`、`tools/check-splitscreen.mjs`、`tools/dev-server.mjs`
- 重点源码：`engine/index.html`、`engine/src/main.js`、`hud.js`、`menu.js`、`items.js`、`models.js`、`styles.css`、`track.js`、`track-textures.js`、`modes/RaceModeController.js`、`combat/ScrapUpgradeSystem.js`、`multiplayer/SplitScreenHudManager.js`、`assets/SharedAssetGate.js`、`ui/SyntyHudTheme.js`、`world/WastelandTheme.js`、`world/CanyonDecor.js`、`weapons/WeaponsCatalog.js`、`weapons/DeathRaceWeaponSystem.js`、`weapons/WeaponMountVisuals.js`、`weapons/WeaponProjectiles.js`、`debug/Wave3Probes.js`、`vehicles/CanonVehicleAssets.js`
- 仓外 SharedAssets（只读零拷贝）：`../SharedAssets/ui/synty-apocalypse-hud/`（120 PNG）、`../SharedAssets/glb/synty-modular-kit/apocalypse/`（38 GLB）、`../SharedAssets/glb/feitucart-vehicles/`（批次 A 8 GLB）

### 1. PM 初审已核事实（QA 直接复验即可）
- 报告：`tmp/wave3-selfcheck/report.json` **52/52**、`tmp/decision90-w1-selfcheck/report.json` **56/56**、`tmp/wave2-selfcheck/report.json` **45/45**、`tmp/wave3-selfcheck/splitscreen-regression/report.json` **49/49**，四套 errors 全空。
- 行数（PM 自算物理）：`main.js` **832**（≤850 ✅）；`ScrapUpgradeSystem 340`（≤350）、`RaceModeController 419`（≤420）；新模块 `SyntyHudTheme 73 / DeathRaceWeaponSystem 241 / WeaponMountVisuals 274 / WeaponProjectiles 298 / WeaponsCatalog 50 / CanyonDecor 180 / WastelandTheme 286 / SharedAssetGate 30 / Wave3Probes 56`，全部 ≤450、**0 空 catch**；16 个改动/新增 JS 语法全过。
- Dev MP4 ffprobe（PM 自跑）：`h264 High / yuv420p / 1280×720 / 24fps / 417 帧 / 17.375s / 3,143,337 B ≤12MB`。
- PM 亲眼目检 Dev 4 图（main menu / chase / weapons montage / 4P split）+ `preview-05/08` + `03c_missile_mounted_lock`：
  - 菜单已全中文 + Synty 金属框、8 车手换废土防毒面具头像、`开始比赛` 按钮；追尾视角为橙褐峡谷+黑柏油，无绿草坪/红白看台；HUD 为金属框 + 中文 `圈/名/公里每小时/废料/装甲/武装/废土战神杯/锁定`；武器蒙太奇显示 WPN-01/02/03/04/05/06 车顶/车头/车侧实体 + 开火/爆炸/锁定；4P 分屏四车与武器槽正常。
  - **PM 观察到的审美风险（QA 必须量化并判级）**：① 追逐与 4P 画面整体很暗，路面/地面接近死黑，疑似违反规范 §1.2「暗部亮度 ≥18% 不发死黑」；② 峡谷岩壁呈大面积高饱和橙红，疑似超出 10% 暖橙功能高光/「锈褐不得整屏泛黄」，60/30/10 目测可能不成立；③ 1P HUD 左上金属框内「废土战神杯 0:02.16 / 站点 0/1 / 积分 0」字号小、对比低、疑似挤在框内；④ 4P 分屏似未用 Synty 金属框（轻量 HUD）需确认可接受性；⑤ 武器/炮口火光在暗背景中很亮，需确认不遮挡驾驶视线、无纯红/纯黄过曝与单帧高亮 >10%。
  - 这些是 PM 的初审观察，**不预设结论**；QA 必须用自己实机截图/抽帧与可复现测量（例如对不含 HUD 的场景区域计算亮度分布/分位数、暗像素占比、HSV 色相覆盖：绿/橙/粉紫/红白棋盘等）逐项判定，并明确 P1/P2/通过。
- **测试入口（重要）**：`http://localhost:4190/` 未保证运行；QA 自起独立 dev-server（如 `$env:PORT=4192; node tools/dev-server.mjs`，只关自身子进程），先核对 `index.html + src/**` 与工作区 SHA-256 一致。另需起一个**不带 `virtualMounts` 的普通静态服务**（如端口 4193）测无挂载回退。不得使用旧 Studio 4173。
- **Dev 自述边界（QA 实测并分级）**：
  1. 无挂载环境需 `?shared=off`（或 `window.__ftSharedAssetsDisabled`）才严格 0 请求/0-404；**普通静态服务未挂载且不带开关时探测会失败回退**（Dev 回执已承认）——总令/Art §4 写「无挂载走哑光 CSS 降级且 0-404 / 0 console error」，QA 必须实测记录该默认路径的 404/console error/failed request 并判级（若未达严格 0-404，请判 P1 或说明为何 P2，PM 将裁定）。
  2. 6 大重武 3D 实体为程序化缓存几何/材质（非商业 GLB 精模）；H1 武器为避免遮挡追尾中景略偏车顶一侧；锁定目标环在极近距偶被自车遮挡（HUD 锁定条常显）；仅用 10 类 Synty 装景资产；未做真机手柄/长稳/32 车重武长跑。
  3. Wave 2 的 32 车几何增长是否已被对象池修复：QA 实测 32 车 10s geometries/textures 增长并与 Wave 2 基线（112→313）对比。

### 2. 必测清单（逐项 PASS / FAIL + 证据）
**A. 静态、零拷贝与合规**
1. 行数/空 catch（`main.js ≤850`；新增/改动模块 ≤450；`ScrapUpgradeSystem ≤350`、`RaceModeController ≤420`）；全部改动/新增 JS + 全量 engine/src + 4 套脚本语法；`tools/check-wave3-deathrace-weapons.mjs` 语法。
2. 0 商业二进制进 Git：`git ls-files` 无 `veh_*.glb`/Synty PNG/GLB/新 MP4；`git ls-files --others --exclude-standard` 无媒体；仓外只读零拷贝经 `/shared-assets` 返回 200（抽查 HUD PNG、Apocalypse GLB、批次 A GLB）；`engine/src` 0 盘符；改动/新增源码与文档 0 晚建聚落词（`钢骨村/避风谷/140年`）。
3. QA 前后业务文件哈希 changedByQa=0；被测源与工作区一致（逐文件哈希）；不以旧 Studio 4173 作为目标。

**B. 去马里奥化 / 中文 / Synty 金属 HUD（Art §2、§4-2）**
4. 可见文案全中文：`index.html`、主菜单、选车页、1P~4P HUD、暂停、结算、开场卡、加载/提示；旧模板英文可见文本清零（`Turbo Kart Rally`/`CHOOSE YOUR RACER`/`RACE!`/`LAP`/`SCRAP`/`ARMOR Lv`/`WEAPON Lv`/`FINAL LAP`/`WRONG WAY` 等）；残留只允许代码注释/内部标识，必须逐项给出证据；`1级/2级/3级` 间距正常。
5. 8 车手为废土防毒面具/护目镜头像、旧卡通头像不再出现；选车菜单、主菜单背景为废土 3D 车/场景而非绿草地看台。
6. Synty HUD 真实消费：`html.synty-ui` 生效、金属主框/护甲条/武器槽/图标/按钮/装填环/速度盘/小地图等由 `/shared-assets/ui/synty-apocalypse-hud/` PNG 渲染（网络 200 且实际作为背景/图片使用，非仅探测）；数值/文字清晰、无溢字/重叠/截断（含 1280×800、1920×1080、4P）。
7. 降级：`?shared=off` 下 `/shared-assets` **0 请求 / 0-404 / 0 console error**，HUD 走哑光 CSS 做旧金属（非亮色网页风/亮绿条），中文清晰、4P 可用；普通静态服务无挂载**默认（不带开关）**：记录所有请求结果、404 数、console error、page error、failed request，是否仍可玩、是否落在暗铁降级；按硬门禁判级。
8. 4P 顶中模式条与 HUD 元素 0 重叠/0 截断（1280×800 与 1920×1080）；4P 每玩家 HUD 独立槽位，不串武器/等级/颜色。

**C. 残阳废土峡谷（Art §1、§4-1）**
9. 视觉：0 亮绿草坪、0 红白砖看台、0 雪山/卡通树线、0 高饱和原色、0 粉紫霓虹、0 旧模板卡通元素；暖橙夕阳天空 + 尘雾 + 赤褐峡谷层次 + 裂纹黑柏油/砂石路面；起点龙门中文「死亡飞车·残阳峡谷」；隐藏旧看台/观众/彩旗/旧景物已被移除；Synty 装景（废车/集装箱/路障/油桶/警示牌/路灯/铁丝网等）在场。
10. 量化审美（QA 方法可复现，记录在报告）：对不含 HUD 的实机画面计算亮度分位数/暗部占比（是否 ≥18% 暗部抬升、是否死黑）、HSV 色相/饱和度分布（绿/橙红/粉紫/红白棋盘占比）、暖橙高光是否 ≤10%、60/30/10 是否目测/量化成立；对照 Art 视觉板与 LookDev。至少对 `menu`（背景）、`chase`、`weapons` 开火帧、`4P` 分屏各测一次。
11. Synty Apocalypse Kit 零拷贝实例化：10 GLB→10 `InstancedMesh` 78 件（或实际数量）200 加载；`?shared=off`/无挂载回退 74 件程序化锈铁，0 请求/0-404/0 console error（默认无开关路径见 B7）；装景不侵入行驶区（不会撞上隐形障碍/穿模）。
12. 性能：含装景/HUD 后 1P/4P/32 车 FPS（RTX 5090，记录硬件）；0 console/page/failed/4xx；长稳不作阻断但记录短时观察。

**D. 12 类武装、3D 实体突显与 6 大重武真实开火（Art §3、§4-3/4）**
13. `WeaponsCatalog` 12 类 WPN-01~12 齐全；旧 8 个 item id 仅兼容别名、不进抽取池；补给箱重做为发光军用弹药箱（浮空弹药图标/中文提示），不再出现龟壳/香蕉/蘑菇等卡通称呼/图标。
14. 拾取→轮盘→入车流程：武装入车后对应 `Socket_H1~H4` 双 LOD 立刻弹出 3D 实体武器（0.25s 缩放 0→1.08→1、暖橙外发光+白边+枪口/能量微光），HUD 同步大号武器槽图标（Synty）+ 中文名横幅；链锯双侧 4 视觉；射击后保留后坐/旋转/喷射表现再自动收起；耗尽/被击毁自动收起；AI 敌车同规则；4P 各玩家不串号。
15. **WPN-01 重机枪**：连发 4 发金橙曳光（220→200 甲）、枪口火光、炮管旋转、命中金属火花/破甲；**WPN-02 75mm 重炮**：高速燃烧炮弹、爆炸火球+冲击波环+暗烟、炮管后坐、震飞/强击退（220→178）；**WPN-03 追踪导弹巢**：6 联巢、3D 锁定框 + HUD「锁定·车手名」、双发追踪导弹带尾焰烟迹、命中爆炸（220→190）；**WPN-04 液压冲击盾**：3s 正面免伤（`shield_front`）、背后可伤、boost 冲锋、ram ×1.8、近距掀翻（220→164）；**WPN-05 链锯大剑**：双侧伸出、侧斩 24 伤、强顿帧 0.019~0.09、Lv3 暗红热熔刃非霓虹；**WPN-06 烈焰喷射器**：双喷 boost + 后方灼烧/减速（220→193）。
16. 其余 6 类（WPN-07 EMP / WPN-08 地雷 / WPN-09 焦油/酸油 / WPN-10 霰弹炮 / WPN-11 钩爪 / WPN-12 应急焊甲）均有真实弹体/区域/状态效果，不是占位空壳；命名/编号与总案一致，旧别名不重现。
17. 数值接入：全部伤害走 `weaponDamage`、射程/破甲走 `weaponRangeFactor`/`weaponArmorPenFactor`；Lv1→Lv3 重炮实测 42→102.06（系数 1.25/1.35/1.8）；4P 本地 P1 重机枪/P2 重炮互轰掉血、武器独立不串号。
18. 4P 互轰/分屏回归：1P~4P 本地玩家实跑、HUD/相机/输入/道具隔离；分屏 49/49 与 Wave1 56/56、Wave2 45/45 在 QA 目录独立复跑；4P 截图/探针证实不同武器/不同槽位/不同伤害。
19. VFX 硬门禁（Art §4-4）：枪口火光/火焰/烟尘/爆炸符合 §3 色带（热芯 `#FFF1D6/#FFE6B0` → `#FFB454` → `#E06A2B` → 暗烟）；0 纯红 `#FF0000`/纯绿/荧光青/粉紫/卡通星形圆泡爱心爆炸；爆炸含火球+暗烟+冲击环；单帧高亮 VFX 面积 ≤10%、白闪 ≤2 帧、火花 4–12 粒；不遮挡驾驶视线（用实机帧目检 + HUD/场景可见性判断）。

**E. Wave 2 P2 预探测/对象池（Art §1.3、§4-2 与 Dev 承诺）**
20. 无挂载严格 0-404/0 console error：见 B7（`?shared=off` 必须 0；默认无开关路径记录并判级）；显式开关 `window.__ftSharedAssetsDisabled` 同样 0 请求。
21. 32 车对象池：`WeaponProjectiles` 池化（64 曳光/10 炮弹/12 导弹/8 焦油桶/10 焦油池/4 钩爪束/4 锁定环）复用、射击/命中/销毁后不新建几何材质；实测 32 车 10s geometries/textures 增长并与 Wave 2 基线（112→313）对比；检查是否仍有未池化分配（如升级挂件/爆炸/锁定环）。
22. 32 车重武压力短跑：32 车模式下武器同时开火/命中/爆炸的 FPS、0 console/page/failed/4xx、几何/内存短时趋势；不得有未捕获异常。

**F. QA 版实录、审美目检与回执**
23. `tmp/qa-wave3-r1/` 产出 QA 截图 ≥4 张：主菜单（中文/Synty HUD/废土背景）、废土峡谷追尾（含 HUD）、至少 2 张重武实机（建议六格蒙太奇或单张 03a~03f 对应）、4P 分屏混战；可加 `?shared=off` 降级/comparison 截图。
24. QA 版 H.264 MP4：`tmp/qa-wave3-r1/01_qa_feitucart_wave3_deathrace_weapons.mp4`，**≤12 MB**、H.264、1280×720、24fps、时长 ≥15s；真实实拍：中文主菜单/Synty HUD → 残阳废土峡谷追尾 → 拾取补给箱与 3D 实体武器弹出突显 → 6 大重武开火/爆炸/锁定/盾/链锯/喷射 → 4P 互轰；ffprobe 结果写 report.json。
25. 从 QA 版 MP4 抽 ≥8 个时间点帧，用 `read_image` 亲眼目检：去马里奥化是否彻底、HUD 金属质感与中文清晰度、峡谷氛围/亮度/色彩、武器实体是否清晰突显、VFX 是否克制、4P 是否可读；逐条给出 Art §4 五条硬门禁 PASS/FAIL 与依据（截图/帧/测量）。
26. 录制/复测全程 0 console/page/failed/404（正常带挂载环境）与 `shared=off` 0 错误；QA 未改业务文件；全程隔离 Chromium 未触碰人类 Chrome。

### 3. 判定、分级与回执
- **结论**：明确 PASS / FAIL；问题按 **P0/P1/P2** 分级并附复现步骤、探针/截图/帧时间戳证据；**审美硬门禁要么通过要么列 P1（每条须有可复现证据）**——尤其 PM 初审的 5 个观察点（暗部死黑、橙墙过饱和/60-30-10、HUD 小字、4P 无金属框、VFX 过曝/遮挡）必须逐项回答。
- **P0/P1 处理**：QA 只报告不热修；PM 派 Dev 最多 1 轮热修后 QA 聚焦复测。
- **交付物（缺一不可）**：
  1. QA 报告：`SimpleFileBrain/QA/reports/QA_FeiTuCart_2026-12-19_T-CART-20261219-006_决策101_Wave3审美硬门禁复测报告.md`（环境与 URL、源哈希、命令、A~F 结果、Art §4 五门禁逐条 PASS/FAIL、量化审美测量、4 套回归、MP4 ffprobe、≥8 帧目检、问题分级、R1~R8、SWOT）；
  2. `tmp/qa-wave3-r1/`：`report.json`（checks/errors/recording）、QA 截图、QA MP4、≥8 抽帧、脚本/日志、回归 suite 报告；
  3. 更新 `SimpleFileBrain/Human_AI_Sync_Info/Agent同步状态-测试.md`；
  4. 投递回执 **`R-CART-20261219-006-QA`** 至 `inbox-PM_Ops_FeiTuCart.md`。
- **不作为本单阻断但须报告**：真机手柄/长稳/低端 GPU/移动端；武器 LLM/GLB 精模升级；Synty 38 件全量装景（当前 10 类）；Studio/正式环境无 `/shared-assets` 的托管方案。

## 4. 状态
- **当前状态**：`[DISPATCHED]`（PM 初审通过，等待 QA 审美硬门禁独立终验）
- **派发时间**：2026-12-19 21:42
- **完成时间**：（待 QA 填写）
- **完成度**：0%
- **交付回执**：（待 QA 填写）

## 5. 评价（SWOT）
（待 `QA_FeiTuCart` 回执与 `PM_Ops_FeiTuCart` 复核后填写）
