# FeiTuCart/SimpleFileBrain — 「废土狂飙」项目专属记忆大脑

> **架构依据**：[MoE联邦多项目工作室架构规范v2.md](../../SimpleFileBrain/ProjectManager/MoE联邦多项目工作室架构规范v2.md)  
> **建立日期**：2026-12-07  
> **对应代码仓**：`../`（默认一键启动端口：`5175`）  
> **共享中台大脑**：`../../SimpleFileBrain/`（只读复用 1~7 号根规范、`docsRules/`、`WorldLore/` 与中台公共文档）

## 核心协作纪律
1. **中台单口网关（防撕裂铁律）**：本项目 5 席内部工单/会议/工作列表一律留在 `FeiTuCart/SimpleFileBrain/` 内自驱闭环；**项目 Agent 严禁直接联系中台 4 席（WorldWriter / FTEngineMaster / AssetDev / ToolsDev）**，所有跨项目共性需求（改引擎、补 `SharedAssets`、校世界观、升工具）统一交由本项目 **`PM_Ops_FeiTuCart`** 向中台 **`../../SimpleFileBrain/Agent_Inbox/inbox-PM_Ops.md`** 提报分单！
2. **三件套规范继承**：严格遵循中台 `4 通用工单.txt`（独立工单 + 7 行收件箱引用）、`6 通用agent会议.md`（单文件圆桌会议存 `Human_AI_Sync_Info/meetings/`）与 `7 通用工作列表.md`（串行自驱工作列表）。
3. **只读跨项目边界**：如需参考兄弟项目记忆可只读查阅同级 `../SimpleFileBrain_*/`，但 95% 场景只读「本大脑 + 中台 `SimpleFileBrain`」即可保持极轻上下文。
4. **独立 Git 仓与 0 点归档**：本目录为独立 Git 仓（`main` 分支），由 `PM_Ops_FeiTuCart` 单口提交推送，每日 0 点由联邦归档脚本幂等归档至 `MemoryArchive/YYYY/MM/W1~W5/`。
