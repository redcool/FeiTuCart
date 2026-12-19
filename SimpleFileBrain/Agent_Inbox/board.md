# 项目看板 — 「废土狂飙」（`FeiTuCart`）

> 维护者：`PM_Ops_FeiTuCart` · 更新日期：2026-12-19 18:56 · 对应代码仓：`../../`（上一基线 `9bfc244` + 决策 #96 Wave 2 本轮单口提交已推送）  
> 当前战役：**决策 #96 战线 2 Wave 2 双线验收闭环 ✅（`ad_1f251c25`）：`T-CART-20261219-002`（Dev）PM 终评 **91/100**、`T-CART-20261219-003`（QA）**94/100**；QA 独立 87/87 + 三套回归 45/49/56，0 P0/P1，9 P2 登记 Wave 2.1/3；已 `GOAL_SATISFIED` 回调唤醒顶层 `PM` 呈人类亲测**

## 1. 5 席小队状态表

| 角色 ID | 名称 | 当前状态 | 当前任务/记忆 | 收件箱 |
| --- | --- | --- | --- | --- |
| `PM_Ops_FeiTuCart` | 废土狂飙·执行PM | ✅ Wave 2 验收闭环 | Dev T-002 终评 91/100、QA T-003 终评 94/100；已单口推仓并 `GOAL_SATISFIED`；唯一中台出口 | `inbox-PM_Ops_FeiTuCart.md` |
| `Designer_FeiTuCart` | 废土狂飙·策划 | ✅ 待命 | `T-003` DONE（91/100）；12 车数值/五大模式真源 | `inbox-Designer_FeiTuCart.md` |
| `Art_FeiTuCart` | 废土狂飙·艺术 | ✅ 待命 | 批次 A 92 / 批次 B 93；12 车原画全谱（14 张仓外 PNG）待人类终审；批次 B 3D 建模仍待人类通过 | `inbox-Art_FeiTuCart.md` |
| `Dev_FeiTuCart` | 废土狂飙·研发 | ✅ 已验收待命 | `T-CART-20261219-002` **DONE（91/100）**：批次 A 四辆 3D 正典战车零拷贝实装（4 轮自转/转向/侧倾 + Socket_H1~H4 Lv2/Lv3 挂件 + LOD0/1）+ 三段漂移火花涡轮 + 撞击顿帧/震屏/闪白 + 武器射程/破甲真实接入 + 3P/4P 手柄 D-pad 升级 + 夺核同阵营免伤；`main.js` 823（split 824）≤850/≤825；自检 45/45 + Wave1 56/56 + 分屏 49/49 | `inbox-Dev_FeiTuCart.md` |
| `QA_FeiTuCart` | 废土狂飙·测试 | ✅ 已验收待命 | `T-CART-20261219-003` **DONE（94/100）**：自起 4191 dev-server、51 目标哈希一致；87/87 PASS、三套回归 45/49/56、0 console/page/failed/404、0 P0/P1、9 P2；QA 版 MP4 13.25s/6,946,396 B + 13 帧抽检 | `inbox-QA_FeiTuCart.md` |

## 2. 工单追踪表（决策 #96 Wave 2）

| 工单号 | 状态 | 发起 → 接收 | 优先级 | 摘要 |
| --- | --- | --- | --- | --- |
| `T-CART-20261219-002` | `[DONE]` · **PM 终评 91/100** | `PM` → `Dev_FeiTuCart` | P0 | Wave 2：批次 A 四辆 3D 正典战车实装 + 三段漂移/撞击武装手感 + 3 项高优 Wave1 P2 清零；产物 `tmp/wave2-selfcheck/`（report 45/0、splitscreen-regression 49/0、3 PNG、MP4 13.25s/8,664,749B） |
| `T-CART-20261219-003` | `[DONE]` · **PM 终评 94/100** | `PM_Ops_FeiTuCart` → `QA_FeiTuCart` | P0 | 独立终验 T-002：87/87 PASS + QA 目录复跑 45/49/56；QA 版 MP4 `tmp/qa-wave2-r1/01_qa_feitucart_wave2_canon_vehicles_and_feel.mp4`（H.264 High/yuv420p/1280×720/24fps/318 帧/13.25s/6,946,396 B）+ 5 截图 + 13 抽帧；报告 `SimpleFileBrain/QA/reports/QA_FeiTuCart_2026-12-19_T-CART-20261219-003_决策96_Wave2复测报告.md`（244 行） |

> 历史：`T-20261218-001` 90；`T-002` 93；`T-003` 91；`T-004` 92；`T-005` 91（QA 107/107）；`T-006` 94；`T-007` 95；`T-20261219-001` 93（批次 B 原画）。已推基线 `9bfc244`（Wave 1 `4e0791e`、决策 #94 `60807db` + 归档）。

## 3. 交付证据、门禁与零拷贝

- **零拷贝 3D 资产（仓外）**：`../SharedAssets/glb/feitucart-vehicles/` 8 个 GLB（VEH-01/04/07/10 × LOD0/LOD1）；`tools/dev-server.mjs` 以 static-dev-server `virtualMounts` 映射 `/shared-assets`；仓内 **0 个 `veh_*.glb`**、0 商业二进制进 Git；QA 核对 8 GLB 与仓外文件 SHA-256 一致。
- **3D 正典战车**：8/8 加载、0 fallback；9 节点（Chassis + 4 轮 + Socket_H1~H4）；真实驾驶 4 轮自转 +33.74 rad/0.6s、前轮转向 0.412 rad、车身 roll/pitch；LOD 远 283.5m→1 / 近 5.9m→0、32 车 22 LOD0+10 LOD1、4P 全 LOD1；Lv2/Lv3 四组挂件全挂 Socket 双 LOD、共享材质不串闪；P1~P4 CAR 独立选车 + 属性条 [4,3,3,3]/[4,5,1,2]/[3,3,4,4]/[5,5,1,1]；菜单 1280×800/1920×1080 0 重叠。
- **手感**：蓝→橙→紫三段漂移火花；受控三段 + L3 松键涡轮/FOV/尾焰；真实键盘漂移可达 L1 蓝段并触发 miniTurbo；受击 20×1.35=27、40ms hitFreeze、震屏、80ms 闪白（仅受害者 12/86 材质不串闪）、根骨抖动/爆裂；5s 重生 + 2s 无敌。
- **P2 清零（3 项高优）**：3P/4P 手柄 D-pad ↑/↓ 升级到 Lv2 且仅本车挂件变化；武器 Lv2/Lv3 射程 ×1.1/×1.25 接入真实弹体/爆炸半径、破甲 ×1.15/×1.35 接入真实命中（`_hitKart` 38.88）；夺核同阵营武器/撞击/EMP 免伤且敌方仍受伤。
- **QA**：`tmp/qa-wave2-r1/report.json` 87/0/verdict PASS/errors 0；三套回归 45/45（Wave2）、49/49（分屏）、56/56（Wave1）0 错误；MP4 ffprobe 与报告一致；PM 已目检 QA 截图与 5.7s 抽帧。
- **合规**：0 商业 GLB 进 Git；`engine/src` 0 盘符；0 晚建聚落词；全程隔离 Chromium 未干扰人类 Chrome；QA 前后 54 业务文件 changed=0。

## 4. P2 清单（9 条，已登记 Wave 2.1 / Wave 3，不阻断本轮）

1. **未挂载 `/shared-assets` 的普通静态服务**：8×404 + 8 console error（8/8 程序化可玩、0 page error）；`?canon=off` 为 0-404/0 错。→ 优先做预探测或正式资产托管。2. **单车型 GLB 缺失**：2×404 + 2 console error，6 canon+2 procedural 可玩。3. **32 车 4× 高活动量几何体持续增长**：10s 112→313（1P 8 车 6s 稳定 112→114），疑道具箱/道具/特效未池化，需长稳排查。4. **真实键盘漂移只稳定到 L1 蓝段**，L2/L3 依赖长弯或受控 charge，门槛偏高。5. **2P/4P 升级提示键位文案**仍显示 P1 键位（功能正常）。6. 废料箱仍复用道具箱。7. 战神杯按圈=站压缩（无站间整备、升级跨站保留、无最快圈 +2）。8. 大逃生 4 闸/终点闸 99%/环线复用/无 20s 军团炮击/第 4 闸后 probe 34（随即结束）。9. 存活赛摧毁机关 +20 只计入 modeScore，未另加 +20 S 废料。

## 5. 下一步

- **人类主理人亲测** Wave 2（QA 版 MP4 + 本地 `node tools/dev-server.mjs` 实玩）；注意 Studio/无挂载环境目前回退程序化卡丁车。
- **Wave 2.1 / Wave 3**：优先 9 条 P2（资产预探测/正式托管、32 车几何增长与长稳、真实漂移段位可达性、提示键位、Wave1 遗留口径）；后续追加批次 B 8 车 3D 建模（仍以人类终审批次 B 原画为前提）；`FTEngine v0.6.4.0` 与 32 人联机原型。
- 12 车原画全谱仍待人类终审；批次 A 3D 实模检验与仓外资产托管方案持续跟踪。
