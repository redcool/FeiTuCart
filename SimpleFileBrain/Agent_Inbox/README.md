# 项目工单总线协议 — 「废土狂飙」（`FeiTuCart`）

> 继承中台 `../../../SimpleFileBrain/Agent_Inbox/README.md`（独立工单 v2.1 / 7 行引用 / 5Why+SWOT / `7 通用工作列表.md`）。

## 本项目 5 席标准编组

| 角色 ID | 名称 | 平台 | 收件箱 | 同步档案 |
| --- | --- | --- | --- | --- |
| `PM_Ops_FeiTuCart` | 废土狂飙·执行PM | Antigravity | `inbox-PM_Ops_FeiTuCart.md` | `Agent同步状态-执行PM.md` |
| `Designer_FeiTuCart` | 废土狂飙·策划 | Antigravity | `inbox-Designer_FeiTuCart.md` | `Agent同步状态-策划.md` |
| `Art_FeiTuCart` | 废土狂飙·艺术 | Antigravity | `inbox-Art_FeiTuCart.md` | `Agent同步状态-艺术.md` |
| `Dev_FeiTuCart` | 废土狂飙·研发 | Antigravity | `inbox-Dev_FeiTuCart.md` | `Agent同步状态-研发.md` |
| `QA_FeiTuCart` | 废土狂飙·测试 | Antigravity | `inbox-QA_FeiTuCart.md` | `Agent同步状态-测试.md` |

## 跨层路由规则
- **项目内部**：工单单文件存 `FeiTuCart/SimpleFileBrain/Human_AI_Sync_Info/agents/<RoleId>/`，收件箱仅写 7 行引用；由 `PM_Ops_FeiTuCart` 验收评分、调度 `QA_FeiTuCart` 与单口 Git 提推。
- **求助中台**：任何需要引擎/资产/世界观/工具支持的诉求，先报 `PM_Ops_FeiTuCart`，由其汇总投递至 `../../../SimpleFileBrain/Agent_Inbox/inbox-PM_Ops.md`，中台 `PM_Ops` 统一排优分单后回传。
