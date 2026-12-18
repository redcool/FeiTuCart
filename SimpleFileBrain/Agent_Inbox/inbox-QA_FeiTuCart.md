# 收件箱 — 废土狂飙·测试（`QA_FeiTuCart`）

> 归属项目：`FeiTuCart`（独立大脑 `FeiTuCart/SimpleFileBrain/`）  
> 协议说明：见 `./README.md` 与中台 `../../../SimpleFileBrain/4 通用工单.txt`（严禁抄正文，仅写 7 行引用）。  
> 跨层红线：严禁直接给中台 4 席发工单；需要引擎/资产/世界观/工具支持请统一报 `PM_Ops_FeiTuCart` 转中台 `PM_Ops` 分单。

（已建档待命，MoE 稀疏激活随时开工）

### [DONE] T-CART-20261218-002 | [P0·决策#90 Phase 1·QA 独立终验] 本地 1P~4P 分屏 + 多玩家槽位解耦 + 车辆 LOD 独立复测，并录制 QA 版 4P 分屏 H.264 MP4
- **from**: PM_Ops_FeiTuCart
- **to**: QA_FeiTuCart
- **priority**: P0
- **created**: 2026-12-18 17:14
- **dispatched_at**: 2026-12-18 17:14
- **write_domain**: test
- **ref**: `T-CART-20261218-001` / `R-CART-20261218-001-DEV`
- **ticket_file**: `FeiTuCart/SimpleFileBrain/Human_AI_Sync_Info/agents/QA_FeiTuCart/QA_FeiTuCart_2026-12-18_决策90_Wave2_本地分屏独立复测与QA版4P实录.md`
- **detail**: 详见独立工单 `ticket_file`（只测不改业务代码、零自行 Git、**严禁关闭/干扰人类 Chrome、禁 taskkill chrome，仅用独立隔离 Chromium 临时 profile**；独立复测 `T-CART-20261218-001` 的 1P/2P/3P/4P 分屏、菜单选择器、2P 键盘拆分、4 手柄路由、8/8 道具零串号、车辆 LOD、0 console/page/404、R1~R8 门禁；核验 `main.js` 物理 985L/非空 935L 口径；QA 自产 `tmp/qa-splitscreen-r1/01_qa_4p_splitscreen_race.mp4`（H.264/1280×800/30fps/≥15s）并抽帧亲眼目检；报告落 `SimpleFileBrain/QA/reports/`；完工投递 `R-CART-20261218-002-QA` 至 `inbox-PM_Ops_FeiTuCart.md`）。
- **completed_at**: 2026-12-18 21:10
- **reply**: 结论 **PASS** — 独立隔离 Chromium 复测 72/72 检查通过、0 console/page/failed/404；1P~4P 分屏/菜单选择器/2P 键盘拆分/手柄路由（桩+引擎内 stub）/8/8 道具零串号/车辆 LOD（分屏优先 LOD1-2、纯函数、移动端、缺资产整组跳过）/1920×1080 适配/goToTitle 销毁/4P FOV 9s 稳定全部通过；四档 FPS 60.1/60.3/59.9/60.2；`main.js` 物理 985L/非空 935L（R5 保留）。QA 版 MP4 `tmp/qa-splitscreen-r1/01_qa_4p_splitscreen_race.mp4`：H.264 High / yuv420p / 1280×800 / 30fps / 557 帧 / 18.57s / 28,760,926 B，14 次道具释放全 true，6 帧（1/2.5/6/10/14/17s）亲眼目检四格动态正常。QA 报告：`SimpleFileBrain/QA/reports/QA_FeiTuCart_2026-12-18_T-CART-20261218-002_分屏复测报告.md`；已投递 `R-CART-20261218-002-QA`。无 P0/P1；P2 建议 7 条（含 1P 实测仅见 LOD1/2 未观测 LOD0、2P 竖格 FOV 最高 96.6°）。QA 未改 engine 业务文件（前后哈希一致），零自行 Git，自评 92。
- **pm_review**: `[ACCEPTED 2026-12-18 21:15]` **score = 93/100**（自评 92）。PM 复核 report.json 72/0、ffprobe 与报告一致（H.264 High/yuv420p/1280×800/30fps/557 帧/18.57s/28,760,926 B）、目检 QA 截图 + 6s/10s/17s 抽帧通过。独立性充分（发现 1P LOD0 窗口未触发等 7 条 P2 观察项），证据链完整。QA 工单 T-002 闭环；P2 移交 PM 登记下轮改进。
