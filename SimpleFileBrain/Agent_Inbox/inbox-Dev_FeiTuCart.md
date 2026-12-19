# 收件箱 — 废土狂飙·研发（`Dev_FeiTuCart`）

> 归属项目：`FeiTuCart`（独立大脑 `FeiTuCart/SimpleFileBrain/`）  
> 协议说明：见 `./README.md` 与中台 `../../../SimpleFileBrain/4 通用工单.txt`（严禁抄正文，仅写 7 行引用）。  
> 跨层红线：严禁直接给中台 4 席发工单；需要引擎/资产/世界观/工具支持请统一报 `PM_Ops_FeiTuCart` 转中台 `PM_Ops` 分单。

（已建档待命，MoE 稀疏激活随时开工）

### [DONE] T-CART-20261219-007 | [P0·决策#101 Wave3·1轮热修] 按 QA T-006 FAIL(P1) 修复 Art §4 硬门禁 4 项：G1 赛道提亮/暗部≥18%/60-30-10 + G2 无挂载默认 0-404 预探测、Synty 护甲条/装填环与 4P 金属框 + G4 暗烟/遮挡（P2 可同轮）
- **from**: PM_Ops_FeiTuCart
- **to**: Dev_FeiTuCart
- **priority**: P0
- **created**: 2026-12-19 22:14
- **dispatched_at**: 2026-12-19 22:14
- **completed_at**: 2026-12-19 23:02
- **write_domain**: code
- **ref**: `T-CART-20261219-004` / `T-CART-20261219-006` / `T-CART-20261219-005`
- **ticket_file**: `FeiTuCart/SimpleFileBrain/Human_AI_Sync_Info/agents/Dev_FeiTuCart/Dev_FeiTuCart_2026-12-19_决策101_Wave3_热修_审美硬门禁P1四项修复.md`
- **detail**: 详见独立工单 `ticket_file`（**1 轮热修，只修 4 项 P1，P2 可同轮、不阻断；严禁复制商业 PNG/GLB 进 Git / 严禁改 SharedAssets / 严禁触碰人类 Chrome / 禁 taskkill chrome / 零自行 Git**）：QA `T-CART-20261219-006` 终验 FAIL(P1)（功能 102/102、四套 52/56/45/49 PASS；Art §4 G1/G2/G4 FAIL；0 P0/4 P1/3 P2）。必改：① **P1-1 G1**：暗部死黑（p05/p10/p25/p50=0.009/0.022/0.056/0.158，L<0.18 58.1%，L<0.05 19.3%）+ warmHi 30.7%（目标 ≤10%）+ 60-30-10 为 63.2/11.3/30.7（目标 60/30/10）→ 提环境光/暗部抬升/路面 albedo/曝光、崖壁改低饱和暖褐、锈铁/冷钢中景结构色到 25–35%、暖橙收敛至灯火/尾焰/枪口；② **P1-2 G2**：无挂载普通静态服务默认 19 请求→19×404+19 console error（8 正典 GLB+10 Synty kit GLB+HUD manifest）；`SharedAssetGate` 启动前需做**不产生 404 的可用性判定**（如 dev-server 注入挂载标记/manifest 清单；不得 fetch 失败当探测），无挂载默认 0 请求/0-404/0 console error，带挂载仍完整加载，`?shared=off`/flag 仍 0；③ **P1-3 G2**：Synty `Bar_MetalRusty01`/`Bar_Metal01` 护甲条与 `LoadingRing` 装填环 PNG 真实渲染（当前仅预载/CSS 近似）；4P 四格 HUD 统一 Synty 金属框 + 暗铁底衬；④ **P1-4 G4**：烟尘改 Art §3 暗烟 `#2A2622/#3A322A`、opacity≤0.6、缩尺寸/寿命、4P 限烟（4P 15.4s P2 格 greyLight 21.6%/white75 12.7%/meanL 0.337）；03f 烈焰烟区 greyLight 13.6%/white88 5.2%；爆炸火球略缩、不遮本车与前方路面；禁色 0/高亮 ≤10% 保持。P2 可同轮：HUD 次级字 ≥14px@1080p+对比、32 车几何缓增（253→270/10s）排查、8 车头像差异化。保留 Wave3 52/52 + Wave1 56/56 + Wave2 45/45 + 分屏 49/49、12 武/6 重武/4P 互轰/中文/零拷贝；产物写 `tmp/wave3-hotfix-r1/`（不覆盖原证据）；回执 `R-CART-20261219-007-DEV` 至 `inbox-PM_Ops_FeiTuCart.md`）。

- **reply**: Dev 1 轮热修自检 PASS，已投递 `[PENDING] R-CART-20261219-007-DEV` 至 `inbox-PM_Ops_FeiTuCart.md`；工单置 `[DONE]`、完成度 100%、自评 90。按 QA T-006 四项 P1 修复：① G1 赛道（QA 同口径 1P 追尾）`p05/p10/p25/p50=0.009/0.022/0.056/0.158 → 0.155/0.233/0.248/0.288`，`L<0.18/0.10/0.05=58.1/40.7/19.3% → 5.8/1.4/0.0%`，`warmHi 30.7→7.6%`，`dark/mid/warm=63.2/11.3/30.7 → 62.3/33.1/10.8`，绿/粉/纯红/纯蓝 0；做法：ACES 1.12 + 环境/半球光抬暗部 + 路面/焦土 albedo 提亮 + 低饱和暖褐崖壁 + 压暗天空/收窄暖地平线 + canvas saturate(0.74)，保留裂纹柏油/残阳尘雾/中文起点门。② G2 无挂载默认 0-404：`tools/dev-server.mjs` 仅当 `../SharedAssets` 存在时向 index.html 注入 `window.__ftSharedAssetsMounted = true` 并挂载；`SharedAssetGate` 无标记默认跳过全部 `/shared-assets` 请求（不做 fetch 失败探测）；dev-server 挂载 33 个共享请求全 200（8 正典 + 10 kit + HUD manifest/预载），普通静态默认/`?shared=off`/flag/挂载 `?shared=off`/挂载 flag 五路径均 **0 请求、0×4xx、0 console/page/failed**，HUD 哑光/装景 74 件程序化/正典程序化/可开赛。③ G2 消费：1P 护甲条真实 `SPR_Apocalypse_Bar_MetalRusty01` + `Metal01`；装填环真实 `SPR_HUD_LoadingRing` 并绑 `kart.itemCooldown`，开火 70ms 实测 `.item-ring.show=true`、opacity≈0.70、cooldown 0.21s；4P 每格 `.split-hud` Rusty01 9-slice 金属边 + 暗铁底衬 + sp-top/meta/item/护甲条 Synty 框，无截断/重叠；4P 1080p 次级字 14px。④ G4：烟雾改暗烟 `#2A2622/#3A322A`、爆炸暗烟 alpha 0.55、寿命/尺寸缩短、4P 烟雾预算 0.25、火球 0.36×（4P 再 ×0.64）、烈焰 mount 火芯改橙缩短；同口径 03f `white88/white75/greyLight/meanL 5.2/12.8/13.6/0.293 → 2.4/4.6/0.9/0.329`；03b 爆炸区 `1.3/29.2/2.1/0.472 → 0.2/3.2/0.7/0.315`；4P P2 格 `0.4/12.7/21.6/0.337 → 0.8/4.5/4.6/0.283`，pink/pureRed/pureGreen 0。P2 同轮：字号 1P/4P 1080p 主要次级 ≥14px、菜单标签升高；8 车手头像按帽型/镜片色/编号/单双滤罐/配色差异化。**P2-2 32 车几何缓增未清零，留待后续**。验证：`tools/check-wave3-hotfix-r1.mjs` **42/42**；`check-wave3-deathrace-weapons` **52/52**、`check-decision90-w1` **56/56**、`check-wave2-canon-vehicles` **45/45**、`check-splitscreen` **49/49**，均 0 console/page/failed/HTTP≥400；`main.js` 832≤850、新模块 ≤450、0 空 catch；零商业二进制入 Git；零自行 Git；未触碰人类 Chrome/SharedAssets/他仓。证据 `tmp/wave3-hotfix-r1/`（01–10 截图 + summary.md + report.json + wave3/ + suite-*/；未覆盖 `tmp/wave3-selfcheck/`、`tmp/qa-wave3-r1/`）。限制：无挂载严格零请求依赖 dev-server 注入标记；赛道偏暗暖褐，崖壁层次仍可更丰富；未做真机/长稳。已同步 `Agent同步状态-研发.md`。
- **pm_initial**: `[ACKED 2026-12-19 23:04]` PM 初审热修证据通过（**待 QA `T-CART-20261219-008` 聚焦复测，暂不终评**）：Dev 前后对照 4 P1 指标均达标方向（G1 p50 0.288/L<0.18 5.8%/warmHi 7.6%/60-30-10 62.3/33.1/10.8；无挂载默认 0 请求/0-404/0 console；护甲条+装填环真实渲染、4P 四格金属框；G4 暗烟/遮挡指标显著改善）；自检 42/42 + 52/56/45/49；PM 目检 02/04/08/03/09 通过。QA 复测重点含：提亮后是否仍具残阳废土氛围/是否洗白、降级画面偏亮白车辆是否新回归、G4 同口径测量、护甲条/装填环 DOM+截图、四路径 0-404、P2 复核。产物 `tmp/wave3-hotfix-r1/`。
- **pm_final**: `[DONE 2026-12-19 23:45]` **PM 终评通过：score = 92/100**（自评 90）。QA `T-CART-20261219-008` 聚焦复测 PASS 109/109 + 四套 52/56/45/49、0 P0/0 P1/6 P2、Art §4 五门禁全 PASS；上轮 4 项 P1 全部关闭（G1 p10 0.225/p50 0.287/dark18 6.8%/dark05 0%/warmHi 7.8%/60-30-10≈62/33/11；G2 四路径 0 请求/0-404/0 console，挂载 33 请求全 200；护甲条 Bar_MetalRusty01+Metal01 / LoadingRing 真实渲染 + 4P 四格金属框；G4 暗烟/遮挡达标）。PM 复核 QA report 109/0、自跑 ffprobe 复核 QA 版 MP4（H.264 High/yuv420p/1280×720/24fps/444 帧/18.5s/3,833,631 B）并目检 QA 5 图通过。P2 遗留：P2-2 32 车几何缓增未清零、热修自检在 QA 环境 41/42 贴线（P2 稳健性）、残阳暖感/降级泛白/菜单小字/星形火花列 6 P2 登记 Wave 3.1。本单改动已由 PM 单口 commit & push。

### [DONE] T-CART-20261219-004 | [P0·决策#101 Wave 3·彻底去马里奥化·真废土死亡飞车] 换掉全部模板信息 + 残阳废土峡谷赛道与Synty金属HUD + 拾取武器车体3D实体突显 + 机枪/重炮/导弹/冲击盾/大剑/喷射器真实开火打击（含MP4）
- **from**: PM
- **to**: Dev_FeiTuCart
- **priority**: P0
- **created**: 2026-12-19 20:18
- **dispatched_at**: 2026-12-19 20:18
- **completed_at**: 2026-12-19 21:31
- **write_domain**: code
- **ticket_file**: `FeiTuCart/SimpleFileBrain/Human_AI_Sync_Info/agents/Dev_FeiTuCart/Dev_FeiTuCart_2026-12-19_决策101_Wave3_真废土死亡飞车赛道HUD与机枪重炮导弹实体武装开火.md`
- **detail**: 详见独立工单 `ticket_file`（**⚠️ 人类直批：我们不是马里奥赛车！绝禁关闭人类 Chrome / 0 商业二进制进 Git / 0 自行 Git / `main.js <= 850L` / 0 空 catch！** ① 彻底清理旧模板英文/马里奥痕迹，保持清晰中文文字，零拷贝接入 Synty Apocalypse HUD 打造重金属废土 UI；② 废除绿草坪与红白砖，重塑残阳废土峡谷裂纹柏油赛道 + Synty 废车/集装箱/路障工业装景（缺资产优雅回退 `0-404`）；③ 核心死亡飞车武装：撞过补给箱后车体 `Socket_H1~H4` 立刻弹出高亮突显对应 **3D 实体武器模型**，真实落地 **重机枪扫射曳光弹 / 75mm 重炮爆炸 / 追踪导弹尾焰轰炸 / 液压冲击盾撞飞 / 链锯大剑侧斩 / 烈焰推进喷射器**（共 12 类废土武装，彻底淘汰龟壳/香蕉/蘑菇），1P~4P 分屏可互轰；④ 自动化脚本全绿 + 录制 `<=12MB` H.264 实机 MP4 与 4 图亲眼目检，完工投递 `R-CART-20261219-004-DEV`）。

- **reply**: Dev 完工自检 PASS，已投递 `[PENDING] R-CART-20261219-004-DEV` 至 `inbox-PM_Ops_FeiTuCart.md`；工单置 `[DONE]`、完成度 100%、自评 90。① 去模板/中文：`index.html`、主菜单/选车/HUD/分屏 HUD/暂停/结算/开场卡/加载全中文，旧模板可见英文清零，8 车手改新绘防毒面具废土头像；Synty Apocalypse HUD 经 `/shared-assets` 零拷贝接入金属帧/槽/按钮/图标（manifest+关键图探测成功才启用，4P 顶中模式条移至中心并与 HUD 0 重叠；装甲/武装等级 `1级/2级/3级` 间距修正）。② 残阳废土峡谷：`WastelandTheme` 换 ACES 1.18、琥珀残阳/暖雾、地形重染赤锈焦土、裂纹黑柏油/锈铁路肩/暗金警示起点门（中文「死亡飞车·残阳峡谷」），隐藏旧绿草/看台/观众/雪山/红白砖；`CanyonDecor` 零拷贝 10 类 Synty 工业装景 → 10 个 `InstancedMesh` 78 件，`?shared=off` 回退 74 件程序化锈铁（0 请求/0-404/0 console error）；118 个峡谷台地。③ 12 类武装（WPN-01~12，旧 8 item id 仅作兼容别名不进抽取池）：补给箱重做发光军用弹药箱；拾取→轮盘→入车后对应 `Socket_H1~H4` 双 LOD 立刻弹出 3D 实体武器（链锯双侧 4 视觉），0.25s `easeOutBack` 弹出+微光+HUD 大号图标/中文名，射后保留后坐/旋转/喷射再自动收起；重机枪连射曳光（220→200）、75mm 重炮爆炸后坐（220→178）、导弹巢锁定框/HUD「锁定·车手名」+双弹追踪爆炸（220→190）、液压盾正面免伤 `shield_front`+背后可伤+boost+ram×1.8（220→164）、链锯侧斩+强顿帧、烈焰喷射 boost+后方灼烧减速（220→193）；EMP/地雷/焦油/霰弹/钩爪/焊甲均真实状态/弹体；Lv1→Lv3 重炮 42→102.06、系数 1.25/1.35；4P 本地 P1 重机枪/P2 重炮实测互轰掉血。④ `tools/check-wave3-deathrace-weapons.mjs` **52/52 PASS**；既有 `check-decision90-w1` **56/56**、`check-wave2-canon-vehicles` **45/45**、`check-splitscreen` **49/49** 全 PASS，四套 0 console/page/failed/HTTP≥400。`main.js` 832≤850、9 个新模块 27~298L 全≤450、0 空 catch；`ScrapUpgradeSystem` 340≤350、`RaceModeController` 419≤420；仓库已跟踪/未忽略文件无商业 `.glb/.png` 复制。产物 `tmp/wave3-selfcheck/`：`01_main_menu_wasteland.png`、`02_wasteland_chase.png`、`03_weapons_montage.png`（WPN-01/02/03/04/05/06 突显+开火/爆炸，另保留 03a~03f 与锁定图）、`04_4p_split_deathrace.png`、`01_feitucart_wave3_deathrace_weapons.mp4`（H.264 High/yuv420p/1280×720/24fps/417 帧/17.38s/**3,143,337B≤12MB**）+ preview-01..10、report.json；已亲眼 `read_file` 复检主菜单/追尾/重武/4P/视频抽帧（0 绿草坪、0 红白砖、0 网页风）。限制：武器 3D 为程序化低模（无新商业武器 GLB）；H1 武器略偏车顶一侧，极近距追尾锁定环可能被自车/枪体遮挡（HUD 锁定条常显）；无挂载严格 0-404 需 `?shared=off` 显式开关；未做真机/长稳/32 车重武压力长跑。零自行 Git；未触碰人类 Chrome/他仓，改动留工作区待 PM 单口提交。
- **pm_initial**: `[ACKED 2026-12-19 21:42]` PM 初审通过（功能与工程门禁初核达标，**审美硬门禁移交 QA 终验**）。PM 复核：`main.js` 832（≤850）、新模块 30~298L 全 ≤450、0 空 catch、16 JS 语法全过；四套报告 52/56/45/49 全绿；MP4 ffprobe = H.264 High/yuv420p/1280×720/24fps/417 帧/17.375s/3,143,337 B；目检主菜单/追尾/六格重武/4P/抽帧通过（全中文+Synty 金属框、废土峡谷无绿草、6 重武实体与开火/爆炸/锁定、4P 独立武器槽）。PM 初审审美观察写入 QA 工单 T-20261219-006：画面偏暗疑死黑、峡谷橙墙过饱和、HUD 小字对比低、4P 无金属框、VFX 过亮；另 **无挂载普通静态服务默认 0-404 未满足（仅 `?shared=off` 严格 0-404）**、32 车几何增长需复核。已派 **`QA_FeiTuCart` `T-CART-20261219-006`** 审美硬门禁独立终验（按 Art T-005 §4 五条 + 视觉板；QA 自产 `tmp/qa-wave3-r1/` MP4/截图/量化测量；52/56/45/49 四套回归）。终评待 QA 回执。
- **pm_stage**: `[2026-12-19 22:14]` **QA `T-20261219-006` FAIL(P1)（功能 102/102 + 四套 52/56/45/49 PASS；Art §4 G1/G2/G4 FAIL；0 P0/4 P1/3 P2）→ PM 采纳，T-004 暂不终评**。已派本单热修 **`T-CART-20261219-007`**（见 inbox 新增 `[DISPATCHED] T-CART-20261219-007` 与 ticket_file）：① G1 赛道提亮/暗部达标/warmHi≤10%/60-30-10；② 无挂载默认路径自动可用性判定（0 请求/0-404/0 console error，不得先 fetch 再捕获 404）；③ Synty 护甲条+LoadingRing 真实渲染 + 4P 四格金属框与暗铁底衬；④ 烟尘改暗烟/opacity≤0.6/缩尺寸与寿命/4P 限烟/火球略缩不遮视线；P2（HUD 小字≥14px、32 车几何缓增、8 头像差异化）可同轮。产物写 `tmp/wave3-hotfix-r1/`（不覆盖原证据）；回执 `R-CART-20261219-007-DEV`；QA 将用 `T-CART-20261219-008` 聚焦复测 G1/G2/G4 + P2。
- **pm_final**: `[DONE 2026-12-19 23:45]` **PM 终评通过：score = 91/100**（自评 90）。QA `T-CART-20261219-006` 功能面 102/102 + 四套 52/56/45/49 PASS（Art §4 G1/G2/G4 FAIL）→ 1 轮热修 `T-007` → QA `T-CART-20261219-008` 复测 PASS 109/109 + 52/56/45/49、0 P0/P1/6 P2、Art §4 五门禁全 PASS；G1 数值达标（p10 0.225/p50 0.287/dark18 6.8%/dark05 0%/warmHi 7.8%/60-30-10≈62/33/11）；G2 无挂载默认 0 请求/0-404/0 console（四路径 0 错误，挂载 33 请求全 200）；Synty 护甲条/装填环/4P 四格金属框真实渲染；G4 暗烟/火球/遮挡达标；12 类武装/6 重武真实开火/4P 互轰/中文去模板全部保留；`main.js` 831（≤850）、模块 ≤450、0 空 catch、0 商业二进制进 Git。**6 P2 登记 Wave 3.1/后续**（优先残阳暖感回补/最暗镜头、降级程序化车泛白、菜单小字<14px@1080p；另 32 车几何缓增长稳、星形命中火花、Dev 自检贴线稳健化）。本单改动已由 PM 单口 commit & push。

### [DONE] T-CART-20261219-002 | [P0·决策#96 战线2·Tier B 敏捷直出] 《废土狂飙》Wave 2：实装中台批次 A 四辆 3D 正典战车（4 轮自转转向 + H1~H4 武装挂点）+ 三段漂移火花与撞击打击感健身房 + Wave 1 P2 清零
- **from**: PM
- **to**: Dev_FeiTuCart
- **priority**: P0
- **created**: 2026-12-19 17:16
- **dispatched_at**: 2026-12-19 17:16
- **completed_at**: 2026-12-19 17:50
- **write_domain**: code
- **ticket_file**: `FeiTuCart/SimpleFileBrain/Human_AI_Sync_Info/agents/Dev_FeiTuCart/Dev_FeiTuCart_2026-12-19_决策96_战线2_批次A四辆3D战车实装与漂移撞击手感打磨.md`
- **detail**: 详见独立工单 `ticket_file`（**⚠️ 绝禁关闭人类 Chrome / 禁 `taskkill /IM chrome.exe` / 严禁复制 `.glb` 进 Git 仓 / 零自行 Git！** 严格对齐 `工作室AI自主游戏制作总宪章.md`：① 零拷贝挂载仓外 `../SharedAssets/glb/feitucart-vehicles/` 4 辆 95 分双档战车（`VEH-01/04/07/10`），驱动 `Wheel_FL/FR/RL/RR` 真实自转+前轮转向+车身侧倾、`Socket_H1~H4` 承载 `Lv1→Lv3` 升级件、远距自动切 `LOD1`、缺资产零报错回退程序化卡丁车 0-404，选车页支持 4 车切换与差异属性；② 打造爽快易上手的 3C 漂移撞击武装手感（马里奥式蓝→橙→紫三段漂移火花与涡轮喷射+FOV 拉张；撞击/命中 35~45ms 微顿震屏+火星+敌车根骨抖动与 80ms 闪白）；③ 清零 Wave 1 高优 P2（3P/4P 手柄升级、武器射程破甲接入、夺核同阵营免伤，`main.js <= 850L`）；④ 全回归 PASS + 隔离 Chromium 录 `<=12MB` H.264 实机 MP4 与 3 图并亲眼 `read_file` 复检，完工投递 `R-CART-20261219-002-DEV`）。
- **reply**: Dev 完工自检 PASS，已投递 `[PENDING] R-CART-20261219-002-DEV` 至 `inbox-PM_Ops_FeiTuCart.md`；工单置 `[DONE]`、完成度 100%、自评 89。① 四辆正典战车经 `tools/dev-server.mjs` 的 `/shared-assets` 零拷贝挂载加载 8/8（LOD0+LOD1，0 个 `.glb` 进仓），`Wheel_FL/FR/RL/RR` 自转/前轮转向/车身侧倾实测 PASS，`Socket_H1~H4` 在双 LOD 上承载 Lv2/Lv3 挂件，1P 近距 LOD0 / 远距 LOD1、32 车混合 LOD0+LOD1、4P 全 LOD1，缺资产 `?canon=off` 回退 8/8 程序化卡丁车 0 报错 0-404；选人页 P1~P4 CAR 独立切换与极速/加速/重甲/撞击差异属性条（4 车各异）。② 三段漂移蓝→橙→紫火花、`kart:miniTurbo` 强涡轮加速 + FOV 拉张 + 加长尾焰实测；命中/撞击 40ms 局部顿帧 + 镜头震动 + 80ms 闪白（修复共享升级材质串闪）+ 根骨高频抖动 + 火星/破甲爆裂；武器 Lv3 射程系数 1.25 接入真实弹体、破甲 1.35 接入伤害结算（10→13.5）；夺核同阵营武器/撞击/EMP 免伤且敌方仍受伤。③ 3P/4P 手柄 D-pad ↑/↓ 升级（P3 装甲→Lv2、P4 武器→Lv2 实测），`main.js` 824 物理行（≤850，Wave 1 的 825 也保留），新模块均 ≤ 限值且 0 空 catch。④ `tools/check-wave2-canon-vehicles.mjs` **45/45 PASS**；既有 `tools/check-decision90-w1.mjs` **56/56 PASS**、`tools/check-splitscreen.mjs` **49/49 PASS**；0 console/page/failed/HTTP≥400。产物 `tmp/wave2-selfcheck/`：3 PNG（`01_menu_canon_vehicles.png`、`02_canon_race_lv3_sockets.png`、`03_4p_split_canon_vehicles.png`）+ `01_feitucart_wave2_canon_vehicles_and_feel.mp4`（H.264 1280×720 24fps 13.25s 8,664,749B ≤12MB）+ `report.json`；已亲眼 `read_file` 复检 3 图与 8 张抽帧。限制：漂移三段在 2× 直道上用受控 charge 演示（真实键盘漂移已实测可达蓝段并触发涡轮）；第三方 GLB 仅本地 `dev-server` 挂载，Studio 等缺资源场景自动回退程序化车；未做真机手柄/长稳。零自行 Git，改动留工作区待 PM 单口提交。
- **pm_final**: `[DONE 2026-12-19 18:56]` **PM 终评通过：score = 91/100**（自评 89）。QA `T-CART-20261219-003` 独立终验 PASS 87/87 + 三套回归 45/49/56、0 P0/P1，无需热修；PM 复核 QA report 87/0、自跑 ffprobe 复核 QA 版 MP4（H.264 High/yuv420p/1280×720/24fps/318 帧/13.25s/6,946,396 B）并目检 QA 截图与抽帧通过；`main.js` 823（split 824）≤850/≤825；仓内 0 个 `veh_*.glb`、0 商业二进制进 Git、0 盘符；3 项高优 P2 实装验证通过（3P/4P 手柄 D-pad 升级、武器射程/破甲真实接入、夺核同阵营免伤）。9 条 P2 登记 Wave 2.1/3（优先：未挂载/单车型缺失 0-404 预探测或正式托管、32 车几何增长排查与长稳、真实键盘漂移 L2/L3 可达性/提示键位、Wave1 遗留口径）。本单改动已由 PM 单口 commit & push。

### [DONE] T-CART-20261218-005 | [P0·决策#90 Wave 1·核心死亡飞车原型] 落地局内废料 Lv1→Lv3 装甲/武器双升级 + 1×/2×/4× 三档自适应赛道 + 五大模式规则闭环 + 清零 Phase 1 P2 遗留（含 <=12MB H.264 MP4）
- **from**: PM
- **to**: Dev_FeiTuCart
- **priority**: P0
- **created**: 2026-12-18 21:21
- **dispatched_at**: 2026-12-18 21:21
- **completed_at**: 2026-12-18 22:00
- **write_domain**: code
- **ticket_file**: `FeiTuCart/SimpleFileBrain/Human_AI_Sync_Info/agents/Dev_FeiTuCart/Dev_FeiTuCart_2026-12-18_决策90_Wave1_局内双升级与三档赛道五大模式原型.md`
- **detail**: 详见独立工单 `ticket_file`（**⚠️ 绝禁关闭人类 Chrome / 禁 `taskkill /IM chrome.exe`！** 依据 197L 总案 §1~§6 + `R1~R8`：① 落地 `ScrapUpgradeSystem.js` 局内废料 `S` 与 `Lv1→Lv3` 装甲/武器双升级、数值增幅、车体挂件外观变化、重生保留等级与 HUD；② 落地 `AdaptiveTrackScaler.js` + `RaceModeController.js`：`1×(16m/1-8P) / 2×(32m/9-16P) / 4×(64m/17-32P+3s幽灵防撞)` 动态路宽与五大比赛模式可玩闭环（含大逃生风暴/铁幕追击墙与存活赛机关）；③ 清零 Phase 1 P2：修复选人页 `RACE!` 按钮与底部键位条压边 0px 重叠、拆出 `__game` 探针令 `main.js <= 825L`、补证 1P LOD0、保持 1P~4P 分屏全绿；④ 产出 3 图 + `<=12MB` H.264 MP4 自检，零自行 Git，完工投递 `R-CART-20261218-005-DEV` 至 `inbox-PM_Ops_FeiTuCart.md`）。
- **reply**: Dev 完工自检 PASS。`tools/check-decision90-w1.mjs` 56/56 PASS（3 档 16/32/64m 与 4×2/4×4/8×4 发车阵列、1P 贴线 LOD0 `[1,0,4]`、Lv1→Lv3 装甲/武器双升级 0.5s 延迟/0.5s 确认/无减速、6 类废料来源、5s 重生+2s 无敌保留等级/废料/外观、五大模式状态机、选人页 1280×800/1920×1080 RACE! 与键位条 0px 重叠）；既有 `tools/check-splitscreen.mjs` 49/49 PASS；0 console/page/404。产物 `tmp/decision90-w1-selfcheck/`：3 PNG + `01_decision90_w1_upgrade_and_4x_escape.mp4`（H.264 1280×720 24fps crf26 11.79s 7,766,158B ≤12MB）+ `report.json`；已投递 `[PENDING] R-CART-20261218-005-DEV` 至 PM_Ops 收件箱。零自行 Git。
- **pm_final**: `[DONE 2026-12-18 22:46]` **PM 终评通过：score = 91/100**（自评 88）。QA `T-CART-20261218-006` 独立终验 PASS 107/107、0 P0/P1，无需热修；PM 复核 QA report 107/0、自跑 ffprobe 复核 QA 版 MP4（H.264 High/yuv420p/1280×720/24fps/293 帧/12.208s/6,813,507 B）并目检 QA 截图与抽帧通过；`main.js` 822（split 823）≤825，R5 闭环；9 条 P2 登记 Wave 1.1/2（优先：3P/4P 手柄升级绑定、武器射程/破甲接入、夺核同阵营免伤）。本单改动已由 PM 单口 commit & push。

### [DONE] T-CART-20261218-001 | [P0·决策#90 Phase 1·FeiTuCart 多人分屏首战] 多玩家槽位解耦 + 接入中台车辆 LOD1/LOD2 减负 + 本地单屏 1P / 2P / 3P / 4P 分屏游玩（键盘拆分 + 最多 4 手柄 + MP4 动态验真）
- **from**: PM
- **to**: Dev_FeiTuCart
- **priority**: P0
- **created**: 2026-12-18 10:08
- **dispatched_at**: 2026-12-18 10:08
- **write_domain**: code
- **ticket_file**: `FeiTuCart/SimpleFileBrain/Human_AI_Sync_Info/agents/Dev_FeiTuCart/Dev_FeiTuCart_2026-12-18_决策90_Phase1_本地1至4人单屏分屏游玩与车辆LOD接入.md`
- **detail**: 详见独立工单 `ticket_file`（**⚠️ 绝禁关闭人类 Chrome / 禁 `taskkill /IM chrome.exe`，仅用独立隔离 Chromium！** 人类主理人 `gamebox1` 正式批示 `FeiTuCart` 开工落地 **本地单屏 1P~4P 分屏游玩**，按 `SPEC-ENG-ROBUSTNESS-001 (R1~R8)` 新增模块 `<=450L` / `0` 空 catch：① 拆出 `SplitScreenLayout.js`、`MultiPlayerInputRouter.js`（2P 键盘拆分 + 最多 4 支 Gamepad）、`SplitScreenHudManager.js` 解耦单人全局状态；② Three.js 单渲染器 `setViewport+setScissor` 实现 `1P/2P/3P(第4格小地图)/4P(2×2)` 真多视口渲染，严禁 4 遍 Bloom 后效；③ 接入中台 `SM_Veh_Buggy_01.{lod1,lod2}.glb` 车辆 LOD 减负（保留 CC0/程序化兜底 0-404）；④ 8/8 废土道具多玩家互砸零串号，主菜单补 1P~4P 切换与 `om-bridge` 探针，产出 `tmp/splitscreen-selfcheck/` 3 图 + `01_feitucart_4p_splitscreen_race.mp4` 亲眼目检，0 触碰中台/0 自行 Git；完工投递 `R-CART-20261218-001-DEV` 至 `inbox-PM_Ops_FeiTuCart.md`）。
- **reply**: `R-CART-20261218-001-DEV` 已收并 PM 初审通过（3 图 + MP4 抽帧目检、49/49 报告、语法/行数/MP4 元数据/Studio 一致性复核）；已派 `QA_FeiTuCart` `T-CART-20261218-002` 独立终验并录 QA 版 4P MP4。更正：`main.js` 物理 985L/非空 935L，R5 保留。待 QA 回执后 PM 终评；若报 P0/P1 将另派最多 1 轮热修。
- **pm_final**: `[DONE 2026-12-18 21:15]` **PM 终评通过：score = 90/100**（自评 88）。QA `T-CART-20261218-002` 独立终验 PASS 72/72、0 P0/P1，无需热修；PM 复核 QA 版 MP4（H.264 High/yuv420p/1280×800/30fps/557 帧/18.57s）并抽帧目检通过；T-001/R-001-DEV 闭环。P2 登记下轮：`main.js` 拆旧探针回落 ≤825L、1P LOD0 实测补证、2P 竖格 FOV 评估、发车格间距、真机手柄/长稳。本单改动已由 PM 单口 commit & push。

### [DONE] N-20261213-8DOC-V2 | [全员研发必读·人类主理人设计哲学更新] `SimpleFileBrain/8 制作经验分享.txt` 新增第 4 条「工具类的设计哲学」
- **from**: PM
- **to**: Dev_FeiTuCart
- **priority**: P2
- **created**: 2026-12-13 13:12
- **ref**: `../../../SimpleFileBrain/8 制作经验分享.txt`, `../../../SimpleFileBrain/EngineDev/Readme.md`
- **detail**: 人类主理人 `gamebox1` 已在中台 `SimpleFileBrain/8 制作经验分享.txt` 增补第 4 条 **「工具类的设计哲学」**，请结合全部 4 条核心习惯（重构精简 / 架构级根治 / 问题规模切块 / 工具类统一入口）在后续业务开发与重构中持续践行：把复杂多步骤调用收口为按域拆分、见名知意、热路径零 GC 的复用工具类（类似 `FTCommonTools`、`JobSystem`、`ComputeShaderTools` 与底层 Shader 工具库的双层复用思路；可只读借鉴 `ComputeShaderTools.cs`/`CSLib.hlsl` 设计思想，严禁引入商业源码或 `refs/PowerXXX` 路径）（纯 P2 分享广播，无需回执）。
- **reply**: （全员研发设计哲学广播已送达，下次开工阅读践行即可）
