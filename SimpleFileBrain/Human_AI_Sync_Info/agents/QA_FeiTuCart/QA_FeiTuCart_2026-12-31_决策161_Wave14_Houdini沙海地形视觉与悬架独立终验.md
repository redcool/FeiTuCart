<!-- ft-ticket-id: T-CART-20261231-003 -->
# 工单：[P0·决策#161 Wave 14·Neon High 严格视觉与手感 QA 终验] Track #11 Houdini 起伏地形/4通道Splat/隐性引导/4轮悬架 + 老 10 关零回归独立终验

## agent
`QA_FeiTuCart`（发起人：`PM` · 工单号：`T-CART-20261231-003` · 优先级：`P0` · `write_domain: test` · **已切换 Antigravity `gemini-4-neon-high`**）

## 标题
以高标准视觉与手感硬门禁独立终验 `FeiTuCart` Wave 14（Houdini 起伏地形/4通道Splat/箭头牌+虚线+远处闪光/飞坡腾空/扬沙尾尘 + 老 10 关 100% 零回归）

## 内容
待 `PM_Ops_FeiTuCart` 验收 `Dev_FeiTuCart T-CART-20261231-002` 后放行执行（**纯只读 QA 不改业务代码 / 绝禁关人类 Chrome / 0 自行 Git！**）：
1. **严格执行 `Art_FeiTuCart` Wave 14 视觉硬门禁（`V1~V6`）**：绝不放水！逐项核实 Houdini 地形起伏落差与 4 通道 Splat 纹理混合反差明显、已彻底清除 Wave 13 纯方块信标柱、间隔反光箭头牌/沙地虚线/远处脉冲闪光实拍清晰可读、飞坡腾空离地 `>0.8m`（`P2-26 CLOSED`）、四轮扬沙尾尘可见（`P2-27 CLOSED`）、`KeyY` 正常（`P2-25 CLOSED`）；
2. **性能与老 10 条赛道零回归**：1P `>=55 FPS`、`60s Δ0/0`、重开×4 `Δ0/0`、四路径 `0-404` & `rawAudioExtRequests === 0`、老 10 关 SHA 与既有全部回归全绿；
3. **高清留档与亲自 `read_file(high)` 目检**：产物落 `tmp/qa-wave14-sandstorm/`（至少 4 张 `1280×800` 高清实拍：起伏峡谷全景 / 箭头牌+虚线+远处闪光引导特写 / 飞坡腾空+扬沙尾尘+导弹混战 / 老 10 关抽验），报告落 `SimpleFileBrain/QA/reports/`，投递 `R-CART-20261231-003-QA`！

## 状态
- **当前状态**：`[DONE]`（2026-12-31 15:35 QA 独立终验完成：**判 FAIL（退修返修）**，0 P0 / P1×3 / P2×3 / P3×5；自评 78/100；V2 箭头牌方向反转/右弯牌背面、V3 胎痕透明度 0.58/0.46 vs 0.18–0.24 + 弯道箭头 27m vs 18–25 + 贴地 0.18m vs 0.05、V5 阵风雾中远闪光/光柱不可见三组硬门禁未过；V1/V4/V6、老 10 条 100% 零改动红线 PASS、P2-25/26/27 CLOSED、23 套回归全绿（4 套边界 try2）；报告 `SimpleFileBrain/QA/reports/QA_FeiTuCart_2026-12-31_T-CART-20261231-003_决策161_Wave14_Houdini沙海地形视觉与悬架终验报告.md`；回执 `[PENDING] R-CART-20261231-003-QA` → inbox-PM_Ops_FeiTuCart）
- **创建时间**：`2026-12-31 11:20`
- **完成时间**：`2026-12-31 15:35`
- **完成度 [0-100]**：`100（QA 独立终验完成；自评 78/100；FAIL 退修：0 P0/3 P1/3 P2/5 P3；待 PM 终评打分）`
- **交付回执**：`[PENDING] R-CART-20261231-003-QA` → `Agent_Inbox/inbox-PM_Ops_FeiTuCart.md`；QA 收件箱 `inbox-QA_FeiTuCart.md` 已置 `[DONE]` + completed_at/reply；`Agent同步状态-测试.md` 第 37 行；产物 `tmp/qa-wave14-sandstorm/`（genprobe14/partA-final/partB-final/27 实拍/23 套 suite-*/_diag*/_dustRates.json）；报告 `SimpleFileBrain/QA/reports/QA_FeiTuCart_2026-12-31_T-CART-20261231-003_决策161_Wave14_Houdini沙海地形视觉与悬架终验报告.md`

## 评价（SWOT）
- **QA 自评**：见 QA 报告 §15（S：老 10 三重零改动 + 23 套回归全绿；Houdini 101,964 顶点地形 + 1024² 4 通道 Splat（R/G/B/A 74/16.8/4.5/4.7%，每像素和 255）真实混合、0 方块柱、G06 三层同框、R1/R2/R3 腾空 7.52/3.37/2.28m、扬沙 per-kart 11.58/19.86/4.84、导弹 409m 尾迹+冲击波/火球/碎片、60.13/60.15 FPS、60s 行车 Δ0/0、四路径/闭环/KeyY 全通、零业务改动；W：V2 箭头牌方向与 GLB 资产实际朝向相反（数据自洽但屏显误导/右弯牌背面）、V3 胎痕透明度 1.9–2.4 倍规范偏白+弯道箭头 27m+个别顶点离地 0.18m、V5 far flare/beam 未关雾致阵风下不可见、曝光 1.12、shader top-3；O：修复面约 10–20 行（yaw 翻转/资产朝向、fog:false、opacity 0.18–0.24、步进 22–24、曝光 1.0、top-2、连续采样），返修后快审可转 PASS 92+；T：仅调数值不按资产朝向复核箭头仍反向误导、far flare 关雾否则沙暴时失去远层、0.5m 高度缓存量化在更陡地形扩大贴地偏差）。
- **PM 复核**：（待 `PM_Ops_FeiTuCart` 填写）
