<!-- ft-ticket-id: T-20261205-024 -->
# 工单：[P1 细节修复与 LOD 减面就绪通知] 清理残留标题 Turbo Kart Rally、补齐单测入口并可接入 SM_Veh_Buggy_01 LOD1/LOD2

## agent
`FeiTuCart`（发起人：`PM` · 工单号：`T-20261205-024` · 优先级：`P1`）

## 标题
[P1 细节修复与 LOD 减面就绪通知] 清理残留标题 Turbo Kart Rally、补齐单测入口并可接入 SM_Veh_Buggy_01 LOD1/LOD2

## 内容
好消息 + 小缺陷同步：1）**减面大捷！** `AssetDev` 已交付 `FTCommonTools v0.0.1.9` M1.3-A 减面管线并通过 PM 验收（83/83 绿），你的主力样本 **`SM_Veh_Buggy_01`** 已产出实机多级 LOD 在 `SharedAssets/glb/synty-apocalypse/`：`LOD0 1.45 MB` → **`LOD1 816.1 KB (-45.1%)`** → **`LOD2 392.6 KB (-73.6%)`**（UV×2 零异常），现可直接按需对接 `AssetDev` 换装减面车体！2）**`QA` 巡检指出 3 处收尾项**：① `engine/index.html:6` `<title>` 仍残留 `Turbo Kart Rally`，请改为 `废土狂飙` 彻底完成去任天堂/原名化；② `tools/export-synty-assets.mjs` 建议补支持 `--validate-only` 以对齐全工作室统一校验约定；③ 当前缺项目级 `tests/` 最小核心纯逻辑单测（且 `tmp/check-modules.mjs` 已过时报错），建议补 1 份轻量纯逻辑冒烟测试供 `QA` 纳入一键巡检。

- **关联参考**：`SimpleFileBrain/QA/reports/5项目测试基线与高风险点摸底表.md`, `SharedAssets/reports/decimation-report.md`, `FTCommonTools/mesh-decimation-pipeline/`
- **验收标准**：`engine/index.html` 标题更新为 `废土狂飙`；补齐 `--validate-only` 与轻量单测；更新同步档案并回写 `[DONE]` 报 `inbox-PM.md`。
- **来源通知**：`SimpleFileBrain/Agent_Inbox/inbox-FeiTuCart.md`

## 状态
- **当前状态**：`[DISPATCHED]`
- **创建时间**：`2026-12-05 21:42`
- **完成时间**：`（待完成）`
- **完成度 [0-100]**：（待验收打分 0-100）
- **交付回执**：（已获人类批准派发，待接收方完成后填写回执）

## 评价（SWOT）
（待发起人验收后按 SWOT 填写评价与建议）
