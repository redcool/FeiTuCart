# 工单：T-CART-20261221-001

## 1. Agent
- **角色 ID**：`Dev_FeiTuCart`（废土狂飙·研发 · DSH）
- **所属项目**：`FeiTuCart`（《废土狂飙 · 死亡飞车》`Wave 4.1 → Wave 5`）
- **优先级**：`P0`（决策 #110 · 人类主理人 `gamebox1` 亲测直批 5 项核心体验与视觉升级！）
- **写域**：`code`（严格独占 `FeiTuCart/`；严禁改动 `SharedAssets/`、`FTCommonTools/` 及其他项目；0 商业 PNG/GLB/MP4/音频进 Git；0 盘符；0 晚建聚落词；`main.js <= 850L` 且新增/改模块 `<= 420L`、0 空 `catch`；零自行 Git；**严禁关闭人类 Chrome / 禁 `taskkill /IM chrome.exe`**！）
- **关联权威**：`../SimpleFileBrain/工作室AI自主游戏制作总宪章.md`（`v1.5` §4 四维情感发生器与视觉一票否决硬门禁）

## 2. 标题
`[P0·决策#110·FeiTuCart Wave 5·人类亲测5项直批] 全套 Synty UI 改真 9 宫格缩放 + 残破废土道路视觉重构 + 24~32 组可撞碎石头/车辆残骸/路障 + 1536 槽高频连续轮胎拖痕 + 全战车动态废土驾驶员实装`

## 3. 内容
人类主理人 `gamebox1` 亲测 `Wave 4.1` 后精准直指 5 项拉高商业质感的核心项，请一次性扎实落地，并**严格保证既有 9 套回归、`Δ0/0` 稳态几何、32 车/4P 分屏可见与 HUD 零叠压全部零退化**：

1. **项 1 — 全部 Synty UI 框彻底改用真 9 宫格缩放（CSS `border-image` 9-slice，终结角花拉伸变形）**：
   - 实查 `engine/src/styles.css:738-772` 当前 14 处 `.synty-ui` 框/按钮/槽位/进度条均用 `background-size: 100% 100%` 粗暴拉伸导致金属斜角与铆钉变形（且 `.split-hud` 存在冗余左上角 `70px 66px` 叠图）；
   - 请读取 `SharedAssets/ui/synty-apocalypse-hud/manifest.json` 核对每张用到贴图的真实像素尺寸，为 `.btn / .btn.primary / .opt / .opt.focus / .hud-tl / .hud-combat / .hud-mode / .item-slot / .preview / .controls-help / .pause-panel / .res-panel / .split-hud / .sp-top / .sp-meta / .sp-combat / .sp-mode / .sp-item` 统一替换为标准 CSS 9 宫格 **`border-image-source` + `border-image-slice: <t> <r> <b> <l> fill` + `border-image-width` + `border-image-repeat: stretch`**（配合合理内边距与暗铁底色，禁止 `background-size: 100% 100%` 拉伸框体；`--shared=off` 降级态 CSS 边框仍须完好）；
   - 自动化断言检查：1P/4P 下全部核心 Synty 面板 `getComputedStyle(el).borderImageSource` 非 `none` 且 `backgroundSize !== '100% 100%'`，同时 1280×800 & 1920×1080 实拍图肉眼核对四角铆钉/斜角零拉伸、文字零贴边截断！

2. **项 2 — 残破废土道路全面升级（视觉真残破，物理仍顺滑不卡车）**：
   - 升级 `engine/src/world/WastelandTheme.js` 沥青与土路贴图：加入**大块龟裂断缝、深色剥落沥青露砾石/钢筋坑洼补丁、两侧侵蚀进路面的风沙舌、断续褪色残缺中线与烧灼弹痕**（仍严守 Art §4 G1 色阶与 `dark05=0%`、零高饱和原色）；
   - 新增池化 `InstancedMesh` 路肩残破装饰（仅视觉无空气墙阻挡！共享几何 `Δ0/0`）：在赛道两侧自然点缀**崩裂沥青碎块、断口混凝土路沿石、歪斜锈蚀护栏残柱与半埋积沙路板**，让玩家一眼置身荒废百年的末日公路而非整齐赛车场。

3. **项 3 — 路上丰富可撞击物体（石头、残骸、路障），玩家与 AI 均可直接撞碎**：
   - 扩展 `DeathRaceHazards.js`（或拆配套模块 `engine/src/world/WastelandDestructibles.js` `<= 360L`），在整条环道（直道边缘、弯心外侧、宽道中段，**绝不完全封死主行驶线且不把玩家死停弹飞**）布置 **`24 ~ 32` 组池化 `InstancedMesh` 可撞碎物体**，涵盖 3 类明确视觉辨识：
     * **废土碎石堆/风化岩块（`rock`，`>= 10` 组）**：多面硬切面风化棕灰岩块，撞碎爆裂 3D 碎石飞片 + 扬尘 + WebAudio 岩石崩裂闷响 + **`+10 废料 · 撞碎乱石`**；
     * **锈蚀车辆残骸/废铁堆（`wreck`，`>= 8` 组）**：半塌锈铁车身残片/斜插轮胎/钢板，撞碎爆裂扭曲金属飞片 + 细长火星 + WebAudio 金属撞击铿锵声 + **`+20 废料 · 碾碎残骸`**；
     * **既有木箱油桶路障（`crate`，`8` 组）**：保留 **`+25 废料 · 撞碎路障`**；
   - 保留爆炸波及碎裂与每圈自动复位，全量复用预分配几何体与池化粒子确保 32 车 `Δ0/0` 稳态几何无泄漏！

4. **项 4 — 车辆轮胎高频连续明显拖痕（告别稀疏看不见！）**：
   - `Wave4EmotionJuice.js` 胎印池由 `512` 扩至 **`1536` 槽**（仍仅 1 个 `InstancedMesh` DrawCall，稳态 `Δ0/0`）；
   - 将触发条件由旧版仅漂移/高速刹车拓宽为**5 类真实竞速必然出印场景**：
     1. 漂移（`drifting && sp > 6`）；
     2. 急弯侧滑（`|steer| > 0.32 && sp > 11`）；
     3. 急刹（`brake && sp > 7`）；
     4. 氮气/起步加速烧胎（`boosting && sp > 4`）；
     5. 压路肩/冲出泥沙（`offRoad && sp > 5`，留深褐翻土车辙 + 扬尘）；
   - 采样加密至 `acc >= 0.022s`，每段胎印长度动态匹配 `sp * dt`（防止高速断节成虚线！），横向精准对齐每辆车真实后轮轮距（读取 `wheelRL/wheelRR` 本地 X 或默认 `±0.68m`），贴地 `y + 0.042` 提高对比度（沥青深黑橡胶 `#14110e` opacity `0.78`，沙地深褐 `#463423`），确保正常跑半圈赛道上就能清晰看到连贯厚重的双道胎痕！

5. **项 5 — 全战车动态废土驾驶员实装（彻底告别无人幽灵车！）**：
   - 新增独立模块 `engine/src/vehicles/WastelandDriverBuilder.js`（`<= 320L`，**全仓共享一套低模几何体**，严守 32 车 `Δ0/0` 几何零膨胀！）；
   - 为 **全部 4 款商业 3D 战车（`VEH-01/04/07/10` 的 LOD0 与 LOD1）** 以及 **程序化兜底战车（`models.js`）** 装配造型鲜明的硬切面 Lowpoly 废土驾驶员：防风皮帽/铁盔 + 亮色反光护目镜 + 阵营色围巾肩甲 + 深色皮衣躯干 + 双手前伸握方向盘（`LOD1` 保留精简头+肩轮廓确保远车/分屏也不空车）；
   - **必须按每辆车真实驾驶舱包围盒逐车校准座椅坐标**，确保从后追尾视角、侧前 45° 视角与 4P 分屏都能清晰看见驾驶员头盔/肩膀稳坐驾驶位内，**绝不穿顶、绝不穿挡风玻璃、绝不浮在车外**；
   - 接入 `CanonVehicleModelRig` & `models.js` 实时帧更新：过弯随 `steerAngle` 微微侧身转头、随车速/引擎轻微颠簸、涡轮加速微微后仰，让车瞬间“活”起来！

6. **自检脚本 + 实拍图 + H.264 MP4 + 全套回归**：
   - 新增 `tools/check-wave5-feel-and-world.mjs`，覆盖 5 项全部量化断言：① 9 宫格 `borderImageSource` 非 `none` 且无 `100% 100%` 框拉伸；② 残破路面与路肩碎块实例数 > 0 且 G1 色阶不回归；③ 24~32 组三类可撞碎物体（石头/残骸/路障）实撞碎裂得分+飞片+每圈复位；④ 常规过弯/加速/漂移/刹车 3 秒内连续写入胎印数大幅跃升（如 `>= 60` 段）；⑤ 全部车辆（商业 4 车 LOD0/LOD1 + 程序化兜底车）驾驶员节点挂载且可见 + 转向动画旋转变化非零；⑥ 32 车 60s 稳态几何 `Δ0/0` & 2P/3P/4P 全格可见；
   - 实拍 `tmp/wave5-selfcheck/` 关键对比图（`01_ui_9slice_1280_and_1920.png`、`02_broken_road_and_smashables.png`、`03_continuous_tire_skidmarks.png`、`04_driver_closeup_all_vehicles.png`、`05_4p_split_and_32car.png`）与 `<= 12MB` H.264 实录 MP4，全部亲眼 `read_file` 复检无穿模/无拉伸/无叠字，独立复跑既有全部 9 套回归与四路径 0-404 全 PASS，完工投递 `R-CART-20261221-001-DEV` 至 `inbox-PM_Ops_FeiTuCart.md`！

## 4. 状态
- 完成时间：（待填）
- 完成度：0%

## 5. 评价（SWOT）
- （完工由执行 `PM_Ops_FeiTuCart` 与 `QA` 复验后填写）
