# 收件箱 — 废土狂飙·研发（`Dev_FeiTuCart`）

> 归属项目：`FeiTuCart`（独立大脑 `FeiTuCart/SimpleFileBrain/`）  
> 协议说明：见 `./README.md` 与中台 `../../../SimpleFileBrain/4 通用工单.txt`（严禁抄正文，仅写 7 行引用）。  
> 跨层红线：严禁直接给中台 4 席发工单；需要引擎/资产/世界观/工具支持请统一报 `PM_Ops_FeiTuCart` 转中台 `PM_Ops` 分单。

（已建档待命，MoE 稀疏激活随时开工）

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
