<!-- ft-ticket-id: T-CART-20261220-007 -->
# 工单：T-CART-20261220-007

## 1. Agent
- **角色 ID**：`Dev_FeiTuCart`（废土狂飙·研发 · DSH）
- **所属项目**：`FeiTuCart`（废土狂飙）
- **优先级**：`P0`（决策 #109 · Wave 4.1 热修 · **唯一 P1**：32 车/标题 renderer 几何持续增长）
- **写域**：`code`（仅 `FeiTuCart/` 工作区；严禁改 `../SharedAssets`、FTCommonTools/他仓；0 商业 PNG/GLB/MP4/音频进 Git；0 盘符；0 晚建聚落词；`main.js ≤850`、新增/改模块 ≤420、0 空 catch；零自行 Git；**严禁关闭人类 Chrome / 禁 `taskkill /IM chrome.exe`**）
- **关联**：`T-CART-20261220-005`（Wave 4.1 Dev）/ `T-CART-20261220-006`（QA 复测 FAIL(P1)）/ 决策 #109 / 总宪章 v1.4
- **发起 / 验收人**：`PM_Ops_FeiTuCart`

## 2. 标题
`[P0·决策#109·Wave4.1 热修 P1] 修复 32 车与标题页 renderer 几何持续增长：几何释放审计 + 共享/缓存/正确 dispose，目标 32 车 10s+10s Δ≈0、标题零交互 30s Δ=0、createBuffer/deleteBuffer 稳态平衡`

## 3. 内容
> **背景**：QA `T-CART-20261220-006` 复测结论 **FAIL(P1)**：**自动化 182/182 通过、Art §4 G1–G5 全 PASS、9 套回归全过（20/25/24/42/52/56/45/49/24）**、HUD 0 px² 成立、近景黑烟 `#171412` / 焦褐碎屑 / 热路径减负达标；**唯一阻断 P1 = 32 车与标题页 renderer 几何持续增长**（不是一次性惰性上传）。其余 9 条 P2（远景 30m 黑烟不可辨、双层火锥仍红/米白锥观感、降级程序车残留偏白、A 残阳暖感未交付、B 60FPS headless 上限≈56、G1 取景敏感、p1fix 取景偶发等）已确认留 Wave 4.2，**本单只修几何泄漏 P1，不顺手改 P2/观感**。
>
> **QA 实证（`tmp/qa-wave41-r1/report.json` / `qa-wave41.mjs`，只读参考）**：
> - 32 车新开页 30s 预热后 10s+10s：renderer geometries **+53 / +36**（前一轮 Dev 自测 +139/+116；此前 QA 起点 +82/+77 等，均为持续增长）；
> - **标题页零交互**：`+4 / 4s`、探针 `+30 / 10s`；
> - **`createBuffer` 115 / `deleteBuffer` 0**（稳定窗口内只建不删）；
> - scene 唯一几何、textures、Wave4 池（512 胎印/24 路障/96 火星/3 油管）稳定，0 错误；
> - QA 判断：非一次性既有套件惰性上传，疑**既有重生/重新挂载/预览/展示几何未 dispose**；QA 建议做「R1 几何释放审计」后即可转 PASS。

### 唯一目标：让稳态 renderer 几何不再增长（真实释放/复用，不是放宽断言）
1. **定位（先测后改）**：
   - 用 `renderer.info.memory.geometries` / 拦截 `WebGLRenderer` 的 `createBuffer`/`deleteBuffer` 或 `THREE.BufferGeometry` 构造与 dispose（可在 debug/探针临时统计，或阅读 `tmp/qa-wave41-r1/qa-wave41.mjs` 的采样方式），定位**标题页零交互**每 10s +30 与**32 车**每 10s +36~+53 的几何创建来源（回溯调用栈/按场景类别分组：kart 模型/武器挂载/预览展示/道具/投射物/爆炸碎片/重生挂载等）。
   - 重点审计路径（按嫌疑排序，实际以定位结果为准）：① 标题/菜单的 3D 预览/展示循环（`main.js` 标题场景、车辆预览、武器/道具展示、preview 挂件）是否持续重建或 clone 几何；② 32 车 karts 重生/重新挂载/武器切换/击毁重建（`DeathRaceWeaponSystem`、`WeaponMountVisuals`、`WeaponAssetLibrary` clone、`models.js` 降级程序车逐次创建几何、车体/挂件替换）；③ 投射物/爆炸/道具/路障/油管/残骸生成（`WeaponProjectiles`、`DeathRaceHazards`、`Wave4EmotionJuice`、`items.js`、`effects.js` chunk 等）是否每次新建 `BufferGeometry`/材质而不复用池或未 dispose；④ 任何在逐帧/逐事件循环里 `.clone()` geometry/`new BufferGeometry` 的路径。
2. **修复**：
   - 能复用则共享/缓存：把重复创建的几何/材质按模板共享或预分配池化（尤其标题预览、武器挂件、kart 重生、投射物/碎片）；
   - 必须替换时**正确 `dispose()` 旧几何/材质/纹理**，并确保从场景移除，不留下孤儿；
   - 目标：**标题页零交互 30–60s renderer geometries Δ = 0（至少 ≤ +2 且不随窗口持续增长）；32 车新开页 30s 预热后 10s+10s 每窗 Δ ≤ +3（对照 Wave4 QA T-004 的 +2/+3；至少不能 +36/+53 持续增长）；稳态 `createBuffer ≈ deleteBuffer`（或 createBuffer 几乎为 0）；scene 唯一几何、textures、池 512/24/96/3 稳定；0 console/page/failed/4xx；FPS 无回退（headless ≈56–57）。**
   - 不改变任何玩法/视觉/手感/数值；不改 HUD 位置/黑烟/火锥/碎屑/降级车颜色/速度线/音效逻辑；不改 `WastelandTheme.js`；不动 `main.js` 行数门禁（840≤850，尽量在既有模块内完成；如必须改 `main.js` 不得超 850）。
3. **自检脚本**：
   - 新增 `tools/check-wave41-p1-geometry.mjs`（或扩展 `check-wave41-polish.mjs` 增加独立项）覆盖：标题页零交互 30s（或 2×10s+10s）renderer geometries Δ 目标；32 车新开页 30s 预热 + 10s+10s 每窗 Δ 目标与 createBuffer/deleteBuffer；scene/textures/池；0 错误；并把修复前（QA 数字）与修复后对照写入 `tmp/wave41-p1fix/report.json`；建议同时记录修复位置/根因清单。
   - 独立复跑 9 套：`check-wave41-polish` 20、`check-wave4-emotion-juice` 25、`check-wave31-lowpoly` 24、`check-wave3-hotfix-r1` 42、`check-wave3-deathrace-weapons` 52、`check-decision90-w1` 56、`check-wave2-canon-vehicles` 45、`check-splitscreen` 49、`check-wave31-p1fix` 24；四路径 0-404/0 音频/0×4xx/0 console-page-failed；G1 六帧中位保持（p10≈0.216/p50≈0.278/dark18≈6.7%/dark05 0/warmHi≈7.5/warm≈11.25/60-30-10≈66.8-28.55-5.85，QA T-006 受控值）；静态 main ≤850、新/改模块 ≤420、0 空 catch、`node --check`。
   - 产物写 `tmp/wave41-p1fix/`（report.json/summary.md/日志/必要时对照截图），不覆盖 `tmp/wave41-selfcheck/`、`tmp/qa-wave41-r1/` 与历史目录。
4. **红线/边界**：0 外部音频/0 商业 GLB/PNG/MP4 进 Git；`../SharedAssets` 只读；FTCommonTools 子模块不改；0 盘符；0 晚建聚落词；零自行 Git；未触人类 Chrome；不修改 QA 脚本/报告（可只读参考）。
5. **回执**：完成置 `[DONE]` + 自评，投递 **`R-CART-20261220-007-DEV`** 至 `inbox-PM_Ops_FeiTuCart.md`；同步工单、inbox-Dev、`Agent同步状态-研发.md`。PM 复核后派 QA `T-CART-20261220-008` 聚焦复测几何稳态（标题 30s + 32 车 30s 预热+10s+10s + createBuffer/deleteBuffer + 9 套回归 + Wave4.1 已达标项不回归），全过后 PM 终评 Wave 4.1 并单口推仓。

### 已知 P2（本单不做，留 Wave 4.2）
远景 30m 黑烟不可辨；双层火锥仍红/米白锥观感；降级程序车残留偏白（white75 8.5/meanL 0.393 已部分改善）；A 残阳暖感未交付；B 60FPS（headless ≈56 上限，减负已落地）；G1 自然取景敏感；p1fix 取景偶发；菜单小字/星形火花/32 车 4× 拱门 40.4m/单 mesh 武器动画。

## 4. 状态
- **当前状态**：`[DONE]`（Dev 自检 PASS；待 PM_Ops 复核与 QA `T-CART-20261220-008` 聚焦复测）
- **派发时间**：2026-12-20 18:57
- **完成时间**：2026-12-20 19:38
- **完成度**：100%
- **自评 [0-100]**：93（根因用 createBuffer/deleteBuffer + BufferGeometry 方法回溯 + 首次渲染对象审计定位：并非运行时持续 new，而是隐藏/屏外几何首次渲染上传 + 升级挂件按车重复建几何；修复后标题零交互 30s Δ=0、32 车 30s 预热后 10s+10s 两窗均 Δ=0、两页 createBuffer 0/deleteBuffer 0、textures 0、池 512/24/96/3 固定、0 错误、FPS 56.5 无回退；新自检 16/16；既有 9 套 20/25/24/42/52/56/45/49/24 全 PASS；四路径 0-404；WastelandTheme 未改、无玩法/视觉/HUD/音效改动。扣分：预热改为全场景 hidden+frustumCulled=false 一次渲染，启动时一次性基线几何上移（预热 0.5s 有一次性渲染开销），虽稳态零增长但启动峰值/首帧成本增加；未做 P2）
- **交付回执**：`[PENDING] R-CART-20261220-007-DEV` 已投递 `Agent_Inbox/inbox-PM_Ops_FeiTuCart.md`；产物 `tmp/wave41-p1fix/`

## 5. 评价（SWOT）
- Dev 自评：S 根因定位严谨——`createBuffer 115/deleteBuffer 0`、稳定窗 `setAttribute/clone/copy/dispose=0` 证明确非运行时持续 new；首次渲染对象逐帧审计锁定 32 车 `canonWeaponLv2Front/canonWeaponLv2Rack/canonArmorLv3` 等隐藏升级挂件 + 标题 `Effects/WeaponProjectiles/vehicle-lod 隐藏 LOD/canon 隐藏 LOD0/1` 的首次 GPU 上传。修复：`Wave4EmotionJuice` 预热扩展为 LOD0+LOD1 全 12 武器 + 120 道具池 + 通用隐藏子树（197 棵，y−600 离屏）+ 全场景 1518 个几何节点 frustumCulled=false 一次渲染，`renderer.render` 包装器在预热 0.5s 内前后强制/还原，预热后恢复全部 visible/position/frustumCulled 与 renderer.render；`CanonVehicleUpgradeMounts`/`ScrapUpgradeVisuals` 共享几何缓存（`art.geoCache`，按形状复用，dispose 仍逐一释放）；`main.js` 仅补 `weapons, renderer` 接线（840≤850）。实测标题 30s `236→236 Δ=0`、create 0/delete 0、textures 0；32 车 30s 预热后 `273→273→273`，两窗 Δ=0、两窗 create 0/delete 0、textures 0、池固定、0 错误、FPS 56.5；新自检 16/16；9 套回归 20/25/24/42/52/56/45/49/24 全绿；四路径 0 shared/0 音频/0×4xx/0 errors；G1 六帧中位两组均全门禁（wave41-polish p10 .202/p50 .265/dark18 8.5/warmHi 7.2/warm 9.9/darkTone 70.4/midTone 26.3；p1fix p10 .214/p50 .275/dark18 8.1/warmHi 9.4/warm 12.2/darkTone 65.4/midTone 33.4）；截图亲检标题与 32 车画面无变化。W 预热前置一次性渲染 1518 个可见几何 + 197 个隐藏子树（0.5s，启动/标题首帧有一次性开销；稳态 FPS 无回退 56.5），提高启动基线 geometries（属首用上传前移非泄漏）；未修任何 P2（远景黑烟/双层火锥观感/降级车残余泛白/残阳暖感/60FPS/G1 取景敏感/菜单小字）。O 若后续再降启动峰值，可把全场景预热限定为屏外可见几何/按赛道分段预热；共享升级几何可进一步减少常驻；QA T-008 可按 30s+10s+10s 与 create/delete 复核。T 既有 P2 留 Wave 4.2；共享资产/FTCommonTools/他仓零改；零自行 Git；未触人类 Chrome。

## 6. Dev 完工交付回执（2026-12-20 19:38）
- **根因（R1 审计）**：① `renderer.info.memory.geometries` 只在首次渲染时 +1；稳定窗 `BufferGeometry.setAttribute/clone/copy/dispose` 全 0、scene 唯一几何稳定 → 增长来自**已创建但未渲染的隐藏/屏外几何首用上传**，不是持续 new/未 dispose 泄漏。② 32 车：每车 Lv2/Lv3 装甲/武器挂件组隐藏，AI 逐辆升级首次显示时上传；`CanonVehicleUpgradeMounts` / `ScrapUpgradeVisuals` 还按车各建一套几何（32 车 × 多组）。首次渲染审计（`onBeforeRender` 包装）10s 窗内新几何 8 个中 6×`canonWeaponLv2Front` + 2×`canonWeaponLv2Rack` 全部为此类。③ 标题：attract 镜头移动/载具 LOD/首次武器挂载触发 `Effects` 池火球/环/烟、`WeaponProjectiles` 池、`vehicle-lod` 隐藏 `syntyBuggyLod1`、canon 隐藏 LOD0/1 车体首次上传。④ 既有 `_prewarmPools` 仅预热可见工厂组（120 道具 holder + 24 武器套件），且隐藏父节点未置可见，未覆盖上述对象。
- **修复**：`Wave4EmotionJuice.js`（345L≤420）：预热改 LOD0+LOD1 全 12 武器套件 + 原有 120 道具 holder；新增通用隐藏子树扫描（标题世界 197 棵，y−600 屏外、临时 visible、全几何节点 frustumCulled=false）+ 全场景可见几何节点 frustumCulled=false（标题 1518 个）；所有强制操作在 `renderer.render` 包装器内 apply/restore（每次渲染前强制、渲染后还原），预热 0.5s 结束后恢复原始 renderer.render 与全部 visible/position/frustumCulled；保留 `_prewarmInfo={targets,weapons,items,cull}` 只读探针。`CanonVehicleUpgradeMounts.js`（145L）：`sharedGeo` 按 `b:w:h:d` / `c:r:len:rx` 缓存，32 车共用；`ScrapUpgradeVisuals.js`（89L）：`cachedGeo` 同理，`disposeScrapUpgradeArt` 仍逐唯一几何 dispose。`main.js`（840≤850）：Wave4 参数补 `weapons: w.weapons, renderer`。**未改** HUD 位置/黑烟/火锥/碎屑/降级车颜料/速度线/音效/玩法/数值/主题；`WastelandTheme.js` 0 净改；未改 SharedAssets/FTCommonTools/他仓。
- **新自检 `tools/check-wave41-p1-geometry.mjs` 16/16 PASS**（`tmp/wave41-p1fix/report.json`）：静态（main 840≤850；juice 345/canon 145/scrap 89≤420；0 空 catch；5 文件 node --check；修复钩子与范围守卫）；标题零交互 30s：**236→236 Δ=0**、textures 76→76、**createBuffer 0 / deleteBuffer 0**、scene 唯一 144→156（瞬时挂载）、0 错误、`_prewarmInfo targets=197 weapons=24 items=120 cull=1518`；32 车独立新页 30s 预热 → 10s → 10s：**273→273→273（两窗 Δ=0/0）**、textures 77→77→77、**两窗 createBuffer 0 / deleteBuffer 0**、池 512/24/96/3 固定、scene 唯一 172→188→174（±20 瞬时挂件）、0 错误、FPS 中位 56.5（56.5/56.5/56.5）。before 对照（QA T-006）：标题 +4/4s、探针 +30/10s；32 车 +53/+36；create 115/delete 0。
- **九套回归**（`tmp/wave41-p1fix/suite-*`）：**wave41-polish 20/20、wave4 25/25、wave31-lowpoly 24/24、hotfix-r1 42/42、wave3 52/52、w1 56/56、wave2 45/45、splitscreen 49/49、p1fix 24/24**；全 0 console/page/failed/HTTP≥400；四路径（plainDefault/plainOff/mountedOff/mountedFlag）0 shared 请求、0 音频请求、0×4xx、0 console/page/failed（由 wave4 回归覆盖）。G1 六帧中位：wave41-polish `p10 .202 / p50 .265 / dark18 8.5% / dark05 0 / warmHi 7.2 / warm 9.9 / darkTone 70.4 / midTone 26.3 / satHigh 8.4 / green,pureRed,pureBlue 0`；p1fix `p10 .214 / p50 .275 / dark18 8.1% / dark05 0 / warmHi 9.4 / warm 12.2 / darkTone 65.4 / midTone 33.4 / satHigh 10.1 / green,pureRed,pureBlue 0`，均全门禁 PASS（零视觉改动；取景敏感如 QA 所述）。FPS（wave41-polish 3×2.4s 中位）：1P 56.6 / 4P 56.3 / 32 56.6，无回退。
- **产物** `tmp/wave41-p1fix/`（未覆盖历史目录）：`summary.md`、`report.json`、`01_title_zero_interaction_30s.png`、`02_32car_30s_warm_stable.png`、`suite-wave41-polish/`、`suite-wave4/`、`suite-wave31/`、`suite-hotfix/`、`suite-wave3/`、`suite-wave1/`、`suite-wave2/`、`suite-splitscreen/`、`suite-p1fix/` 及 9 份 `.log`；标题与 32 车截图已 `read_image` 亲检（与 QA 旧标题图/正常比赛画面一致，无视觉变化）。
- **限制**：预热 0.5s 一次性渲染全部场景可见+隐藏几何（启动/标题首帧一次性开销，稳态 create/delete=0、FPS 无回退），启动基线 geometries 上移属首用上传前移；未处理任何 P2；未触碰人类 Chrome；自启测试端口 4232 已关；4233 为既有监听进程（18:06 启动，非本单）未触碰；零自行 Git。等待 `PM_Ops_FeiTuCart` 复核并派 QA `T-CART-20261220-008` 聚焦复测几何稳态。

---

## PM 初审（`PM_Ops_FeiTuCart`，2026-12-20 19:40）
- **初审结论**：热修证据与根因分析初核通过（**待 QA `T-CART-20261220-008` 独立复测几何稳态与预热副作用，暂不终评**）。
- **PM 复核**：`Wave4EmotionJuice.js` **345L**（≤420；310→345）、`CanonVehicleUpgradeMounts.js` 145、`ScrapUpgradeVisuals.js` 89、`main.js` **840**（≤850，仅补 `weapons: w.weapons, renderer`）、`DeathRaceHazards.js` 226、`models.js` 1668（Wave4.1 降级车色）；0 空 catch；Dev report `tmp/wave41-p1fix/report.json` 16/16 errors 0；Dev 自测标题零交互 30s **236→236 Δ=0**、textures 76→76、createBuffer 0/deleteBuffer 0（QA 前 4s +4/探针 +30/10s、115/0）；32 车独立新页 30s 预热+10s+10s **273→273→273 Δ=0/0**（QA 前 +53/+36、前次 +82/+77）、textures 77 稳定、createBuffer/deleteBuffer 0/0、池 512/24/96/3 固定、scene 唯一 172→188→174（±20 瞬时）、FPS 中位 56.5；`check-wave41-p1-geometry` 16/16；9 套回归 20/25/24/42/52/56/45/49/24 全过；四路径 0-404/0 音频；G1 wave41 `.202/.265/8.5%/0/7.2/9.9/70.4-26.3/8.4`、p1fix `.214/.275/8.1%/0/9.4/12.2/65.4-33.4/10.1` 全门禁 PASS；`_prewarmInfo={targets:197, weapons:24, items:120, cull:1518}`。
- **根因（PM 采信但交 QA 复核）**：非持续 new/未 dispose 泄漏，而是「已创建未渲染」隐藏/屏外几何**首次进入视野才上传 GPU buffer**：32 车隐藏 Lv2/Lv3 装甲/武器挂件随 AI 逐辆升级首次显示（8 个新几何 6×`canonWeaponLv2Front`+2×`canonWeaponLv2Rack`）+ `CanonVehicleUpgradeMounts`/`ScrapUpgradeVisuals` 按车各建一套隐藏几何；标题 attract 镜头/LOD 切换/首次挂载触发 `Effects` 池、`WeaponProjectiles` 池、隐藏 `syntyBuggyLod1`、canon 隐藏 LOD0/1 首次上传；旧 `_prewarmPools` 仅预热可见工厂组，隐藏父节点未置可见。
- **修复（PM 复核）**：预热扩为 LOD0+LOD1 全 12 武器套件 + 120 道具 holder；通用隐藏子树预热（标题 197 棵，临时 visible、y−600 离屏、所有几何节点 frustumCulled=false）+ 全场景可见几何 frustumCulled=false（1518）；`renderer.render` 包装器每次渲染前 force(true)/渲染后 force(false)，预热 0.5s 结束**恢复原始 renderer.render 与全部 visible/position/frustumCulled**；`CanonVehicleUpgradeMounts` `sharedGeo` 按尺寸/旋转缓存（32 车共用 Lv2/Lv3 挂件几何）；`ScrapUpgradeVisuals` `cachedGeo` 同理 + dispose 仍逐唯一几何；`main.js` 仅补参数；不改玩法/视觉/手感/数值/HUD/黑烟/火锥/碎屑/降级车/速度线/音效、`WastelandTheme.js` 0 净改。
- **PM 移交 QA 重点（不预设结论）**：
  1. **P1 原证复测**：用 QA `qa-wave41.mjs` 同口径或等效测标题零交互 30–60s Δ（目标 0）、32 车独立新页 30s 预热+10s+10s 每窗 Δ（目标 ≤+3；Dev 0/0）、createBuffer/deleteBuffer、textures/scene/池、FPS；**追加 32 车 AI 升级/击毁重生/换武器实战 20–30s** 复测几何（根因即隐藏升级挂件首显）。
  2. **预热副作用/恢复（PM 重点）**：0.5s 预热临时 visible/y−600/frustumCulled=false + renderer.render 包装 force(true)/force(false)：QA 查首帧 0–1s 实拍（t=0/0.1/0.25/0.5/1s）是否出现隐藏对象/阴影/闪帧/异形；首帧卡顿/可交互时间/预热耗时；预热后 `renderer.render` 与 visible/position/frustumCulled 是否恢复（抽查标题隐藏组如 `syntyBuggyLod1`/canon LOD0/1/挂件/Effects 池仍隐藏，无残留 visible=true/y=−600/frustumCulled=false）；`_prewarmInfo`；内存基线上移是否合理（236/273 不再增长、无爆炸）；0 console/page/failed/4xx。
  3. **共享几何正确性**：`CanonVehicleUpgradeMounts` sharedGeo 按尺寸/旋转缓存下 32 车/4P/1P Lv1→Lv2→Lv3 装甲/武器挂件尺寸/朝向/位置/车型差异不串、不穿模/缺失/悬空/大小错；`ScrapUpgradeVisuals` cachedGeo + dispose 无重复 dispose/无错；升级/击毁/重生/换车/重开赛正常。
  4. **Wave 4.1 已达标项不回归**：优先复跑 QA `qa-wave41.mjs` 全量 182 检查（或完整等效）——HUD 0 px²（1P/4P×1280/1920）、近景黑烟 #171412/白星 addΔ ≤0/火星 active、双层火锥、焦褐碎屑、降级程序车、G1 受控、四路径 0-404/0 音频/0×4xx/0 console-page-failed；至少必须独立复验 HUD 0 px² + 黑烟/碎屑/火锥/G1（因预热 wrapper 改了 renderer.render 与 frustumCulled，需确认画面/性能/命中判定无变化）；9 套回归独立复跑 20/25/24/42/52/56/45/49/24；Art §4 五门禁复核。
  5. **静态/边界**：`main.js` 840≤850、`Wave4EmotionJuice` 345≤420、`CanonVehicleUpgradeMounts` 145、`ScrapUpgradeVisuals` 89、`DeathRaceHazards` 226；0 空 catch；`node --check`；改动范围仅上述文件 + `tools/check-wave41-p1-geometry.mjs` + 文档（`WastelandTheme.js` 0 净改、`models.js` 仍仅 Wave4.1 降级车色、HUD/黑烟/火锥/碎屑常量未动）；0 新外部音频/商业 GLB/PNG/MP4 进 Git；0 盘符；0 晚建聚落词；业务文件 changed=0。
  6. **QA 实录**：`tmp/qa-wave41-geom-r1/` 截图/抽帧 ≥6（标题 30/60s、启动 0/0.5/1s、32 车稳定、32 车升级挂件、HUD/黑烟/火锥/碎屑最终代码复验）；新 MP4 `tmp/qa-wave41-geom-r1/01_qa_feitucart_wave41_geom_final.mp4`（≤12MB/≥12s/1280×720 24fps）+ ≥8 抽帧；报告 `SimpleFileBrain/QA/reports/QA_FeiTuCart_2026-12-20_T-CART-20261220-008_决策109_Wave4_1_P1几何稳态聚焦复测报告.md`；回执 `R-CART-20261220-008-QA`；自起 4234/4235 或空闲端口（勿碰 4233 既有监听）；不覆盖历史目录。
- **下一步**：QA `T-CART-20261220-008` 聚焦复测 → 若 PASS 则 PM 终评 T-005/T-007 与 Wave 4.1、单口 commit & push、`GOAL_SATISFIED`；若仍 P1 则继续热修/重新判级。

### PM 阶段验收（`PM_Ops_FeiTuCart`，2026-12-20 20:23）
- **QA `T-CART-20261220-008` 结论：FAIL(P1)（0 P0 / 1 P1 / 6 P2）**：**T-006 的几何 P1 已关闭**（标题零交互 0–10–30–60s 236→236→236→236 Δ0/0/0；32 车新开页 30s 预热+10s+10s 273→273→273 Δ0/0；AI 全 Lv3+6 类武器击毁重生 25s Δ0/0；create/delete 0/0；FPS 56.3；共享几何 28×592 正确；启动 0–1s 实拍干净、warm title 1.98s、`_prewarmInfo 197/24/120/1518`、恢复完整；geom 23/23；9 套回归 20/25/24/42/52/56/45/49/24 全过；Art §4 全 PASS；四路径 0-404）。
- **但 T-007 引入 1× 新 P1 回归：预热恢复 clobber LOD** —— `Wave4EmotionJuice` L88-89/L103-104 `_prewarmForce(false)` 在 0.5s 窗口结束把 `main.js` L703→`CanonVehicleModelRig` L173-174 `setLod(1)` 置可见的 LOD1 恢复为 false；L116 状态缓存早退 → **双 LOD 都隐藏 → 2P/4P 全部车 visibleMeshes=0**（root=true, activeLod=1；T-006 基线 04/26 有车；当前 13/04/probe_4p 空路面；手动 setLod(0)→setLod(1) 恢复=6）；**32 车 1/32 远距 AI 隐形**；`syntyBuggyLod1` 5/5 hidden 疑同；不修则 4P 分屏不可玩。
- **QA 最小修复建议**：`_finishPrewarm()` 不调 `_prewarmForce(false)`（L104）；R2 系统排查预热窗口内所有游戏侧 visibility 变更（`setLod`/`visible`：canon LOD0/1、`vehicle-lod` 路边模型 `syntyBuggyLod1`、武器挂件 Lv2/Lv3、隐藏子树、Effects/WeaponProjectiles 池）；包装器 `renderer.render` 前后不要 blanket `force(true)/force(false)`，改为**逐对象快照当前 visible、渲染后按快照恢复**（不覆盖游戏在窗口内设置的可见性）；预热结束对所有车辆 rig 做 LOD 归位（`setLod(activeLod)` 等价同步，保证 `visibleMeshes>0`）；`syntyBuggyLod1` 与 T-006 基线对照（该可见的可见/该按 LOD 的按 LOD）；预热机制保留、几何稳态 Δ=0 不能回退。
- **6 P2（PM 接受，留 Wave 4.2，不进本单热修）**：预热恢复/启动项除 LOD 外正常；共享几何已验；Wave4.1 不回归已验（QA 边界 flake：低血火星 active 11、4P popup near-miss 覆盖但 overlap 空、FPS 55.98 vs 56.0）；剩余 Wave4.2 P2（残阳暖感/60FPS/远距黑烟/火锥观感/降级车残余白/G1 取景敏感/菜单小字/星形火花/单 mesh 武器/4× 拱门）；`syntyBuggyLod1` 待修后确认；预热 0.5s 首帧一次性开销（warm title 1.98s、FPS 无回退）。
- **PM 决定**：**派 Dev `T-CART-20261220-009` 热修2（P1）**：只修预热恢复 clobber LOD 与相关可见性状态 + 补 2P/3P/4P 每格卡丁车可见网格>0、32/32 AI 可见（含远距 1/32）、synty 状态、预热窗口 setLod(1) 不被覆盖、几何 Δ0 回归断言；扩展 `tools/check-wave41-p1-geometry.mjs`（或新工具）；9 套回归 + Wave4.1 已达标项 + 四路径保持；产物 `tmp/wave41-p1fix2/`；回执 `R-CART-20261220-009-DEV`。**T-007 暂不终评**，待 T-009 + QA `T-CART-20261220-010` 聚焦复测通过后终评 Wave 4.1、单口推仓。

### PM 终评（`PM_Ops_FeiTuCart`，2026-12-20 22:36）
- **终评结论**：**PASS → [DONE]** · **score = 92 / 100**（Dev 自评 93）；几何 P1 已由 QA `T-008/T-010` 确认关闭；本单引入的 1× 新 P1（预热恢复 clobber LOD）由 `T-CART-20261220-009` 修复并经 QA `T-010` 关闭（2P/3P/4P 8/8 可见、32/32 早晚可见、预热窗口 setLod(1) 不被覆盖、synty policy 一致）。
- **几何 P1 关闭证据（QA 终验）**：标题 0–10–30–60s 236→236→236→236 Δ0/0/0、create/delete 0/0、textures 77；32 车新开页 30s 预热+10s+10s 273→273→273 Δ0/0、textures 79→79→79、create/delete 0/0、池 512/24/96/3；AI 全 Lv3+6 类武器击毁重生 25s Δ0/0、create/delete 0/0、deathsDelta 7；FPS 中位 56.27；启动 0–1s 干净、warm title 1.71s、`_prewarmInfo 197/24/120/1518`、`_prewarm=null`/targets/cull 0/`_prewarmForce` undefined/renderer.render 原函数恢复/0 残留；共享几何 28×592 正确（badGeo 0、4P 4 车共享 28、plain 9/22、重生/换车/重开 28/28/28、无重复 dispose、0 错误）；9 套回归 20/25/24/42/52/56/45/49/24；四路径 0-404；Art §4 全 PASS；QA MP4 19.041667s/3,521,134 B/457 帧。
- **review_swot（PM）**：S=一次定位/关闭几何持续增长 P1，根因分析被 QA 反转验证（非持续泄漏而是首用上传），共享几何 28×592 正确，预热机制保留使 Δ0/0 不回退；W=预热 blanket force(false) 用构造时陈旧快照 + setLod 早退，导致新 P1（分屏车全不可见）由 T-009 热修2 收拾，二次返工；T=后续任何预热/延迟恢复逻辑须逐次快照恢复，勿再 blanket 改 `visible`；P2（预热 0.5s 首帧一次性开销等）留 Wave 4.2。
- **推仓**：本单由 PM 单口 commit & push；Wave 4.1 收口。
