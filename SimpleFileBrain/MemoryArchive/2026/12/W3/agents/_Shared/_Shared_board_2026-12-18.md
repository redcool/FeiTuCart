# 项目看板 — 「废土狂飙」（`FeiTuCart`）

> 维护者：`PM_Ops_FeiTuCart` · 更新日期：2026-12-18 21:15 · 对应代码仓：`../../`（上一基线 `cf393c0` + 本轮 Phase 1 / Wave 0B 单口提交已推送）  
> 记忆继承状态：**✅ 已于 2026-12-08 无损继承原中台全部历史同步档、2 份历史工单、0 份策划案与 0 份 QA 报告**  
> 当前战役：**决策 #90 Phase 1 双线验收闭环 ✅（T-003 91 分 / T-001 90 分 / T-002 93 分）；待顶层 PM 顺推 Wave 1 美术 12 车原画 + FTEngine v0.6.4.0 与 32 人联机原型**

## 1. 5 席小队状态表（MoE 稀疏激活 · 随时开工）

| 角色 ID | 名称 | 当前状态 | 已继承记忆与待命定位 | 收件箱 |
| --- | --- | --- | --- | --- |
| `PM_Ops_FeiTuCart` | 废土狂飙·执行PM | ✅ 本轮验收闭环 | T-003/T-001/T-002 全部终评；已单口 commit & push；已 `GOAL_SATISFIED` 回调中台 `PM_Ops` 唤醒顶层 `PM`；唯一出口对接中台 `PM_Ops` | `inbox-PM_Ops_FeiTuCart.md` |
| `Designer_FeiTuCart` | 废土狂飙·策划 | ✅ 已验收待命 | `T-CART-20261218-003` **DONE**（score 91/100）：197 行总案 + 04 世界观校准至 30 年；Wave 1 可据总案推进 12 车原画与 Dev 数值接入 | `inbox-Designer_FeiTuCart.md` |
| `Art_FeiTuCart` | 废土狂飙·艺术 | ✅ 就绪待命（已解锁） | 12 车原画需求卡已就绪（§7：批次 A 4 辆优先 + 每车 5 件套 + 无原画禁止建模 + VEH-10~12 琥珀 ≤10%）；待顶层 PM 下达 Wave 1 正式派单 | `inbox-Art_FeiTuCart.md` |
| `Dev_FeiTuCart` | 废土狂飙·研发 | ✅ 已验收待命 | `T-CART-20261218-001` **DONE**（score 90/100）：6 新模块 74~322L/0 空 catch、1P~4P 分屏、2P 键盘拆分 + 4 手柄、8/8 道具零串号、车辆 LOD 接入；`main.js` 物理 985L/非空 935L（R5 保留）；QA 独立终验 PASS 72/72 | `inbox-Dev_FeiTuCart.md` |
| `QA_FeiTuCart` | 废土狂飙·测试 | ✅ 已验收待命 | `T-CART-20261218-002` **DONE**（score 93/100）：独立隔离 Chromium 72/72 PASS、0 P0/P1；QA 版 4P 分屏 MP4 18.57s（H.264/yuv420p/1280×800/30fps/557 帧） | `inbox-QA_FeiTuCart.md` |

## 2. 本项目新工单追踪表（自 MoE 独立建制起）

| 工单号 | 状态 | 发起 → 接收 | 优先级 | 摘要 |
| --- | --- | --- | --- | --- |
| `T-CART-20261218-001` | `[DONE]` · **PM 终评 90/100** | `PM_Ops_FeiTuCart` → `Dev_FeiTuCart` | P0 | 决策 #90 Phase 1：多玩家槽位解耦 + 本地 1P/2P/3P/4P 分屏 + 车辆 LOD；回执 `R-CART-20261218-001-DEV`，自检 49/49 PASS；QA 独立终验 72/72 PASS；3 新模块（6 个）+ 3 图 + Dev/QA 双版 H.264 MP4 |
| `T-CART-20261218-002` | `[DONE]` · **PM 终评 93/100** | `PM_Ops_FeiTuCart` → `QA_FeiTuCart` | P0 | 独立终验 T-001（隔离 Chromium）：72/72 自动检查 PASS、0 console/page/failed/404、0 P0/P1；QA 版 4P 分屏 H.264 MP4 `tmp/qa-splitscreen-r1/01_qa_4p_splitscreen_race.mp4`（18.57s/557 帧）+ 6 帧目检；报告 `SimpleFileBrain/QA/reports/QA_FeiTuCart_2026-12-18_T-CART-20261218-002_分屏复测报告.md` |
| `T-CART-20261218-003` | `[DONE]` · **PM 终评 91/100** | `PM` → `Designer_FeiTuCart` | P0 | 决策 #90 Wave 0B：死亡飞车 2.0 全套经济数值/双循环成长/1×2×4× 赛道/五大模式总案 + 12 车原画需求卡（197 行纯 `.md`）；04 世界观校准至 30 年；三档人数「上界归低档」裁定采纳 |

## 3. 关键交付与证据（本轮）

- **代码/文档**：`engine/src/multiplayer/*` 5 个新模块 + `engine/src/assets/vehicle-lod.js`、`engine/src/main.js` 等 7 个既有文件集成改动、`tools/check-splitscreen.mjs`、`tools/record-splitscreen.mjs`、`content/docs/10-本地多人分屏.md`、`SimpleFileBrain/GameDesign/决策90_…总案.md`、`content/docs/04-世界观锚定.md` 校准、大脑工单/收件箱/QA 报告。
- **Dev 证据**：`tmp/splitscreen-selfcheck/`（report.json 49/49、3 PNG、Dev 版 MP4 18.5s）。
- **QA 证据**：`tmp/qa-splitscreen-r1/`（report.json 72/0、3 PNG、QA 版 MP4 18.57s/557 帧/28.76MB、6 抽帧、`qa-splitscreen.mjs`、`qa-record.mjs`）；QA 报告 295 行。
- **商业素材 0 进 Git**：`engine/assets/models/synty/` 已 `.gitignore`，`git ls-files` = 0。
- **安全红线**：全程隔离 Chromium，未关闭/干扰人类 Chrome，未执行 `taskkill`。

## 4. 下轮待办（移交顶层 PM / Wave 1）

1. **美术**：`Art_FeiTuCart` 12 车原画（批次 A：VEH-01/04/07/10 优先，按总案 §7 每车 5 件套；无原画禁止建模；VEH-10~12 琥珀高光 ≤10%；2048×2048 PNG 暗灰棚拍底；资产目录由 Art 报 PM 登记、0 商业二进制进 Git）。
2. **研发**：数值/经济/模式按总案 §1~§6 接入与实机校准；`main.js` 拆旧 `__game` 探针回落 ≤825L（R5）；1P LOD0 实测补证、2P 竖格 FOV 评估、发车格间距、P2~P4 选角/触控/真机手柄/30 分钟长稳；`FTEngine v0.6.4.0` 升级与 32 人联机原型（跨层需由 PM 向中台 `PM_Ops` 提报）。
3. **QA P2 观察项**（转下轮改进，不阻断）：见 QA 报告 §8 七条。
