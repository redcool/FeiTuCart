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

### [DONE] T-CART-20261218-006 | [P0·决策#90 Wave 1·QA 独立终验] 局内废料 Lv1→Lv3 双升级 + 1×/2×/4× 三档赛道 + 五大模式闭环 + Phase 1 P2 清零独立复测，并录制 QA 版 ≤12MB H.264 MP4
- **from**: PM_Ops_FeiTuCart
- **to**: QA_FeiTuCart
- **priority**: P0
- **created**: 2026-12-18 22:06
- **dispatched_at**: 2026-12-18 22:06
- **write_domain**: test
- **ref**: `T-CART-20261218-005` / `R-CART-20261218-005-DEV`
- **ticket_file**: `FeiTuCart/SimpleFileBrain/Human_AI_Sync_Info/agents/QA_FeiTuCart/QA_FeiTuCart_2026-12-18_决策90_Wave1_双升级三档赛道五模式独立终验.md`
- **detail**: 详见独立工单 `ticket_file`（**只测不改业务代码、零自行 Git、严禁关闭/干扰人类 Chrome、禁 taskkill chrome，仅隔离 Chromium 临时 profile**；**被测为当前工作区源码**：Studio 4173 为旧 33 文件记录，Dev 用本地 `http://localhost:4190/`，QA 核实其服务内容或自起独立 loopback 静态服务，不用旧 Studio 记录）；独立复测 T-005 的 Lv1→Lv3 废料双升级/6 类废料来源/阈值与外观/重生保留、1×2×4× 路宽与 32 车 3s 幽灵防撞、五大模式闭环（淘汰/战神杯/夺核/大逃生/存活赛）、菜单 RACE! 0 重叠、1P LOD0 补证、1P~4P 分屏回归；逐项分级 Dev 已知限制（3P/4P 手柄升级、武器系数、同阵营免伤等）；QA 自产 `tmp/qa-decision90-w1-r1/` 报告/截图/`01_qa_decision90_w1_upgrade_and_4x_escape.mp4`（H.264/1280×720/24fps/≥10s/**≤12MB**）+ 抽帧目检；报告落 `SimpleFileBrain/QA/reports/`；回执 `R-CART-20261218-006-QA` 至 `inbox-PM_Ops_FeiTuCart.md`）。
- **completed_at**: 2026-12-18 22:40
- **reply**: 结论 **PASS** — 独立隔离 Chromium 复测 107/107 检查通过、0 console/page/failed/404；0 P0 / 0 P1；9 条 P2 已知限制/原型压缩（3P/4P 手柄升级未绑、武器射程/破甲未接入、夺核同阵营免伤未落地、战神杯按圈压缩+最快圈未实现+站间不重置、大逃生环道复用/终点闸 99%/第 4 闸后速度 34、废料箱复用道具箱、2P 提示文案 P2 显示 P1 键位、存活赛摧毁机关 +20 计分口径）。静态：main.js 物理 822L/非空 771L（≤825，R5 闭环）；主模块 317/81/416/55L、辅助 76~224L 全部达标 0 空 catch；19 个受影响/新增 JS + 全量 42 个 engine JS + 36 个 tmp/check 语法通过；商业 GLB 0 进 Git、0 新增 PNG/MP4、0 盘符；4190 的 44 个目标（index+43 src）与工作区 SHA-256 全部一致；4173 新模块 404 未使用；QA 前后 47 个业务文件哈希不变。运行时：每车装甲/武器/scrap 独立、6 类废料来源与阈值（180/500、200/520）、0.5s 延迟不减速、Lv2/Lv3 数值（装甲 130/160/减伤 0.9/0.81、武器伤害 135/180、冷却 0.9/0.78 且道具实际冷却 0.252/0.2184s）、4 组外观独立可见、5s 重生+2s 无敌保留 Lv3/55S/外观、新局清零；1×/2×/4× = 16/32/64m 与 4×2/4×4/8×4 阵列、AI 补位 8/16/32；4× 幽灵 3s（半透明/免伤/穿车/到期恢复）；32 车 4× 可跑（FPS 49.3/47.4/53.0，有样本 <50 已注明）；菜单 MODE 5/RACERS 8·16·32/PLAYERS 1~4、RACE! 与键位条 1280×800 & 1920×1080 overlap=0；淘汰 8→6→5→4→3→2→1 不可复活逆序排名；战神杯 3 站 15/12/10/8/6/5/4/3、击毁 +1 上限 5、16 车 9~16 名=2、总榜冠军 46 分；夺核 3 矿点/4 据点/25s 刷新/持核 0.85+25/s+禁推进剂/交付 +300/击毁持核 +150/掉落 5s 锁/1200 分或 240s 结束；大逃生 15s 延迟（14.8 无/15.2 有）、闸门 32→20→12→6→1 与 16→16→12→6→1、速度 28/30/32（末闸 34 已注明）、铁幕即死/风暴 25 甲每秒+5s 锁武；存活赛 180s/2 命/机关 ×1·×2·×4、4 类预警+伤害、伤害×0.2+击毁+80+存活 5s+10+炮台 +20、首死 -80 满甲重生/次死出局、到时最高分胜；3P/4P 分屏 2×2/HUD 对齐 0 overlap/0 clip/小地图 19110B/8 行榜/相机 aspect 与 FOV 稳定；8/8 道具零串号回归全 PASS；1P LOD0 补证 counts=[1,0,4]。QA 版 MP4：`tmp/qa-decision90-w1-r1/01_qa_decision90_w1_upgrade_and_4x_escape.mp4`（H.264 High / yuv420p / 1280×720 / 24fps / 293 帧 / 12.208333s / 6,813,507 B ≤12,000,000 B；672 源帧@55.01fps；Lv1→Lv3 升级外观+4× 32 车幽灵起步+风暴/铁幕追击；12 帧抽检亲眼目检通过，无黑帧/错位/截断）。QA 报告：`SimpleFileBrain/QA/reports/QA_FeiTuCart_2026-12-18_T-CART-20261218-006_决策90_Wave1复测报告.md`；产物 `tmp/qa-decision90-w1-r1/`（report.json 107/0、record-report.json、截图 01~06、12 抽帧、脚本、日志）。QA 未改业务文件、零自行 Git、自评 92。
- **pm_review**: `[ACCEPTED 2026-12-18 22:46]` **score = 94/100**（自评 92）。PM 复核 report.json 107/0/verdict PASS、自跑 ffprobe 复核 QA 版 MP4（H.264 High/yuv420p/1280×720/24fps/293 帧/12.208333s/6,813,507 B）、目检 QA 截图与 1.2s/11s 抽帧通过；4190 44 目标哈希校验与 4173 旧记录取证体现独立性。9 条 P2 全部登记 Wave 1.1/2（优先 3P/4P 手柄升级绑定、武器射程/破甲、夺核同阵营免伤），不阻断 Wave 1 原型；T-006 闭环。

### [DONE] T-CART-20261219-003 | [P0·决策#96 战线2·QA 独立终验] Wave 2 批次 A 四辆 3D 正典战车零拷贝实装（4 轮自转转向 + Socket_H1~H4 挂点 + LOD1）+ 三段漂移/撞击手感 + Wave 1 高优 P2 清零独立复测，QA 版 ≤12MB 实机 MP4
- **from**: PM_Ops_FeiTuCart
- **to**: QA_FeiTuCart
- **priority**: P0
- **created**: 2026-12-19 17:58
- **dispatched_at**: 2026-12-19 17:58
- **write_domain**: test
- **ref**: `T-CART-20261219-002` / `R-CART-20261219-002-DEV`
- **ticket_file**: `FeiTuCart/SimpleFileBrain/Human_AI_Sync_Info/agents/QA_FeiTuCart/QA_FeiTuCart_2026-12-19_决策96_战线2_Wave2正典战车与手感独立终验.md`
- **detail**: 详见独立工单 `ticket_file`（**只测不改业务代码、零自行 Git、严禁关闭/干扰人类 Chrome、禁 taskkill chrome，仅隔离 Chromium 临时 profile**；`http://localhost:4190/` 当前未运行——QA 自起独立 dev-server（如 `$env:PORT=4191; node tools/dev-server.mjs`，只关自身子进程）并先核对 index+src 哈希与工作区一致；不得使用旧 Studio 4173）；独立复测 T-002：仓外 8 GLB 零拷贝 200 加载、9 节点/4 轮自转与前轮转向/车身侧倾、LOD0↔LOD1（>32m/32 车混合/4P LOD1）、装甲/武器 Lv2/Lv3 挂 Socket_H1~H4 双 LOD、P1~P4 CAR 选车与属性条、菜单 0 重叠、`?canon=off` 与无挂载普通静态服务的缺资产回退（记录 404/报错并分级）、三段漂移火花/松键涡轮/FOV/尾焰、撞击 40ms 顿帧/震屏/80ms 闪白/抖动/爆裂、武器 Lv3 射程×1.25+破甲×1.35 真实接入、3P/4P 手柄 D-pad 升级、夺核同阵营免伤、main.js ≤850（保留 ≤825）、Wave1 其余 6 P2 核对、45/56/49 三套回归；QA 自产 `tmp/qa-wave2-r1/` 报告/截图/`01_qa_feitucart_wave2_canon_vehicles_and_feel.mp4`（H.264/1280×720/24fps/≥12s/≤12MB）+ ≥6 抽帧目检；报告落 `SimpleFileBrain/QA/reports/`；回执 `R-CART-20261219-003-QA` 至 `inbox-PM_Ops_FeiTuCart.md`）。
- **completed_at**: 2026-12-19 19:05
- **reply**: 结论 **PASS** — QA 自产 87/87 检查通过 + 三套回归 QA 目录复跑 45/45、49/49、56/56（0 错误）；0 P0 / 0 P1；9 条 P2（真实键盘漂移仅稳定 L1、32 车活动量下几何持续增长观察、2P/4P 提示键位未清零、废料箱复用、战神杯按圈压缩/无最快圈、大逃生 99%/闸后 34/环道/无炮击、存活机关 +20 口径、普通静态服务缺资产 8×404+console error、单车型缺失 2×404+console error）。被测 URL：QA 自起 4191 dev-server（4190 未运行；只关自身子进程），51 目标与工作区 SHA-256 全一致；8 GLB `/shared-assets` 200 且与仓外 SharedAssets SHA-256 一致；4173 新模块 404 未用；54 业务文件前后哈希不变。静态：main.js 物理 823（split 824；≤850 且 ≤825）；新模块 76/98/229/138/257/54/93L 全部 ≤420（关键 ≤360/≤340）、Wave1 模块全部达标、0 空 catch；49 个 engine/src JS 语法通过；仓内 0 个 veh_*.glb、canonTracked=[]、0 追踪 MP4、无新增非 tmp 媒体、0 盘符、0 晚建聚落词。运行时：boot 8/8 canon 0 fallback；9 节点；真驾驶 4 轮自转 +33.74rad/0.6s、前轮转向 0.412（后轮 0）、roll 0.0584/pitch -0.0186；LOD far 283m→1/near 5.9m→0、拥挤 30m→1/14m→0、32 车混合 22 LOD0+10 LOD1、4P 四车全 LOD1；Lv3 四组挂件全挂 Socket_H1~H4 双 LOD、LOD 切换保持、74 挂件 mesh 全 noFlash 且共享材质不串闪；菜单 10 行含 P1~P4 CAR，P1 循环 4 车与属性条 `[4,3,3,3]/[4,5,1,2]/[3,3,4,4]/[5,5,1,1]` 匹配、P2~P4 独立、4P 选 [VEH-10,VEH-07,VEH-04,VEH-01] 点 RACE! 对局实际一致；菜单 1280×800 overlap=0/gap=110、1920×1080 overlap=0/gap=416；受控三段漂移（1/2/3，charge 1.34/2.39/3.47）L3 松键 turboBursts+1、boostTimer 1.32、FOV 78.20→86.16（kick 6.69）、bigBoost Lv3；真实键盘 4× 32 车起漂达 L1（charge 0.93, speed 39）松键 boost 0.9/turbo 1/fovKick 3.81；受击 20×1.35=27、hitFreeze 0.04、shake 0.095→0.3375、flash 0.08 白 emissive 12/86、jitter 0.22、420ms 恢复；撞击双方掉血+0.04+闪白；击毁 explosion/vehicle_armor/5.5；5s 满甲重生+2s 无敌；武器 Lv2/Lv3 系数 1.35/0.9/1.1/1.15 与 1.8/0.78/1.25/1.35；4 类真实弹体 rangeFactor 1.1/1.25；真实 _hitKart 掉 38.88；Lv3 炸弹 8.125m 命中 7.5m（HP→14.95）、9.2m 无伤，Lv1 无伤；破甲 11.5/13.5，probe/ram/storm/hazard 不破甲；3P/4P 手柄 P3 D-pad UP→armor Lv2、P4 DOWN→weapon Lv2、挂件仅本车 rig、P1/P2 不变、键盘 Q 仍升 P1；夺核同阵营武器/撞击/EMP 免伤且护盾保留、敌方掉血/EMP=4，杯赛同阵营仍受伤；`?canon=off` 0 请求/0 错/8 程序化可玩；普通静态服务 8×404+8 console error、0 page error、8/8 程序化可玩；VEH-04 缺失 2×404、6 canon+2 procedural 可玩；32 车 3.5s 几何 119→168（1P 3.8s 115→116 稳定）；FPS 1P 60.5/4P 60.0/32 车 60.3·60.2。QA 版 MP4：`tmp/qa-wave2-r1/01_qa_feitucart_wave2_canon_vehicles_and_feel.mp4`（H.264 High/yuv420p/1280×720/24fps/318 帧/13.250000s/6,946,396 B ≤12,000,000 B；源 762 帧@57.58fps；菜单 4 车+4 轮转向/侧倾+受控三段漂移/涡轮/FOV/尾焰+Lv1→Lv3 挂点+击毁闪白+4P 四辆不同正典车；13 帧抽检 9 帧亲眼目检通过，无黑帧/错位/截断；录制 0 错误）。QA 报告：`SimpleFileBrain/QA/reports/QA_FeiTuCart_2026-12-19_T-CART-20261219-003_决策96_Wave2复测报告.md`；产物 `tmp/qa-wave2-r1/`（report.json 87/0 含 recording、record-report.json、截图 01/02/05/06/07、13 抽帧、qa-wave2.mjs、qa-wave2-record.mjs、suite-wave2/suite-splitscreen/suite-decision90-w1 报告与日志）。QA 未改业务文件、零自行 Git（git diff --cached 空）、自评 93。
- **pm_review**: `[ACCEPTED 2026-12-19 18:56]` **score = 94/100**（自评 93）。PM 复核 report.json 87/0/verdict PASS/errors 0；三套回归 QA 目录独立复跑 45/49/56、0 错误；自跑 ffprobe 复核 QA 版 MP4（H.264 High/yuv420p/1280×720/24fps/318 帧/13.25s/6,946,396 B）；目检 QA 截图与 5.7s 抽帧通过；自起 4191 服务+51 目标哈希+8 GLB SHA 一致体现独立性。9 条 P2 全部登记 Wave 2.1/3（优先未挂载/单车型缺失 0-404、32 车几何增长、真实漂移 L2/L3/提示键位），不阻断 Wave 2；T-003 闭环。
