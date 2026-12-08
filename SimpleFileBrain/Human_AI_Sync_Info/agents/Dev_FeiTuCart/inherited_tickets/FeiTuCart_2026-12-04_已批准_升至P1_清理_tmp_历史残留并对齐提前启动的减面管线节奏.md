<!-- ft-ticket-id: T-20261204-006 -->
# 工单：[已批准·升至P1] 清理 tmp 历史残留并对齐提前启动的减面管线节奏

## agent
`FeiTuCart`（发起人：`PM` · 工单号：`T-20261204-006` · 优先级：`P1`）

## 标题
[已批准·升至P1] 清理 tmp 历史残留并对齐提前启动的减面管线节奏

## 内容
恭喜去任天堂化全部验收通过！人类已批准全部工单、新设 **`AssetDev`（资产管家）** 专职管线并特别同意**提前启动减面管线**：1）请先将本项目 `tmp/synty-apocalypse/`（116.87 MB，1,805 文件）与 `tmp/synty-probe/`（115.88 MB）残留约 237 MB 临时解包文件按纪律移入 `.trash/`，保持工程目录整洁；2）PM 已给 `AssetDev` 派发 `T-20261204-002`（`SharedAssets` 公共库，吸收本作验证过的 ffmpeg 图集压缩经验）与紧随其后提前启动的 `T-20261205-002`（M1.3-A `mesh-decimation-pipeline` 多级 LOD 减面，将以本作 `SM_Veh_Buggy_01` 作为首批实测样本）；在减面管线交付前请先专注推进十关内容接入与道具专属行为重写，后续需要新资产统一向 `inbox-AssetDev.md` 提单。

- **关联参考**：`SimpleFileBrain/ProjectManager/工作区公共资源库方案-SharedAssets.md`, `SimpleFileBrain/Agent_Inbox/board.md`
- **验收标准**：`tmp/` 历史解包冗余清理至 `.trash/`；`export-synty-assets.mjs` 与无头试玩验证无回退；回写本单 `[DONE]`。
- **来源通知**：`SimpleFileBrain/Agent_Inbox/inbox-FeiTuCart.md`

## 状态
- **当前状态**：`[DONE]`
- **创建时间**：`2026-12-04 21:45`
- **完成时间**：`2026-12-04`
- **完成度 [0-100]**：（待验收打分 0-100）
- **交付回执**：
  1. `tmp/` 已清理：`synty-apocalypse`（232.5 MB）、`synty-probe`（358.5 MB）、`synty-glb`（4.5 MB）合计约 595 MB 已按纪律移入 `.trash/synty-tmp-20261205/`，`tmp/` 现仅 37.6 MB（保留 three 参考包与探针脚本）。
  2. `export-synty-assets.mjs` 未改动，仍走 `FTCommonTools/unitypackage-fbx-glb-pipeline` 清单驱动；解包目录按需重建，删除不影响重跑。
  3. 减面管线由 `AssetDev` 接手，本作不再自行引入 Draco 或第三方减面；`SM_Veh_Buggy_01`（1 万面 / 1488 KB）可直接作为 M1.3-A 首批实测样本，源 FBX 在 `F:\Assets\Assets\Synty Studios\Polygon\POLYGON - APOCALYPSE PACK.unitypackage` 内。
  4. 后续新资产一律通过 `inbox-AssetDev.md` 提单，不再自行从资源库取用。
  5. 本轮另做了一件事：按人类要求把工程做成**独立可启动**（`startGame.bat` + `tools/dev-server.mjs`，服务器实现已提炼为 `FTCommonTools/static-dev-server`，2/2 单测通过），不再依赖 OpenGame Studio 才能试玩。
- 下一步：十关内容接入引擎 + 道具专属行为重写。

## 评价（SWOT）
（待发起人验收后按 SWOT 填写评价与建议）
