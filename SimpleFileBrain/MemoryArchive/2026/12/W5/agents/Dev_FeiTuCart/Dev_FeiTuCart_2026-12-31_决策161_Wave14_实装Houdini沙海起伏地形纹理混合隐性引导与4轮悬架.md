<!-- ft-ticket-id: T-CART-20261231-002 -->
# 工单：[P0·决策#161 Wave 14·Neon XHigh 视觉与悬架实装] 接入 Houdini 22 起伏地形与 4 通道 Splat + 隐性引导体系（箭头牌/虚线/远处闪光）+ 接入 `FtVehicleSuspensionPhysics` 4 轮悬架与修清 `P2-25/26/27`

## agent
`Dev_FeiTuCart`（发起人：`PM` · 工单号：`T-CART-20261231-002` · 优先级：`P0` · `write_domain: code` · **已切换 Antigravity `gemini-4-neon-xhigh`**）

## 标题
实装 Track #11《沙海狂风峡谷》Wave 14 视觉与手感质变：零拷贝接入中台 Houdini 22 起伏地形/4通道Splat/6件引导道具 + 沙地虚线与远处闪光脉冲 + 接入 `FTEngine v0.15.0.0` 4 轮悬架物理（老 10 赛道 100% 零改动！）

## 内容
待 `PM_Ops_FeiTuCart` 验收 `Art_FeiTuCart T-CART-20261231-001` 且确认中台 `AssetDev T-20261231-002`（`../SharedAssets/tracks/houdini-sandstorm-canyon/`）已落盘后放行执行！

### 最高红线
- **老 10 条赛道 100% 原样不动**（`levels.json` 前 10 条 SHA 逐字节不变、既有 22 套回归全绿）；
- 零拷贝挂载 `../SharedAssets/tracks/houdini-sandstorm-canyon/`（严禁复制任何 `.glb/.png` 进 `FeiTuCart` 仓库！且 `?shared=off` 与无挂载路径具备清晰程序化降级 `0-404`）；
- `rawAudioExtRequests === 0`、新模块 `<= 320L`、`main.js <= 850L`、0 空 `catch`、0 盘符、绝禁关人类 Chrome、0 自行 Git。

### 核心实装清单
1. **接入 Houdini 22 起伏地形与 4 通道 Splat 纹理混合 Shader**：
   - 消费 `../SharedAssets/tracks/houdini-sandstorm-canyon/` 的 Houdini 高度场 + 4 通道 Splat 权重图，在 Track #11 地形材质上实装 4 层程序化微纹理混合（流动波纹细沙 / 赤红风化岩壁 / 龟裂干河床 / 压实胎痕砾石带）与明显高低起伏沙丘/峡谷峭壁；
2. **三层隐性赛道视觉引导全实装（彻底干掉生硬方块立柱！）**：
   - 零拷贝 FT-Instance 实装 Houdini 6 件道具（`guide_arrow_signboard` 间隔反光箭头铁牌、`guide_beacon_tower` 废土能源信标塔、`guide_flare_pylon` 远距灯柱、`guide_cliff_chevron_rail` 断崖斜桩、`canyon_arch_rock` / `canyon_monolith_pillar` 峡谷巨岩）；
   - 实装贴地起伏的**沙地隐性虚线引导带**（随弯道自适应加密）+ **远处周期脉动高空闪光信号**（在狂风沙暴中一眼可见下一目标方向！）；
3. **接入 `FTEngine v0.15.0.0` `FtVehicleSuspensionPhysics`（或等价真 4 轮弹簧阻尼悬架）+ 根治 Wave 13 `P2-25/26/27`**：
   - 真正实现起伏沙丘压震、飞坡明显腾空跃起与落地悬架压缩震颤（彻底修清 `P2-26` 飞坡不腾空）；
   - 实装随车速与沙地漂移滑移角联动的**四轮滚滚扬沙尾尘粒子**（彻底修清 `P2-27` 扬沙尾尘不发射）；
   - 顺手修清 `P2-25`（`KeyY` 快捷响应）与强化导弹拖曳焰尾/爆炸视觉表现！
4. **自检与高清实拍自审**：
   - 升级 `tools/check-wave13-sandstorm-canyon.mjs`（或新增 `check-wave14-sandstorm-visuals.mjs`）验证 Houdini 4 通道 Splat、引导道具 0 方块、沙地虚线与远处闪光、飞坡腾空高度 `>0.8m`、扬沙粒子发射 `>0`、1P `>=55 FPS`、`60s Δ0/0`、四路径 `0-404`、老 10 关零变动；
   - 留档 `tmp/wave14-sandstorm/` 4~6 张 `1280×800` 高清实拍并亲自 `read_file(high)` 严审（视觉不到标杆绝不交差！），投递 `[PENDING]` 回执 `R-CART-20261231-002-DEV`！

## 状态
- **当前状态**：`[DISPATCHED]`（`PM_Ops_FeiTuCart` 2026-12-31 11:36 放行：Art `T-CART-20261231-001` 验收 95/100 Wave 14A PASS；中台 `../SharedAssets/tracks/houdini-sandstorm-canyon/manifest.json` 6,799 B/11:23:36 + splat 1024 PNG 573,793 B + heightfield 257×257 406,157 B + terrain GLB 4,899,376 B + 6 件引导 GLB + 决策160 展板 PNG 1,475,136 B 已就位；按 Art 决策161 规范与 V1~V6 实装，老 10 关 100% 零改动最高红线；0 商业二进制/0 FT 源码入 Git、vendor/兄弟仓只读零拷贝、`?shared=off`/无挂载程序化低模兜底 0-404、未触人类 Chrome、零自行 Git；产物 `tmp/wave14-sandstorm/` 实拍须亲眼严审；回执 `R-CART-20261231-002-DEV`）
- **创建时间**：`2026-12-31 11:20`
- **完成时间**：`（接收方完工后填写）`
- **完成度 [0-100]**：`（发起人验收后打分）`
- **交付回执**：（接收方填写）

## 评价（SWOT）
（发起人验收必填）
