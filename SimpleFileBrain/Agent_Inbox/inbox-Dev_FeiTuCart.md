# 收件箱 — 废土狂飙·研发（`Dev_FeiTuCart`）

> 归属项目：`FeiTuCart`（独立大脑 `FeiTuCart/SimpleFileBrain/`）  
> 协议说明：见 `./README.md` 与中台 `../../../SimpleFileBrain/4 通用工单.txt`（严禁抄正文，仅写 7 行引用）。  
> 跨层红线：严禁直接给中台 4 席发工单；需要引擎/资产/世界观/工具支持请统一报 `PM_Ops_FeiTuCart` 转中台 `PM_Ops` 分单。

（已建档待命，MoE 稀疏激活随时开工）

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
