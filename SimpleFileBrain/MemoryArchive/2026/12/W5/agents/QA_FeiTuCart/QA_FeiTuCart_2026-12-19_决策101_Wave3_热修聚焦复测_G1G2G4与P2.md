<!-- ft-ticket-id: T-CART-20261219-008 -->
# 工单：T-CART-20261219-008

## 1. Agent
- **角色 ID**：`QA_FeiTuCart`（废土狂飙·测试 · DSH）
- **所属项目**：`FeiTuCart`（废土狂飙）
- **优先级**：`P0`（决策 #101 Wave 3 · 热修聚焦复测：Art §4 G1/G2/G4 + P2 + 回归）
- **写域**：`test`（**只测不改业务代码**；只写 `tmp/qa-wave3-hotfix-r1/` 与 `SimpleFileBrain/QA/reports/`；零自行 Git）
- **被验对象**：`T-CART-20261219-007` / `R-CART-20261219-007-DEV`（Dev 热修），并关联 `T-CART-20261219-004`（原始交付）与 `T-CART-20261219-006`（QA 上轮 FAIL 基线）
- **视觉准绳**：`SimpleFileBrain/ArtDirection/决策101_废土死亡飞车_赛道LookDev与金属HUD及武装突显视觉规范.md` §1~§4 + 仓外视觉板
- **发起 / 验收人**：`PM_Ops_FeiTuCart`

## 2. 标题
`[P0·决策#101 Wave3·热修聚焦复测] T-CART-20261219-008：复验 Dev 热修 T-007 的 4 项 P1（G1 赛道亮度/暗部/60-30-10、G2 无挂载默认 0-404、Synty 护甲条/装填环/4P 金属框、G4 暗烟/遮挡）+ P2 复核 + 四套回归（52/56/45/49）与热修 42/42，并录制 QA 版热修 MP4`

## 3. 内容
> **⚠️ 安全红线**：**严禁关闭、杀掉或干扰人类打开的任何 Chrome！绝对禁止 `taskkill /IM chrome.exe`！** 只用隔离临时 Chromium（临时 profile、`--headless=new`），只关闭自身子进程。
> **写域红线**：不修改 `engine/`、`content/` 业务代码；不覆盖 `tmp/wave3-selfcheck/`、`tmp/wave3-hotfix-r1/`（Dev 目录）、`tmp/qa-wave3-r1/`（QA 上轮目录）；本项目为 `tmp/qa-wave3-hotfix-r1/`；零自行 Git；不触碰中台/他仓。

### 0. 输入与上轮基线
- **本轮 Dev 热修工单/回执**：`SimpleFileBrain/Human_AI_Sync_Info/agents/Dev_FeiTuCart/Dev_FeiTuCart_2026-12-19_决策101_Wave3_热修_审美硬门禁P1四项修复.md`（回执含前后对照）
- **Dev 热修证据（只读）**：`tmp/wave3-hotfix-r1/`（`summary.md`、`report.json`、`01_main_menu_hotfix.png`、`02_chase_g1_new.png`、`03_hud_loading_ring_fire.png`、`04_cannon_explosion_darksmoke.png`、`05_flamethrower_dark_smoke.png`、`06_4p_metal_frames.png`、`07_4p_dark_smoke.png`、`08_4p_1080_frames.png`、`09_plain_default_no404.png`、`10_mounted_shared_off.png`、suite 报告）
- **上轮 QA 基线（只读）**：`tmp/qa-wave3-r1/`（report.json 102/0 FAIL(P1)、`qa-wave3.mjs`、像素/VFX 测量脚本、四套 suite 报告、QA 版 MP4、截图/抽帧）与 `SimpleFileBrain/QA/reports/QA_FeiTuCart_2026-12-19_T-CART-20261219-006_决策101_Wave3审美硬门禁复测报告.md`
- **本轮新增/改动重点**：`tools/dev-server.mjs`（`__ftSharedAssetsMounted` 注入 + `injectHtmlHead`）、`engine/vendor/FTCommonTools/static-dev-server/*`（如改）、`engine/src/assets/SharedAssetGate.js`、`vehicles/CanonVehicleAssets.js`、`ui/SyntyHudTheme.js`、`world/WastelandTheme.js`、`world/CanyonDecor.js`、`weapons/WeaponProjectiles.js`、`DeathRaceWeaponSystem.js`、`hud.js`、`styles.css`、`multiplayer/SplitScreenHudManager.js`、`menu.js`、`tools/check-wave3-hotfix-r1.mjs`
- **Art 规范 §4 五条硬门禁**：G1 赛道（0 绿/红白/粉紫；60/30/10；暗部 ≥18%；夕阳+尘雾+峡谷层次）；G2 HUD（真实消费 Synty PNG：主框/护甲条/武器槽/图标/按钮/装填环；无挂载哑光 CSS 且 0-404/0 console error；旧英文清零；中文清晰）；G3 六重武（0.25s 弹出、Socket 双 LOD、高亮、HUD 图标/中文名、耗尽/击毁收起、4P 不串号）；G4 开火 VFX（§3 色带、无禁色、火球+暗烟+冲击环、不遮视线）；G5 合规（0 商业 PNG/GLB 入 Git、0 盘符、0 晚建词、0 自行 Git、未干扰人类 Chrome）。

### 1. PM 对热修的初审已核（QA 独立复验）
- Dev 回执自述（**需 QA 用自己采集/脚本复现，不可照抄**）：
  - **G1**：QA 同口径 1P 追尾场景区（x20–82%/y20–72%）`p05/p10/p25/p50 = 0.009/0.022/0.056/0.158 → 0.155/0.233/0.248/0.288`；`L<0.18/L<0.10/L<0.05 = 58.1/40.7/19.3% → 5.8/1.4/0.0%`；`warmHi 30.7→7.6%`；`darkTone/midTone/warm = 63.2/11.3/30.7 → 62.3/33.1/10.8`；绿/粉/纯红/纯蓝 0。改动：ACES exposure 1.12；环境光 0.86 + 半球 1.52 + 定向 2.25；路面/焦土 albedo 提亮；崖壁低饱和暖褐；天空压暗、暖地平线收窄；`#game-canvas` `saturate(0.74)`。
  - **G2 无挂载默认**：`tools/dev-server.mjs` 仅在 `../SharedAssets` 存在时注入 `window.__ftSharedAssetsMounted = true`；`SharedAssetGate` 无标记默认跳过全部 `/shared-assets` 请求；普通静态服务无挂载默认 **0 请求/0×404/0 console/0 page/0 failed**，HUD 哑光、装景 74 件、正典程序化、可开赛；挂载路径 33 个 `/shared-assets` 请求全 200（8 canon GLB + 10 kit GLB + HUD manifest/12 PNG），8+10+HUD 全加载。
  - **G2 HUD**：1P 护甲条真实渲染 `Bar_MetalRusty01 + Bar_Metal01`；装填环真实渲染 `LoadingRing` 并绑定 `kart.itemCooldown`（开火 70ms `.item-ring.show=true`、opacity≈0.70、cooldown 0.21s）；4P 每格 `.split-hud` Rusty01 9-slice + 暗铁底衬 + 角标，`.sp-top` RustyMed02、`.sp-meta` RustyMed01、`.sp-item` RustyNode03、`.sp-armor` MetalRusty01、fill Metal01；4P `clipped=[]`、模式条 0 重叠；4P @1920×1080 `sp-combat/sp-item-name/sp-speed-small` 均 14px。
  - **G4**：烟雾 `smokeLight #3A322A / smokeGrey·smokeDark #2A2622`；爆炸暗烟 alpha 0.55、寿命 0.65–1.15s、尺寸缩小；`_burstSmoke` alpha 0.42；4P 烟雾预算 0.25（2P 0.55）；导弹/炸弹火球 0.36×radius（4P 再 ×0.64）；QA 同口径 VFX：03f `white88/white75/greyLight/meanL 5.2/12.8/13.6/0.293 → 2.4/4.6/0.9/0.329`；03b `1.3/29.2/2.1/0.472 → 0.2/3.2/0.7/0.315`；4P P2 格 `0.4/12.7/21.6/0.337 → 0.8/4.5/4.6/0.283`；禁色 0。
  - **P2**：P2-1 1P 战斗行/装填提示/速度单位/模式行 13–15px（1080p ≥14），4P 次级字 1080p 14px，菜单 opt 12/13px、pv-kart 12px、st 10px；P2-3 8 车手头像按帽型/镜片色/编号/滤罐/背景差异化；**P2-2 32 车几何缓增未排查/未清零**（Dev 明示留后续，不阻断）。
  - **自检**：`check-wave3-hotfix-r1` 42/42、`check-wave3-deathrace-weapons` 52/52、`check-decision90-w1` 56/56、`check-wave2-canon-vehicles` 45/45、`check-splitscreen` 49/49。
- PM 初审已亲看 Dev 热修图：`02_chase_g1_new.png` 明显提亮（峡谷浅褐/路面灰褐，非死黑，但偏"沙尘灰黄"，需 QA 对照 Art 残阳氛围）；`04_cannon_explosion_darksmoke.png` 暗烟+火球+冲击环；`08_4p_1080_frames.png` 四格均有金属框/暗铁底衬/中缝模式条；`03_hud_loading_ring_fire.png` 装填环可见；`09_plain_default_no404.png` 无挂载降级可开赛（**PM 观察：降级画面远处/玩家车体偏亮白，疑起始闪白或高光材质，请 QA 目检是否正常/是否新回归**）。
- **测试环境**：`http://localhost:4190/` 未保证运行；QA 自起独立 dev-server（如 `PORT=4194 node tools/dev-server.mjs`，只关自身子进程）并核对源哈希；另起无 `/shared-assets` 的普通静态服务（如 4195）验证无挂载默认 0-404。不得用旧 Studio 4173。

### 2. 必测清单（聚焦 G1/G2/G4 + P2 + 回归；逐项 PASS/FAIL + 证据）

**A. 静态/合规（不得回退）**
1. 所有改动/新增 JS 语法；`main.js` 物理行 ≤850、`ScrapUpgradeSystem ≤350`、`RaceModeController ≤420`、改动/新增模块 ≤450、**0 空 catch**；`tools/check-wave3-hotfix-r1.mjs` 等脚本语法。
2. 0 商业 PNG/GLB/MP4 进 Git（`git ls-files`/未忽略未跟踪无媒体）；仓外 SharedAssets 只读零拷贝；`engine/src` 0 盘符；源码/文档 0 晚建聚落词；QA 前后业务文件哈希 changedByQa=0；被测源与工作区一致（逐文件哈希）。
3. 共享服务注入改动：`tools/dev-server.mjs` 注入 `__ftSharedAssetsMounted` 的实现不破坏 `index.html`、菜单/游戏；纯静态服务无需注入即默认 skip。

**B. G1 赛道（Art §4-1，最优先）**
4. **同口径独立重测**（用 QA 上轮 `tmp/qa-wave3-r1/` 的像素测量脚本/同一场景区 x20–82%/y20–72% 或报告明示的方法，至少两组 1P 追尾帧 + 4P；修复前后对照）：
   - `p05/p10/p25/p50` 是否达到 `0.155/0.233/0.248/0.288` 附近（QA 可接受误差，但须 `p50` 明显 ≥0.18、`L<0.18` 大幅下降、`L<0.05` 接近 0）；
   - `L<0.18 / L<0.10 / L<0.05` 占比（目标 L<0.18 大幅低于 58.1%，L<0.05 0% 左右）；
   - `warmHi` ≤10%（Dev 7.6%）；
   - `darkTone/midTone/warm` 是否接近 60/30/10（Dev 62.3/33.1/10.8）；
   - 绿/粉紫/纯红/纯蓝占比；0 绿草坪/红白看台/高饱和原色/粉紫霓虹。
5. **实机目检对照 Art 视觉板**：新 1P 追尾/主菜单/4P 画面是否仍具「残阳废土」氛围（暖橙夕阳/尘雾/峡谷层次/裂纹黑柏油），是否提升亮度过猛导致洗白、发灰、层次丢失或 HUD 低对比；峡谷岩壁低饱和暖褐后是否仍可辨峡谷/锈铁结构色；60/30/10 目测成立；4P 四格亮度一致、HUD 文字可读。
6. `?shared=off`/无挂载降级画面的观感（PM 观察到的偏亮白车辆是否正常起始闪白/高光；必要时对照无挂载默认与挂载路径）；不得把降级画面做得过曝/穿帮。

**C. G2 无挂载默认 0-404（Art §4-2）**
7. **四条路径实测**（抓取全部请求 URL/状态、console/page/failed 计数）：
   - ① dev-server 带挂载（默认入口）：8 正典 GLB + 10 Synty kit GLB + HUD manifest/PNG 均 200，无 `/shared-assets` 404；8+10+HUD 加载成功（可附资源清单）；
   - ② 普通静态服务无挂载默认（不带 `?shared=off`）：**0 个 `/shared-assets` 请求 / 0×404 / 0 console error / 0 page error / 0 failed**，HUD 哑光降级、装景 74 件程序化、8 车程序化可开赛；同 Dev 声明，QA 独立复现；
   - ③ 普通静态服务无挂载 `?shared=off`：0 请求/0-404/0 console/0 page/0 failed；
   - ④ `window.__ftSharedAssetsDisabled = true`：0 请求/0-404/0 console/0 page/0 failed（挂载与无挂载各测一次可选）；
   - 验证 dev-server 挂载路径仍能正常加载（注入标记生效），而普通静态服务默认不会误发请求。
8. 无挂载默认下功能可玩性：进入比赛、菜单、4P/HUD、12 武/6 重武回退是否可运行（至少开赛驾驶 + 1 次拾取/开火/4P 启动）；0 uncaught。

**D. G2 HUD 消费与 4P 金属框（Art §4-2）**
9. **Synty PNG 真实渲染审计**（DOM/CSS + 网络 + 截图）：1P/2P/4P 护甲条是否真实使用 `Bar_MetalRusty01` + `Bar_Metal01`（或与 Art 规范的等效 Synty 渲染，若 CSS 近似需说明）；装填/冷却环是否真实使用 `LoadingRing` 并随 `kart.itemCooldown` 显示/隐藏（开火后 70–200ms 实测 `.item-ring` 可见、cooldown 与 opacity 合理）；其余主框/武器槽/图标/按钮/速度盘/小地图/受击等 Synty 消费保持。
10. 4P 四格每格均有统一 Synty 金属框 + 暗铁底衬（`.split-hud` Rusty01 9-slice + `.sp-top`/`.sp-meta`/`.sp-item`/`.sp-armor` 等），1280×800 与 1920×1080 下无重叠/截断/溢出（`clipped=[]`、模式条与 HUD 0 重叠）；每格中文武器名/槽图标/等级独立不串号。
11. 旧模板英文可见文本清零、中文清晰可读（含新护甲条/装填环旁文字）；4P `sp-combat/sp-item-name/sp-speed-small` @1080p ≥14px（Dev 声明）复核；`?shared=off` 时哑光 CSS 降级仍可读、无金属框缺口需说明（允许降级）。
12. 4P 1920×1080 实机截图 + 1280×800 截图目检；HUD 小字溢出/对比不足若仍存在按 P2（Dev 已部分修）或 P1 分级。

**E. G4 开火 VFX（Art §4-3/4）**
13. **同口径 VFX 像素测量**（复用 QA 上轮 `qa-wave3-vfx-measure.mjs` 或 report §9 方法；至少 03b/03f/4P P2 格 + 新爆炸帧）：
   - 03f 烈焰区 `white88/white75/greyLight/meanL` 是否达到 Dev 声称 `2.4/4.6/0.9/0.329` 附近（white/greyLight 明显下降、暗烟不是浅灰/白）；
   - 03b 爆炸区 `0.2/3.2/0.7/0.315` 附近（烟更暗、火球不过曝）；4P P2 格 `0.8/4.5/4.6/0.283` 附近（烟覆盖/亮度下降）；
   - 烟色是否 §3 暗烟 `#2A2622/#3A322A`；opacity 是否 ≤0.6（可从探针/参数或像素推断，注明方法）；4P 烟雾量/尺寸/寿命受限；
   - 爆炸火球是否略缩且不再遮住中上 35–45% / 本车与前方路面；4P 每格限烟；禁色（纯红/纯绿/粉紫/卡通星泡）0；单帧高亮 L≥0.88 面积 ≤10%；白闪 ≤2 帧（如能逐帧计时更好，否则注明）。
14. 实机目检：暗烟/火球/冲击环/respec 色带符合 §3；WPN-01~06 开火仍清晰可感、不遮挡驾驶；4P 四格同时开火时各格可读；武器/Socket/数值/冷却无回归（抽测 6 重武代表性 2~3 个 + 12 武目录存在）。
15. 若 QA 发现洗白/过曝/暗烟过暗导致看不清爆炸/遮挡仍存在，判 P1；仅外观微调不影响门禁的可判 P2；全部附测量/帧证据。

**F. P2 与回归**
16. P2-1 HUD 次级文字：实测 1920×1080 下 `hc-row/hc-lab/item-hint/speed-unit/sp-item-name/sp-combat` 及菜单 `opt-lbl/opt-val/st/pv-kart` 字号是否 ≥14px（Dev 声明 1P 13–15、4P 14、菜单 opt 12/13、pv-kart 12、st 10）；如菜单字号仍 <14，按 P2 记录（Art §2 1080p 最小 14px）并注明。
17. P2-3 8 车手头像差异化目检（帽型/镜片/编号/滤罐/背景）；P2-2 32 车 10s geometries/textures 对比（Dev 声明未排查/未清零，QA 复测数值，保留 P2 登记，不作 PASS/FAIL 阻断）。
18. 四套回归在 QA 目录独立复跑：`check-wave3-hotfix-r1` **42/42**、`check-wave3-deathrace-weapons` **52/52**、`check-decision90-w1` **56/56**、`check-wave2-canon-vehicles` **45/45**、`check-splitscreen` **49/49**（若脚本/输出路径可用 env 重定向则用，否则复制到 QA 目录改 OUT_DIR；不得覆盖 Dev/QA 上轮证据）；0 console/page/failed/4xx。
19. 12 类武装/6 重武真实开火、Lv1→Lv3 重炮 42→102.06、4P 互轰、菜单 10 行中文/CAR 选车/菜单 0 重叠、暂停/结算、Wave1/Wave2 既有特性不回退（抽测 + 现有回归覆盖）。

**G. QA 版热修实录与最终判定**
20. `tmp/qa-wave3-hotfix-r1/` 产出 QA 截图 ≥5 张：主菜单、1P 追尾（新亮度）、重武爆炸暗烟（03b 同类）、4P 金属框分屏（1080p 可加）、无挂载默认 0-404 降级/`?shared=off`；可加装填环近景。
21. QA 版 H.264 MP4：`tmp/qa-wave3-hotfix-r1/01_qa_feitucart_wave3_deathrace_weapons_hotfix.mp4`，**≤12 MB**、H.264、1280×720、24fps、≥15s；实拍：主菜单 → 提亮后的废土峡谷追尾 → 拾取/重武开火（暗烟+火球+冲击环）→ 4P 金属框混战 → 无挂载降级；ffprobe 写入 report.json；抽 ≥8 帧 `read_image` 目检。
22. 对 Art §4 五门禁逐条给出 **PASS/FAIL**（本轮重点 G1/G2/G4；G3/G5 复核）：附 QA 截图/测量/命令/证据；0 P0/P1 则 PASS 收口，仍有 P1 则明确指出是否属本轮热修可再修范围。
23. QA 未改业务代码、零自行 Git、隔离 Chromium 未触碰人类 Chrome；全程 0 console/page/failed/404（正常挂载与无挂载默认两条路径均 0 错误）。

### 3. 判定与回执
- **结论**：明确 PASS / FAIL；按 P0/P1/P2 分级并附复现证据；特别说明 G1 亮度/色盘是否达到 §4-1 与上轮 P1-1 目标、G2 无挂载默认是否 0-404、HUD 护甲条/装填环/4P 金属框是否真实渲染、G4 烟尘/遮挡是否达标、`?shared=off` 降级画面观感、P2 状态。
- **交付物（缺一不可）**：
  1. QA 报告：`SimpleFileBrain/QA/reports/QA_FeiTuCart_2026-12-19_T-CART-20261219-008_决策101_Wave3热修聚焦复测报告.md`（含环境/源哈希、命令、B~F 结果、Art §4 五门禁逐条、修复前后像素/VFX 对照、四套/五套回归、MP4 ffprobe、≥8 帧目检、问题分级、R1~R8、SWOT）；
  2. `tmp/qa-wave3-hotfix-r1/`：`report.json`、QA 截图、QA MP4、抽帧、脚本/日志、suite 报告；
  3. 更新 `SimpleFileBrain/Human_AI_Sync_Info/Agent同步状态-测试.md`；
  4. 投递回执 **`R-CART-20261219-008-QA`** 至 `inbox-PM_Ops_FeiTuCart.md`。
- **不作为本单阻断但须报告**：真机手柄/30 分钟长稳/低端 GPU/移动端；P2-2 32 车几何缓增；Synty 38 件全量装景；武器精模；Studio/正式托管（无挂载默认已 0-404）。

## 4. 状态
- **当前状态**：`[DONE]`（QA 聚焦复测完成：**PASS（0 P0 / 0 P1 / 6 P2）** —— 上轮 4 项 P1 全部关闭，Art §4 五门禁全 PASS；`PM_Ops_FeiTuCart` 已于 2026-12-19 23:45 验收通过 **score 96/100**，Dev T-007/T-004 随之终评）
- **派发时间**：2026-12-19 23:06
- **完成时间**：2026-12-19 23:38
- **完成度**：100%
- **交付回执**：`R-CART-20261219-008-QA` — **PASS（0 P0 / 0 P1 / 6 P2）**。环境：4190 未运行 → QA 自起独立 **dev-server 4194** 与普通静态 **4195**（仅 engine/、无挂载）；注意 4192 有非本轮不明旧 dev-server（无注入标记），QA 未触碰；60 目标（index+58 JS+CSS）SHA-256 对比：src/** 全一致，served index 仅多注入 `<script>window.__ftSharedAssetsMounted = true;</script>`（标记存在、工作区干净，换行归一后一致）；8 正典 GLB/38 Synty GLB/HUD manifest(120)+抽样 PNG 全 200 且与仓外 SHA 一致；63 业务文件前后哈希 changed=0；`git diff --cached` 空；`.trash` git-ignored 遗留已排除记录；未触碰人类 Chrome、隔离 Chromium。静态：main **831L**（split 832；≤850）、Scrap 339≤350、RaceMode 418≤420；SyntyHudTheme 77、WastelandTheme 285、CanyonDecor 179、SharedAssetGate 32、WeaponsCatalog 49、DeathRaceWeaponSystem 240、WeaponMountVisuals 273、WeaponProjectiles 297、Wave3Probes 55（≤450）；58 JS + hotfix 套件 + dev-server + StaticDevServer + 4 套回归 `node --check` 全过；仓内 0 商业 PNG/GLB、tracked 商业二进制 0、tracked 媒体仅遗留 colormap.png+既有引擎 GLB、0 追踪 MP4、无未跟踪非 tmp 媒体、0 盘符、0 晚建聚落词。**G1 赛道 PASS**：1P 追尾场景区 6 帧中位 p05/p10/p25/p50=0.141/0.225/0.248/0.287（基线 0.009/0.022/0.056/0.158）、L<0.18 **6.8%**（58.1）、L<0.10 1.4%、L<0.05 **0%**（19.3）、warmHi **7.8%**（30.7）、darkTone/midTone/warm **62.4/33.3/11.1**（63.2/11.3/30.7）、green/pink/pureRed/pureBlue/cyan 全 0、satHigh 0.1%（79.8）；补充 8 帧跨 6s 中位 p10 0.213/p50 0.282、dark18 9.6、warmHi 6.7、60/30/10≈65.5/33.2/10.8；4P 四格净场景 p50 0.224/0.263/0.236/0.239（均 ≥0.18、一致）、dark18 15.8/7.3/18.7/5.7%、dark05 0、warmHi 0.1–6.8%；目检明亮砂色峡谷/裂纹柏油/无绿草/无红白看台/无粉紫；残阳暖感偏弱（沙尘米黄）列 P2。**G2 无挂载 PASS**：挂载 33 `/shared-assets` 请求全 200（unique 33，8 canon+10 kit+HUD manifest/PNG）；普通静态默认 **0 请求/0×404/0 console/0 page/0 failed/0 4xx**（hud `shared-assets-disabled`、decor procedural 74/74、canon 0、html 无 synty-ui、可玩 racing 26.4）；挂载 `?shared=off` 0/0/0；`window.__ftSharedAssetsDisabled=true` 0/0/0；普通静态 `?shared=off` 0/0/0；`SharedAssetGate` 仅 `window.__ftSharedAssetsMounted===true` 启用、dev-server 仅 ../SharedAssets 存在时注入。**G2 HUD PASS**：`.hc-bar`=Bar_MetalRusty01、`.hc-armor-fill`=Bar_Metal01；`.item-ring`=LoadingRing PNG 且绑定 `itemCooldown`（采样 cd 0.24→0.14 时 show opacity 0→0.32→0.88→0.94→0.95；冷却结束隐藏 cd 0）；4P 四格 `.split-hud` Rusty01 背景+10px border-image 9-slice、sp-top RustyMed02/sp-meta RustyMed01/sp-item RustyNode03/sp-combat Rusty03/sp-armor Bar_MetalRusty01/sp-armor-fill Bar_Metal01/sp-mode RustyMed01；四格 639×399（1080 下 959×539）、模式条中缝 0 重叠（modeHits=[]）、clipped=[]；1080p 1P hcRow/hcLab 15、hcLv 14、hmLine 15、itemHint 15、speedUnit 15、itemName 14、hmTitle 17；4P spCombat/spItemName/spSpeedSmall/spPrompt 14；旧模板英文 0、全中文；8 头像 8 个不同 data URL（P2-3 关闭）；**菜单** optLbl 12/optVal 13/st 10/pvKart 12/help 13 <14 → P2-1。**G3 六大重武 PASS**：12 武/挂装 Socket H1-H4 双 LOD/pop 1.00/链锯 4 视觉/Synty 图标/耗尽收起；6 重武真实开火（机枪 250→230 tracers 4 hold 0.62；重炮→208 shell 1 hold 0.95；导弹 lock→missiles 2→220；冲击盾 shield 3.0/boost 2.2、正面 shield_front 免伤/背面仍伤/ram 36→181.8；链锯→202 freeze 0.09 timer；烈焰 boost→241 flame 1.57）；7~12：EMP 3.89s/HP240、地雷、焦油 slow 0.52/HP242、霰弹→227.5、钩爪 beam+slow 1.79、焊甲修满+star 1.8；Lv1 重炮 42 → Lv3 **102.06**（dmg 75.6×1.8、range 1.25、pen 1.35）；4P 四武独立无串号、P1 机枪↔P2 重炮互轰 [250,250,250,250]→[208,230,250,250]、四车 LOD1；32 车 4× 12 武池齐全（64/10/12/8/10/4/4）、10s 几何 282→356（+74；同轮另见 +46/+71）、textures 78 稳定、3 轮 32 车全武器压力 +2、1P 内存稳定；FPS 1P 57.0/4P 56.9/32 车 54.2。**G4 VFX PASS**：03b 火球区 white88 0.6/white75 8.6/greyLight **1.3**（基线 1.3/29.2/2.1）、03f 烈焰烟区 3.6/6.7/**1.7**（基线 5.2/12.8/13.6）、4P P2 格（x641–1280,y0–399 同像素框）**0.5/3.5/3.2/meanL 0.280**（基线 0.4/12.7/21.6/0.337）；6 重武开火帧白高亮≥0.88 最大 **2.9%**（≤10）、禁色全 0；目检暗红橙火球+暗烟+冲击环三层、本车/前路可见、4P P2 无白烟遮盖；白闪 ≤2 帧仍未逐帧计时（记录）。**G5 合规 PASS**。**五套回归（QA 目录）**：`check-wave3-hotfix-r1` **41/42（连跑 2 次均 41，失败项不同：run1 G4 4P P2 meanL 0.383 vs ≤0.32；run2 G1 p10 0.178 vs ≥0.18 —— 贴线阈值/取帧时机敏感；QA 独立 6 帧中位 G1 与暗烟达标）→ P2 测试稳健性，非产品 P1**；`check-wave3-deathrace-weapons` 52/52、`check-decision90-w1` 56/56、`check-wave2-canon-vehicles` 45/45、`check-splitscreen` 49/49（全 0 console/page/failed）。QA 自产 **109/109** 检查（verdict PASS）。QA 版热修 MP4：`tmp/qa-wave3-hotfix-r1/01_qa_feitucart_wave3_deathrace_weapons_hotfix.mp4`（H.264 High/yuv420p/1280×720/24fps/**444 帧/18.5s/3,833,631B**≤12MB；源 1035 帧@55.99；分段：中文金属菜单→残阳峡谷 1P 追尾→6 重武挂装真实开火→4P 四武互轰→**无挂载普通静态降级段**；17 抽帧实看 10 帧；0 错误）。**P2（6）**：①菜单小字 12/13/10/12/13（1080p <14）；②G1 残阳暖感偏弱/沙尘米黄 + 边界（部分 1P 帧 p10 0.145–0.179、4P 最暗格 p10 0.123/dark18 18.7%，L<0.05=0）；③无挂载降级程序化车辆偏亮白（white75 10.4–26.3%、white88 5.4–10.6%、greyLight 18.3–36.7%、meanL 0.41–0.52；PM 观察证实，仅降级路径）；④32 车几何 +74（Wave2 +201，未清零）；⑤Dev 自检 41/42 贴线（测试稳健性）；⑥星形命中火花偏卡通（4P 14.2s 大四角星、1P 11.9s 白星；Art §3 禁卡通星形，既有特效）。QA 报告：`SimpleFileBrain/QA/reports/QA_FeiTuCart_2026-12-19_T-CART-20261219-008_决策101_Wave3热修聚焦复测报告.md`；产物 `tmp/qa-wave3-hotfix-r1/`（report.json 109/0 PASS + findings/gates/recording/probes/supplement、record-report.json、00~08+03a~f+05b+02×6 截图、17 抽帧、qa-hotfix.mjs、qa-hotfix-record.mjs、suites/check-decision90-w1.mjs、suite-hotfix/-2 与四套 suite 报告日志、explore 截图/JSON）。未改业务文件、零自行 Git、自评 95。

## 5. 评价（SWOT）
### QA 自评（`QA_FeiTuCart`，2026-12-19）
- **S**：双服务（4194 挂载 + 4195 普通静态）独立复验；60 目标哈希（含注入标记归一/工作区干净）；四路径请求/404/console/page/failed 全计数；DOM/CSS 计算样式逐项核护甲条/装填环/4P 金属框真实消费；6 帧中位 + 8 帧补充 + 逐帧分布判 G1；同像素框测 4P P2 暗烟与 03b/03f 烟区；量化降级车辆泛白；连跑 Dev 自检 2 次定位贴线失败、避免失实 42/42；自产 18.5s 含降级段 MP4 实看 10 帧；109 检查 0 失败。
- **W**：G1 为单场 6+8 帧 + 4P 单帧，未覆盖全赛道所有镜头（最暗帧 p10 0.123–0.145）；烟尘 opacity 系像素推断非粒子参数；白闪未逐帧计时；降级车辆测量随帧波动大（10.4–26.3%）；未做真机/长稳/移动端；未读 Dev 自检取帧时机常量。
- **O**：`qa-hotfix.mjs` 与 8 帧/四格补充测量可复用于后续；自检阈值/取帧稳健化后可入 CI；四路径计数可作模板。
- **T**：沙尘米黄削弱「残阳废土」差异化；降级泛白在无挂载环境显眼；32 车几何缓增与长稳；星形火花与 Art §3 冲突；自检贴线或致 41/42 误报。均不阻断本轮 PASS 收口。
- **自评得分**：95/100。
### PM 验收评分与复核（`PM_Ops_FeiTuCart`，2026-12-19 23:45）
- **验收结论**：**PASS（ACCEPTED）** · **score = 96 / 100**（QA 自评 95；PM 复核 +1）—— 上轮 4 项 P1 全部关闭，Art §4 五门禁 G1/G2/G3/G4/G5 **全 PASS**，**0 P0 / 0 P1 / 6 P2**；据此终评 Dev T-007/T-004 并单口推仓。
- **PM 独立复核**：QA `tmp/qa-wave3-hotfix-r1/report.json` = **109/0、verdict PASS、errors 0**；四套主回归在 QA 目录复跑 **52/56/45/49**；PM 自跑 ffprobe 复核 QA 版 MP4 = H.264 High / yuv420p / 1280×720 / 24fps / **444 帧 / 18.5s / 3,833,631 B**（≤12MB）；PM 亲眼目检 QA 5 图（`02_qa_chase_wasteland_deathrace.png`、`01_qa_menu_wasteland_metalhud.png`、`04_qa_4p_split_deathrace.png`、`05b_qa_4p_p2_missile_smoke.png`、`08_qa_plain_static_default.png`）：1P 追尾明显提亮、峡谷/裂纹柏油/尘雾可辨；菜单中文+Synty 金属框+8 车手差异化头像；4P 四格金属框/暗铁底衬/中缝模式条/武器槽独立；导弹烟云明显收敛；无挂载降级可开赛（降级车偏亮白仍为 P2）。QA 双服务（4194 挂载 / 4195 普通静态）、60 目标 SHA 核对、8 正典 GLB + 38 Synty kit + HUD manifest/PNG 全 200+SHA、63 业务文件 changed=0、未触碰 4192 不明旧进程。
- **4 P1 关闭依据（QA 独立量化）**：
  - **G1**：1P 追尾 6 帧中位 `p05/p10/p25/p50=0.141/0.225/0.248/0.287`（上轮 0.009/0.022/0.056/0.158）；`L<0.18 6.8%`（上轮 58.1%）、`L<0.10 1.4%`、`L<0.05 0%`；`warmHi 7.8%`（上轮 30.7%）；`darkTone/midTone/warm 62.4/33.3/11.1` ≈ 60/30/10；绿/粉/纯红/纯蓝/青 全 0；4P 四格场景 p50 0.224~0.263；8 帧跨 6s 补充中位 p10 0.213/p50 0.282/dark18 9.6%/dark05 0%/warmHi 6.7%；最暗帧 dark18 12.3%（<18 但非死黑，P2）。
  - **G2 无挂载默认**：普通静态服务无 `/shared-assets`、无注入、不带开关 → **0 请求 / 0×404 / 0 console / 0 page / 0 failed / 0 4xx**；挂载默认 33 个 `/shared-assets` 请求全 200（8 canon + 10 kit + HUD manifest/PNG）；挂载 `?shared=off`、`window.__ftSharedAssetsDisabled`、普通静态 `?shared=off` 均 0/0/0；降级 `hud reason=shared-assets-disabled`、decor 74/74、canon 0、可开赛。
  - **G2 HUD 真实消费**：1P `.hc-bar` 计算样式 background-image 指向 `SPR_Apocalypse_Bar_MetalRusty01.png` + `Metal01` 填充；装填环 `LoadingRing` 真实渲染并绑定 `kart.itemCooldown`；4P 四格 Rusty01 9-slice + 暗铁底衬 + 角标 + 分项金属 PNG，0 重叠/0 截断；4P 1080p `sp-combat/sp-item-name/sp-speed-small` 14px。
  - **G4 VFX**：暗烟（03b 灰烟 2.1→1.3、03f 13.6→1.7、4P P2 格 21.6→3.2；white75 12.7→3.5；meanL 0.337→0.28）、火球缩小+火球/暗烟/冲击环三层+不遮本车与前方视线；禁色 0；单帧高亮 ≤2.9%。
- **6 P2（登记 Wave 3.1/后续，不阻断；PM 裁定优先序）**：
  1. **残阳暖感偏弱（沙尘米黄、无暖琥珀残阳，最暗镜头 p10 0.123–0.145）** — 最高优先，补暖琥珀天空/崖壁暖褐/略抬最暗镜头以强化「残阳废土」差异化；
  2. **无挂载降级程序化车偏亮白**（white75 10.4–26.3%、meanL 0.41–0.52，仅降级路径）— 降 albedo/emissive；
  3. **菜单小字 <14px@1080p**（opt-lbl 12/opt-val 13/st 10/pv-kart 12/help 13；1P/4P HUD 已 ≥14）；
  4. **32 车几何缓增未清零**（+46~+74/10s，Wave2 +201；textures 稳定），排查道具箱/非武器特效池化 + 30 分钟长稳；
  5. **星形命中火花偏卡通**（Art §3 禁卡通星形，属既有特效，建议改金属火星/菱形/条状粒子）；
  6. **Dev 自检贴线（41/42 两次不同项）** — 测试稳健性，建议多帧中位/粒子参数断言，不实报 42/42。
- **review_swot（PM，评 QA 工作）**：S=自起 4194/4195 双服务 + 60 目标 SHA + 仓外资产 SHA；独立量化 G1（6 帧中位+8 帧补充+4P 四格）、四路径 0-404、DOM/CSS 真实消费、G4 同口径 VFX；连跑 Dev 自检 2 次定位 41/42 贴线不误报；自产 18.5s/3.83MB MP4 并实看 10 帧；W=G1 未覆盖全赛道所有镜头（最暗 p10 0.123）、烟尘 opacity 像素推断、未逐帧计时白闪、未做真机/长稳/移动端；O=`qa-hotfix.mjs` 109 检查与四路径计数法可作 CI 模板；T=6 条 P2 若久拖会削弱「残阳废土」差异化、降级泛白在 Studio 显眼、32 车长稳与自检贴线有复发风险。
- **交付确认**：QA 工单 T-008 闭环；PM 据此终评 Dev T-007（92/100）与 T-004（91/100），Wave 3 收口、单口推仓并停机。
