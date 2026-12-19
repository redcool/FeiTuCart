# QA 独立终验报告 — T-CART-20261220-001（决策 #106 Wave 3.1 重武 GLB + Houdini 地标）

- **角色**：`QA_FeiTuCart`（废土狂飙·测试）
- **工单**：`T-CART-20261220-001`（P0 · 夜班决策 #106 Wave 3.1 · 6 大商业重武双档 GLB + Houdini 34.23m 拱门/18.5m 断桥/3 款刀削岩 零拷贝实装 + Art §4 硬门禁 + 四路径 0-404 + 六套回归 + QA 版 ≤10MB MP4）
- **被验对象**：Dev `T-CART-20261219-008` / `R-CART-20261219-008-DEV`（Wave 3.1）；基线 `T-CART-20261219-006/008`（Wave 3 验收与热修复测）；视觉准绳 Art `T-CART-20261219-005` §1~§4
- **复测时间**：2026-12-20 00:46 ~ 01:20（Asia/Shanghai）
- **最终结论**：**PASS（0 P0 / 0 P1 / 8 P2）** — Art §4 五门禁 **G1 赛道 PASS、G2 HUD/四路径 PASS、G3 六大重武商业 GLB PASS、G4 开火 VFX PASS、G5 合规 PASS**；QA 自产 **129/129** 检查 0 失败；六套回归 QA 目录独立复跑 **24/24、42/42、52/52、56/56、45/45、49/49**（全 0 console/page/failed/4xx）；QA 版 MP4 **H.264 / 1280×720 / 24fps / 355 帧 / 14.79s / 2,975,307 B ≤10MB**。P2 8 条不阻断（见 §7，含既有加速带高饱和蓝白黄与 32 车 4× 拱门 40m 观感等，需 PM 定夺是否升 P1）。
- **回执**：`R-CART-20261220-001-QA` 已投 `inbox-PM_Ops_FeiTuCart.md`（`[PENDING]`）。

---

## 1. 环境、服务器与源码一致性

| 项 | 实测 |
|---|---|
| dev-server（挂载） | QA 自起 **4210**：`$env:PORT='4210'; node tools/dev-server.mjs`（`dev-server.mjs` 已改用 `tools/local-static-dev-server.mjs`，仅当 `../SharedAssets` 存在时注入 `window.__ftSharedAssetsMounted=true` 并挂载 `/shared-assets`）；**served index 含注入标记、工作区 `engine/index.html` 不含、去标记并归一换行后逐字节一致** |
| 普通静态服（无挂载） | QA 自起 **4211**（Node http 仅 `engine/`，无标记/无挂载）：`/shared-assets/...glb` → 404，`index.html` 无注入标记 |
| 端口占用注意 | 4192 / 4196 / 4197 当时已被**与本轮 QA 无关的既有旧服务**占用（4196/4197 无标记/不挂载，疑为 Dev/早前遗留）；QA 首次误用 4196 跑出的失败套件结果**已作废**并全部在 4210/4211 重跑；QA 未杀这些不明进程，只关闭自身 4210/4211 |
| 浏览器/GPU | 隔离 Playwright Chromium 临时 profile（`--headless=new --use-angle=d3d11`）；Node v24.15.0；未触碰人类 Chrome、未 taskkill chrome |
| 源一致性 | 逐文件 HTTP 拉取 `index.html`+`src/**` 共 60 目标（58 JS+CSS 等）SHA-256 对比：全部一致（index 仅注入标记差异） |
| 零拷贝资产 | 6 重武 12 个 GLB（`../SharedAssets/glb/feitucart-weapons/`）全 200 且 SHA-256 逐字节一致；Houdini 10 个 GLB（`../SharedAssets/glb/houdini-procedural/`：arch/overpass/rock01~03 × LOD0/LOD1）全 200 且 SHA-256 一致；正典 8 GLB、Synty 38 GLB、HUD manifest(120)+PNG 亦全 200+SHA 一致；**挂载页面 `/shared-assets` 请求共 55 个全部 200（unique 55）** |
| 业务文件哈希 | 63 文件（`engine/index.html`+`src/**`+`content/data`）前后 SHA-256 **changed=0**；`git diff --cached` 空；未改 `../SharedAssets`、未改业务代码、零自行 Git；`.trash/`（git-ignored 旧 FBX）已排除并记录 |
| Studio 4173 | 未使用 |
| 错误门禁 | 挂载主页（title/菜单/1P/12 武/6 重武/4P/32 车/压力）console 0 / page 0 / failed 0 / 4xx 0；`?shared=off`、`window.__ftSharedAssetsDisabled`、普通静态默认、普通静态 `?shared=off` 四路径各 0/0/0/0；故障注入页 0 page error/uncaught（2 次预期 abort 记 failed=2） |

## 2. 复现命令与产物（`tmp/qa-wave31-r1/`）

```powershell
$env:PORT='4210'; node tools/dev-server.mjs                     # QA dev-server（含挂载标记）
# QA 普通静态 4211（仅 engine/，Node http；见脚本）
$env:FT_GAME_URL='http://localhost:4210/'; node tmp\qa-wave31-r1\qa-wave31.mjs        # QA 独立终验 129 checks
$env:FT_GAME_URL='http://localhost:4210/'; node tmp\qa-wave31-r1\qa-wave31-record.mjs # QA 版 Wave3.1 MP4（14.79s / 2.98MB）
$env:FT_URL='http://localhost:4210/'; $env:FT_PLAIN_URL='http://localhost:4211/'; $env:FT_WAVE31_OUT='tmp/qa-wave31-r1/suite-wave31'; node tools/check-wave31-lowpoly.mjs
$env:FT_URL='http://localhost:4210/'; $env:FT_PLAIN_URL='http://localhost:4211/'; $env:FT_HOTFIX_OUT='tmp/qa-wave31-r1/suite-hotfix'; node tools/check-wave3-hotfix-r1.mjs
$env:FT_URL='http://localhost:4210/'; $env:FT_WAVE3_OUT='tmp/qa-wave31-r1/suite-wave3'; node tools/check-wave3-deathrace-weapons.mjs
$env:FT_SPLITSCREEN_OUT='tmp/qa-wave31-r1/suite-splitscreen'; $env:FT_GAME_URL='http://localhost:4210/'; node tools/check-splitscreen.mjs
$env:FT_URL='http://localhost:4210/'; $env:FT_WAVE2_OUT='tmp/qa-wave31-r1/suite-wave2'; node tools/check-wave2-canon-vehicles.mjs
$env:FT_GAME_URL='http://localhost:4210/'; node tmp\qa-wave31-r1\suites\check-decision90-w1.mjs   # 副本改 OUT_DIR
```

产物：`report.json`（**129 checks / 0 failed**；`verdict: PASS`；`findings` 0×P0+0×P1+8×P2；`gates` 五门禁全 PASS；`recording`；`probes` 含 title/w31Chase/archProbe/w31Teleports/startArch/chase 6 帧/mounts/core/tactical/weaponLv/vfx/vfxZones/p2Smoke/split/ring/fourP31/w31_32/faultInjection/offW31/flagW31/plainW31/plainOffW31/supplement；`metrics`）、`record-report.json`、**`01_qa_feitucart_wave31_houdini_and_3d_weapons.mp4`**、QA 截图：`00_qa_title_wasteland.png`、`01_qa_menu_wasteland_metalhud.png`、`01b_qa_menu_1080.png`、`02_qa_chase_wasteland(_2.._6).png`、**`02a_qa_wave31_start_arch.png`**（1P 起点 34m 拱门+岩墩+出发+8 车）、**`02d/02e/02f_qa_wave31_arch_034_approach/near/under.png`**、**`02g_qa_wave31_arch_067_approach.png`**（t=0.67 拱门+加速带）、`03a~03f_qa_*.png`（6 重武）、**`03g_qa_wave31_3heavy_showcase.png`**（3 大 GLB 同屏）、`04_qa_4p_split_deathrace.png`、`05_qa_4p_weapons_mounted.png`、`05b_qa_4p_p2_missile_smoke.png`、`06_qa_32cars_stress.png`、`06a/06b/06c/06d/06e_qa_32cars_4x_*.png`、**`06f/06g_qa_32cars_4x_arch_group_approach/under.png`**（32 车群穿 40m 拱门）、`07_qa_shared_off_fallback.png`、`08_qa_plain_static_default.png`；MP4 抽帧 18 张 `qa_w31_frame_*.png`（实看 12 帧）；脚本/日志；六套 `suite-*` 报告与日志；`suites/check-decision90-w1.mjs`。

## 3. A. 静态、零拷贝与合规（G5 = PASS）

| 项 | 实测 | 判定 |
|---|---|---|
| 行数/空 catch | main.js **835L**（PM split 836；≤850）、`WeaponAssetLibrary` **82L**、`HoudiniLandmarks` **181L**（≤420）、`WeaponMountVisuals` **300L**、`DeathRaceWeaponSystem` **254L**（≤450）、`ScrapUpgradeSystem` 339≤350、`RaceModeController` 418≤420、`tools/local-static-dev-server.mjs` 327；全部 0 空 catch | PASS |
| 语法 | 全部 `engine/src` JS（58）+ `check-wave31-lowpoly`、`check-wave3-hotfix-r1`、`check-wave3-deathrace-weapons`、`check-decision90-w1`、`check-wave2-canon-vehicles`、`check-splitscreen`、`dev-server.mjs`、`local-static-dev-server.mjs` `node --check` 通过 | PASS |
| 零拷贝/无商业入库 | 仓内（排除 tmp/SimpleFileBrain/.trash）**0** 个 `wpn_*.glb`/`track_canyon_*.glb`/`track_broken_*.glb`/`canyon_cliff_rock_*.glb`、0 个 Synty PNG/kit GLB、0 正典 GLB；tracked 商业二进制 0；tracked 媒体仅遗留 `colormap.png`+7 既有引擎 GLB；0 追踪 MP4；非 tmp 未跟踪媒体 0；`git diff --cached` 空 | PASS |
| 0 盘符 / 0 晚建聚落词 | 全量 `engine/src/**` + `index.html`：0 / 0 | PASS |
| `dev-server`/`local-static-dev-server` | dev-server 引用本地派生 `local-static-dev-server.mjs`（含 `injectHtmlHead`），4210 实测注入标记、`/shared-assets` 挂载 200；普通静态 4211 无标记 404 → 游戏 0 请求；不依赖外部未提交改动 | PASS |
| 浏览器合规 | 隔离 Chromium 临时 profile；未触人类 Chrome/他仓；未覆盖 `tmp/wave31-selfcheck/`、`tmp/qa-wave3-r1/`、`tmp/qa-wave3-hotfix-r1/`；QA 产物仅 `tmp/qa-wave31-r1/` 与 `SimpleFileBrain/QA/reports/` | PASS |

## 4. B. 零拷贝资产加载（6 重武 + Houdini）

- **挂载默认**：`weaponAssets` **12/12**、`houdiniAssets` **10/10** 预载成功、0 failed；`/shared-assets` 请求 55 全 200（8 正典 + 10 Synty kit + 12 重武 GLB + 10 Houdini GLB + HUD manifest/PNG/图标）；boot 探针字段齐全（`wave3State.{weaponAssets,houdiniAssets,houdini,weaponModelSummary}`、`weaponState.{lod,assetState,projections?}`）。
- **boot 时序**：22 个 GLB 异步加载不阻塞菜单/开赛（title 在 ~2s 内可达、加载中显示「载入中…」）；挂装/地标在加载完成后生效（`w.houdini` 于 boot 后创建；`weapons` 沿用每帧按 item 建挂载）。
- **失败分支（故障注入，QA 自测）**：中止 `wpn_heavy_cannon_75mm.glb` + `track_canyon_steel_arch_01.glb` → `weaponAssets` **11/12**（failed 列表含该文件）、`houdiniAssets` **9/10**（failed 列表）；0 page error/uncaught（requestfailed=2 预期）；局部上 **重炮挂载回退程序化（model=procedural）**，其余 5 重武仍 GLB；地标 **arches 0 → 旧 startGantry 恢复可见**、overpasses 3、rocks 108 仍在 → 单项缺失优雅回退、报错分级为 requestfailed/失败列表（挂载正常路径 0）。**PASS**

## 5. C. 6 大商业重武 GLB 实装（G3 = PASS）

| 项 | 实测 |
|---|---|
| 映射 | WPN-01→`wpn_heavy_minigun`、02→`wpn_heavy_cannon_75mm`、03→`wpn_homing_missile_pod`、04→`wpn_hydraulic_ram_shield`、05→`wpn_chainsaw_greatsword`、06→`wpn_flame_thruster`（探针 `modelName` 全匹配） |
| 1P LOD | 12 武挂装循环：6 重武全 `model:'glb'`、`lod:0`、`modelName:'wpn_*.glb'`，链锯 4 visuals；6 战术（07~12）保持 `model:'procedural'`；所有 12 武正确 Socket_H1~H4、pop 1.00、HUD 中文名+WPN code+Synty 图标、`k.item=null` 自动收起 |
| 4P LOD | 4 本地挂载全 `model:'glb'`、`lod:1`、`*.lod1.glb`（重机枪/导弹巢/重炮/链锯剑，visualCount 2/2/2/4）；Houdini `lod:1`（3 arches/3 overpasses/108 rocks）；四格武器名/图标不串号 |
| 1P 32 车规则 | `weaponLod() = (players>1 \|\| karts>=16) ? 1 : 0`；1P 8 车实测 `lod=0`；**1P 32 车实测 `lod=1`**（`weaponState().lod=1`，glb mounts 皆 lod1）；4P 亦 1 |
| 开火/数值不回归 | 机枪 250→230（tracers 4、hold 0.62）；重炮→208（shell 1、hold 0.95）；导弹 lock 1→missiles 2→220；冲击盾 shield 3.0/boost 2.2、正面 `shield_front` 免伤/背面仍伤、ram 36→181.8；链锯→202（freeze 0.09、4 视觉、timer 2.54）；烈焰 boost→241、flame 1.57；7~12 战术（EMP 3.89s/HP240、地雷、焦油 slow .52/HP242、霰弹→227.5、钩爪 slow 1.79、焊甲满 250+star 1.8）；**Lv1 重炮 42 → Lv3 102.06**（dmg 75.6×1.8、range 1.25、pen 1.35）；4P P1 机枪↔P2 重炮互轰 HP [250,250,250,250]→[208,230,250,250]；禁用/无挂载时 6 重武全程序化（`weaponAssets.disabled:true, loaded:0`、cannon `model:'procedural'`、HUD 名正常、可开火） |
| 造型/比例/朝向/枢轴（目检 + 截图） | **02a**：车顶 6 管火神机枪（小、偏右不挡路）；**03b**：75mm 长管重炮在车顶、爆炸暗红橙；**03g**（3 重武同屏）：本地黄车顶 6 管机枪 + 前方绿车大型炮/导弹巢 + 另一绿车导弹巢；**05/8.4-9.2s 帧** 4P 四格武器图标/名；GLB 底部枢轴贴 Socket（未见悬空/埋入/反向；炮口/枪口光/喷火双锥在 03b/03f 对齐）；追尾视角未遮挡本车/前路。**6 管/链锯齿为单 mesh 无独立旋转组件（Dev 明示，P2）** |
| 拾取高亮/收起 | 0.25s 弹出（pop 1.00）+ 高亮 + 后坐/枪口光/双喷火锥（保留）；耗尽/`item=null` 收起；Shared 材质 `noFlash` 不串闪（受击闪白不染武器） |

## 6. D. Houdini 地标与峡谷岩壁

| 项 | 实测 |
|---|---|
| 布局/数量 | `houdini.kind='houdini-zero-copy'`：**3 座** `track_canyon_steel_arch_01`（`archT=[0,0.34,0.67]`）、**3 座** `track_broken_overpass_01`（18.50m，t=0.03/0.47/0.79 外侧）、**3 款 rock ×36 = 108** 实例（3 个 InstancedMesh；总 InstancedMesh=5）；t∈[0.03,0.955]、外圈 `halfWidth+15..61m`（代码核对 + `archProbe.children` 5 项 count 3/3/36/36/36） |
| 旧资产切换 | 挂载时 `gantryHidden:true`、`mesasHidden:true`；实测 `old startGantry.visible=false`、`wasteland-canyon-mesas.visible=false`；**四路径回退**（`?shared=off`、`__ftSharedAssetsDisabled`、普通静态默认、普通静态 `?shared=off`）均 `gantryVisible:true`、`mesasVisible:true`、houdini `procedural-fallback`；故障注入（arch LOD0 缺失）arches=0 → gantry 恢复可见、overpasses/rocks 保留 |
| 尺寸/净宽 | 1×：road 16m → `archScale 1.0`、`archClearWidth 19m`、bbox 宽 **34.23m**、高 **12.0m**（34.23m 拱门宽）；4×（32 车）：road 64m → `archScale 3.368`、`archClearWidth 64m`、bbox 宽 **115.38m**、高 **40.4m**；2× 路（16 车）按同公式 `roadWidth/19` 等比（未单独截 16 车图；公式/探针与四档一致） |
| 穿车/桥墩 | 32 车群定格（t≈0.29，横向 lanes −27..27m）：**maxAbsLateral 29.01m < 净宽半 32m**，32 车 0 辆减速/碰撞；实拍 **06f/06g** 与 MP4 10.8/11.6s 帧：32 车全部在 64m 路面内穿过 40m 拱门，桥墩在路外、未穿模；1P 过 t=0.34 拱门（02d→02e→02f：接近→桁架跨顶→已通过）与 t=0.67（02g 可见 34m 拱门）；4P 四格可见刀削岩/断桥 |
| 观感 | 34m 钢桁架+双岩墩拱门（02a/02e）视觉成立、锈橙/暖褐与废土一致、无绿/粉紫；**32 车 4× 拱门 40.4m 高/115m 宽体量巨大但通过无阻、天空仍可见、不遮 HUD（P2，Dev 自认）**；断桥 Voronoi 残段位于侧/外；刀削岩 3 款差异可辨、贴地外圈、未见悬空/倒置/黑面；无旧台地重叠（已隐藏） |
| LOD/重置 | 4P/32 车地标 LOD1（`lod:1`），1P LOD0；`goToTitle`→重启/换模式重新生成不残留（QA 多轮 1P→4P→32 车切换 0 错误）；幽灵半透明起步不穿柱（02a 8 车过拱门） |

## 7. E. Art §4 五门禁复测 + PM 观察项

> 同口径：1P 追尾场景区 x20–82%/y20–72% 6 帧中位 + 4P 整幅 + 32 车/拱门帧；`measureFn` canvas 像素分类（同 T-006/T-008）。

### G1 赛道 — **PASS**（数值达标；观感 P2）

| 指标 | T-006 基线 | T-008 热修 | **T-20261220-001（Wave3.1）** | Dev 声明 | 判定 |
|---|---|---|---|---|---|
| 1P 6 帧中位 p05/p10/p25/p50 | 0.009/0.022/0.056/0.158 | 0.141/0.225/0.248/0.287 | **0.158 / 0.217 / 0.243 / 0.271** | p10 0.213 / p50 0.283 | PASS（p10/p50 与 Dev 差 0.004/0.012，在误差内） |
| L<0.18 / L<0.10 / L<0.05 | 58.1 / 40.7 / 19.3% | 6.8 / 1.4 / 0% | **6.5 / 1.1 / 0%** | 7.0 / 0 / 0% | PASS |
| warmHi / warm | 30.7 / 30.7 | 7.8 / 11.1 | **7.1 / 10.4** | 8.2 / — | PASS（≤10） |
| darkTone / midTone / warm | 63.2 / 11.3 / 30.7 | 62.4 / 33.3 / 11.1 | **69.0 / 27.7 / 10.4** | 63.9 / 32.4 / 8.2 | ≈60/30/10（dark 偏 69、mid 27.7 仍 25–35；偏暗来自新增 108 刀削岩/拱门） |
| 绿/粉/纯红/纯蓝/青 | 0 | 0 | **0/0/0/0/0** | 0 | PASS |
| satHigh / meanS | 79.8 / 0.805 | 0.1 / 0.38 | **8.7 / 0.402** | — | 新岩壁/拱门使饱和回升（仍低饱和）；P2 记录 |
| 逐帧 p10 范围 | — | 0.145–0.231 | **0.201–0.226**（6 帧，最暗帧 dark18 7.5%） | — | 本轮 6 帧均 ≥0.18（上轮曾 0.145–0.179）；比上轮更稳 |
| 其它帧 | — | — | 4P 整幅（含 HUD 框）p10 0.152/p50 0.227/dark18 15.2/warmHi 1.5；起步拱门下帧 p10 0.139/p50 0.355/dark18 15.6/**warmHi 18.9**（拱门/岩壁暖色瞬间） | — | 记录（起步帧 warmHi>10 为局部观感，非追尾常态） |
| ACES/主题 | ACES 4 / exp 1.18 | ACES 4 / 1.12 | **ACES 4 / exposure 1.12**、残阳废土峡谷、mesas 118/hidden 25/skinned 10、Synty 装景 10/10 | — | PASS |

**判定**：G1 PASS（p10/p50/dark18/dark05/warmHi/60-30-10/禁色/结构全部达标且较 T-008 略稳）；**P2**：残阳暖感仍偏弱、沙尘米黄（warmHi 7.1%、warm 10.4%、satHigh 8.7%）；起步拱门下瞬间 warmHi 18.9%；新岩壁使 darkTone 69、mid 27.7；4P 整幅 p10 0.152（含 HUD 框）。**既有加速带/路缘高饱和色**：02g 车下加速带（Wave2 `boostPads` + `makeBoostTexture`）区域 blue **16.8%**/blueHi 10.6%/yellow 3.6%；02f 弯道路缘（Wave2 red/white rumble curbs）红 0.8%/蓝 0.9% —— **非 Wave3.1 新增、非本轮回归**，但与 Art §1「0 高饱和原色」/去马里奥化精神不符 → 登记 **P2**（建议改低饱和锈黄/暗红/米白；若 PM 按硬门禁口径可升 P1）。

### G2 HUD/四路径 — **PASS**（不回归）

- 中文化/去模板：可见 UI 旧英文/壳菇蕉词 0；标题/菜单/HUD/暂停/结算全中文；8 头像 8 个不同 data URL（P2-3 已修）。
- Synty 消费不回归：`.hc-bar`=Bar_MetalRusty01、`.hc-armor-fill`=Bar_Metal01；`.item-ring`=LoadingRing PNG 且绑 `kart.itemCooldown`（本轮首次采样 cd 0.24 show/op 首帧 0 → 3 rAF 后 cd 0.19/op 0.87；冷却结束 cd 0 后隐藏）；4P 四格 `.split-hud` Rusty01 9-slice 边框+背景、sp-top RustyMed02/sp-meta RustyMed01/sp-item RustyNode03/sp-combat Rusty03/sp-armor Bar_MetalRusty01/sp-armor-fill Bar_Metal01、sp-mode RustyMed01；四格 639×399（1080 959×539）、mode 条中缝 0 重叠（modeHits=[]）、clipped=[]；旧门/旧台地隐藏后 HUD 无遮挡。
- 字号：1080p 1P hcRow/hcLab 15、hcLv 14、hmLine 15、itemHint 15、speedUnit 15、itemName 14、hmTitle 17；4P spCombat/spItemName/spSpeedSmall/spPrompt 14 → ≥14；**菜单** optLbl 12/optVal 13/st 10/pvKart 12/help 13 仍 <14 → P2-1。
- 四路径：① 挂载默认 55 `/shared-assets` 请求全 200；② 普通静态默认 **0 请求 / 0×404 / 0 console / 0 page / 0 failed**（HUD 哑光、decor 74/74、canon 0、weaponAssets 0、houdini procedural-fallback、旧门/旧台地可见、可开赛 speed 26.6）；③ `?shared=off`（挂载服）0/0/0，weaponAssets disabled/0、houdini fallback、旧门/旧台地可见；④ `window.__ftSharedAssetsDisabled` 0/0/0 同降级；⑤ 普通静态 `?shared=off` 0/0/0。**PASS**
- `HUD loading ring` QA 初测因采样过快（每 22ms 真实等待在重场景下已过 0.25s 冷却）未捕获，改为 rAF 采样（首次 giveItem + 直设 cooldown 双证）后 PASS——**产品缺陷非也，属 QA 测试方法修正，已如实记录**。

### G3 六大重武 — **PASS**：见 §5（映射/1P LOD0/4P+32 车 LOD1/比例朝向枢轴目检/弹出高亮/后坐/枪口/双喷火锥/耗尽收起/数值不回归/4P 不串号/回退程序化）。**P2**：单 mesh 无转管/链齿组件动画。

### G4 开火 VFX — **PASS**（不回归）

| 指标 | T-008 热修 | **本轮** | 判定 |
|---|---|---|---|
| 03b 火球区 white88 / white75 / greyLight / 禁色 | 0.6 / 8.6 / 1.3 / 0 | **0.5 / —（火球亮区）/ 1.3 / 0** | PASS |
| 03f 烈焰烟区 white88 / white75 / greyLight / 禁色 | 3.6 / 6.7 / 1.7 / 0 | **2.1 / 5.8 / 2.7 / 0** | PASS（≤8/≤8/≤10） |
| 4P P2 格（x641–1280,y0–399）white88 / white75 / greyLight / meanL / 禁色 | 0.5 / 3.5 / 3.2 / 0.280 / 0 | **0.5 / 3.3 / 3.1 / 0.262 / 0** | PASS |
| 6 重武开火帧高亮 ≥0.88 最大 / 禁色 | 2.9% / 0 | **≤（各帧 0.2–2.9%）/ 0** | PASS |
| 目检 | 暗红橙火球+暗烟+冲击环、不遮本车/前路 | 03b/03c/03d/03e/03f：重武 GLB 后坐/枪口光/双喷火锥与炮口对齐；暗烟/火球/冲击环三层可读、不遮视线；**04.4s 帧见彩色星形火花（既有 hitStars）→ P2**；白闪未逐帧计时 | PASS |

### G5 合规 — **PASS**（见 §3）。

## 8. F. 回归、性能与 QA 版 MP4

- **六套回归（QA 目录独立复跑，0 console/page/failed）**：`check-wave31-lowpoly` **24/24**、`check-wave3-hotfix-r1` **42/42**（本轮在 4210/4211 复跑 42/42，未再现上轮 41/42 贴线；记录）、`check-wave3-deathrace-weapons` **52/52**、`check-decision90-w1` **56/56**、`check-wave2-canon-vehicles` **45/45**、`check-splitscreen` **49/49**。
- **32 车 4× 10s**：geometries **223→225（+2）**、textures **77→77**（Wave3 为 +46~+74、Wave2 +201）→ 新增 12 武器 GLB/10 Houdini GLB/108 instanced **未引入新泄漏、反而更稳**；3 轮 ×32 车全武器压力几何 225→225（+0）、textures 稳定；12 武池齐全（tracers 64/shells 10/missiles 12/tar 8/puddles 10/beams 4/locks 4）；1P 8 车内存稳定；**FPS：1P 56.9 / 4P 56.4 / 32 车 56.7**（RTX 5090 无头，记录未做长稳）。
- **QA 版 MP4**：`tmp/qa-wave31-r1/01_qa_feitucart_wave31_houdini_and_3d_weapons.mp4` — **H.264 High / yuv420p / 1280×720 / 24fps（355 帧）/ 14.791667s / 2,975,307 B（≤10,000,000 B）**；源 822 帧@55.63fps crf 28；录制 0 console/0 page/0 failed/0 404；分段标记：菜单（开始比赛/合成背景 25）→ 1P 起点 34m 拱门/断桥/108 刀削岩（`gantryHidden`，8 车）→ 检查点 t=0.34 拱门穿行（t=0.355 通过）→ 3 重武 GLB 展示（cannon/missile_pod 等 GLB lod0）→ 4P LOD1 四武 + LOD1 地标 → **32 车 4× 32 车群穿 40m 拱门**（player t=0.327）→ 无挂载普通静态降级（weaponAssets 0、houdini fallback、旧门/旧台地可见、racing 39.3）。
- **抽帧实看 12 帧**：0.4s 菜单（8 头像/金属面板）；2.0s 起点「出发」+34m 拱门/岩墩/8 车；2.8s 穿起点拱门；4.4s 追尾（星形火花 P2）；5.2s 检查点拱门（左桁架+岩墩、右侧红白蓝路缘块 P2）；7.6s 展示段（AI 绿车带重武 GLB 贴近镜头，构图一般）；8.4s/9.2s 4P 四格金属框+LOD1 重武（重机枪/导弹巢/重炮/链锯剑）+刀削岩；10.8s 32 车群接近 40m 拱门；11.6s 32 车穿拱门（桁架跨顶、桥墩左右、32 车在路面内）；13.2s 32 车通过后；14.0s 无挂载降级（程序化白亮车 P2 + 旧台地 + 旧门）。无黑帧/错位/截字。

## 9. 问题分级

### P0 / P1 — 无

### P2（8 条，不阻断）
1. **P2-1 HUD 菜单小字** < Art §2（1080p 最小 14px）：`opt-lbl 12 / opt-val 13 / st 10 / pv-kart 12 / help 13`（1P/4P HUD 已 ≥14）。建议菜单 ≥14、属性标签 ≥12、提对比。
2. **G1 残阳暖感偏弱（沙尘米黄）+ 边界**：中位 warmHi 7.1%、warm 10.4%、satHigh 8.7%、60-30-10≈69/27.7/10.4（较 T-008 darkTone 62.4→69、mid 33.3→27.7，新岩壁/拱门）；单帧「起步拱门下」warmHi 18.9%；逐帧 p10 0.201–0.226（本轮均 ≥0.18）；4P 整幅（含 HUD）p10 0.152。建议天空/地平线回补暖琥珀、崖壁更暖褐，并略抬暗部中间调。
3. **无挂载降级程序化车辆偏亮白（PM 观察证实，仅降级路径）**：车辆区 white75 22.1% / white88 9.6% / greyLight 32.1% / meanL 0.488（不同帧 7–22% white75）；挂载正典车正常。建议降程序化车 albedo/emissive 或局部光强。
4. **既有加速带/路缘高饱和原色（非 Wave3.1 新增、非回归）**：02g 车下加速带（Wave2 `boostPads` + `TX.makeBoostTexture`）区域 blue 16.8%/blueHi 10.6%/yellow 3.6%；02f 弯道路缘红白/蓝块 red 0.8%/blue 0.9%。与 Art §1「0 高饱和原色」/去马里奥化精神不符；**若 PM 按硬门禁口径可升 P1**，建议改低饱和锈黄/暗红/米白警示纹（Wave3.2）。
5. **32 车 4× 拱门等比体量巨大（40.4m 高 / 115.4m 宽，scale 3.368）**：实测/实拍通过无阻、0 桥墩入路、不遮 HUD；Dev 自认扣分；建议后续非等比限高（如宽等比/高限 24–28m）。
6. **G1/场景记录**：见 2（本项不重复计数；保留为 PM 参考）。
7. **32 车几何 +2（223→225）、textures 77 稳定、压力 +0；Wave3 +46~+74、Wave2 +201 → 未见新增泄漏、更稳**；FPS 1P 56.9 / 4P 56.4 / 32 车 56.7。
8. **6 大重武 GLB 为单 mesh**：转管枪 6 管/链锯 18 齿无独立旋转组件动画（整体后坐/枪口光/双喷火锥/弹出高亮保留）；Dev 明示、非阻断。

### 额外记录（非阻断）
白闪「≤2 帧」未逐帧计时；6 大重武/战术数值测试用注入敌车；未做真机手柄/30 分钟长稳/低端 GPU/移动端；2× 路（16 车）拱门未单独取图（按同一公式与探针）；Houdini 8 个未用 GLB 不产生请求；Synty 38 件装景未全量；武器精模/转管链齿动画未做；QA 首误用被占端口 4196/4197 的套件结果已作废并在 4210/4211 重跑；星形命中火花（既有 P2）；4P/32 车地标 LOD1 目检无闪烁（视频+多帧）。

## 10. R1~R8

| 项 | 结论 | 依据 |
|---|---|---|
| R1 零拷贝单一真源 | **PASS** | 12 重武 GLB + 10 Houdini GLB + 8 正典 + 38 Synty + HUD 全 200 且与 `../SharedAssets` SHA-256 逐字节一致；仓内 0 商业 GLB/PNG；55 挂载请求全 200；四路径 0 请求/0-404 |
| R2 零妥协主路径 | **PASS** | 6 重武 GLB/地标/护甲条/装填环/4P 金属框/暗烟全部真实接入主循环；六套回归 24/42/52/56/45/49 通过；单 GLB 缺失优雅回退 |
| R3 三层边界与文件规模 | **PASS** | main 835≤850；WeaponAssetLibrary 82、HoudiniLandmarks 181≤420；WeaponMountVisuals 300、DeathRaceWeaponSystem 254≤450；Scrap 339、RaceMode 418；0 空 catch；58 JS+7 工具语法过 |
| R4 单一归属 | **PASS** | 资产库 `WeaponAssetLibrary`、地标 `HoudiniLandmarks`、挂载视觉 `WeaponMountVisuals`、武器系统 `DeathRaceWeaponSystem`、门 `SharedAssetGate`、服务器 `local-static-dev-server` 各一归属；无重复实现 |
| R5 规模与 KISS | **PASS** | main 835 未增；新模块 82/181 小而清晰；改动 300/254 在限内 |
| R6 实战接入 | **PASS** | QA 129 检查 + 六套回归 + MP4 14.79s（含起点/检查点门穿行/3 重武/4P/32 车群穿拱门/回退）+ 29 张截图 + 12 抽帧实看 |
| R7 规模与寿命 | **PASS** | 32 车几何 +2（远优于 Wave3 +46~+74）、textures 稳定、压力 +0；1P 内存稳定；FPS 56.9/56.4/56.7；未做长稳/低端/移动端（记录） |
| R8 可观测与失败即鸣警 | **PASS** | `wave3State.{houdini,houdiniAssets,weaponAssets,weaponModelSummary}`、`weaponState.{lod,assetState,model,modelName}` 可读；故障注入 failed 列表分级；主页面/四路径 0 console/page/failed/4xx；0 空 catch |

## 11. PM 观察项逐项回答

1. **32 车 4× 拱门净宽/高度观感**：净宽 64m = 路宽 64m、scale 3.368、bbox 宽 115.38m、高 40.4m；32 车群 maxAbsLateral 29.01m < 半净宽 32m、0 减速，实拍 06f/06g + MP4 10.8/11.6s 帧均 32 车在路面内穿门、桥墩路外；**体量巨大（Dev 自认扣分）但无遮挡/穿模，P2**。3 座拱门（t=0/0.34/0.67）在 1P（02a/02e/02g）、4P、32 车（06f/06g）均取到实证；起点/检查点拱门高于 12m（1x），不遮 HUD（HUD 在顶部两侧/中央道具槽，桁架从其后方经过）。
2. **断桥/岩壁穿车/悬空/重叠**：3 断桥在路外/外侧（t=0.03 右、0.47/0.79 外），未见入行驶区；108 刀削岩贴地于外圈（half+15..61m），LOD0/LOD1 均可见，未见悬空/翻转/黑面/与旧台地重叠；旧 startGantry 与旧 118 平顶台地挂载时隐藏、回退/故障时恢复。**建议后续可对刀削岩近路缘个别块做一次贴地/间距抽检（QA 目检未见问题）**。
3. **6 大 GLB 比例/朝向/枢轴/LOD1**：6 重武 1P 全 GLB LOD0（链锯 4 视觉）、4P 4/4 LOD1、1P 32 车 LOD1（规则 `players>1||karts>=16`）；`modelName` 探针全匹配；车顶 6 管机枪/长管重炮/6 联导弹巢、前盾/两侧链锯/尾双喷火口在 02a/03b/03f/03g/05 可辨；LOD1 在 4P 帧与 32 车中不糊不消失；枢轴/朝向未见异常；未穿车身/不挡追尾视线。
4. **四路径 0-404 与回退**：见 §7 G2；回退时 `weaponAssets disabled/0`、6 武程序化可开火、旧门/旧台地可见、HUD/decor/canon 降级齐全、可开赛；单项 GLB 失败优雅回退 0 uncaught；`local-static-dev-server` 注入在 4210 实测有效（无标记 4211 → 0 请求）。
5. **审美/回归**：G1/G2/G3/G4/G5 全 PASS；G1 p10 0.217/p50 0.271/dark18 6.5%/dark05 0/warmHi 7.1%/60-30-10≈69/27.7/10.4（较 T-008 无回归，p10 略降 0.008、satHigh 8.7%）；新岩壁过橙/过曝/洗白未见；**既有加速带蓝白黄高饱和（P2，见 §9-4）**；旧 P2 现状：残阳暖感（仍在 P2）/降级泛白（仍在 P2）/菜单小字（仍在 P2）/星形火花（仍在 P2，4.4s 帧可见）/自检贴线（本轮 42/42 未再现）。
6. **32 车几何/性能**：见 §8（+2、+0 压力、FPS 56.9/56.4/56.7、0 报错；无新增泄漏）。

## 12. SWOT 自评（QA_FeiTuCart）

- **S**：自起 4210/4211 双服务（识别并弃用被占 4196/4197 的作废数据）；60 目标哈希（注入标记归一）；22 个新 GLB 全 200+SHA 逐字节；故障注入单项回退（11/12、9/10、0 架构、旧门恢复）；1P/4P/32 车 LOD 规则与 1P 32 车规则实测；拱门 1x/4x 尺寸（bbox 实测 34.23×12 / 115.38×40.4）、净宽 19/64、32 车群 maxLat 29.01<32、实拍 06f/06g；G1 6 帧中位+逐帧、G4 同口径烟区/P2 格；六套回归全过；自产 14.79s/2.98MB ≤10MB MP4 并实看 12 帧；发现既有加速带蓝白黄高饱和与路缘红白块并量化（blue 16.8%）——补上过去未覆盖的盲区。
- **W**：2× 路（16 车）未单独取图；断桥/岩壁只做目检+探针未做逐实例距离统计；白闪未逐帧计时；加速带/路缘为「发现即有」未在上轮基线条目；MP4 展示段构图一般（AI 车贴近镜头）；冷门镜头（起步拱门下）单帧 warmHi 18.9%；未做真机/长稳/移动端；4P/32 车 RWD LOD1 单帧目检。
- **O**：`qa-wave31.mjs`（129 检查）+ 拱门群拍/横向探针 + 故障注入 + 加速带测量可复用；`check-wave31-lowpoly` 24 项可入 CI；`local-static-dev-server` 本地注入可作为标准发布形态。
- **T**：既有加速带/路缘高饱和色若按硬门禁口径为 P1 将需再一轮；32 车 4× 40m 拱门体量大是观感风险；残阳暖感仍弱、降级泛白、菜单小字、星形火花为长期 P2；单 mesh 武器无组件动画影响「精美」上限。
- **自评得分**：94/100。

## 13. 最终判定

**PASS（0 P0 / 0 P1 / 8 P2）** — Wave 3.1 三块交付（6 大商业重武双档 GLB 零拷贝、Houdini 34.23m 拱门/18.5m 断桥/3 款×36=108 刀削岩、四路径 0-404 与回退）经 QA 独立复验全部成立：129/129 检查、六套回归 24/42/52/56/45/49、Art §4 五门禁 G1/G2/G3/G4/G5 全 PASS、QA 版 MP4 14.79s/2.98MB 达标并实看 12 帧。P2 8 条不阻断；其中 **既有加速带蓝白黄高饱和（Wave2 资产）与 32 车 4× 拱门 40.4m 观感** 请 PM 决定列 P2 走 Wave3.2 或按硬门禁升 P1 补一轮。QA 仅测未改业务代码、零自行 Git、未触人类 Chrome/他仓、未覆盖历史证据。
