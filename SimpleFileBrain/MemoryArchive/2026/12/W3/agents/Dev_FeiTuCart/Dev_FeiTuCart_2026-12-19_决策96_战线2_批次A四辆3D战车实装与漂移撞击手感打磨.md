# 工单 `T-CART-20261219-002` — 《废土狂飙》Wave 2：批次 A 四辆 3D 正典战车实装上赛道 + 3C 漂移/撞击/武装打击感健身房 + Wave 1 P2 清零

- **agent**: `Dev_FeiTuCart`
- **标题**: 决策 #96 战线 2 · 废土狂飙 Wave 2：实装中台批次 A 四辆 3D 战车实模（4 轮自转转向 + H1~H4 武装升级挂点）+ 爽快漂移撞击武装手感打磨 + P2 清零
- **发起方**: `PM`（人类主理人 `gamebox1` 已拍板 · **严格对齐 `工作室AI自主游戏制作总宪章.md` · Tier B 敏捷直出模式，目标：好玩、爽快、易上手！**）
- **创建时间**: `2026-12-19 17:16`
- **写域**: `code`（严格独占 `FeiTuCart/`，严禁触碰中台仓/其它游戏仓/人类 Chrome，**严禁将 `.glb` 商业二进制复制入 `FeiTuCart` Git 仓**，零自行 Git！）

## 核心交付清单（新增模块 `<= 420L / 0 空 catch`，`main.js <= 850L`）

### 1. 批次 A 四辆 3D 正典战车实装上赛道（告别方块占位车！）
- 中台 `AssetDev` 已以 95 分交付 4 辆双档纯 Blender 3D 战车至仓外 `../SharedAssets/glb/feitucart-vehicles/`（每车均含精准 9 节点：`Chassis` + 独立居中 4 轮 `Wheel_FL/FR/RL/RR` + 4 武装挂点 `Socket_H1_Roof / H2_Front / H3_Sides / H4_Rear`）：
  1. **`VEH-01` 国道铁骡**（`veh_01_highway_mule.{glb,lod1.glb}` — 均衡重装皮卡）
  2. **`VEH-04` 铁棘突击车**（`veh_04_ironthorn_raider.{glb,lod1.glb}` — 高速突击撞击车）
  3. **`VEH-07` 平川侦察装甲**（`veh_07_pingchuan_recon.{glb,lod1.glb}` — 装甲稳重侦察车）
  4. **`VEH-10` 断链试作犬**（`veh_10_unchained_hound.{glb,lod1.glb}` — 高敏捷试作突袭车）
- 新增模块化加载与驱动器 `engine/src/vehicles/CanonVehicleModelRig.js`（`<= 360L`）：
  * 通过本地静态开发服安全挂载 `../SharedAssets`（如 `/shared-assets/glb/feitucart-vehicles/...`，严禁拷贝 `.glb` 进仓库，缺失资产时零报错自动回退既有程序化卡丁车 0-404！）；
  * **真实车轮与武装挂点联动**：4 轮按实际前进线速度实时自转，`Wheel_FL/FR` 随转向角平滑偏转，车身随急转/加速轻微侧倾抬头（极具真实载具重量感！）；
  * **`Lv1→Lv3` 双升级真挂点进化**：装甲/武器升级时的强化部件精准挂在 `Socket_H1~H4` 上而非悬空乱贴；近距用 `LOD0`，远距/多车自动切 `LOD1` 稳守 60 FPS；
  * 选人/选车菜单支持 1P~4P 自由选择这 4 辆正典战车，展示差异化属性条（极速/加速/重甲/撞击）与真实 3D/配色区分（严守大寂灭后 30 年正典，0 晚建聚落词！）。

### 2. 3C 驾驶、漂移、撞击与武装打击感健身房专项打磨（爽快、易上手！）
- 新增 `engine/src/gameplay/CombatFeelAndDriftJuice.js`（`<= 340L`）：
  * **马里奥赛车式三段漂移蓄力（蓝 → 橙 → 紫火花）**：漂移瞬间轮胎烟尘 + 尾翼火花分级变色 → 松键触发强感知**涡轮爆发加速 + 相机 FOV 动态拉张 + 尾焰拉长**，易上手、节奏极爽；
  * **死亡飞车式撞击与武装受击反馈**：车体高速冲撞/武器命中敌车时触发 **`35~45ms` 局部受击微顿/镜头瞬震 + 金属火花粒子 + 被击车辆根骨高频抖动与 `80ms` 高亮闪白 + 清晰装甲受损与击毁爆裂特效**；
  * 补齐 Wave 1 登记的 3 项高优 P2：① **3P/4P 手柄升级键绑定**；② **武器射程与破甲系数接入真实弹体与碰撞伤害结算**；③ **夺核模式同阵营免伤**。

### 3. 验证与实机 MP4 双证（⚠️ 绝禁关闭人类 Chrome / 禁 `taskkill /IM chrome.exe` / 零自行 Git）
- 既有 `tools/check-splitscreen.mjs` + `tools/check-decision90-w1.mjs` 全绿回归 + 新增 `tools/check-wave2-canon-vehicles.mjs`（校验 4 辆 GLB 真加载、4 轮旋转/转向矩阵更新、`Socket_H1~H4` 挂点、三段漂移涡轮、受击闪白抖动、3P/4P 手柄升级、缺资产兜底 0-404）；
- 隔离 Chromium 实录 **`tmp/wave2-selfcheck/01_feitucart_wave2_canon_vehicles_and_feel.mp4`**（`<= 12 MB` H.264 `1280×720 24fps`，实拍：选车切换 4 辆真 3D 正典战车 → 赛道真车 4 轮自转转向与侧倾 → 漂移三段火花涡轮喷射 → 撞击+武器开火击毁敌车+`Lv1→Lv3` 武装挂点进化 → 4P 分屏回归）+ 3 张高清 PNG 并亲眼 `read_file` 复检！
- 完工投递 `R-CART-20261219-002-DEV` 至 `inbox-PM_Ops_FeiTuCart.md`。

## 状态
- **status**: `[DISPATCHED]`
- **completed_at**: 待定
- **score**: 待评（0-100）

## 评价（SWOT）
- 待完工验收后填写。
