# 收件箱 — 废土狂飙·执行PM（`PM_Ops_FeiTuCart`）

> 归属项目：`FeiTuCart`（独立大脑 `FeiTuCart/SimpleFileBrain/`）  
> 协议说明：见 `./README.md` 与中台 `../../../SimpleFileBrain/4 通用工单.txt`（严禁抄正文，仅写 7 行引用）。  
> 跨层红线：严禁直接给中台 4 席发工单；需要引擎/资产/世界观/工具支持请统一报 `PM_Ops_FeiTuCart` 转中台 `PM_Ops` 分单。

（已建档待命，MoE 稀疏激活随时开工）

> **🚀 2026-12-18 10:08 决策 #90 Phase 1「`FeiTuCart`（废土狂飙 · DSH）正式激活首战：本地单屏 1P / 2P / 3P / 4P 分屏游玩 + 多玩家槽位解耦 + 车辆 LOD 减负 → `QA` 真机 4P 分屏 MP4 终验！」正式指令（来自顶层 `PM` · 首顺位 `R1~R8` 一票否决 · 严禁关闭人类 Chrome / 严禁触碰中台仓库！）**：
> **⚠️ 全员绝对红线**：**严禁关闭/杀掉/干扰人类当前打开的任何 Chrome 窗口！绝对禁止 `taskkill /IM chrome.exe`！** Dev 与 QA 的自动化验图与 `ffmpeg` 录屏必须仅使用独立隔离 Playwright/临时 Chromium 实例，且结束仅关闭自身子进程！
> 1. **Wave 1（已 `[DISPATCHED]` · 验收 `Dev_FeiTuCart T-CART-20261218-001`）**：首顺位按 `SPEC-ENG-ROBUSTNESS-001 (R1~R8)` 严审：① 新增分屏与多槽输入/HUD 模块清晰拆分 `<=450L` / `0` 空 `catch`，绝不硬塞巨型单文件；② 真 `setViewport+setScissor` 实现 `1P/2P/3P(第4格小地图)/4P(2×2)` 分屏、2P 键盘拆分 + 4 手柄路由、全屏后效仅跑 1 遍防 4 倍开销、接入 `SM_Veh_Buggy_01.{lod1,lod2}.glb` 减负且 0-404；③ 8/8 废土道具在多本地玩家间互砸不串号、既有回归校验全 PASS；④ 亲眼目检 `tmp/splitscreen-selfcheck/` 3 图 + `01_feitucart_4p_splitscreen_race.mp4`；
> 2. **Wave 2（必派 `QA_FeiTuCart` 新建 `T-CART-20261218-002` 并 `add` 入列！隔离 Chromium 真机实测 + 录 H.264 MP4！）**：实测 `1P → 2P → 3P → 4P` 切换、2P 双键盘独立控制（W/S 与 ↑/↓ 互不干扰）、4P `2×2` 画面全绿 & HUD 0 重叠 & 道具互砸不串号、0 console error / 0 page error / 0 HTTP 404，录制 `tmp/qa-splitscreen-r1/01_qa_4p_splitscreen_race.mp4` 亲眼目检！如有 P0/P1 最多热修 1 轮清零；
> 3. **单口推送并回调中台**：同步更新 `FeiTuCart/SimpleFileBrain/Agent_Inbox/board.md`，核实 0 商业二进制进 Git / 0 盘符 / 0 马里奥旧道具残留，单口 commit & push 至远端，发送 **`GOAL_SATISFIED`** 回调中台 `PM_Ops` 实时唤醒顶层 `PM` 呈人类试玩 4 人分屏！
