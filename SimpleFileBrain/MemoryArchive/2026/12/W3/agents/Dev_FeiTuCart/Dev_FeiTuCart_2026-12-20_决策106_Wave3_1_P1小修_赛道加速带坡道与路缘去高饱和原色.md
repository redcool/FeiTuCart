<!-- ft-ticket-id: T-CART-20261220-002 -->
# 工单：T-CART-20261220-002

## 1. Agent
- **角色 ID**：`Dev_FeiTuCart`（废土狂飙·研发 · DSH）
- **所属项目**：`FeiTuCart`（废土狂飙）
- **优先级**：`P0`（夜班 · 决策 #106 Wave 3.1 · **P1 小修**：赛道程序化高饱和原色清零，Art §1/§4-1 视觉硬门禁）
- **写域**：`code`（仅改 `FeiTuCart/` 工作区；**严禁复制商业 PNG/GLB/MP4 进 Git、严禁改 `../SharedAssets`、严禁触碰中台/共享仓（含 FTCommonTools 子模块）、严禁触碰人类 Chrome（禁 `taskkill /IM chrome.exe`）、零自行 Git**）
- **关联**：`T-CART-20261219-008`（Wave 3.1 Dev）/ `T-CART-20261220-001`（QA PASS，8 P2 中 P2-4 被 PM 升格 P1）/ `T-CART-20261219-005`（Art 101 §1/§4 视觉硬门禁）/ 夜班日志 `ProjectManager/夜班-2026-12-20.md` 决策 02
- **发起 / 验收人**：`PM_Ops_FeiTuCart`

## 2. 标题
`[P0·夜班决策#106 Wave3.1·P1 小修] 赛道高饱和原色清零：跳跃坡道蓝白黄/红白路缘/轮胎堆红白蓝/加速带橙黄 → 废土低饱和锈黄/暗红/米白警示纹（保功能与 G1 数值，全回归保持）`

## 3. 内容
> **背景**：QA `T-CART-20261220-001` 终验 PASS（129/129、0 P0/0 P1/8 P2；6 重武双档 GLB、Houdini 拱门/断桥/108 刀削岩、四路径 0-404 与六套回归 24/42/52/56/45/49 全部通过）。QA 请 PM 定夺其 P2-4：既有赛道高饱和原色（非 Wave 3.1 新增、非回归）与 Art 101 §1「0 高饱和原色」/人类「彻底去马里奥化」冲突。**PM 夜班决定（已记 `ProjectManager/夜班-2026-12-20.md` 决策 02）：升格为 P1，本夜小修；只改配色/贴图，不改玩法逻辑。**
>
> **PM 复核定位（真因，比 QA 报告更精确）**：
> - QA 02g 图（`tmp/qa-wave31-r1/02g_qa_wave31_arch_067_approach.png`）车下整块 **蓝/白/黄** 发光面板是 **跳跃坡道顶面** `TX.makeRampTexture()`（`engine/src/track-textures.js:187`：`#1e88e5`/`#e3f2fd` 条纹 + `#ffd21f` 箭头，`track.js:643 rampMat`），**不是** `makeBoostTexture()`；坡道侧边 `track.js:644` `sideMat 0xffc21a` 同为亮黄。
> - `track.js:584` 轮胎堆 `colors = [0xe8322f 红, 0xf7f7f7 白, 0x1e6fe8 蓝, 0xf7f7f7 白]` → 02f 图弯道红/白/蓝块是它，不是路缘。
> - `engine/src/track-textures.js:79 makeCurbTexture()`：`#e8322f` 亮红 + `#fbfbf7` 白（红白路缘条）。
> - `engine/src/track-textures.js:168 makeBoostTexture()`：`#ff7a00/#ffb300` 橙黄发光 + `#fff6c2` 米白箭头（Wave 3 QA 的 G1 允许暖橙，但 PM 要求一并收敛到低饱和锈黄/赭黄，避免「荧光加速带」）。
> - 其他可能可见的高饱和原色：请自行全仓扫描 `engine/src/track*.js`、`track-textures.js`、`world/*.js`、`models.js` 中的 `#1e88e5/#e3f2fd/#ffd21f/#ffc21a/#e8322f/#f7f7f7/#1e6fe8/#fbfbf7/#ff7a00/#ffb300/#fff6c2/0x...` 等，确认 1×/2×/4× 路、检查点拱门下、32 车广道都能看到的面全部收敛；**功能红灯/倒计时灯/UI 警示可保留**（不计入赛道色盘），但赛道面（ramps/curbs/boost/tire stacks/sides/任何亮蓝标线）不得出现高饱和纯蓝、纯红、纯黄、大块纯白。

### 唯一目标：废土低饱和赛道配色（保功能、保 G1、保全部回归）
1. **跳跃坡道 `makeRampTexture()`**：蓝白条纹 + 亮黄箭头 → 暗铁底 `#2A2622` + 低饱和赭黄/锈黄箭头或警示斜纹（示例 `#C89B4A` / `#8A6A35`，可加米白 `#E6D8B8` 细线），不发光过曝、无纯蓝/大块纯白/亮黄；箭头/条纹仍清晰可辨为跳台（与普通柏油区分，最好带暗锈红警示边 `#6B3428`）；坡道侧边 `sideMat 0xffc21a` → 锈黄/暗赭（如 `0x9A7A3C`）。
2. **加速带 `makeBoostTexture()`**：橙黄/亮白箭头 → 低饱和锈黄/赭黄底（如 `#8A6A35`/`#B08A45`）+ 米白/暗铁箭头（如 `#E6D8B8`/`#2A2622`）；保留「加速带」识别度与滚动动画（逻辑/颜色常量名不变，`boostMat.color.setScalar(1.25)` 可降至 ≤1.05 避免荧光）；不可变成普通黑柏油看不见。
3. **路缘 `makeCurbTexture()`**：红白 → 暗锈红 `#6B3428` + 米白 `#D8CBA8`（或交替锈红/暗铁警示条），保留红白警示节奏但低饱和。
4. **轮胎堆 `track.js:584`**：红/白/蓝/白 → 暗锈红/米白/褪色军绿或低饱和赭灰（如 `0x6B3428`、`0xD8CBA8`、`0x4C564A`，删除纯蓝 `0x1e6fe8` 与亮红 `0xe8322f`、纯白 `0xf7f7f7` 可改米白）；保持三层轮胎的辨识与堆叠/旋转不变。
5. **不得改动**：`surface` 判定/坡道几何/加速逻辑/UBO/任何碰撞与物理、武器/地标/资产加载/HUD 逻辑、`main.js`（保持 ≤850）；不改任何 GLB/SharedAssets；不改布局/位置/尺寸（本轮只调色）。
6. **目标指标（与 QA 同口径，供其复测）**：
   - QA 02g 场景：`blue` 16.8% / `blueHi` 10.6% / `yellow` 3.6% → **blue/blueHi 趋近 0（≤0.5%），yellow 仅剩低饱和赭黄/米白（高饱和黄 0）**；02f 路缘/轮胎堆 red 0.8%/blue 0.9% → **纯蓝 0、亮红趋近 0，米白/暗锈红替代**；
   - G1 不回归：p10/p50/dark18/dark05/warmHi/60-30-10 保持合格（参考上轮 QA：p10 0.213–0.226/p50 0.283/dark18≤7.0%/dark05 0%/warmHi ≤10%（中位 7.1%，但 02a 单帧 18.9% 等边界）、60-30-10≈69/27.7/10.4）；新增暗锈/赭黄不要推高 warmHi 或造成死黑（若调色让 02g 区域亮度下降导致 dark18 超 10%，需平衡赭黄亮度/米白细线）；
   - 0 高饱和纯蓝/纯红/纯黄/粉紫/绿草坪可见；`satHigh` 应下降（QA 上轮 8.7%）。
7. **自检**：
   - 新增/扩展自检脚本（如 `tools/check-wave31-p1fix.mjs`）覆盖：ramp/curb/boost/tire 新色值断言（无 `#1e88e5/#1e6fe8/#e8322f/#ffd21f/#ffc21a/#f7f7f7/#fbfbf7` 等亮原色主色出现；若保留亮红功能灯须排除在赛道面之外）、1P 02g 场景与 02f 场景/4× 32 车场景截图、像素测量 blue/blueHi/yellow/satHigh + G1 p10/p50/dark18/warmHi/60-30-10（可用 QA 同口径，参照 `tmp/qa-wave31-r1/report.json` 方法与脚本；不要改 QA 目录）；
   - 六套回归在 `tmp/wave31-p1fix/` 下独立跑：`check-wave31-lowpoly` 24/24、`check-wave3-hotfix-r1` 42/42、`check-wave3-deathrace-weapons` 52/52、`check-decision90-w1` 56/56、`check-wave2-canon-vehicles` 45/45、`check-splitscreen` 49/49；四路径 0-404 不回归；0 console/page/failed/4xx；
   - 产物 `tmp/wave31-p1fix/`：`report.json`、修复前后对照（截图 02g 同机位/02f 路缘/轮胎堆/加速带/32 车 4×，图 + 像素数值）、summary.md，不覆盖 `tmp/wave31-selfcheck/`、`tmp/qa-wave31-r1/` 等历史目录。
8. **验证环境**：4190 未保证运行；自起独立 dev-server（如 `PORT=4212 node tools/dev-server.mjs`，只关自身子进程；项目使用 `tools/local-static-dev-server.mjs` 本地派生服务器，勿改 FTCommonTools 子模块）；另起无 `/shared-assets` 普通静态（如 4213）做四路径。测试前后业务文件哈希除本次改动的 `track*.js`/`track-textures.js` 外不变。
9. **回执**：完成置 `[DONE]` + 自评，投递 **`R-CART-20261220-002-DEV`** 至 `inbox-PM_Ops_FeiTuCart.md`；同步本工单、`inbox-Dev_FeiTuCart.md`、`Agent同步状态-研发.md`。PM 复核后派 QA `T-CART-20261220-003` 聚焦复测色彩/G1/回归，再终评 Wave 3.1 Dev 并单口推仓。

### 红线（不可越过）
- 0 商业 PNG/GLB/MP4 进 Git；不改 `../SharedAssets`；不改 FTCommonTools 子模块；不改 `main.js` 行数门禁（≤850）；新/改模块 ≤450、0 空 catch；0 盘符；0 晚建聚落词；零自行 Git；未触碰人类 Chrome/他仓。
- 只改赛道程序化配色/贴图与对应自检；不顺手做其他 P2（残阳暖感/降级泛白/菜单小字/拱门限高/星形火花留 Wave 3.2）。

## 4. 状态
- **当前状态**：`[DONE]`（Dev 自检 PASS，待 PM_Ops 复核 / QA 聚焦复测）
- **派发时间**：2026-12-20 01:27
- **完成时间**：2026-12-20 01:46
- **完成度**：100%
- **自评 [0-100]**：94（只调色不改逻辑；坡道/路缘/加速带/轮胎堆/旧程序化赛道贴图全部去高饱和；24/24 + 六套 24/42/52/56/45/49；G1 与四路径不回归；仅 `track.js`/`track-textures.js` 业务改动。扣分点：`track.js` 既有 legacy 810L 未拆；02g 坡道单帧 dark18 18.5% 偏暗但非 G1 标准镜头；52/4P 外未见新增视觉瑕疵）
- **交付回执**：`[PENDING] R-CART-20261220-002-DEV` 已投递 `Agent_Inbox/inbox-PM_Ops_FeiTuCart.md`；产物 `tmp/wave31-p1fix/`

## 5. 评价（SWOT）
- Dev 自评：S 只改颜色、不动几何/碰撞/加载/HUD/逻辑；坡道由蓝白黄大板改为暗铁底+赭黄斜纹+米白箭头+暗锈红边，路缘暗锈红/米白，加速带低饱和锈黄+米白箭头+暗铁描边（scalar 1.02，滚动保留），轮胎堆暗锈红/米白/军绿三层；顺带收敛未直接可见的旧 barrier/rail/grass/checker/asphalt/stripe 贴图。02g 同口径 blue/blueHi/yellow 本函数实测 7.2/4.8/2.8% → 0.1/0/0%，02f blue/redHi 0.4/0.2% → 0.1/0/0%；32 车 4× 与 4× 坡道 blue 0.1%、yellow 0~0.1%；加速带 scalar=1.02、滚动偏移仍动。W `track.js` 既有 legacy 810L 未拆（本轮只调色）；02g 坡道暗铁单帧 p10 0.125/dark18 18.5% 偏暗但不死黑（G1 6 帧中位 p10 0.218/p50 0.275/dark18 6.4%/dark05 0%/warmHi 6.9%/satHigh 8.5%，60-30-10≈67.6/29/10.7，不回归）；Wave2 首次 44/45 为 weapon-kill burst 时序偶发、复跑 45/45。O 可把 P1 色板断言并入日常门禁；后续若允许可拆 track.js 配色常量。T 其他既有 P2（残阳暖感/降级泛白/菜单小字/星形火花/40m 拱门）留 Wave 3.2；商业资产与共享服务器红线不变。

## 6. Dev 交付回执（2026-12-20 01:46）
- **改动文件**：`engine/src/track-textures.js`（257L）：`makeRampTexture()` 暗铁底 `#2A2622` + 赭黄/暗赭斜纹 `#8C764E/#6E5D3F` + 米白内线 `#E6D8B8` + 赭黄箭头 `#B89F6E` + 暗锈红框 `#6B3428`；`makeCurbTexture()` `#6B3428/#D8CBA8`；`makeBoostTexture()` 低饱和 `#7E6B48/#9B8458` + 米白箭头 `#E6D8B8` + 暗铁描边 `#2A2622`；`makeAsphaltTexture()` 边线 `#D8CBA8`、中线 `#B29A6A`、车道虚线米白；`makeBarrierTexture()` 锈红/赭黄/军绿/米白；`makeRailTexture()` 米白+军绿；`makeGrassTexture()` 干枯尘地；`makeCheckerTexture()` 米白/暗铁；`makeStripeTexture()` 默认米白/锈红。`engine/src/track.js`（810L legacy）：轮胎堆 `colors=[0x6B3428,0xD8CBA8,0x4C564A,0xD8CBA8]`（三层堆叠/旋转不变，底胎暗铁）；坡道 `sideMat 0xFFC21A→0x7C6748`；`boostMat.color.setScalar(1.25→1.02)`，`boostMesh.onBeforeRender` 每次绘制重钉 1.02（抵消主题 `boostPads` 橙色覆盖；仅颜色）。新增 `tools/check-wave31-p1fix.mjs`（24 项）。
- **未改**：`surface` 判定/坡道几何/加速逻辑/UBO/碰撞物理、武器/地标/资产加载/HUD/菜单、`main.js`、`WastelandTheme.js`、`items.js`、`../SharedAssets`、FTCommonTools 子模块；无新 GLB/PNG；零自行 Git。
- **前后像素（本自检同一函数；QA 原图只读复制为 before）**：02g 坡道 full `blue/blueHi/yellow`：QA 报告 16.8/10.6/3.6%；本函数实测 QA 原图 **7.2/4.8/2.8%**（lower 8.9/5.8/4.8）→ 修复后 **0.1/0/0%**（lower 0.1/0/0），green/pureBlue/pureRed 0；satHigh 11.3→10.7%，warmHi 5.5→3.5%；坡道 full p10 0.135→0.125、p50 0.289→0.241、dark18 14.4→18.5%、dark05 1.2→0.4%（暗铁坡面，不死黑）。02f 轮胎堆：本函数实测 QA 原图 `blue/redHi 0.4/0.2%` → **0.1/0%**，green/pureBlue/pureRed 0。32 车 4×：blue 0.1/blueHi 0/yellow 0/redHi 0/green 0；4× 坡道特写 blue 0.1/blueHi 0/yellow 0.1/redHi 0。加速带：blue 0.1/blueHi 0/yellow 0/satHigh 5.0%，材质 scalar=1.02，`map.offset.y` 320ms 内 -0.328→-0.836（滚动保留）。G1 追尾 6 帧中位：p10 0.218 / p50 0.275 / dark18 6.4% / dark05 0% / warmHi 6.9% / satHigh 8.5% / darkTone 67.6 / midTone 29.0 / warm 10.7；对照 QA 上轮 0.217/0.271/6.5/0/7.1/8.7/69/27.7/10.4 不回归（warmHi/satHigh 略降）。四路径回退均 0 请求/0×4xx/0 console/page/failed，旧门/旧台地可见、cannon 程序化、可开赛。
- **验证**：`tools/check-wave31-p1fix.mjs` **24/24 PASS**（`tmp/wave31-p1fix/report.json`）；六套独立回归 **24/24、42/42、52/52、56/56、45/45、49/49**（副本 `tmp/wave31-p1fix/suite-wave31/`、`suite-hotfix/`、`suite-wave3/`、`suite-wave1/`、`suite-wave2/`、`suite-splitscreen/`）；全部 0 console/page/failed/HTTP≥400。Wave2 首次 44/45（weapon kill burst 时序偶发，单独复跑 45/45，非本轮代码路径；已在 summary 记录）。静态 `node --check` 通过、0 空 catch、`main.js` 未改 ≤850；`track-textures.js` 257≤450；`track.js` 既有 legacy 810L 仅颜色 3 处；`track.js`/`track-textures.js` 旧亮色 token 扫描 0；仅这两份业务文件本轮改动（其余 `engine/src` modified 为 T-008 上一单已报文件）。
- **产物** `tmp/wave31-p1fix/`（未覆盖 `tmp/wave31-selfcheck/`、`tmp/qa-wave31-r1/`、`tmp/wave3-hotfix-r1/`）：`before_ramp02g.png`、`before_tires02f.png`（QA 原图只读复制）；`02g_ramp_fixed.png`、`02f_tires_fixed.png`、`04_boost_pad_fixed.png`、`01_g1_chase_fixed.png`、`05_32car_4x_fixed.png`、`05b_32car_4x_ramp_fixed.png`、`06_fallback_plain_static.png`；`summary.md`、`report.json`、六套 `suite-*` 与日志。截图均已 `read_image` 亲眼目检（坡道暗铁/赭黄斜纹/米白箭头/暗锈红框；轮胎堆暗锈红/米白/军绿交替；加速带低饱和赭黄+米白箭头；32 车 4× 广道）。
- **限制**：`track.js` 为既有 legacy 810L（本轮严格只调色未重构）；02g 坡道暗铁单帧 dark18 18.5%、p10 0.125 偏暗但画面可读且 G1 标准镜头不回归；02f 轮胎堆特写包含未改的锈红拱门/岩壁，整幅 satHigh 15.5%，轮胎本身已无高饱和原色，G1 全局 satHigh 8.7→8.5；Wave3 主赛道可见路缘实际由 `WastelandTheme` 的 `texHazard` 覆盖，`makeCurbTexture()` 已按工单改暗锈红/米白供未覆盖路径；未做真机/长稳；其余既有 P2 留 Wave 3.2。等待 `PM_Ops_FeiTuCart` 复核并派 QA 聚焦复测。

---

## PM 初审（`PM_Ops_FeiTuCart`，2026-12-20 01:51）
- **初审结论**：小修交付与证据初核通过，**移交 `QA_FeiTuCart` `T-CART-20261220-003` 聚焦复测**；本单终评与 Wave 3.1 Dev 终评待 QA 回执。
- **PM 复核**：改动仅 `track-textures.js`（257L）与 `track.js`（3 处颜色）+ 自检/文档；`surface`/几何/物理/UBO/加载/武器/HUD/菜单/`main.js`/`WastelandTheme` 未改。Dev 自测 02g `blue/blueHi/yellow` 7.2/4.8/2.8%→0.1/0/0%、02f 0.4/0.2→0.1/0%、32 车 4× 0.1/0/0/0、加速带 0.1/0/0 satHigh 5.0% + 滚动保留；G1 6 帧中位 p10 0.218/p50 0.275/dark18 6.4%/dark05 0%/warmHi 6.9%/satHigh 8.5%/60-30-10 67.6/29.0/10.7（对照 QA 上轮 0.217/0.271/6.5%/0%/7.1%/8.7%/69-27.7-10.4 不回归）；`check-wave31-p1fix` 24/24 + 六套 24/42/52/56/45/49（Wave2 首次 44/45 weapon-kill burst 时序偶发，单独复跑 45/45）；四路径 0-404；0 新媒体进 Git、0 自行 Git、未触人类 Chrome/SharedAssets/FTCommonTools。
- **PM 亲眼目检 5 图**：`02g_ramp_fixed.png`（暗铁底+赭黄斜纹+米白箭头+暗锈红框，旧蓝白黄大板消失，跳台仍清晰可辨）、`02f_tires_fixed.png`（暗锈红/米白/军绿三层轮胎，无红白蓝块）、`04_boost_pad_fixed.png`（低饱和锈黄/米白加速带+暗铁描边，仍可辨）、`05b_32car_4x_ramp_fixed.png`（4× 坡道低饱和）、`01_g1_chase_fixed.png`（G1 追尾正常）；整体更贴合 Art 101 §1 与「真废土死亡飞车」。
- **移交 QA 重点**：① 02g 暗铁坡道单帧 Dev 自述 p10 0.125/dark18 18.5% 偏暗但不死黑——QA 目检是否仍可读/是否列 P2；② 02f 特写因未改拱门/岩壁整幅 satHigh 15.5%（轮胎本身无高饱和、G1 全局 8.7→8.5%）——QA 确认非轮胎/路缘问题；③ Wave3 可见路缘实际由 `WastelandTheme` `texHazard` 覆盖，`makeCurbTexture()` 已改但可见路缘需 QA 目检是否仍有红白/高饱和；④ 加速带/坡道可辨性与 `surface='boost'/'jump'` 功能、滚动保留；⑤ G1 全局不回归、Art §4 五门禁复核、七套回归（Wave2 时序偶发如实复现/复跑）、四路径 0-404、32 车几何/FPS；⑥ QA 新短版 ≤10MB MP4（确保最终视频不再出现旧蓝白黄坡道）。
- **下一步**：QA `T-CART-20261220-003` 聚焦复测 → 全过则 PM 终评本单与 Wave 3.1 Dev `T-CART-20261219-008`、单口 commit & push、`GOAL_SATISFIED` 唤醒顶层 PM；若仍 P1 则按夜班规则再定。

### PM 终评（`PM_Ops_FeiTuCart`，2026-12-20 02:15）
- **终评结论**：**PASS → [DONE]** · **score = 94 / 100**（Dev 自评 94；QA `T-CART-20261220-003` 聚焦复测 PASS）
- **依据**：
  - QA `T-003`：**137/137、0 P0/0 P1/9 P2、Art §4 五门禁全 PASS**；高饱和原色清除目标达成、旧 P2-4 关闭；02g 坡道 `blue/blueHi/yellow` 16.8/10.6/3.6%→**0.1/0/0%**、02f 轮胎 0.9/0.4/0.8→**0/0/0%**、加速带 **0/0/0%**（satHigh 5.0%、`map.offset.y` 滚动保留、scalar 1.02）、32 车 4× 坡道 **0.1/0/0.1/0/0%**；四元色/粉紫/青 0；red 5.6% 为暗锈红框；G1 不回归（p10 0.221/p50 0.274/dark18 7.3%/dark05 0%/warmHi 7.1%/60-30-10≈68.5/27.6/10.0）；目检坡道/轮胎/加速带/路缘一眼可辨、无旧蓝白黄残留；改动边界仅 `track-textures.js`（257L）与 `track.js` 3 处颜色（QA git diff 逐 hunk）；七套回归 24/24/42/52/56/45/49（Wave2 首跑 44/45 时序偶发复现并复跑 45/45）；四路径 0-404；32 车/LOD1/64m/scale 3.368 保持；QA 新版 MP4 13.083333s/1,921,788 B（PM ffprobe 复核并目检 5 图）；63 业务文件 changed=[]；0 商业媒体进 Git、0 自行 Git、未触人类 Chrome/SharedAssets/FTCommonTools。
  - P2：02g 暗铁特写偏暗（裁切 p10 0.106/p50 0.240/dark18 16.9%，可辨、非 P1）；satHigh 9.4%（来自未改橙岩/残阳）与 02f 特写 23.7%（含岩/日）；Wave2 时序偶发（自检等 destroyed 后 1–2 帧加固）；旧 P2（残阳暖感、降级泛白、菜单小字、星形火花、32 车 4× 拱门 40.4m、单 mesh 动画）——全部登记 Wave 3.2（夜班日志决策 03）。
- **review_swot（PM）**：S=一轮只调色即关闭 02g 蓝白黄大板、02f 红白蓝轮胎/路缘、加速带橙黄与 32 车 4× 坡道，跳台/加速带仍可辨且功能不变，G1 与七套回归零回归，改动边界干净（2 文件、surface/几何/物理未动）；W=02g 暗铁特写偏暗、satHigh 未显著下降（源自未改岩/日）、Wave2 时序偶发；O=QA 同口径色块/边界/回归脚本可作后续赛道调色门禁；T=P2 观感若久拖影响“精美终极合龙”上限。
- **推仓**：本单与 Wave 3.1 全部改动由 PM 单口 commit & push；Wave 3.1 双线验收闭环。
