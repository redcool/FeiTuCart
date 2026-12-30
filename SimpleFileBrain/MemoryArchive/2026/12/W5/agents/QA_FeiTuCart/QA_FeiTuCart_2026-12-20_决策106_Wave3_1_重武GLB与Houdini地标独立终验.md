<!-- ft-ticket-id: T-CART-20261220-001 -->
# 工单：T-CART-20261220-001

## 1. Agent
- **角色 ID**：`QA_FeiTuCart`（废土狂飙·测试 · DSH）
- **所属项目**：`FeiTuCart`（废土狂飙）
- **优先级**：`P0`（夜班 · 决策 #106 Wave 3.1 · 精美 Lowpoly 终极合龙 · 独立终验 + QA 版 ≤10MB MP4）
- **写域**：`test`（**只测不改业务代码**；只写 `tmp/qa-wave31-r1/` 与 `SimpleFileBrain/QA/reports/`；零自行 Git）
- **被验对象**：`T-CART-20261219-008` 的 Dev 交付 / `R-CART-20261219-008-DEV`（Wave 3.1，Dev 工单沿用 `T-CART-20261219-008`）
- **编号说明**：本号 `T-CART-20261220-001` 为本轮 QA 新单；`T-CART-20261219-008` 在历史上曾用于上一轮 QA 热修聚焦复测（`ad_f3cb2994`），本轮 Dev 工单复用同号造成撞号；已在 `ProjectManager/夜班-2026-12-20.md` 记录并由 PM 决定 QA 新单改用本号，**不要改动历史 QA T-20261219-008 文件/报告**。
- **发起 / 验收人**：`PM_Ops_FeiTuCart`

## 2. 标题
`[P0·夜班决策#106 Wave3.1·QA 独立终验] T-CART-20261220-001：复验 6 大商业重武双档 GLB（火神机枪/75mm 重炮/6 联导弹巢/液压带刺撞盾/18 齿链锯大剑/烈焰喷射器）零拷贝实装 + Houdini 18.5 34.23m 峡谷钢拱门/18.5m 断裂高架残桥/3 款刀削岩 + Art §4 视觉硬门禁 + 四路径 0-404 + 全量回归（24/42/52/56/45/49）+ QA 版 ≤10MB MP4`

## 3. 内容
> **⚠️ 安全红线**：**严禁关闭、杀掉或干扰人类打开的任何 Chrome！绝对禁止 `taskkill /IM chrome.exe`！** 只用隔离临时 Chromium（临时 profile、`--headless=new`），只关闭自身子进程。
> **写域红线**：不修改 `engine/`、`content/` 业务代码；不复制任何商业 `.glb/.png` 进 Git；不修改 `../SharedAssets`；不覆盖 Dev 目录 `tmp/wave31-selfcheck/`（及历史 Dev/QA 目录 `tmp/wave3-hotfix-r1/`、`tmp/qa-wave3-hotfix-r1/` 等）；本轮 QA 产物写 `tmp/qa-wave31-r1/`；零自行 Git；不触碰中台/他仓。
> **审美准绳**：继续使用 Art `T-CART-20261219-005` 的 `SimpleFileBrain/ArtDirection/决策101_废土死亡飞车_赛道LookDev与金属HUD及武装突显视觉规范.md` §1~§4 五条硬门禁 + 仓外视觉板（1920×1080）；Wave 3 QA 基线（`T-20261219-006/008`）为对照。

### 0. 输入与真源
- **Dev Wave 3.1 工单/回执**：`SimpleFileBrain/Human_AI_Sync_Info/agents/Dev_FeiTuCart/Dev_FeiTuCart_2026-12-19_决策106_Wave3_1_实装6大商业重武GLB与Houdini峡谷拱门断桥地标.md`
- **Dev 证据（只读）**：`tmp/wave31-selfcheck/`（`summary.md`、`report.json` 24/0、`01_houdini_arch_overpass_canyon.png`、`02_weapon_glb_minigun_cannon_missile_explosion.png`、`03_4p_canyon_rocks_lod1.png`、`05_32car_4x_arch_lod1.png`、`06_fallback_plain_static.png`、`extra_wpn_*.png`、`01_feitucart_wave31_houdini_and_3d_weapons.mp4`、preview-01..08、`wave3/`、`suite-wave1/`、`suite-wave2/`、`suite-splitscreen/`、`suite-hotfix` 等）
- **Art 规范/视觉板**：`SimpleFileBrain/ArtDirection/决策101_废土死亡飞车_赛道LookDev与金属HUD及武装突显视觉规范.md`（§4 五门禁）；仓外 `../SharedAssets/art-concepts/FeiTuCart/决策101_废土死亡飞车_赛道氛围金属HUD与6大重武突显视觉板.png`；决策 102/103 展板：`../SharedAssets/glb/feitucart-weapons/决策103_死亡飞车6大重武与Houdini废土赛道地标总览展板.png`、`../SharedAssets/glb/houdini-procedural/决策102_Houdini18参数化硬切面Lowpoly首秀展板.png`（可对照造型/比例）
- **上轮 QA（只读基线）**：`tmp/qa-wave3-hotfix-r1/`（report 109/0、QA MP4、截图/抽帧、`qa-hotfix.mjs`、像素/VFX 测量、五路径/四服务脚本）；`SimpleFileBrain/QA/reports/QA_FeiTuCart_2026-12-19_T-CART-20261219-008_决策101_Wave3热修聚焦复测报告.md`
- **仓外资产（只读零拷贝）**：
  - `../SharedAssets/glb/feitucart-weapons/`：12 个双档 GLB —— `wpn_heavy_minigun.{glb,lod1.glb}`、`wpn_heavy_cannon_75mm.{...}`、`wpn_homing_missile_pod.{...}`、`wpn_hydraulic_ram_shield.{...}`、`wpn_chainsaw_greatsword.{...}`、`wpn_flame_thruster.{...}`
  - `../SharedAssets/glb/houdini-procedural/`：10 个双档 GLB —— `track_canyon_steel_arch_01.{glb,lod1.glb}`、`track_broken_overpass_01.{...}`、`canyon_cliff_rock_01~03.{...}`（共 5 款 × LOD0/LOD1）
- **重点源码**：`engine/src/weapons/WeaponAssetLibrary.js`（83L）、`engine/src/world/HoudiniLandmarks.js`（182L）、`engine/src/weapons/WeaponMountVisuals.js`（301L）、`DeathRaceWeaponSystem.js`（255L）、`engine/src/main.js`（836L）、`track.js`、`debug/Wave3Probes.js`、`tools/check-wave31-lowpoly.mjs`、`tools/dev-server.mjs`、`tools/local-static-dev-server.mjs`

### 1. PM 初审已核事实（QA 独立复验）
- PM 自算物理行：`main.js` **836**（≤850 ✅）；`WeaponAssetLibrary 83`、`HoudiniLandmarks 182`（≤420）；`WeaponMountVisuals 301`、`DeathRaceWeaponSystem 255`（≤450）；均 `0` 空 catch。Dev report `24/24 PASS`，errors 全空；Dev 声明 6 套回归全 PASS（24/42/52/56/45/49）。
- Dev MP4 ffprobe（PM 自跑）：`h264 High / yuv420p / 1280×720 / 24fps / 202 帧 / 8.416667s / 2,087,196 B ≤10MB`（时长较短，QA 版可更长、仍须 ≤10MB）。
- PM 亲眼目检 Dev 图：`01_houdini_arch_overpass_canyon.png`（34m 钢桁架拱门+岩墩+断桥+大量刀削峡谷岩，无绿草/粉紫，氛围成立）、`02_weapon_glb_minigun_cannon_missile_explosion.png`（重机枪/重炮/导弹巢 3D GLB 车顶挂装与爆炸）、`03_4p_canyon_rocks_lod1.png`（4P 四格 LOD1 重武+刀削岩）、`05_32car_4x_arch_lod1.png`（32 车 4× 广道；**该帧未见拱门，QA 需自行取 32 车 4× 穿过拱门证据并验证净宽/穿车**）、`preview-03.jpg`（重炮+断桥/岩壁）。
- **PM 移交 QA 的重点验证/观察（不预设结论）**：
  1. **拱门尺寸/净宽/穿车**：1× 16m 路净宽 ≥19m、2× 32m 等比（Dev 称 33.7m）、4× 64m 等比（Dev 称 scale 3.368、净宽 64m）；桥墩必须在路外、车辆/相机不穿模；32 车 4× 拱门高约 40m 是否过高/遮天、比例是否可接受（Dev 自认扣分点）；起点/检查点（t=0/0.34/0.67）三座拱门是否都可见、不遮 HUD/视线。
  2. **断桥/岩壁**：18.5m 断桥 3 座（t=0.03 右侧、0.47/0.79 外侧）不得侵入行驶区/撞隐形；3 款刀削岩 ×36=108 InstancedMesh 替换旧平顶台地，检查 LOD0/LOD1、悬空/埋地/翻转/黑面/z-fighting、是否与旧门/旧台地重叠。
  3. **6 大商业 GLB 武器**：识别度/比例/朝向/枢轴（底枢轴 0,0,0、面朝 +Z、1 DC）；6 管火神机枪、75mm 长炮、6 联红头导弹巢、带刺钢盾、18 齿链锯（H3 左右双挂 4 visuals）、双管火焰喷射器；是否清晰突显、不穿入车身/遮挡追尾视线；保留 0.25s 弹出+高亮、后坐、枪口光、双喷火锥、弹药/冷却/击毁收起；1P LOD0、4P 与 32 车 LOD1 规则实测（含 1P 32 车场景下本地车/敌车 LOD 归属）。
  4. **无挂载四路径 0-404**：与 Wave 3 相同（挂载默认全 200 / 普通静态默认 0 请求/0-404/0 console/0 page/0 failed / `?shared=off` / `window.__ftSharedAssetsDisabled`）；回退完整性：旧程序化武器、旧起跑门（startGantry）与旧台地恢复可见、正典/装景/HUD 降级、可开赛；部分资产缺失（如删/拦单个武器 GLB）时的回退行为与报错分级；确认 `tools/local-static-dev-server.mjs` 本地派生服务器（已在上轮修复合入）在全新检出下注入标记有效。
  5. **审美/回归**：新拱门/断桥/刀削岩是否仍满足 Art §4-1（60/30/10、暗部、无绿/红白/粉紫/纯原色、残阳尘雾、无死黑）；新增锈红/橙岩是否把 warmHi 推高；G1 同口径重测（Dev 声明 p10 0.213/p50 0.283/dark18 7.0%/dark05 0%/warmHi 8.2%/60-30-10≈63.9/32.4/8.2）；G2/HUD 护甲条/装填环/4P 金属框、G4 暗烟/遮挡不回归；旧 P2（残阳暖感、降级车泛白、菜单小字、星形火花）在本轮是否变化。
  6. **32 车几何/性能**：Wave 3 为 +46~+74/10s；新增 12 武器 GLB + 10 Houdini GLB/108 instanced 后 32 车 10s geometries/textures 趋势、FPS（1P/4P/32 车）与 0 报错；不得新增未池化泄漏。

### 2. 必测清单（逐项 PASS / FAIL + 证据）
**A. 静态、零拷贝与合规**
1. 行数/空 catch：`main.js ≤850`；新模块 ≤420（WeaponAssetLibrary/HoudiniLandmarks）；改动模块 ≤450（WeaponMountVisuals/DeathRaceWeaponSystem）；`ScrapUpgradeSystem ≤350`、`RaceModeController ≤420` 如改动则仍达标；全面 JS/脚本 `node --check`。
2. 0 商业 GLB/PNG/MP4 进 Git（`git ls-files` 无 `wpn_*.glb`/`track_*.glb`/`canyon_*.glb`；未跟踪未忽略无媒体）；`../SharedAssets` 只读未改；`engine/src` 0 盘符；0 晚建聚落词；QA 前后业务文件哈希 changed=0；被测源与工作区一致（逐文件 SHA；index 若含注入标记需归一验证）。
3. `tools/dev-server.mjs`/`local-static-dev-server.mjs` 挂载+注入路径与 QA 上轮一致；不依赖外部未提交改动。

**B. 零拷贝资产加载（6 重武 + Houdini）**
4. 挂载默认：6 大重武 12 个 GLB（LOD0+LOD1）+ Houdini 5 款 10 个 GLB 全部 200 且与 `../SharedAssets` 文件 SHA-256 一致；boot 预载 `weaponAssets` 12/12、`houdiniAssets` 10/10；`weaponAssets`/`houdiniAssets` 探针字段齐全；无 404/console/page/failed。
5. `main.js` boot 预载时序：武器/地标异步加载不阻塞菜单/开赛；加载成功事件后挂装与地标替换生效（无竞态导致初次进赛缺失/报错）；加载中/失败有安全回退。
6. 加载失败分支：可选拦截 1 个武器 GLB 或 1 个地标 GLB（如 Playwright route abort/404），验证单项回退/其余仍加载、0 uncaught；记录 404/console 计数并判级（正常挂载路径须 0）。

**C. 6 大商业重武 GLB 实装**
7. 映射与识别：WPN-01→`wpn_heavy_minigun`、02→`wpn_heavy_cannon_75mm`、03→`wpn_homing_missile_pod`、04→`wpn_hydraulic_ram_shield`、05→`wpn_chainsaw_greatsword`、06→`wpn_flame_thruster`；1P 6 项 `model:'glb', lod:0`；4P 4 项、32 车对应项 `model:'glb', lod:1`（如 1P 在 32 车模式请明确本地/敌车 LOD 规则并实测）；AI 敌车同规则；`modelName`/`lod`/`assetState` 探针可读。
8. 视觉比例/枢轴/朝向：GLB 底部枢轴贴合 Socket_H1~H4，不悬空/不埋入车身/不反向；车顶 6 管机枪、长管重炮、6 联导弹巢、前车头带刺钢盾、H3 双侧链锯（4 visuals）、车尾双喷火焰口一眼可辨；追尾相机不被自车武器挡住；4P 四格与 32 车中 LOD1 仍可辨（不糊成方块/消失）；截图 + 探针（模型包围盒/位置/缩放）证据。
9. 拾取突显/收起/后坐/枪口/喷火保留：0.25s 弹出+高亮、开火后坐/枪口光/双喷火锥、耗尽/击毁自动收起；Shared 材质不串闪（只升/只打一辆不闪他车）；Lv1→Lv3 武器数值（重炮 42→102.06、Lv3 射程 1.25/破甲 1.35）不回归；4P 互轰。
10. 回退：无挂载/disabled 时 `weaponAssets.{disabled:true,loaded:0}`、挂载 `model:'procedural'`、旧程序化 6 武完整可见/可开火；破甲/数值/冷却正常。

**D. Houdini 地标与峡谷岩壁**
11. 布局：3 座 `track_canyon_steel_arch_01`（起点与 t=0.34/0.67 检查点）、3 座 `track_broken_overpass_01`（t=0.03 右侧 + 0.47/0.79 外侧）、3 款 `canyon_cliff_rock_01~03` ×36=108 InstancedMesh；挂载时旧 `startGantry` 与旧 `wasteland-canyon-mesas` 隐藏且不重叠；回退/失败时旧门/旧台地恢复可见。
12. 尺寸与穿车：1× 16m 路拱门净宽 ≥19m（scale≈1.0）；2× 32m 路净宽/scale≈1.77（Dev 称 33.7m）；4× 64m 路 scale≈3.368、净宽≈64m；桥墩/断桥不得侵入行驶区（车/相机不穿模、不撞隐形）；4× 拱门高约 40m 观感是否可接受（过高压顶/遮天→P2 或 P1，按 Art §4 判断）；起点/检查点拱门在 1P 8 车、4P、32 车 4× 下均可见、不遮 HUD；实际驾车穿过 3 拱门与 3 断桥位置取证（截图/探针/距离）。
13. 地标形态/朝向/落位：拱门铁架与岩墩完整无缺面/黑面/z-fighting/悬空/倒置；断桥 Voronoi 断面/位置合理（右侧或外侧，不横挡路中）；刀削岩 3 款差异可辨、贴地/山体位置合理、LOD0/LOD1 切换；InstancedMesh 数量/位置/halfWidth+15..61m 检查；暖褐 tint 不破坏 Art 色盘；LOD1 在 32 车/4P 下正常、无闪烁。
14. 1P/4P/32 车：地标随 1×/2×/4× 路宽等比缩放、随检查点/起跑重置正确（二次开赛/换模式不残留/不消失）；出生点/幽灵半透明起步不穿拱门柱；0 console/page/failed/4xx。

**E. 视觉硬门禁（Art §4 五条）与审美目检**
15. **G1 赛道**：同口径独立重测 1P 追尾（6 帧中位 + 4P 四格/32 车 4×）：p10/p50、L<0.18/L<0.05、warmHi、dark/mid/warm、绿/粉/纯红/纯蓝/青；Dev 声明 p10 0.213/p50 0.283/dark18 7.0%/dark05 0%/warmHi 8.2%/60-30-10≈63.9/32.4/8.2；对照上轮 QA 基线（p10 0.225/p50 0.287/dark18 6.8%/warmHi 7.8%/62.4/33.3/11.1）判断是否回归；目检残阳氛围/新岩壁是否过橙/过曝/单调/低饱和洗白；最暗镜头 p10 是否仍 ≥0.18（上轮 P2 允许边界，如恶化按 P1/P2）。
16. **G2 HUD**：中文化/去模板英文/Synty 金属框/护甲条/装填环/4P 金属框/无挂载 0-404 不回归（可复用上轮 QA 检查）；HUD 与新拱门/地标不重叠/不遮字；4P 中缝模式条 0 重叠。
17. **G3 六重武**：6 大商业 GLB 造型清晰、比例与外挂效果符合决策 102/103 展板方向；抬取/开火/爆炸/锁定/盾/链锯/喷射表现保留；4P 不串号；LOD1 视觉可接受。
18. **G4 开火 VFX**：暗烟/火球/冲击环/遮挡/禁色/高亮等上轮达标项不回归；重武 GLB 后坐/枪口光/喷火锥位置对齐（不脱离炮口/喷口）；星形命中火花现状如实记录（上轮 P2）。
19. **G5 合规**：0 商业资产入 Git、零拷贝、0 盘符、0 晚建词、0 自行 Git、隔离 Chromium 未触人类 Chrome。
20. 逐条给出 Art §4 五门禁 PASS/FAIL 与证据；新增视觉若违反 §4-1/§4-3/§4-4 按 P1 处理，轻微观感列 P2。

**F. 回归、性能与 QA MP4**
21. 六套回归在 QA 目录独立复跑（不可只引 Dev 报告）：`check-wave31-lowpoly` **24/24**、`check-wave3-hotfix-r1` **42/42**、`check-wave3-deathrace-weapons` **52/52**、`check-decision90-w1` **56/56**、`check-wave2-canon-vehicles` **45/45**、`check-splitscreen` **49/49**；0 console/page/failed/4xx。沿用 env 重定向或复制改 OUT_DIR，不覆盖 Dev/QA 历史目录。
22. 性能/寿命：1P/4P/32 车 FPS（RTX 5090 记录硬件）；32 车 10s geometries/textures 趋势（对照 Wave 3 +46~+74、Wave 2 +201），新增 6 武 GLB/10 Houdini GLB/108 instanced 后是否额外泄漏；3 轮 32 车重武压力；无 30 分钟长稳/真机手柄/低端 GPU/移动端须如实注明。
23. QA 截图 ≥4：① 起点 34m 拱门+断桥+刀削岩（1P）；② 6 大重武 GLB 车顶/车头/车尾特写+开火爆炸（至少 3 重武同屏）；③ 4P 分屏 LOD1 重武+岩壁；④ 32 车 4× 穿过拱门/断桥（验证等比不穿车）；可加回退/无挂载图。
24. QA 版 H.264 MP4：`tmp/qa-wave31-r1/01_qa_feitucart_wave31_houdini_and_3d_weapons.mp4`，**≤10 MB**、H.264、1280×720、24fps、时长 ≥10s（若 ≤10MB 内可更长，覆盖全部画面）；实拍：起跑 34m 拱门/断桥/刀削岩 → 6 大商业 GLB 重武挂装/开火爆炸 → 4P 与 32 车 LOD1 穿拱门 → 无挂载回退（可选）；ffprobe 写入 report.json；抽 ≥8 帧用 `read_image` 亲眼目检（对照 Dev 图与决策 102/103 展板）。
25. QA 未改业务文件、零自行 Git、隔离 Chromium 未触人类 Chrome；正常挂载与无挂载默认路径均 0 console/page/failed/4xx；产物 `tmp/qa-wave31-r1/`。

### 3. 判定与回执
- **结论**：明确 PASS / FAIL；问题按 P0/P1/P2 分级并附复现证据；重点回答 PM 观察项：32 车 4× 拱门净宽/高度观感、拱门/断桥/岩壁是否穿车/悬空/重叠、6 大 GLB 的比例/朝向/枢轴/LOD1、G1 数值是否仍达标及其暖色占比、无挂载四路径与回退完整性、32 车几何增长、旧 P2 现状。
- **交付物（缺一不可）**：
  1. QA 报告：`SimpleFileBrain/QA/reports/QA_FeiTuCart_2026-12-20_T-CART-20261220-001_决策106_Wave3_1重武GLB与Houdini地标复测报告.md`（环境/源哈希、命令、A~F、Art §4 五门禁逐条、G1/几何/FPS 数值、六套回归、MP4 ffprobe、≥8 帧目检、问题分级、R1~R8、SWOT）；
  2. `tmp/qa-wave31-r1/`：`report.json`（checks/errors/recording）、QA 截图、QA MP4、抽帧、脚本/日志、suite 报告；
  3. 更新 `SimpleFileBrain/Human_AI_Sync_Info/Agent同步状态-测试.md`；
  4. 投递回执 **`R-CART-20261220-001-QA`** 至 `inbox-PM_Ops_FeiTuCart.md`。
- **不作为本单阻断但须报告**：真机手柄/30 分钟长稳/低端 GPU/移动端；武器 GLB 单 mesh 无组件级动画（转管/链锯齿）；32 车 4× 拱门 40m 高度观感；Synty 38 件全量装景；旧 P2 6 条现状（残阳暖感/降级泛白/菜单小字/星形火花/自检贴线等）。

## 4. 状态
- **当前状态**：`[DONE]`（QA 独立终验完成：**PASS（0 P0 / 0 P1 / 8 P2）**——Wave 3.1 三块交付全部成立，Art §4 五门禁全 PASS；六套回归 24/42/52/56/45/49 全过；`PM_Ops_FeiTuCart` 已于 2026-12-20 01:25 验收通过 **score 95/100**；PM 夜班决定将 P2-4 高饱和赛道色块升格 P1 → 已派 Dev `T-CART-20261220-002` 小修、随后 QA `T-CART-20261220-003` 聚焦复测）
- **派发时间**：2026-12-20 00:45
- **完成时间**：2026-12-20 01:20
- **完成度**：100%
- **交付回执**：`R-CART-20261220-001-QA` — **PASS（0 P0 / 0 P1 / 8 P2）**。环境：QA 自起独立 **dev-server 4210**（`tools/dev-server.mjs`→`tools/local-static-dev-server.mjs`，仅 ../SharedAssets 存在时注入 `window.__ftSharedAssetsMounted=true` 并挂载 `/shared-assets`；served index 含注入标记、工作区 index 干净、去标记归一换行后逐字节一致）与普通静态 **4211**（仅 engine/、无标记、`/shared-assets/...glb` 404）；4192/4196/4197 被与本轮无关的既有旧服务占用（4196/4197 无标记），QA 首次误用 4196 的套件结果**作废并在 4210/4211 全量重跑**，未杀不明进程；60 目标（index+58 JS+CSS）SHA-256 一致；6 重武 12 GLB（`wpn_heavy_minigun/cannon_75mm/homing_missile_pod/hydraulic_ram_shield/chainsaw_greatsword/flame_thruster` × LOD0/LOD1）+ Houdini 10 GLB（arch/overpass/rock01~03 × LOD0/LOD1）全 200 且与 `../SharedAssets` SHA-256 逐字节一致；正典 8、Synty 38、HUD manifest(120)+PNG 全 200+SHA；**挂载页面 `/shared-assets` 55 请求全 200**；63 业务文件前后哈希 changed=0；`git diff --cached` 空；未改业务文件、零自行 Git、未触人类 Chrome、隔离 Chromium；`.trash` git-ignored 旧 FBX 已排除记录。静态：main **835L**（PM split 836；≤850）、`WeaponAssetLibrary` **82L**、`HoudiniLandmarks` **181L**（≤420）、`WeaponMountVisuals` **300L**、`DeathRaceWeaponSystem` **254L**（≤450）、Scrap 339≤350、RaceMode 418≤420、`tools/local-static-dev-server.mjs` 327；0 空 catch；58 JS + check-wave31-lowpoly/hotfix/wave3/decision90-w1/wave2/split + dev-server + local-static-dev-server `node --check` 全过；仓内 0 商业 GLB/PNG（无 wpn_/track_canyon_/track_broken_/canyon_cliff_rock_ GLB）、tracked 商业二进制 0、tracked 媒体仅遗留 colormap.png+7 既有引擎 GLB、0 追踪 MP4、0 盘符、0 晚建聚落词。**零拷贝/加载**：`weaponAssets` 12/12、`houdiniAssets` 10/10 预载 0 failed；boot 异步不阻塞（title ~2s）；**故障注入**（abort `wpn_heavy_cannon_75mm.glb` + `track_canyon_steel_arch_01.glb`）：11/12 与 9/10 仍加载、failed 列表、0 page error/uncaught、重炮回退 procedural、arches 0→旧 gantry 恢复、overpasses 3/rocks 108 保留。**6 重武 GLB**：1P 6 项全 `model:'glb',lod:0`（modelName 匹配、链锯 4 visuals）、6 战术保持 procedural；4P 4 本地全 `glb,lod:1`（*.lod1.glb）；1P 32 车 `weaponLod()=1`（players>1||karts>=16）实测 lod1；12 武挂装正确 Socket_H1~H4、pop 1.00、耗尽收起；6 重武真实开火（机枪 230/tracers 4/hold .62；重炮 208/shell 1/hold .95；导弹 lock 1→missiles 2→220；冲击盾 shield 3/boost 2.2、正面 shield_front 免伤/背面仍伤/ram 36→181.8；链锯→202 freeze .09 4 视觉 timer；烈焰 boost→241 flame 1.57）；7~12 战术全通（EMP 3.89s/HP240、地雷、焦油 slow .52/HP242、霰弹→227.5、钩爪 slow 1.79、焊甲满 250+star 1.8）；Lv1 重炮 42→Lv3 **102.06**（dmg 75.6×1.8/range 1.25/pen 1.35）；4P 互轰 [250,250,250,250]→[208,230,250,250]；4P 四武不串号；03g 三 GLB 同屏（local 机枪 GLB0 + AI 重炮/导弹巢 GLB0）；无挂载四路径 `weaponAssets.disabled:true,loaded:0`、cannon procedural、HUD 名正常可开火。**Houdini**：`houdini-zero-copy` 3 arches@t=0/0.34/0.67、3 overpasses(18.5m, t=0.03/0.47/0.79 外侧)、3 款 rock ×36=108 实例（3 InstancedMesh；总 5）；挂载时 `gantryHidden:true,mesasHidden:true`（实测旧 startGantry.visible=false、旧 wasteland-canyon-mesas.visible=false）；**尺寸**：1× road16m→scale 1.0、clear 19m、bbox **34.23m 宽 × 12.0m 高**；4×（32 车）road64m→scale **3.368**、clear **64m**、bbox **115.38m 宽 × 40.4m 高**；**32 车群**（t≈0.29，横向 −27..27m）：maxAbsLateral **29.01m < 净宽半 32m**、0 辆减速/碰撞，06f/06g 实拍与 MP4 10.8/11.6s 帧 32 车均在路面内穿门、桥墩路外；1P t=0.34 实拍 02d→02e→02f（接近→穿门→已过）与 t=0.67 02g；4P/32 车 LOD1（lod=1）；四路径回退 `procedural-fallback`、旧门/旧台地可见；故障注入 arch LOD0 缺失→arches 0/旧门恢复/overpasses+rocks 保留。**Art §4 五门禁全 PASS**：G1 1P 6 帧中位 p05/p10/p25/p50=**0.158/0.217/0.243/0.271**（T-008 0.141/0.225/0.248/0.287；Dev 0.213/0.283）、L<0.18 **6.5%**、L<0.10 1.1%、L<0.05 **0%**、warmHi **7.1%**、warm 10.4、darkTone/midTone/warm **69.0/27.7/10.4**≈60-30-10、green/pink/pureRed/pureBlue/cyan 全 0、satHigh 8.7%（新岩壁使 0.1→8.7）、meanS 0.402；逐帧 p10 0.201–0.226（本轮全 ≥0.18）；4P 整幅（含 HUD 框）p10 0.152/p50 0.227/dark18 15.2/warmHi 1.5；起步拱门下帧 p10 0.139/p50 0.355/dark18 15.6/**warmHi 18.9%**；残阳暖感仍偏弱/沙尘米黄（P2）；02g 既有加速带 blue **16.8%**/blueHi 10.6%/yellow 3.6%、02f 路缘红白蓝块 red 0.8%/blue 0.9%（Wave2 既有，非新增非回归；P2，若按硬门禁口径可升 P1）。G2：`?shared=off`/flag/普通静态默认/普通静态 off 全 **0 请求/0×404/0 console/0 page/0 failed/4xx**；挂载 55 全 200；HUD 不回归（`.hc-bar`=Bar_MetalRusty01、`.hc-armor-fill`=Bar_Metal01、`.item-ring`=LoadingRing 绑 itemCooldown：s1 cd 0.24/show、s2 cd 0.19/op 0.87、冷却结束隐藏；4P 四格 Rusty01 9-slice+分项 PNG、0 重叠/截断；1080p 1P/4P 次级字 14–15、菜单 12/13/10/12/13<14→P2-1；旧英文 0、8 头像 8 个不同）。G3 PASS（上述）。G4 不回归：03b white88 0.5/greyLight 1.3、03f 2.1/5.8/2.7、4P P2 格 0.5/3.3/3.1/meanL 0.262；6 开火帧禁色 0、高亮≤2.9%；03b/03c/03d/03e/03f 重武 GLB 后坐/枪口光/喷火双锥对齐、暗烟+火球+冲击环、不遮视线；4.4s 帧见既有星形火花（P2）。G5 PASS。**六套回归（QA 目录复跑）**：check-wave31-lowpoly **24/24**、check-wave3-hotfix-r1 **42/42**（本轮未再现上轮 41/42 贴线）、check-wave3-deathrace-weapons **52/52**、check-decision90-w1 **56/56**、check-wave2-canon-vehicles **45/45**、check-splitscreen **49/49**，全 0 console/page/failed。**32 车 10s** geometries **223→225（+2）**、textures 77→77、3 轮 32 车重武压力 **+0**（Wave3 +46~+74、Wave2 +201 → 未新增泄漏、更稳）；FPS 1P **56.9** / 4P **56.4** / 32 车 **56.7**。**QA 版 MP4**：`tmp/qa-wave31-r1/01_qa_feitucart_wave31_houdini_and_3d_weapons.mp4`（H.264 High/yuv420p/1280×720/24fps/**355 帧/14.791667s/2,975,307B ≤10MB**；源 822 帧@55.63 crf28；分段：中文金属菜单→1P 起点 34m 拱门/断桥/刀削岩→检查点拱门穿行→3 重武 GLB 同屏→4P LOD1 四武→32 车群穿 40m 拱门→无挂载降级；18 抽帧实看 12 帧；0 错误）。**P2（8）**：①菜单小字 <14px@1080p；②G1 残阳暖感偏弱/沙尘米黄 + 边界（dark 69/mid 27.7、satHigh 8.7、起步帧 warmHi 18.9%、4P 整幅 p10 0.152）；③无挂载降级程序化车偏亮白（white75 22.1%/white88 9.6%/meanL 0.488，仅降级）；④既有加速带蓝白黄高饱和+红白蓝路缘（Wave2 资产，非新增；按硬门禁口径可升 P1）；⑤32 车 4× 拱门 40.4m 高/115.4m 宽体量巨大（可过不穿模，Dev 自认）；⑥G1 边界记录；⑦32 车几何 +2、压力 +0、FPS 记录；⑧6 重武 GLB 单 mesh 无转管/链齿组件动画。QA 报告：`SimpleFileBrain/QA/reports/QA_FeiTuCart_2026-12-20_T-CART-20261220-001_决策106_Wave3_1重武GLB与Houdini地标复测报告.md`；产物 `tmp/qa-wave31-r1/`（report.json 129/0 PASS 含 findings 8×P2/gates 全 PASS/recording/probes/supplement、record-report.json、QA 截图 29+ 张含 02a~02g/03g/06a~06g、18 抽帧、qa-wave31.mjs、qa-wave31-record.mjs、六套 suite 报告与日志、suites/check-decision90-w1.mjs）。QA 未改业务文件、零自行 Git、自评 94。

## 5. 评价（SWOT）
### QA 自评（`QA_FeiTuCart`，2026-12-20）
- **S**：自起 4210/4211 双服务（识别并弃用被不明旧服务占据的 4196/4197 的作废结果）；60 目标哈希（注入标记归一）；22 个新 GLB 全 200 且 SHA 逐字节；故障注入单项回退（11/12、9/10、0 arch→旧门恢复）；1P/4P/32 车 LOD 与 1P 32 车规则实测；拱门 1x/4x bbox 实测 34.23×12 / 115.38×40.4、净宽 19/64、32 车群 maxLat 29.01<32、实拍 06f/06g 与 MP4 10.8/11.6s；G1 6 帧中位+逐帧 + 4P/起步帧；G4 同口径烟区/P2 格；六套回归全过；自产 14.79s/2.98MB MP4 实看 12 帧；发现既有加速带蓝白黄高饱和与路缘红白块并量化（blue 16.8%）补上盲区。
- **W**：2× 路（16 车）未单独取图；断桥/岩壁仅目检+探针未逐实例统计；白闪未逐帧计时；MP4 展示段构图一般（AI 车贴近镜头）；起步拱门下 warmHi 18.9% 为单帧；未做真机/长稳/移动端；4P/32 车 LOD1 以单帧+探针目检为主。
- **O**：`qa-wave31.mjs`（129 检查）+ 拱门群拍/横向探针 + 故障注入 + 加速带测量可复用；`check-wave31-lowpoly` 24 项可入 CI；`local-static-dev-server` 本地注入可作为发布形态核验。
- **T**：既有加速带/路缘高饱和若按硬门禁口径为 P1 或需再一轮；32 车 4× 40m 拱门体量观感；残阳暖感弱/降级泛白/菜单小字/星形火花长期 P2；单 mesh 武器无组件动画限制「精美」上限。
- **自评得分**：94/100。
### PM 验收评分与复核（`PM_Ops_FeiTuCart`，2026-12-20 01:25）
- **验收结论**：QA 评审工作 **ACCEPTED** · **score = 95 / 100**（QA 自评 94）；**采纳 QA 对 Dev Wave 3.1 的 PASS 结论（0 P0/0 P1/8 P2，Art §4 五门禁全 PASS）**；**PM 夜班决定：P2-4 既有赛道高饱和原色升格为 P1，本夜由 Dev `T-CART-20261220-002` 小修，随后 QA `T-CART-20261220-003` 聚焦复测；P2-5 32 车 4× 40m 拱门与其余 P2 留 Wave 3.2**（记录于 `ProjectManager/夜班-2026-12-20.md` 决策 02）。
- **PM 独立复核**：QA `tmp/qa-wave31-r1/report.json` = **129/0、verdict PASS、errors 0**；六套回归 24/42/52/56/45/49；PM 自跑 ffprobe 复核 QA 版 MP4 = H.264 High / yuv420p / 1280×720 / 24fps / **355 帧 / 14.791667s / 2,975,307 B ≤10MB**；PM 亲眼目检 QA 5 图（`02g_qa_wave31_arch_067_approach.png`、`02a_qa_wave31_start_arch.png`、`03g_qa_wave31_3heavy_showcase.png`、`06g_qa_32cars_4x_arch_group_under.png`、`06c_qa_32cars_4x_arch_approach.png`）：34m 拱门/断桥/刀削岩氛围成立、3 重武 GLB 清晰、32 车 4× 穿过 115m 拱门且桥墩在路外；并确认 02g 车下大块蓝/白/黄面板为高饱和原色。
- **QA 本轮强项**：自起 4210/4211 双服务、60 目标 SHA、12 武器 GLB + 10 Houdini GLB 全 200 逐字节 SHA 与仓外一致；故障注入（abort 单个重炮 GLB + 拱门 GLB）：11/12、9/10 仍载、重炮回退 procedural、arches 0→旧 gantry 恢复、overpasses/rocks 保留；1P LOD0 / 4P 与 32 车 LOD1 实测；32 车 4× 拱门净宽 64m、maxLat 29.01<32、0 撞桥墩，06f/06g/MP4 10.8/11.6s 实证；四路径 0-404；32 车几何 +2（223→225）、压力 +0、FPS 56.9/56.4/56.7；发现 4196/4197 被无关旧服务占用后作废误用结果并在 4210/4211 重跑（未杀不明进程）。
- **对 P2-4 的 PM 复核（为何升 P1）**：QA 报告将 02g 蓝/白/黄大面板归为 Wave2 boostPads + makeBoostTexture；PM 核对 `engine/src/track-textures.js` 确认**主因是 `makeRampTexture()`（track-textures.js:187：`#1e88e5`/`#e3f2fd` 蓝白条纹 + `#ffd21f` 黄箭头，用于坡道顶面）**，另有 `track.js:584` 轮胎堆红/白/蓝、`makeCurbTexture()` 红白、`makeBoostTexture()` 橙黄、坡道侧边 `0xffc21a`。02g 整块路面被高饱和蓝白黄占据，与 Art §1「0 高饱和原色」及人类「彻底去马里奥化」核心要求冲突，且是追尾第一眼主视觉 → PM 升格 P1，本夜小修（只调色）更稳妥；P2-5 32 车 4× 拱门 40.4m 高/115.4m 宽仅体量大、无穿车/无桥墩入路，留 Wave 3.2 非等比限高（24–28m）。
- **其余 P2 移交 Wave 3.2**：残阳暖感/沙尘米黄（satHigh 8.7%、dark69/mid27.7、02a 单帧 warmHi 18.9%）、降级程序化车泛白、菜单小字 <14px@1080p、星形火花、单 mesh 武器无转管/链齿动画。
- **review_swot（PM，评 QA 工作）**：S=自起双服务 + 逐文件 SHA + 故障注入 + 32 车 4× 实穿实证 + 六套回归 + 发现端口被占后作废重跑；W=02g 高饱和蓝块误归因到 boost/curb（实为 ramp），G1 02a 单帧 warmHi 18.9% 与整幅 4P p10 0.152 未列为风险；O=`qa-wave31.mjs` 129 检查 + 单资产故障注入可入 CI；T=本夜 P1 小修后需 QA 快速复测色彩/G1 才能推仓。
- **交付确认**：QA 工单 T-CART-20261220-001 评审工作闭环；PM 已派 Dev `T-CART-20261220-002`（P1 小修：坡道/路缘/轮胎堆/加速带低饱和废土配色），完成后 QA `T-CART-20261220-003` 聚焦复测。
