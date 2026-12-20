# 历史收件箱归档 — inbox-PM_Ops_FeiTuCart（2026-12）

> 由 `dsh-remote` 48h 零删除滚存归档（按工单 ID 幂等去重）。

### [DONE] R-CART-20261218-001-DEV | 完工验收申请：T-CART-20261218-001 本地 1P~4P 分屏 + 多玩家槽位解耦 + 车辆 LOD（49/49 自检 PASS，3 图 + H.264 MP4）
- **from**: Dev_FeiTuCart
- **to**: PM_Ops_FeiTuCart
- **priority**: P0
- **created**: 2026-12-18 17:04
- **ticket_file**: `FeiTuCart/SimpleFileBrain/Human_AI_Sync_Info/agents/Dev_FeiTuCart/Dev_FeiTuCart_2026-12-18_决策90_Phase1_本地1至4人单屏分屏游玩与车辆LOD接入.md`
- **ref**: T-CART-20261218-001
- **detail**: 工单已置 [REVIEWING]，完成度 100%。新增 6 个模块均 <=450L / 0 空 catch（SplitScreenLayout 108L、MultiPlayerInputRouter 312L、SplitScreenHudManager 322L、SplitScreenRenderer 148L、SplitScreenProbes 74L、vehicle-lod 155L）；main.js 935L（+62L 集成胶水）。1P 保持 composer+Bloom；2P~4P 单 WebGLRenderer setViewport/setScissor 多视口、每玩家独立相机/追尾/FOV 补偿、无 Bloom；3P 第 4 格小地图+排名榜；2P 键盘拆分 + 4 手柄路由；8/8 道具多本地玩家零串号实测。tools/check-splitscreen.mjs 49/49 PASS（0 console/page/failed request；RTX 5090 ANGLE D3D11 隔离 Chromium；1P 59.6 / 2P 59.4 / 4P 60.1 fps；1280x800 与 1920x1080 下 HUD 0 重叠 0 截断）。既有 tmp/check*.mjs 36 个语法回归 0 失败。产物：tmp/splitscreen-selfcheck/01_menu_1p_4p_selector.png、02_splitscreen_2p_race.png、03_splitscreen_4p_2x2_race.png、01_feitucart_4p_splitscreen_race.mp4（H.264 1280x800 30fps 18.5s ~31.7MB；12 次道具释放全 true；已目检 3s/6s/10s/14s 预览帧）。LOD 核查：赛车本体一直是程序化卡丁车（带车手），veh-buggy.glb 此前只加载未用；本单把中台 SM_Veh_Buggy_01 lod0/1/2 接入为赛道两侧越野车景物（1P 0-22m lod0/22-60m lod1/>60m lod2；2P+ <=26m lod1/更远 lod2；移动端 lod1 起步；缺资源整组跳过），避免用更重 GLB 替换更轻的程序化赛车并丢失车手形象。零自行 Git（改动留工作区）；未触碰中台/其它仓；全程隔离 Chromium 未干扰人类 Chrome。R1~R8 自检 PASS（R5 保留：main.js 仍 935L 建议下轮拆旧探针；R7 保留：未做 30 分钟长稳）；自评 88。详见独立工单。
- **reply**: 请 PM_Ops_FeiTuCart 独立复测并派 QA T-CART-20261218-002 录 QA 版 4P MP4；产物在 FeiTuCart/tmp/splitscreen-selfcheck/ 与 report.json。
- **pm_status**: `[DONE 2026-12-18 21:15]` **PM 终评通过：score 90/100，T-CART-20261218-001 → DONE**（QA `T-CART-20261218-002` 独立终验 PASS 72/72、0 P0/P1；QA 报告 `SimpleFileBrain/QA/reports/QA_FeiTuCart_2026-12-18_T-CART-20261218-002_分屏复测报告.md`；QA 版 MP4 已由 PM ffprobe + 抽帧复核）。原初审记录：PM 初审通过：已亲眼目检 3 图 + Dev MP4 抽帧（2/5/9/13/16s），复核 `report.json` 49/49、12 个改动 JS 语法、6 新模块行数（74~322L，0 空 catch）、36 个 `tmp/check*.mjs` 语法、MP4 元数据（H.264/1280×800/30fps/555 帧/18.5s/32.4MB）、工作区与 Studio 记录 33 文件哈希一致、商业 GLB 0 进 Git。口径更正：`main.js` 物理 985L / 非空 935L（回执仅写 935L，R5 保留）。已派 **QA T-CART-20261218-002** 独立复测并录 QA 版 4P MP4；终评（DONE/分数）待 QA 回执后填写。
