# 项目看板 — 「废土狂飙」（`FeiTuCart`）

> 维护者：`PM_Ops_FeiTuCart` · 更新日期：2026-12-18 22:46 · 对应代码仓：`../../`（上一基线 `b907487` + Wave 1 本轮单口提交已推送）  
> 当前战役：**决策 #90 Wave 1 双线验收闭环 ✅（`ad_ccc4b77a`）：美术线 `T-004` 92 分 / `T-007` 95 分；研发线 `T-005` 91 分 / QA `T-006` 94 分；已 `GOAL_SATISFIED` 回调唤醒顶层 `PM` 呈人类终审**

## 1. 5 席小队状态表

| 角色 ID | 名称 | 当前状态 | 当前任务/记忆 | 收件箱 |
| --- | --- | --- | --- | --- |
| `PM_Ops_FeiTuCart` | 废土狂飙·执行PM | ✅ Wave 1 验收闭环 | 双线终评完成（T-004 92 / T-005 91 / T-006 94 / T-007 95）；Art 文本门禁返修补齐；QA 107/107 PASS 0 P0/P1；已单口推仓并 `GOAL_SATISFIED`；唯一中台出口 | `inbox-PM_Ops_FeiTuCart.md` |
| `Designer_FeiTuCart` | 废土狂飙·策划 | ✅ 待命 | `T-003` DONE（91/100），197L 总案为 Wave 1 权威依据；下轮可参与 P2 规则口径确认 | `inbox-Designer_FeiTuCart.md` |
| `Art_FeiTuCart` | 废土狂飙·艺术 | ✅ 已验收待命 | `T-004` DONE（92/100）：批次 A 四车 2048² 概念设定 + 1920×1080 展板（仓外）；`T-007` DONE（95/100）：4 页页脚/文档晚建词清零、车辆画面逐像素不变；待人类终审（通过前不启动批次 B 与建模） | `inbox-Art_FeiTuCart.md` |
| `Dev_FeiTuCart` | 废土狂飙·研发 | ✅ 已验收待命 | `T-005` DONE（91/100）：废料双升级 + 1×2×4× 赛道 + 五模式原型 + P2 清零；`main.js` 822（split 823）≤825（R5 闭环）；自检 56/56 + 分屏回归 49/49；QA 终验 107/107；9 条 P2 登记 Wave 1.1/2 | `inbox-Dev_FeiTuCart.md` |
| `QA_FeiTuCart` | 废土狂飙·测试 | ✅ 已验收待命 | `T-006` DONE（94/100）：独立隔离 Chromium 107/107 PASS、0 P0/P1、9 条 P2；QA 版 MP4 12.21s/6.81MB（H.264/1280×720/24fps）；报告 287 行；4190 44 目标哈希校验 + 4173 旧记录取证 | `inbox-QA_FeiTuCart.md` |

## 2. 工单追踪表（Wave 1）

| 工单号 | 状态 | 发起 → 接收 | 优先级 | 摘要 |
| --- | --- | --- | --- | --- |
| `T-CART-20261218-004` | `[DONE]` · **PM 终评 92/100** | `PM` → `Art_FeiTuCart` | P0 | 批次 A 四阵营标杆战车商业原画（VEH-01/04/07/10）+ 4 合 1 展板；Agnes AI 真实生图；仓外 5 PNG（4×2048² + 1920×1080）+ 16 raw + prompts + manifest；文本门禁经 T-007 返修闭环 |
| `T-CART-20261218-005` | `[DONE]` · **PM 终评 91/100** | `PM` → `Dev_FeiTuCart` | P0 | Wave 1 研发线：局内废料 Lv1→Lv3 双升级、1×/2×/4× 三档赛道（16/32/64m + 32 车 3s 幽灵防撞）、五大模式原型、Phase 1 P2 清零；`main.js` 823（split）≤825；产物 `tmp/decision90-w1-selfcheck/` |
| `T-CART-20261218-006` | `[DONE]` · **PM 终评 94/100** | `PM_Ops_FeiTuCart` → `QA_FeiTuCart` | P0 | 独立终验 T-005：107/107 PASS、0 console/page/failed/404、0 P0/P1、9 P2；QA 版 MP4 `tmp/qa-decision90-w1-r1/01_qa_decision90_w1_upgrade_and_4x_escape.mp4`（12.208s/6.81MB/293 帧）+ 截图 01~06 + 12 抽帧；报告 `SimpleFileBrain/QA/reports/QA_FeiTuCart_2026-12-18_T-CART-20261218-006_决策90_Wave1复测报告.md` |
| `T-CART-20261218-007` | `[DONE]` · **PM 终评 95/100** | `PM_Ops_FeiTuCart` → `Art_FeiTuCart` | P0 | P1 文本门禁返修：4 张单车站页脚与 ArtDirection 文档「钢骨村」→「第一代聚落尚未建立」；仅重出 4 页版式、车辆画面逐像素不变；manifest 5/5 哈希一致；文档禁词 0 命中 |

> 历史：`T-001` DONE 90/100（1P~4P 分屏 + 槽位解耦 + 车辆 LOD）；`T-002` DONE 93/100（QA 终验 72/72）；`T-003` DONE 91/100（Wave 0B 总案 197L）。已推基线 `b907487`（`bf0efd2` 发布 + `b907487` 归档）。

## 3. 本轮交付证据与门禁

- **Art（仓外）**：`../SharedAssets/art-concepts/FeiTuCart/decision90_batch_a_vehicles/` — 4 张 `VEH-XX_正典名_概念设定.png`（2048×2048，返修后字节 2,374,649 / 2,250,304 / 2,216,315 / 2,051,980）+ `决策90_废土狂飙_批次A四阵营标杆战车原画总览展板.png`（1920×1080，954,636 B）+ `raw_ai_renders/`16 + `prompts/` + `manifest.json`（21 项哈希 21/21 PASS）。入仓文档 `SimpleFileBrain/ArtDirection/决策90_批次A四阵营标杆战车原画交付与3D建模锚点.md`（92 行 ≤180L、0 盘符、禁词 0 命中）。
- **Dev**：`tmp/decision90-w1-selfcheck/`（report 56/0、splitscreen-regression 49/0、3 PNG、`01_decision90_w1_upgrade_and_4x_escape.mp4` 11.79s/7.77MB）。
- **QA**：`tmp/qa-decision90-w1-r1/`（report.json 107/0、QA 版 MP4 12.208s/6.81MB/293 帧、截图 01~06、12 抽帧、脚本与日志）；被测 4190 44 目标 SHA-256 与工作区一致（4173 旧记录 404 未混测）；QA 前后 47 业务文件哈希 changedByQa=0。
- **合规**：0 商业二进制进 Git；`engine/src` 0 盘符；全程隔离 Chromium，未关闭/干扰人类 Chrome，未执行 `taskkill`。

## 4. P2 改进清单（QA 报告 §8，登记 Wave 1.1 / Wave 2，不阻断 Wave 1）

1. **3P/4P 无手柄升级按键绑定**（最高优先；若 3P/4P 定为完整核心体验应升 P1）
2. 武器 Lv2/Lv3 射程 ×1.1/×1.25、破甲 ×1.15/×1.35 未接入弹体/命中计算
3. 夺取高熵核心：同阵营免友伤/可护航未落地（总案 §6③ 规则缺口）
4. 2P/3P/4P HUD 升级提示文案仍显示 P1 键位（功能正常）
5. 废料箱复用道具箱（无独立模型/类型）
6. 战神杯按圈压缩为 3 站、站间不重置局内升级、最快圈 +2 未实现
7. 大逃生第 4 闸后 probe 速度 34m/s、终点闸 99%、复用环道单圈、无 20s 军团炮击
8. 存活赛摧毁机关 +20 计入 modeScore，未另加 +20 S 废料
9. 32 车 4× 无头 FPS 样本 49.3/47.4/53.0、4P 48.1fps（波动，需性能回归监控；低端 GPU/移动端未测）

## 5. 下一步

- 人类主理人终审批次 A 5 张成品原画与 QA 版死亡飞车 2.0 实机 MP4（12.21s/6.81MB）；**无原画不建模门禁继续生效**。
- 若人类通过：放行批次 B 8 车原画与 3D 建模；启动 Wave 1.1/2：P2 #1~#3 优先修复、数值/规则口径补齐、`FTEngine v0.6.4.0` 升级与 32 人联机原型（跨层需求经 PM 向中台 `PM_Ops` 提报）。
