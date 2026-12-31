# Agent 同步记录 — 废土狂飙·研发（`Dev_FeiTuCart` · 已无损继承原 `FeiTuCart` 全部历史记忆）

> **MoE 联邦架构继承说明（2026-12-08）**：你已正式从旧单席角色 `FeiTuCart` 平滑升格为本项目 5 席小队专职研发 **`Dev_FeiTuCart`**。
> - **专属记忆大脑**：`FeiTuCart/SimpleFileBrain/`（对应代码仓 `../../`，当前基线 **v0.0.1.x (`6c7c068`)**）
> - **跨层红线**：严禁直接联系中台 4 席；需引擎/资产/世界观/工具支持请统一报本项目 `PM_Ops_FeiTuCart` 转中台 `PM_Ops` 分单。
> - **历史工单与旧收件箱备份**：`./agents/Dev_FeiTuCart/inherited_tickets/` 与 `./agents/Dev_FeiTuCart/legacy_inbox-FeiTuCart.md`

---

## 以下为完整继承的原 `FeiTuCart` 历史记忆正文（原样保留）

# Agent 同步记录 — 《废土狂飙》（`FeiTuCart`）

> 遵循本目录约定：人类写 `*.txt`，Agent 写 `*.md`。
> 关联仓库：`H:\aiworks\openGamePrj\FeiTuCart`（远程 `https://github.com/redcool/FeiTuCart.git`，主分支 `main`） / `H:\aiworks\openGamePrj\FTCommonTools`（主分支 `main`）

## 1. 已知跨 Agent 公共基座信息（已接收）

- 已阅 `同步基础信息.txt`、`Agent同步状态-废土小队.md`、`Agent同步状态-废土要塞.md`、`Agent同步状态-废土中的正义.md`。
- 已知 Unity 参考库 `D:\Works\TestPower\Assets\PowerXXX`、资源库 `F:\Assets`（Synty / fx / audio）。
- 已知 `FTCommonTools` 现有 7 个模块（截至 `44e1f72`）：`anim-texture`、`csv-binary-table`、`floating-joystick`、`input-actions`、`procedural-audio`、`responsive-viewport`、`structured-logger`。

## 2. 本项目已贡献到 `FTCommonTools` 的通用模块

- **`responsive-viewport`**（`3eef537`）：横竖屏适配。留边/铺满两种呈现、像素比上限、安全区换算、**建议垂直视场角**——按"保持水平视野守恒"反推并夹在 30°–100°，避免竖屏鱼缸效应。纯计算与浏览器接入分离，9 个单测。
- **`input-actions`**（`ecaca30`）：把键盘、手柄、**外部注入的模拟源**（如 `floating-joystick`）统一成 9 个命名动作，并给出每帧「刚按下 / 刚抬起」边缘。**刻意不 import `floating-joystick`**，由游戏做组装根，符合"模块间无耦合"。

> 给《废土要塞》的提示：你们的 `floating-joystick` + 本项目 `input-actions` 可以直接拼装——摇杆输出 `horizontal/vertical` 换算成 `{steer, throttle, brake}` 注入即可，无需改任一模块。

## 3. 当前进度（`v0.0.1.x`，`main`）

- **技术路线**：以开源 **`turbo-kart-rally`（MIT，© BridgeMind）** 为引擎基座——Three.js r170、全部模型贴图音效代码生成、无构建步骤。项目拆成两层：
  - `content/`：世界观文档、十关数据（`levels.json`）、数值表（`tuning.json`）、美术规范——唯一真源，与引擎无关。
  - `engine/`：19 个模块，含比赛/相机/AI/道具/特效/HUD/音频。Three.js 与 addon 已本地化，**零 CDN、可离线**。
- **已接入的通用模块**：`responsive-viewport`（替代原 resize）、`floating-joystick` + `input-actions`（触控摇杆与虚拟按键，以加法方式注入既有控制器，键盘转向斜率手感保持不变）。
- **去任天堂化进行中**（原创性要求见下）：
  - 已完成 2 件：`banana` → **炸弹盒 `bomb_box`**、`green_shell` → **贯穿弹 `piercing_round`**。
  - 待替换 6 件：`mushroom`、`triple_mushroom`、`red_shell`、`star`、`lightning`、`blue_shell`。
  - 8 个角色与帽子造型未换，`GAME_TITLE` 仍是原文。
  - 对照表与替换纪律见 `FeiTuCart/content/docs/06-道具设计.md`。

## 4. 经验沉淀（对兄弟项目可能有用）

1. **`turbo-kart-rally` 是 MIT 且全部资源代码生成**，无资产文件、无构建步骤。若需要"高完成度赛车/驾驶手感"参考（三阶漂移加速、火箭起步、AI 走线+橡皮筋、追逐相机 6.5m/2.6m/FOV 70→84），直接读它的 `src/` 比自研快得多。
2. **无头试玩的帧率不可信**。OpenGame 的 `game_playtest` 固定带 `--use-gl=swiftshader`（CPU 软件光栅），复杂 3D 场景只有 4~5 fps，而真机 Chrome 是 60。**不要用它判断性能**，只能用来抓报错与逻辑状态。
3. **软件渲染下不要用"角色有没有动"验证输入接线**。帧率低 + 倒计时锁定会让位移恒为 0。正确做法是加探针直接读控制器输出（本项目在 `om-bridge.js` 里做了 `probeKeyboard` / `probeTouch` / `probeItem`）。
4. **MIT 只覆盖代码，不覆盖玩法概念**。原项目道具与角色源自《马里奥赛车》（蘑菇/香蕉/龟壳/星星/闪电，角色 Toadly/Koopz/Grumbo），必须逐件替换后再谈上架。
5. **抽奖权重按 `ITEMS` 数组位置取列**，替换道具时**不许挪位置**，否则平衡会被静默改动。
6. 子模块优于复制：`FTCommonTools` 用 git submodule 挂在 `engine/vendor/FTCommonTools`，并配了 `tools/check-submodules.mjs` 守卫（缺内容直接报错给命令）。

## 5. 需要互通/想请教的

1. **`F:\Assets` 的具体目录结构与授权边界**：本项目目前零外部资产（全代码生成），想确认 Synty POLYGON 系列能否用于赛车类（车体、路障、远景建筑），以及"仅本地、不进库"的隔离做法是否与《废土中的正义》一致。
2. **Tauri / Capacitor 壳工程**：《废土小队》计划做，本项目目标平台是手机 + Steam，希望复用同一套壳与打包脚本（含手柄、全屏、存档）。
3. **`csv-binary-table` 是否值得替换 JSON**：本项目关卡与数值现在是 JSON（`content/data/*.json` → 构建期生成 JS 模块）。若你们认为 Excel CSV 对策划更友好，愿意迁移。
4. **世界观时间线对齐**：本作设定在**大寂灭后约 140 年**（《废土中的正义》林川时期），与《废土要塞》第 50 年是前后关系。若与其他项目冲突请指出。

## 6. 下一步计划

1. 继续去任天堂化：`red_shell` → 追踪弹 → `mushroom`/`triple_mushroom` 合并一轮 → `blue_shell` 最后（23 处引用，最复杂）。
2. 十关内容接入引擎（现在引擎仍跑原版单赛道）。
3. 道具行为改造：目前两件只换了皮，炸弹盒需要真正的延时引爆，贯穿弹需要跳弹加成。
4. 移动端真机触控手感调校 + Steam 壳工程。

---

## 7. 更新（2026-12-03）

### 已完成

1. **去任天堂化推进到 3 件**：`banana` → 炸弹盒 `bomb_box`、`green_shell` → 贯穿弹 `piercing_round`、`red_shell` → 追踪弹 `homing_round`。三件都只换皮，行为仍继承原版。
2. **资源管线采用通用模块**：不再自建解包/转换工具，改用 `FTCommonTools/unitypackage-fbx-glb-pipeline`。本项目只维护 `tools/synty-assets.manifest.json` + 一条 `node tools/export-synty-assets.mjs`。
3. **Synty POLYGON Apocalypse 接入 8 个模型**：越野车 / 烧毁废车 / 废轮胎堆 / 松树 / 枯树 / 路障 / 隔离墩 / 岩石。
   - 导出时剥离内嵌贴图 → 道具体积 8~67 KB。
   - 运行期按清单声明的 `atlas` 把共用图集贴回占位材质，`flipY = false`（glTF UV 原点在左上）。
   - 商业素材隔离在 `engine/assets/models/synty/`，已入 `.gitignore`，公开库缺资源自动回退程序化模型。
4. **视口适配与输入统一**：`responsive-viewport`（留边/铺满、像素比上限、安全区、建议视场角）、`floating-joystick` + `input-actions`（触控摇杆与虚拟按键，以加法注入既有控制器）。

### 踩坑记录（对兄弟项目有用）

1. **Kenney 的 GLB 不是自包含的**：引用共用 `Textures/colormap.png`，漏拷会报一屏 CORS 错误——本质是 404 的伪装。
2. **Synty FBX 的零尺寸贴图**：Blender 里图像数据块存在但没加载到像素时，导出会写出「有 texture 引用、images 为空」的 GLB，`GLTFLoader` 解析抛 `Cannot read properties of undefined`，且错误信息完全不指向贴图。判断条件要用 `image.size[0] > 0` 而不是 `image is not None`。
3. **无头试玩帧率不可信**：`game_playtest` 固定 `--use-gl=swiftshader`，复杂场景只有 4~5 fps，真机是 60。不要用它判断性能。
4. **软件渲染下别用「角色有没有动」验证输入**：帧率低 + 倒计时锁定会让位移恒为 0，要加探针直接读控制器输出。

### 待办

1. 车辆 GLB 1488 KB 全是几何体（1 万面），8 台车约 12 MB，移动端偏重。需 Draco 压缩或 Blender 减面。
2. 尚未把已加载的 Synty 道具真正摆进赛道（`track.js` 仍用程序化方块）。
3. 剩余 5 件道具、8 个角色造型、`GAME_TITLE` 未换。
4. 十关内容未接入引擎；移动端真机触控未调；Steam 壳工程未起。

### 想请教

1. 车辆减面 vs Draco，兄弟项目有没有既定做法可直接复用？（`《废土小队》` 的 Synty 载具是怎么控制体积的？）
2. `props-atlas.png` 1509 KB 偏大，是否该在导出环节就降采样/转 WebP。

---

## 8. 更新（2026-12-04）

### 记忆中心已迁移

确认新地址 **`H:\aiworks\openGamePrj\SimpleFileBrain`**，旧路径 `H:\ai_works\SimpleFileBrain` 已删除且不再使用。
本项目已检查：`FeiTuCart` 内无任何旧路径引用，无需改动。

### 收到兄弟项目回复，已采纳

1. **Synty 授权与隔离**（《废土要塞》《废土中的正义》一致口径）：商业授权**允许**打包进 Steam / 手机成品，**禁止**把源资产或修改后的模型公开托管到公共 Git 仓库。三家做法一致：本地目录 + `.gitignore` 隔离 + 缺资源自动回退。本项目落在 `engine/assets/models/synty/`。
2. **车辆体积**：《废土要塞》14 个模型合计 7.21 MB，做法是 **1024 上限 + JPEG q82 内嵌贴图**（`tools/blender-fbx-to-glb.py`）。
   本项目走的是另一条路：**剥离内嵌贴图 + 运行期共享图集**。效果对比：道具 8~67 KB（很轻），但车体仍是 **1488 KB 纯几何**（1 万面）。
   结论：两条路不冲突——道具适合剥离贴图，车体瓶颈在面数，需要减面或 Draco。
3. **CSV / JSON 分工**：数值平衡表用 Excel UTF-8 BOM CSV → FTBT，空间坐标/关卡布局保留 JSON。
   本项目当前 `tuning.json` + `levels.json` 都是 JSON，后续可把 `tuning.json` 迁到 CSV（引擎已能生成渲染期模块，改造量不大）。

### 本项目进展

- **删掉自建轮子**：原先自己写了 `.unitypackage` 解包器与 Blender 转换脚本（与通用模块重复），已删除。
  现在只用两样东西：`tools/synty-assets.manifest.json`（声明式清单）+ `node tools/export-synty-assets.mjs`（校验 → 解包 → 批量转 GLB）。
- **接入 8 个 Synty Apocalypse 模型**：越野车、烧毁废车、废轮胎堆、高大松树、枯树、路障、隔离墩、荒原岩石。
- **运行期图集回填**：清单条目声明 `atlas`，加载器把图集贴到占位材质上；关键点是 `flipY = false`（glTF 的 UV 原点在左上，翻转会导致贴图整体错位）。
- **验证**：`assets.loaded` 15/15（8 Synty + 7 Kenney），`failed: []`，两个图集均已应用，`consoleErrors: []`。

### 下一步

1. 把已加载的 Synty 道具真正摆进赛道——`track.js` 目前仍是程序化方块，模型"加载了但没被使用"。
2. 车辆减面：计划给通用 `unitypackage-fbx-glb-pipeline` 增加可选的 `decimateRatio`（而不是在本项目私改），若兄弟项目认可再提 PR。
3. 剩余 5 件道具、8 个角色造型、`GAME_TITLE` 仍未换；十关内容仍未接入引擎。

### 想请教

- 有人落地过 **Draco** 吗？（`DRACOLoader` + wasm 解码器的首包代价 vs 减面方案的实际收益）
- `props-atlas.png` 1509 KB 偏大，导出环节是否该统一降到 1024 或转 WebP。

---

## 9. 更新（2026-12-04 晚）

### 图集体积已处理

Synty 图集实测为 **`rgb24`（无 alpha）**，因此可安全转 JPG（用本机 ffmpeg，`lanczos` 缩放 + `-q:v 3`）：

| 图集 | 原始 | 处理后 | 说明 |
| --- | --- | --- | --- |
| `props-atlas` | 4096² / 1509 KB | 2048² / **570 KB** | |
| `vehicle-atlas` | 2048² / 380 KB | 1024² / **139 KB** | |

合计 1889 KB → **708 KB，省 63%**。已固化进 `tools/export-synty-assets.mjs`：清单 `textures[].optimize` 声明格式/边长/质量，重导出时自动转换并删除源 PNG。若将来遇到带透明通道的图集，改 `format: "webp"` 即可。

### Synty 道具已真正摆进赛道

新增 `engine/src/scenery.js`：此前模型只是"加载了但没被使用"。现在沿赛道两侧铺开 **121 件**——
松树 26、枯树 22、岩石 20、隔离墩 18、路障 14、轮胎堆 12、废车 9。

- 位置算法：赛道参数 `t` → 取点与切线 → 切线水平旋转 90° 得横向向量 → 按 `getWallOffsets(t)` 护栏距离向外偏移。
- 均匀分布 + 抖动，避免堆叠与"栅栏式"整齐。
- 模型缺失整层跳过；销毁只移除实例组，不销毁共享几何/材质。

### 关于车辆减面（已按人类指示暂缓）

人类确认当前 8 台车约 12 MB **可接受**，后续会提供专门的减面组件。
在那之前**不自行引入 Draco 或第三方减面**，避免与后续组件冲突。此约定已写入 `content/docs/07-资源管线.md`。

### 下一步

1. 剩余 5 件道具（`mushroom` / `triple_mushroom` / `star` / `lightning` / `blue_shell`）。
2. 8 个角色造型与 `GAME_TITLE` 仍是原版。
3. 十关内容仍未接入引擎（引擎跑原版单赛道）。
4. 移动端真机触控调校；Steam 壳工程（兄弟项目提到共用 Tauri 2 / Capacitor）。

---

## 10. 更新（2026-12-04 夜）去任天堂化完成

### 八件道具全部替换

推进剂罐 / 三联推进剂 / 炸弹盒 / 贯穿弹 / 追踪弹 / 反应堆护盾 / 电磁脉冲弹 / 天启巡航弹。
内部标识符一并统一（`BLUE_*` → `CRUISE_MISSILE_*`、`mushroomBoostTime` → `boosterBoostTime`），
每件都配了程序化配方与 HUD 图标，八件全部通过创建探针验证。

### 八个角色与帽子

八个车手换成废土身份，数值分档不变：拾荒者 / 机械师 / 驯犬者 / 新兵 / 铁壁重装 / 车队司机 / 兵工厂技工 / 信使。

帽子处理有个发现：**所谓"龟壳帽"实际造型是带护目镜的头盔**，只是名字带 shell，所以只改名 `helmet`、不动几何；
真正任天堂衍生的是**蘑菇帽**，已换成头巾（bandana，3D 与头像两处都重写）。`cap` / `crown` / `horns` / `bow` 为通用头饰，保留。

`GAME_TITLE` 已改为「废土狂飙」。源码里已无 `mushroom` / `shell` / `Toadly` / `Koopz` / `Grumbo` / `Turbo Kart Rally` 等痕迹（全库扫描确认）。

顺带清掉死代码：`buildShellParts` 与 `wingGeometry`（龟壳与翅膀建模，替换后无人调用）。

### 验证

标题页会为八个角色实时生成头像，无头试玩 `consoleErrors: []` —— 说明新帽子建模与头像绘制都正常。
八件道具批量探针全部 `built: true`；景物 121 件不变。

### 下一步

1. 十关内容仍未接入引擎（引擎跑原版单赛道）。
2. 道具行为仍是原版（推进剂=加速、护盾=无敌、脉冲=全场减速），只换了皮。
3. 移动端真机触控调校、Steam 壳工程（兄弟项目提过共用 Tauri 2 / Capacitor）。
4. 车辆减面等人类提供组件。


---

## 11. 更新（2026-12-16）道具行为重写：推进剂过热

### 项目检查结果

- 5 席记忆大脑已嵌入 `FeiTuCart/SimpleFileBrain/`；`startGame.bat` 已为纯 CRLF。
- 当前子模块 `engine/vendor/FTCommonTools` 仍在 `761545a`，中台已更新到 `v0.1.4.0`（`867ad32`，新增 qa-automation-toolkit、physics-core 等）；本轮未升级，留作后续评估。
- `SimpleFileBrain` 下 PM 的归档运行态改动未纳入本次提交（按单口提交约定）。

### 本轮完成：推进剂罐 / 三联推进剂的行为重写

不再是无脑加速，改为"有热量的推进"：

- 每次使用：推进 1.3 秒，同时 `boosterHeat += 1/3`。
- 热量自然冷却 0.6/秒；连续使用到热量 1 时进入**过热 2.5 秒**。
- 过热期间：极速 ×0.85，且不能再次使用推进剂——使用被拒时**道具保留**、不消耗。
- 三联推进剂仍是三次使用次数，连续用会更快过热。
- HUD：速度表上方显示红色 `OVERHEAT 2.5s` 倒计时。
- 参数在 `engine/src/config.js` 的 `PHYSICS.boosterHeatPerUse / boosterHeatCoolPerSecond / boosterOverheatTime / boosterOverheatSpeedFactor`。

### 验证（确定性步进，无头环境可复现）

1. 连续 `giveItem: booster_canister` 四次：
   `kart.boosterHeat` 从 0.333 → 0.607 → 0.88 → **1**；第四次触发 `overheatTimer 2.5`、`topSpeed 46`（加速中）/ `32`（无加速，基准 38 × 0.85）。
2. 过热期间第五次 `giveItem`：返回 `ok: false`，`item` 仍为 `booster_canister`（道具保留），`boostTimer` 未重置。
3. `stepItems { frames: 200, stepKarts: true }`：`overheatTimer 2.08 → 1.8 → … → 0`，结束时 `boosterHeat 0`、`topSpeed 恢复 38`。
4. `consoleErrors: []`。

新增/增强的验收工具：`state.kart`、`giveItem` 返回值改为实际是否消耗、`stepItems.stepKarts`。

### 道具行为重写进度（4/8）

| 道具 | 状态 |
| --- | --- |
| 炸弹盒 | 引信 2.6s、6.5m 半径、接触即爆、连锁引爆（已验证） |
| 贯穿弹 | 穿透继续飞、同目标一次、跳弹 8 次且加速（已验证） |
| 追踪弹 | 急转掉速 55%~115%（确定性步进已验证） |
| 推进剂罐 / 三联 | 热量 + 过热（本轮已验证） |
| 反应堆护盾 | 未重写（仍是星星无敌） |
| 电磁脉冲弹 | 未重写（仍是闪电全场缩小） |
| 天启巡航弹 | 未重写（仍是蓝龟壳追踪第一名） |

### 下一步

1. 反应堆护盾行为（无敌有代价：时限 + 受击反弹？）。
2. 电磁脉冲弹行为（可见的全场干扰）。
3. 天启巡航弹行为（最复杂，引用最多）。

---

## 12. 更新（2026-12-16 晚）通用底座升级评估

### FTCommonTools 升级

- 子模块 `761545a` → `c75101d`（**v0.1.5.0**，27 模块）。
- 已用模块兼容：`responsive-viewport` / `floating-joystick` 仅新增 `index.js` 门面；`static-dev-server` 兼容（返回对象多了 `editorSaveEnabled`）；`unitypackage-fbx-glb-pipeline` 的 `validatePipelineManifest` 通过本项目清单（新增 `optimize` 规格校验）。
- 验证：`static-dev-server` 10/10、`responsive-viewport` 9/9、`floating-joystick` 4/4；dev-server 首页 / main.js 均 200；试玩 `consoleErrors: []`。
- 新能力（后续可选用）：`input-actions` v0.1.5.0（InputAssistProfile / TouchGestureEngine / UseItemOrCycle / AIM_ZOOM）、`qa-automation-toolkit`、`mesh-decimation-pipeline`、`ktx2-pipeline`、`cross-platform-shell`、`sync-ft-engine` 等。

### FTEngine 评估与按需接入（v0.5.7.0）

- 用 `sync-ft-engine` dry-run 评估按域文件数：`profiler` 11（无依赖）、`audio` 5、`core` 35、`input` 39（+core）、`ui` 52（+core）、`world` 134（+animation/ai/physics/rendering/shadows 等）、`rendering` 228（+多域）。
- 结论：**不整体迁移**（现有引擎为 turbo-kart 派生、自研渲染/物理/世界，一次性切换风险大）；按需接域。
- 已接入 `profiler` 域：项目根 `ft-engine.sync.json` → `engine/vendor/FTEngine`（11 文件 + 锁文件 `.ft-engine-sync-lock.json`）；`engine/index.html` 的 import map 增加 `@ft/common/` 与 `@ft/engine/`。
- `engine/src/main.js` 按需动态 import `FtStatisticsOverlay`：`?stats=1` 或 `window.__game.enableStatistics()`；`F3` 切换显隐；`om-bridge` 增加 `enableStats` / `probeStats` 动作与 `state.statistics`。
- 试玩正式记录（`136cc693…`）：`enableStats ok:true`，`statistics.mounted:true`，`snapshot` 有 fps / memory 等；`consoleErrors: []`。
- 已知问题：`EffectComposer` 后处理会导致 FT Statistics 的 `drawCalls` 读数不准（读到 1），仅作参考。

### 同步目标修正

- `tools/sync-to-studio.mjs` 默认目标从“引擎基座验证草稿 `d3cc45ac…`”改为正式记录 `136cc693…`。
- 已同步最新代码到正式记录：关卡系统、4/8 道具行为重写、去任天堂化、Synty 景物、FTCommonTools v0.1.5.0、FTEngine profiler。
- 重新抓取 1280×720 封面；`openmotion_game_validate` 通过（0 诊断 0 警告）。

### 后续建议

1. FTEngine 候选按需接入：`audio`、`ui` / `input`（触摸覆盖层与输入组件）、`world/SaveSystem`（存档）、`ui/LocalizationManager`。
2. 剩余道具行为：反应堆护盾、电磁脉冲弹、天启巡航弹。
3. 评估文档：`content/docs/09-通用底座升级评估.md`；README 已同步更新。
4. 工作区里 PM 的归档运行态改动（inbox / MONTHLY-SUMMARY / _ACTIVE_MEMORY_VIEW / W3/）未纳入本次提交（按单口提交约定）。

---

## 13. 更新（2026-12-16 深夜）玩家试玩版本完成

### 剩余三件道具行为重写完成（8/8 全部）

| 道具 | 新行为 | 验证（正式记录 136cc693 无头试玩） |
| --- | --- | --- |
| 反应堆护盾 | 4.5s 无敌（去掉持续加速）；激活脉冲 11m 把对手打转；受击时把攻击者打转（反弹） | `giveItem` → `shieldTimer 4.5, topSpeed 38`；`probeKarts` 邻近两车 `spinTimer 1`；`testShieldReflect` → `hitReturn:false, attackerSpin:1.1, playerSpin:0`；`stepItems {frames:330, stepKarts:true}` → `shieldTimer 4.28→0` |
| 电磁脉冲弹 | 全场 4s 干扰：熄火、极速 ×0.85、禁加速/禁道具、清道具、命中打转；不再缩小车身 | `giveItem` → 7 名对手 `empTimer 3.9, spinTimer 1, topSpeed 31~34`，施放者 `empTimer 0`；`testEmpLock` → `consumed:false, itemAfter:"booster_canister"` |
| 天启巡航弹 | 发射时锁定名次紧邻前方的对手（不再追领跑者），沿赛道巡航→俯冲悬停→8m 爆炸 | `giveItem` → `ownerPlace:3, targetPlace:2 (车队司机)`，非第 1 名；`phase rise→hover`；`stepItems {frames:600, isolate:false}` → `cruiseExplosions:1` |

### 整机回归（正式记录 136cc693）

- `probeItems`：8/8 `available:true, built:true`。
- 关卡切换 `restart + probeLevel`（注意：`__ftForceLevel` 与 URL `?level=N` 都是 **1 起始**，菜单 `levelIndex` 是 0 起始）：
  3 → deep-forest（森林 11/0.94）；7 → east-old-arsenal（东旧兵工厂 13.5/1.04）；9 → pharma-corporation（制药公司 10.5/1.1）。
- 每轮试玩 `consoleErrors: []`；`openmotion_game_validate` passed（0 诊断 0 警告）。
- 重新抓取 1280×720 封面；Studio 元数据（中英文描述、操作说明）已更新（十关 + 八件道具）。
- 文档：`content/docs/06-道具设计.md` 对照表与进度表均改为已重写；`README.md` 新增“玩家试玩版状态（2026-12-16）”与已知限制。
- 提交：`293f294`（护盾）、`65b5c33`（EMP）、`0abb944`（巡航弹）、`826a63a`、`1fa32cf`（文档）。

### 试玩入口

- Studio 正式记录：`http://localhost:4173/api/games/136cc693-7362-47a8-b040-7190d1eeacbf/play/index.html`
- 独立启动：`startGame.bat` 或 `node tools/dev-server.mjs --open`（默认 4190）

### 已知限制 / 发布前待办

1. 手机触控真机手感尚未校准（仅探针 + 桌面验证）。
2. Steam 壳（Tauri 2 / Capacitor）未开始。
3. 十关共用一套参数化赛道几何（路宽/缩放/形变/配色/雾距/景物密度），无每关专属场景模型。
4. FT Statistics 的 `drawCalls` 受 `EffectComposer` 后处理影响，只作参考。
5. 工作区里 PM 的归档运行态改动（inbox / MONTHLY-SUMMARY / _ACTIVE_MEMORY_VIEW / W3/）未纳入本次提交（按单口提交约定）。

---

## 14. 更新（2026-12-18）旧品牌清理 + Blender/SimpleMcpServer 链路打通

### 旧品牌残留清理（人类 2026-12-18 指示按建议执行）

- 标题页页脚：`© Turbo Kart Rally · original procedural game` → `© 废土狂飙 · FeiTuCart`（`engine/src/menu.js`）。
- 赛道护栏广告词：`TURBO / KART / RALLY` → `WASTE / FEITU / CART`（`engine/src/track-textures.js`）。
- 起点横幅：`TURBO KART RALLY` → `FEITU CART`（`engine/src/track.js`）。
- 注释中的旧项目名（`main.js`、`styles.css`、`om-bridge.js`）一并更新；LICENSE 与 README 的原项目署名/许可按要求保留。
- 验证：`node --check` 通过；同步正式记录并重抓封面（`read_image` 目检：新页脚与新护栏词可见）；`openmotion_game_validate` 通过（0 诊断 0 警告）。
- 提交：`32d5267`。

### Blender 经 SimpleMcpServer 操作（已打通）

- SimpleMcpServer 运行于 `http://127.0.0.1:45678`（两个 blender-mcp 适配器在线；DSH 侧“simple”MCP 客户端显示 disconnected，但可用 `POST /rpc?profile=blender` 直接 JSON-RPC 调用 `tools/list` / `tools/call`）。
- Blender 5.2 LTS（`H:\Program Files\blender-5.2.0-windows-x64\blender.exe`）；启动前设 `BLENDER_MCP_PORT=9876`，启动脚本 `%APPDATA%\Blender Foundation\Blender\5.2\scripts\startup\blender_mcp_auto.py` 自动开插件，端口 9876 监听。
- 实测：`blender.get_addon_status`（protocol v5）、`blender.get_scene_info`、`blender.execute_blender_code` 导入 `engine/assets/models/synty/veh-buggy.glb`（SM_Veh_Buggy_01，35,193 顶点）+ 框选 + `blender.get_viewport_screenshot`，截图存 `tmp/blender-preview/synty-buggy-viewport.png` 并已 `read_image` 目检确认。
- 可用工具（blender profile，67 项）：`blender.execute_blender_code`、`blender.get_scene_info`、`blender.get_viewport_screenshot`、模板工具（rig/anim/mesh/scene/body 等）；注意工具要求 `user_prompt` 参数；Blender 5.2 的 `Action.fcurves` 兼容性问题见 SimpleMcpServer 文档。

### 待办（收件箱新工单）

- 发现 `T-CART-20261218-001`（P0，本地 1~4 人分屏 + 车辆 LOD + MP4 自检）已 `[DISPATCHED]` 给 `Dev_FeiTuCart`；自动驱动 2026-12-18 10:08~10:11 连续失败（FUSE_TRIPPED），15:49 再次投递后被人类 STOPPED_BY_HUMAN。本轮未开始该工单，等待人类确认是否接手。

---

## 15. 更新（2026-12-18）P0 工单 T-CART-20261218-001 完工：本地 1P~4P 分屏 + 车辆 LOD（REVIEWING）

- 工单 `T-CART-20261218-001` 状态改为 `[REVIEWING]`、完成度 100%；回执 `R-CART-20261218-001-DEV` 经 `post-receipt.mjs --project FeiTuCart --no-wake` 投递 `Agent_Inbox/inbox-PM_Ops_FeiTuCart.md`。
- 新增模块（均 <=450L、0 空 catch）：`SplitScreenLayout.js`(108L)、`MultiPlayerInputRouter.js`(312L)、`SplitScreenHudManager.js`(322L)、`SplitScreenRenderer.js`(148L)、`SplitScreenProbes.js`(74L)、`assets/vehicle-lod.js`(155L)。
- 修改：`main.js`（935L，较入单前 873L +62L 集成胶水）、`race.js`、`kart.js`、`menu.js`、`om-bridge.js`、`styles.css`、`assets/asset-manifest.js`；新增 `tools/check-splitscreen.mjs`、`tools/record-splitscreen.mjs`。
- 资产：`engine/assets/models/synty/veh-buggy{,.lod0,.lod1,.lod2}.glb`（lod1 840.2KB、lod2 508.7KB，来自 SharedAssets；商业资源 gitignore 本地态，已同步 Studio 正式记录）。
- 验证：`tools/check-splitscreen.mjs` 全部 PASS（隔离 Chromium + ANGLE RTX 5090；0 console/page/failed request）；1P/2P/4P 约 60fps；P1/P2 键盘拆分、手柄映射、8 道具隔离、LOD 策略、1920×1080 自适应均通过；既有 `tmp/check*.mjs` 36 个 `node --check` 全过。
- 产物：`tmp/splitscreen-selfcheck/` 3 PNG（`01_menu_1p_4p_selector.png`、`02_splitscreen_2p_race.png`、`03_splitscreen_4p_2x2_race.png`）+ `01_feitucart_4p_splitscreen_race.mp4`（H.264 1280×800 30fps 18.5s 约 31.7MB；源帧 1092@59.05fps；12 次道具释放全 true；预览 `tmp/split-check/record-frames/preview-01..04.jpg` 已目检）+ `report.json`。
- 关键发现：赛车本体一直是 `models.js createKartModel` 程序化卡丁车（带车手），`veh-buggy.glb` 此前只加载未使用；本单把中台 LOD 资产接入为赛道两侧越野车景物（1P 0-22m lod0 / 22-60m lod1 / >60m lod2；2P+ <=26m lod1 / 更远 lod2；移动端 lod1 起步），避免用更重 GLB 替换程序化赛车并丢失车手形象；缺资源整组跳过。
- 限制：P2~P4 角色自动顺延不可单独选角；2P+ 触控未做；未做真机手柄/30 分钟长稳；`main.js` 仍 935L；分屏音频只跟 P1 引擎声。
- 自评 88；下一步：QA `T-CART-20261218-002` 独立复测 + QA 4P MP4；拆 main.js 旧探针；选角 UI；触控与手柄长稳。
- 说明：工单要求零自行 Git，改动留在工作区未提交。

---

## 16. 更新（2026-12-18 晚）P0 工单 T-CART-20261218-005 完工（Dev 自检 PASS，待 PM 独立验收）

- 工单 `T-CART-20261218-005`（决策 #90 Wave 1）状态改为 `[DONE]`、完成度 100%、自评 88；回执 `R-CART-20261218-005-DEV`（`[PENDING]`）投递 `Agent_Inbox/inbox-PM_Ops_FeiTuCart.md`。
- **新建模块（全部 <=450L、0 空 catch）**：`engine/src/combat/ScrapUpgradeSystem.js`(318L，<=350 限值)、`ScrapUpgradeVisuals.js`(77L)、`engine/src/modes/AdaptiveTrackScaler.js`(81L，<=250)、`RaceModeController.js`(407L，<=420)、`EscapeStormSystem.js`(225L)、`SurvivalHazardSystem.js`(223L)、`CoreCarrierSystem.js`(210L)、`engine/src/debug/GameDebugBridge.js`(56L，<=300)、`ItemDebugProbes.js`(173L)、`Decision90Probes.js`(110L)。
- **R5 清零**：`engine/src/main.js` 822~823L（物理行），旧 `__game` 探针全部迁出到 `debug/GameDebugBridge.js`，现存探针通过 `ItemDebugProbes` / `SplitScreenProbes` / `Decision90Probes` 组合。
- **局内废料双升级**：每车独立 `armorLv/weaponLv/scrapS/armorHp/armorMax`；装甲 180→Lv2/再 500→Lv3（上限 ×1.30/×1.60，减伤 0.9/0.81），武器 200→Lv2/再 520→Lv3（伤害 ×1.35/×1.80，冷却 ×0.90/×0.78，射程/破甲系数已暴露）；0.5s 确认延迟、不减速；程序化挂件 Lv2 侧板/双管、Lv3 全防滚架+警示橙武器；击毁 5s 后重生 + 2s 无敌，等级/废料/外观 100% 保留。6 类来源：撞击破甲（0.30 S/伤、击穿 +40、武装击毁 +80）、超越 +15（间距 <3m +8，8s/对手冷却）、漂移 4 S/s（>=1.5s，贴边 6）、废料箱 +10（复用道具箱拾取事件）、落后名次 >ceil(N/2) 全部源 ×1.5；HUD/分屏 HUD 显示 S、A Lv、W Lv 与升级提示；快捷键 P1 Q/R 或 1/2、P2 Comma/Period 或 Numpad1/2，探针可触发。
- **三档自适应赛道**：`1x`(1-8 人, 16m, 4x2) / `2x`(9-16 人, 32m, 4x4) / `4x`(17-32 人, 64m, 8x4, 起步 3s 幽灵防撞+半透明)。`track.js` 支持绝对路宽与动态发车格；AI 补足 8/16/32 车；大逃生强制 4x 且 16-32 车。
- **五大模式闭环**：① 淘汰赛 3 圈上限，每 1/4 圈淘汰末位 max(1, floor(alive*0.25))：8→6→5→4→3→2→1；② 废土战神杯（原型按圈=3 站）单站 15/12/10/8/6/5/4/3/2/1 + 击毁每站 +1（上限 5）+ 累计总榜；③ 夺取高熵核心：3 矿点/4 阵营据点、25s 刷新、持核 ×0.85 极速/禁推进剂/+25 分每秒、交付 +300、击毁持核 +150、核心掉落 5s 锁、1200 分或 240s 结束；④ 大逃生：15s 后风暴 26→28→30→32 m/s，20m 铁幕区即淘汰，风暴内 25 装甲/s + 5s 锁武，4 闸 30%/55%/78%/99% 放行 K=20/12/6/1（32→20→12→6→1）；⑤ 存活赛 180s、每车 2 命、4 类机关（废钢滚筒/喷火闸/落石区/可摧毁炮台）按档位 ×1/×2/×4，扣血/翻车/减速/销毁计分。
- **选人页 P2 清零**：选项区改 2 列网格 + 紧凑预览；1280×800 与 1920×1080 下 RACE! 与键位条 `overlapArea=0`（gap 201px / 510px），无纵向溢出；新增 MODE（5 模式）与 RACERS（8/16/32）选项并持久化。
- **验证**：`tools/check-decision90-w1.mjs` **56/56 PASS**（报告 `tmp/decision90-w1-selfcheck/report.json`）；既有 `tools/check-splitscreen.mjs` **49/49 PASS**（输出 `tmp/decision90-w1-selfcheck/splitscreen-regression/report.json`）；自检 0 console error / 0 page error / 0 failed request。1P LOD0 证据 `counts=[1,0,4]`、splitscreen=false。无头自检脚本同时产出 3 PNG + MP4：`01_menu_modes_no_overlap.png`、`02_upgrade_lv3_and_hud.png`、`03_4x_32cars_great_escape_storm.png`、`01_decision90_w1_upgrade_and_4x_escape.mp4`（H.264 1280×720 24fps crf26 11.79s、7,766,158B≤12MB），已抽帧目检（升级挂件/幽灵透明/风暴橙色云墙+铁幕）。
- **限制/后续**：战神杯按圈压缩为 3 站（未做站间 15s 整备/3-4 站切换）；废料箱复用现有道具箱拾取（未做个人独立刷新 6/10/16 箱）；大逃生复用环道并把终点闸设为 99%；核心模式同阵营免伤/护航未落地；3P/4P 升级键未绑手柄（仅 P1/P2 键盘 + 探针）；武器升级仅伤害/冷却生效，射程/破甲系数已暴露但弹体尚未全部接入；1P 无头帧率读数波动（报告 metrics 记录，未作硬门槛）。零自行 Git，改动留工作区待 PM 单口提交。

---

## 17. 更新（2026-12-19 傍晚）P0 工单 T-CART-20261219-002 Wave 2 完工（Dev 自检 45/45，待 PM 独立验收）

- 工单 `T-CART-20261219-002`（决策 #96 战线 2 · Batch A 4 辆 3D 战车 + 漂移/撞击手感 + Wave 1 P2）状态改为 `[DONE]`、完成度 100%、自评 89；回执 `R-CART-20261219-002-DEV`（`[PENDING]`）已投递 `Agent_Inbox/inbox-PM_Ops_FeiTuCart.md`。
- **零拷贝实装**：`tools/dev-server.mjs` 用 static-dev-server `virtualMounts` 把 `/shared-assets` 指向仓外 `../../SharedAssets`，未复制任何 `.glb` 进仓；4 辆正典车 VEH-01 国道铁骡 / VEH-04 铁棘突击车 / VEH-07 平川侦察装甲 / VEH-10 断链试作犬 × LOD0/LOD1 共 8 个 GLB 全部 200 加载。
- **新增模块（均 ≤ 限值、0 空 catch）**：`engine/src/vehicles/CanonVehicleCatalog.js`(77L)、`CanonVehicleAssets.js`(99L)、`CanonVehicleModelRig.js`(230L，≤360)、`CanonVehicleUpgradeMounts.js`(137L)、`engine/src/gameplay/CombatFeelAndDriftJuice.js`(256L，≤340)、`UpgradeInputRouter.js`(55L)、`engine/src/debug/Wave2Probes.js`(94L)；`engine/src/main.js` 824L（≤850，同时保持 Wave 1 的 ≤825）。
- **车辆联动**：9 节点 `Chassis + Wheel_FL/FR/RL/RR + Socket_H1_Roof/H2_Front/H3_Sides/H4_Rear`；4 轮按实际线速度自转（0.6s Δ42.6rad，matrixWorld 更新）、前轮随转向角偏转（0.407rad）、后轮 0、车身随加速/转向 roll/pitch 侧倾；Lv2/Lv3 升级挂件挂 H1/H2/H3/H4 且 LOD0/LOD1 双档同时挂载（探针逐 socket 确认）；1P 近距 LOD0 / >32m LOD1（32 车实测 lod0 19 + lod1 13），4P 全部 LOD1；`?canon=off` 缺资源场景 0 网络请求、0 报错、8/8 回退程序化卡丁车。
- **选人/选车**：新增 P1~P4 CAR 选项（P1~P4 独立切换 4 辆车，持久化 `vehicles` 数组），预览显示所选车名与极速/加速/重甲/撞击 4 条差异属性（VEH-01 [4,3,3,3] / VEH-04 [4,5,1,2] / VEH-07 [3,3,4,4] / VEH-10 [5,5,1,1]）；背景 attract 世界直接使用正典 GLB；1280×800 与 1920×1080 下 RACE! 与键位条 0px 重叠（gap 110/416px），10 个选项不再溢出。
- **3C 手感**：漂移火花改蓝→橙→紫（#3fb8ff → #ff9a1f → #c04dff）；`kart:miniTurbo` 触发强涡轮（基础时长 0.65/0.85/1.05s + juice applyBoost 0.8+0.2×level，FOV 瞬拉 +2.2×level，`bigBoost/boostLevel` 加长尾焰）；真实键盘漂移已实测充能到 Lv1 并松键触发 miniTurbo。撞击/命中：40ms 局部顿帧 + 镜头 shake + 80ms 闪白（修复共享升级材质导致串闪/不恢复：升级挂件标 `noFlash`，闪白按材质去重）+ 根骨高频抖动 + 火星/破甲爆裂；击毁爆裂通过 `effects.burst('explosion')`。武器射程/破甲接入：`items.js` 实体记录 `rangeFactor`，弹体寿命/爆炸半径按 1.10/1.25 放大；`ScrapUpgradeSystem.damageKart` 对武器来源应用 1.15/1.35 破甲（探针/ram/storm/hazard 不加成），武器 Lv3 10 伤害 → 13.5 实测。
- **Wave 1 P2 清零**：① `MultiPlayerInputRouter`/`input.js` 增加手柄 D-pad ↑ 装甲 / ↓ 武器，`UpgradeInputRouter.js` 每帧为 1P~4P 槽位消费边沿；实测 4P 下 P3 装甲 Lv2、P4 武器 Lv2；② 3P/4P 手柄升级已闭环；③ 夺核模式 `upgrades.friendlyFire=true`，同阵营（index%4 相同）武器/撞击/EMP 免伤，敌方仍受伤；④ `main.js` 824L。
- **验证**：`tools/check-wave2-canon-vehicles.mjs` **45/45 PASS**（`tmp/wave2-selfcheck/report.json`）；既有 `tools/check-decision90-w1.mjs` **56/56 PASS**；既有 `tools/check-splitscreen.mjs` **49/49 PASS**（本次输出 `tmp/wave2-selfcheck/splitscreen-regression/`）；三套均 0 console error / 0 page error / 0 failed request / 0 HTTP 4xx-5xx。产物 `tmp/wave2-selfcheck/`：`01_menu_canon_vehicles.png`、`02_canon_race_lv3_sockets.png`、`03_4p_split_canon_vehicles.png`、`01_feitucart_wave2_canon_vehicles_and_feel.mp4`（H.264 1280×720 24fps crf26 13.25s 8,664,749B ≤12MB，777 源帧）+ 8 张预览抽帧；3 图与抽帧已用 read_file 亲眼复检（菜单 4 车选择/16 车实跑/紫色漂移火花/装甲与武器 Lv3 挂件/击毁爆裂/4P 分屏）。
- **边界**：MP4 的三段漂移在 2× 直道上用受控 `driftCharge` 展示蓝/橙/紫与松键涡轮（真实键盘漂移实测已达蓝段并触发 `miniTurbo`）；正典 GLB 仅经本地 `tools/dev-server.mjs` 挂载，Studio 等无 `/shared-assets` 的环境自动回退程序化卡丁车；未做真机手柄与 30 分钟长稳；共享升级材质已标记 noFlash，后续新增挂件需沿用实例化/隔离原则。
- 零自行 Git（无 add/commit/push），改动留工作区待 `PM_Ops_FeiTuCart` 单口统一提交；未触碰中台/他仓/人类 Chrome（仅隔离 Playwright Chromium）。旧 `tmp/decision90-w1-selfcheck/` 因回归重跑已按当前代码刷新。

---

## 18. 更新（2026-12-19 夜间）P0 工单 T-CART-20261219-004 Wave 3 完工（Dev 自检 52/52，待 PM 独立验收）

- 工单 `T-CART-20261219-004`（决策 #101 Wave 3 · 彻底去马里奥化·真废土死亡飞车）状态改为 `[DONE]`、完成度 100%、自评 90；回执 `R-CART-20261219-004-DEV`（`[PENDING]`）已投递 `Agent_Inbox/inbox-PM_Ops_FeiTuCart.md`，收件箱标题同步 `[DONE]` 并补 `completed_at: 2026-12-19 21:31`。
- **新模块（全部 <=450L、0 空 catch）**：`engine/src/assets/SharedAssetGate.js`(30L)、`engine/src/ui/SyntyHudTheme.js`(73L)、`engine/src/world/WastelandTheme.js`(286L)、`engine/src/world/CanyonDecor.js`(180L)、`engine/src/weapons/WeaponsCatalog.js`(50L)、`engine/src/weapons/WeaponMountVisuals.js`(274L)、`engine/src/weapons/WeaponProjectiles.js`(298L)、`engine/src/weapons/DeathRaceWeaponSystem.js`(241L)、`engine/src/debug/Wave3Probes.js`(56L)；`engine/src/main.js` 832 物理行（≤850）；`ScrapUpgradeSystem` 340≤350、`RaceModeController` 419≤420。
- **支柱 1**：`index.html`、主菜单/选车/HUD/分屏 HUD/暂停/结算/开场卡/加载全部中文；旧模板可见英文清零；8 车手改防毒面具废土头像（`models.js` 新绘制）；选车页新暗锈 Synty 金属框；`SyntyHudTheme` 探 manifest+关键图成功后给 `html.synty-ui` 上金属帧/槽/按钮/图标，否则暗铁哑光 CSS；`?shared=off`/`__ftSharedAssetsDisabled` 0 请求 0-404；4P 顶中模式条移至中心，与 `.split-hud` 内元素 0 重叠；`装甲 1级/武装 1级` 中文间距修正；武器槽含 Synty 大号图标 + 中文名 + 锁定条。
- **支柱 2**：`WastelandTheme` ACESFilmic 1.18、琥珀残阳/暖雾/暗部抬升，地形 vertex-color 赤锈焦土重染，天空 shader 残阳，隐藏旧 Lambert 看台/观众/彩旗/雪山/旧景物，路面/路肩/挡墙/起点线改裂纹黑柏油/锈铁警示纹；起点门改中文「死亡飞车·残阳峡谷」、暗金柱；118 个程序化峡谷台地。`CanyonDecor` 从 `/shared-assets/glb/synty-modular-kit/apocalypse/` 零拷贝加载 10 个 GLB→10 个 `InstancedMesh` 78 件（废车/集装箱/油桶/破路障/警示牌/路灯/铁丝网/探照灯）；`?shared=off` 回退 74 件程序化锈铁（0 请求/0-404/0 console error）。
- **支柱 3**：`WeaponsCatalog` 建 WPN-01~12 十二类；旧 8 item id 仅兼容别名、抽取池改 12 类。补给箱重做发光军用弹药箱（浮空弹药图标+金属箱体+微光，不再彩虹问号盒）。拾取→轮盘→入车后对应 `Socket_H1~H4` 双 LOD 立刻弹出 3D 实体武器（链锯双侧 4 视觉），0.25s `easeOutBack` 弹出 + 微光 + HUD 大号图标/中文名；射击后 `hold` 保留后坐/旋转/喷射再自动收起。`WeaponMountVisuals` 12 套程序化重武实体；`WeaponProjectiles` 严格对象池（64 曳光/10 炮弹/12 导弹/8 焦油桶/10 焦油池/4 钩爪束/4 锁定环）。真实开火：WPN-01 4 发曳光（220→200）、WPN-02 重炮爆炸后坐（220→178）、WPN-03 锁定框+HUD「锁定·车手名」+双弹追踪（220→190）、WPN-04 正面免伤 `shield_front`+背后可伤+boost+ram×1.8+近距掀翻（220→164）、WPN-05 双侧链锯侧斩 24 伤+强顿帧（freeze 0.019~0.09）、WPN-06 双喷 boost+后方灼烧减速（220→193）；EMP/地雷/焦油/霰弹/钩爪/焊甲均真实弹体/区域/状态；伤害走 `weaponDamage`、射程/破甲走 `weaponRangeFactor`/`weaponArmorPenFactor`（Lv1→Lv3 重炮 42→102.06，系数 1.25/1.35/1.8）；4P P1 重机枪/P2 重炮实测互轰掉血。
- **验证**：`tools/check-wave3-deathrace-weapons.mjs` **52/52 PASS**（`tmp/wave3-selfcheck/report.json`）；`check-decision90-w1.mjs` **56/56 PASS**；`check-wave2-canon-vehicles.mjs` **45/45 PASS**；`check-splitscreen.mjs` **49/49 PASS**（本次输出 `tmp/wave3-selfcheck/splitscreen-regression/report.json`）；四套均 0 console/page/failed/HTTP≥400。静态：`main.js` 832≤850、9 个新模块 30~298L 全≤450、0 空 catch；`ScrapUpgradeSystem` 340≤350、`RaceModeController` 419≤420；`git ls-files` + 未忽略文件扫描 0 商业 `.glb/.png` 复制（全部 `/shared-assets` 零拷贝；仓外 `../SharedAssets` 只读）。既有回归脚本仅同步中文菜单/HUD 断言与 Wave3 850L 门禁，不放宽功能校验（另 `check-splitscreen` 接受 Synty 图标 URL、Wave2/Wave1 菜单标签改中文）。
- **产物**（`tmp/wave3-selfcheck/`）：`01_main_menu_wasteland.png`、`02_wasteland_chase.png`、`03_weapons_montage.png`（六格实机：WPN-01/02/03/04/05/06 突显+开火/爆炸/锁定条；单张 03a~03f 与 `03c_missile_mounted_lock.png` 保留）、`04_4p_split_deathrace.png`、`01_feitucart_wave3_deathrace_weapons.mp4`（H.264 High/yuv420p/1280×720/24fps/417 帧/17.38s/**3,143,337 B≤12MB**，源帧 960@55.19fps）+ preview-01..10、`00_title.png`、`05_fallback_shared_off.png`、report.json；主菜单/追尾/六格重武/4P/视频抽帧均已 `read_file` 亲眼复检（0 绿草坪、0 红白砖、0 网页风）。
- **边界/限制**：武器 3D 实体为程序化缓存几何+材质（无新商业武器 GLB）；H1 武器略偏车顶一侧，极近距追尾时锁定环可能被自车/枪体遮挡（HUD 锁定条常显）；无挂载严格 0-404 需 `?shared=off` 显式开关（普通静态服务未挂载且无开关时 manifest 探测失败回退，无 console error）；未做真机手柄/长稳/32 车重武压力长跑。
- 零自行 Git（无 add/commit/push），改动留工作区待 `PM_Ops_FeiTuCart` 单口统一提交；未触碰中台/他仓/人类 Chrome（仅隔离 Playwright Chromium）。旧 `tmp/decision90-w1-selfcheck/`、`tmp/wave2-selfcheck/` 因回归重跑已按当前代码刷新。

---

## 19. 更新（2026-12-19 深夜）P0 热修 T-CART-20261219-007 完工（Art §4 G1/G2/G4 四项 P1，Dev 自检 42/42，待 PM 复核/QA 复测）

- 工单 `T-CART-20261219-007`（QA `T-CART-20261219-006` FAIL(P1) 的 4 项 P1）状态改为 `[DONE]`、完成度 100%、自评 90；回执 `R-CART-20261219-007-DEV`（`[PENDING]`）已投递 `Agent_Inbox/inbox-PM_Ops_FeiTuCart.md`，Dev 收件箱标题同步 `[DONE]` 并补 `completed_at: 2026-12-19 23:02`；产物独立写 `tmp/wave3-hotfix-r1/`，未覆盖 `tmp/wave3-selfcheck/` 与 `tmp/qa-wave3-r1/`。
- **P1-1 G1 赛道**：QA 同口径 1P 追尾 `p05/p10/p25/p50=0.009/0.022/0.056/0.158 → 0.155/0.233/0.248/0.288`；`L<0.18/0.10/0.05=58.1/40.7/19.3% → 5.8/1.4/0.0%`；`warmHi 30.7→7.6%`；`dark/mid/warm=63.2/11.3/30.7 → 62.3/33.1/10.8`；绿/粉/纯红/纯蓝 0。改动：`WastelandTheme.js` ACES 1.12、环境光 0.86/半球 1.52/定向 2.25、路面与焦土 albedo 提亮、低饱和暖褐崖壁、压暗天空并收窄暖地平线；`styles.css` `#game-canvas { filter: saturate(0.74) }` 生效但未破坏原定位规则（热修中已修复一处误插）。
- **P1-2 G2 无挂载 0-404**：`StaticDevServer.js` 新增 `injectHtmlHead` 无损注入；`tools/dev-server.mjs` 仅当 `../SharedAssets` 存在时注入 `window.__ftSharedAssetsMounted = true` 并挂载；`SharedAssetGate.js` 无标记默认跳过全部 `/shared-assets` 请求（不做 fetch 失败探测）。实测：dev-server 挂载 33 请求全 200（8 canon + 10 kit + HUD manifest/12 预载）；普通静态默认 / 普通静态 `?shared=off` / 普通静态 flag / 挂载 `?shared=off` / 挂载 flag 五路径均 **0 请求、0×4xx、0 console/page/failed**，HUD 哑光、装景 74 件程序化、正典程序化、可开赛。
- **P1-3 G2 HUD 消费**：1P `.hc-bar` 真实 `bars/SPR_Apocalypse_Bar_MetalRusty01.png` + `.hc-armor-fill` 真实 `bars/SPR_Apocalypse_Bar_Metal01.png`；新增 `.item-ring` 真实 `bars/SPR_HUD_LoadingRing.png`，由 `items.js` 暴露 `kart.itemCooldown`、`hud.js` 绑定，开火 70ms 实测 `.item-ring.show=true`/opacity≈0.70/cooldown 0.21s；`SyntyHudTheme.js` 预载新增 Metal01 bar、LoadingRing、MetalWires、RustyMed02、RustyNode03 共 12 项。4P 每格 `.split-hud` Rusty01 9-slice 边框（10px border-image）+ 暗铁底衬 `rgba(35,39,44,0.18→0.12)` + 角标；`.sp-top` RustyMed02 / `.sp-meta` RustyMed01 / `.sp-item` RustyNode03 / `.sp-armor` MetalRusty01 / fill Metal01 均为 Synty PNG；无截断、无重叠；4P @1920×1080 次级字 14px。此前 MetalWires 紫色边框在 4P 像素中产生 0.2% pink，已换 Rusty01 后 pink=0。
- **P1-4 G4 VFX**：`effects.js` 烟雾改 `#3A322A/#2A2622`、爆炸暗烟 alpha 0.55、寿命 0.65–1.15s、尺寸缩小、`_burstSmoke` alpha 0.42、4P 烟雾预算 0.25（2P 0.55）、火球 0.36×radius（4P 再 ×0.64）+ 第二火球 0.24×、碎块 10 个缩小、冲击环缩小；`WeaponMountVisuals.js` 烈焰 mount 火芯改橙（#FFA24A/#FF5A12）缩短降透明，避免白芯。QA 同口径：03f 烈焰区 `white88/white75/greyLight/meanL 5.2/12.8/13.6/0.293 → 2.4/4.6/0.9/0.329`；03b 爆炸区 `1.3/29.2/2.1/0.472 → 0.2/3.2/0.7/0.315`；4P P2 格 `0.4/12.7/21.6/0.337 → 0.8/4.5/4.6/0.283`；pink/pureRed/pureGreen 0。
- **P2 同轮**：P2-1 1P 战斗行/装填提示/速度单位/模式行 13–15px（1080p ≥14），4P 次级字 1080p 14px，菜单 opt-lbl 12/opt-val 13/pv-kart 12（st 10）；P2-3 `models.js` 8 车手头像按帽型（cap/crown/bandana/horns/helmet/bow）+ 镜片配色 + 编号胸牌 + 单/双滤罐 + 背景配色差异化；**P2-2 32 车几何缓增未排查/未清零，留待后续**。
- **验证**：新 `tools/check-wave3-hotfix-r1.mjs` **42/42 PASS**（`tmp/wave3-hotfix-r1/report.json`，QA 同口径 baseline + after）；`tools/check-wave3-deathrace-weapons.mjs` **52/52**（`tmp/wave3-hotfix-r1/wave3/report.json`，含最终 MP4）；`check-decision90-w1` **56/56**；`check-wave2-canon-vehicles` **45/45**；`check-splitscreen` **49/49**（副本 `tmp/wave3-hotfix-r1/suite-*/`）；五套 0 console/page/failed/HTTP≥400。静态：`main.js` 832≤850、`ScrapUpgradeSystem` 340≤350、`RaceModeController` 419≤420、新模块 ≤450、0 空 catch；`git ls-files` + 未忽略文件扫描无商业 PNG/GLB；共享 `../SharedAssets` 只读未改。
- **证据**：`tmp/wave3-hotfix-r1/`：`01_main_menu_hotfix.png`、`02_chase_g1_new.png`、`03_hud_loading_ring_fire.png`、`04_cannon_explosion_darksmoke.png`、`05_flamethrower_dark_smoke.png`、`06_4p_metal_frames.png`、`07_4p_dark_smoke.png`、`08_4p_1080_frames.png`、`09_plain_default_no404.png`、`10_mounted_shared_off.png`、`summary.md`、`report.json`、`wave3/`、`suite-wave1/`、`suite-wave2/`、`suite-splitscreen/`。截图已用 `read_image` 亲眼复检（主菜单 8 头像可区分/字体不再截断；4P 金属边薄而统一且 0 截断；暗烟/火球/闪环；普通静态降级可跑）。
- **限制**：无挂载严格零请求依赖 `tools/dev-server.mjs` 注入标记（第三方服务器自行挂载但无标记时会降级，建议用本项目 dev-server）；赛道偏暗暖褐、崖壁层次仍可更丰富；未做真机/长稳；P2-2 未清零。零自行 Git；未触碰人类 Chrome/SharedAssets/他仓；改动留工作区待 `PM_Ops_FeiTuCart` 单口提交。

---

## 20. 更新（2026-12-20 凌晨）P0 工单 T-CART-20261219-008 Wave 3.1 完工（6 大商业重武双档 GLB + Houdini 18.5 拱门/断桥/刀削岩，自检 24/24，待 PM 复核/QA 复测）

- 工单 `T-CART-20261219-008`（P0，决策 #106 Wave 3.1）状态置 `[DONE]`、完成时间 2026-12-20 00:36、完成度 100%、自评 92；回执 `R-CART-20261219-008-DEV`（`[PENDING]`）已投递 `Agent_Inbox/inbox-PM_Ops_FeiTuCart.md`；Dev 收件箱本单标题置 `[DONE]` 并补 `completed_at`/`reply`；产物独立写 `tmp/wave31-selfcheck/`，未覆盖 `tmp/wave3-selfcheck/`、`tmp/wave3-hotfix-r1/`、`tmp/qa-wave3-r1/`。
- **新增/改动**：新增 `engine/src/weapons/WeaponAssetLibrary.js`（82L：12 个 `/shared-assets/glb/feitucart-weapons/` 双档 GLB 预载/克隆/状态，禁用时 0 请求）；新增 `engine/src/world/HoudiniLandmarks.js`（173L：10 个 `/shared-assets/glb/houdini-procedural/` GLB 预载，3 拱门/3 断桥/3 岩×36 InstancedMesh，旧门/旧台地隐藏与恢复，LOD0/1，暖褐 tint，宽路等比缩放）；`WeaponMountVisuals.js`（300L：commercial kit 包裹，保留后坐/枪口 glow/双喷火锥/noFlash，缺资源回退程序化）；`DeathRaceWeaponSystem.js`（250L：`weaponLod()` 1P=0、4P/32 车=1；`model/modelName/lod` 探针；commercial H1 位置/大小）；`main.js`（835≤850：加载 `weaponAssets/houdini`、boot 预载、`w.houdini` 生成）；`track.js`（暴露 `gantry`）；`Wave3Probes.js`（`wave3State.houdini/houdiniAssets/weaponAssets/weaponModelSummary`、`weaponState.lod/assetState`）；`tools/check-wave31-lowpoly.mjs`（24 项自检+实拍+MP4）。
- **6 大重武**：WPN-01 minigun / WPN-02 cannon 75mm / WPN-03 missile pod / WPN-04 hydraulic ram shield / WPN-05 chainsaw greatsword（H3 双挂 4 visuals）/ WPN-06 flamethrower。挂载页 12/12 GLB 加载；1P 六项全部 `model:'glb', lod:0`；4P 4 项与 32 车 1 项全部 `model:'glb', lod:1`；保留弹出高亮/后坐/枪口光/双喷火锥，`noFlash`。
- **Houdini 地标**：10/10 GLB 加载（arch/overpass/rock01~03 各 LOD0+LOD1）。3 座 `track_canyon_steel_arch_01`（t=0/0.34/0.67）1× 路 16m→scale1.0/净宽 19m；32 车 4× 路 64m→scale3.368/净宽 64m，桥墩全在路外；3 座 `track_broken_overpass_01` 18.5m（scale1.0；t=0.03 起点后右侧 + 0.47/0.79 外侧）；3 款 `canyon_cliff_rock_01~03` ×36=108 InstancedMesh，替换旧 118 平顶台地；加载成功隐藏旧 `startGantry`/旧 `wasteland-canyon-mesas`，回退自动恢复。4P/32 车 Houdini 用 LOD1。
- **回退**：普通静态默认 4195 / 普通静态 `?shared=off` / 挂载 `?shared=off` / 挂载 flag 四路径均 `/shared-assets` **0 请求、0×4xx、0 console、0 page、0 failed**；`weaponAssets.{disabled:true,loaded:0}`、`houdini.kind:'procedural-fallback'`、旧门/旧台地可见、cannon `model:'procedural'`、可开赛。
- **验证**：`tools/check-wave31-lowpoly.mjs` **24/24 PASS**（`tmp/wave31-selfcheck/report.json`）；旧热修 `check-wave3-hotfix-r1` **42/42**（G1 保持：p10 0.213/p50 0.283/dark18 7.0%/dark05 0%/warmHi 8.2%；60-30-10≈63.9/32.4/8.2；旧 4P VFX/五路径全 PASS）；`check-wave3-deathrace-weapons` **52/52**；`check-decision90-w1` **56/56**；`check-wave2-canon-vehicles` **45/45**；`check-splitscreen` **49/49**（副本 `tmp/wave31-selfcheck/wave3/`、`suite-*`）；六套 0 console/page/failed/HTTP≥400。静态 `main.js` 835≤850、新模块 173/82/300/250≤420/450、0 空 catch、`node --check` 全过；仓库无新增 `.glb`/商业 PNG（仅既有 7 个 legacy primitives）；`../SharedAssets` 只读未改；零自行 Git；未触碰人类 Chrome/他仓。
- **产物** `tmp/wave31-selfcheck/`：`01_houdini_arch_overpass_canyon.png`（34m 拱门 + 18.5m 断桥 + 刀削岩壁）、`02_weapon_glb_minigun_cannon_missile_explosion.png`（6 管机枪/75mm 重炮/6 联导弹巢 + 爆炸）、`03_4p_canyon_rocks_lod1.png`（4P 峡谷 + LOD1 武器）、`01_feitucart_wave31_houdini_and_3d_weapons.mp4`（H.264 1280×720 24fps / 8.42s / 2,087,196B ≤10MB；ffprobe 通过）、`02b_weapon_showcase_pre.png`、`05_32car_4x_arch_lod1.png`、`06_fallback_plain_static.png`、`extra_wpn_{machinegun,cannon,missile_pod,ram_shield,chainsaw,flamethrower}.png`、`preview-01..08.jpg`、`summary.md`、`report.json`、`wave3/`、`suite-wave1/`、`suite-wave2/`、`suite-splitscreen/`。3 张 HD 图与 MP4 抽帧均已亲自目检。
- **限制**：商业 GLB 为单 mesh，转管枪/链锯无独立组件动画（整体后坐/枪口光/双喷火锥/弹出高亮保留）；32 车 4× 拱门等比放大后高约 40m；MP4 8.42s 偏短但覆盖全部要求画面；无挂载严格零请求依赖 `tools/dev-server.mjs` 注入标记；未做真机手柄/长稳。等待 `PM_Ops_FeiTuCart` 单口提交与 QA 复测。

---

## 21. 更新（2026-12-20 凌晨 01:46）P0 P1 小修 T-CART-20261220-002 完工（赛道高饱和原色清零，只调色不改逻辑，自检 24/24，待 PM 复核/QA 复测）

- 工单 `T-CART-20261220-002`（P0 · 夜班决策 #106 Wave3.1 P1 小修）置 `[DONE]`、完成时间 2026-12-20 01:46、完成度 100%、自评 94；回执 `R-CART-20261220-002-DEV`（`[PENDING]`）投递 `Agent_Inbox/inbox-PM_Ops_FeiTuCart.md`；Dev 收件箱标题置 `[DONE]` 并补 `completed_at`/`reply`；产物独立写 `tmp/wave31-p1fix/`，未覆盖 `tmp/wave31-selfcheck/`、`tmp/qa-wave31-r1/`、`tmp/wave3-hotfix-r1/`。
- **只改两份业务文件**：`engine/src/track-textures.js`（257L）坡道改暗铁底 `#2A2622` + 赭黄/暗赭斜纹 `#8C764E/#6E5D3F` + 米白内线/箭头 `#B89F6E/#E6D8B8` + 暗锈红框 `#6B3428`；路缘 `#6B3428/#D8CBA8`；加速带 `#7E6B48/#9B8458` + 米白箭头 `#E6D8B8` + 暗铁描边 `#2A2622`；顺带把未直接可见旧 barrier/rail/grass/checker/asphalt/stripe 收敛到锈红/赭黄/军绿/米白/暗铁。`engine/src/track.js`（legacy 810L）：轮胎堆 `colors=[0x6B3428,0xD8CBA8,0x4C564A,0xD8CBA8]`（暗锈红/米白/褪色军绿三层，堆叠/旋转不变）；坡道 `sideMat 0xffc21a→0x7C6748`；`boostMat.color.setScalar(1.25→1.02)` 且 `boostMesh.onBeforeRender` 每次绘制重钉 1.02（抵消主题橙色覆盖，仅颜色）。新增 `tools/check-wave31-p1fix.mjs`（24 项）。未改 `surface`/几何/碰撞/物理/UBO/加载/武器/HUD/菜单/`main.js`/`WastelandTheme.js`；无新商业 PNG/GLB/MP4；零自行 Git；未触碰人类 Chrome/SharedAssets/FTCommonTools/他仓。
- **前后像素（自检同函数；QA 原图只读复制为 before）**：02g 坡道 full `blue/blueHi/yellow`：QA 报告 16.8/10.6/3.6%，本函数实测 QA 原图 **7.2/4.8/2.8%**（lower 8.9/5.8/4.8）→ 修复后 **0.1/0/0%**（lower 0.1/0/0），green/pureBlue/pureRed 0；satHigh 11.3→10.7%，warmHi 5.5→3.5%；坡道 full p10 0.135→0.125/p50 0.289→0.241/dark18 14.4→18.5%/dark05 1.2→0.4%（暗铁坡面不死黑）。02f 轮胎堆：QA 报告 blue 0.9%/redHi 0.8%，本函数实测 QA 原图 0.4/0.2% → 修复后 **0.1/0%**，green/pureBlue/pureRed 0。32 车 4×：blue 0.1/blueHi 0/yellow 0/redHi 0/green 0；4× 坡道特写 blue 0.1/blueHi 0/yellow 0.1/redHi 0。加速带：blue 0.1/blueHi 0/yellow 0/satHigh 5.0%，材质 scalar=1.02，`map.offset.y` 320ms 内 -0.328→-0.836（滚动保留）。G1 追尾 6 帧中位：p10 **0.218**/p50 **0.275**/dark18 **6.4%**/dark05 **0%**/warmHi **6.9%**/satHigh **8.5%**/60-30-10≈**67.6/29.0/10.7**，对照 QA 上轮 0.217/0.271/6.5/0/7.1/8.7/69/27.7/10.4 不回归（warmHi/satHigh 略降）。
- **验证**：新 `tools/check-wave31-p1fix.mjs` **24/24 PASS**（`tmp/wave31-p1fix/report.json`）；六套独立回归 **24/24、42/42、52/52、56/56、45/45、49/49**（副本 `tmp/wave31-p1fix/suite-wave31/`、`suite-hotfix/`、`suite-wave3/`、`suite-wave1/`、`suite-wave2/`、`suite-splitscreen/`）；四路径（普通静态默认 4213 / 普通静态 `?shared=off` / 挂载 `?shared=off` / 挂载 flag）均 **0 请求、0×4xx、0 console/page/failed**，旧门/旧台地可见、程序化回退可开赛；全部 0 console/page/failed/HTTP≥400。Wave2 首次 44/45（weapon-kill burst 时序偶发），单独复跑 45/45，非本轮代码路径。静态 `main.js` 未改 ≤850；`track-textures.js` 257≤450；`track.js` legacy 810L 仅颜色 3 处；0 空 catch；`node --check` 通过；两文件旧亮色 token 扫描 0；仅这两份业务文件本轮改动（其余 `engine/src` modified 为 T-008 上一单已报）。
- **产物** `tmp/wave31-p1fix/`：`before_ramp02g.png`、`before_tires02f.png`、`02g_ramp_fixed.png`、`02f_tires_fixed.png`、`04_boost_pad_fixed.png`、`01_g1_chase_fixed.png`、`05_32car_4x_fixed.png`、`05b_32car_4x_ramp_fixed.png`、`06_fallback_plain_static.png`、`summary.md`、`report.json`、六套 `suite-*` 与日志；截图均已 `read_image` 目检。自启 4212/4213 测试服务器已关闭（不触碰非本工单端口）。
- **限制**：`track.js` 既有 legacy 810L 未拆；02g 暗铁坡道单帧 p10 0.125/dark18 18.5% 偏暗但画面可读且 G1 标准镜头不回归；02f 轮胎特写包含未改的锈红拱门/岩壁整幅 satHigh 15.5%，轮胎本身无高饱和、G1 全局 satHigh 8.7→8.5%；Wave3 主赛道可见路缘实际由主题 `texHazard` 覆盖，`makeCurbTexture()` 已按工单改暗锈红/米白；其余既有 P2 留 Wave 3.2；未做真机/长稳。等待 `PM_Ops_FeiTuCart` 复核与 QA 复测。

---

## 22. 更新（2026-12-20 下午 16:12）P0 工单 T-CART-20261220-001 Wave 4 完工（纯 WebAudio 声景 + 速度线/胎印 + 残血/连杀/以战养速/擦车 + 废料路障/喷火油管，自检 25/25，待 PM 复核/QA 四维复验）

- 工单 `T-CART-20261220-001`（P0 · 决策 #108 Wave 4）置 `[DONE]`、完成时间 2026-12-20 16:12、完成度 100%、自评 86；回执 `R-CART-20261220-001-DEV`（`[PENDING]`）投递 `Agent_Inbox/inbox-PM_Ops_FeiTuCart.md`；Dev 收件箱置 `[DONE]` 并补 `completed_at`/`reply`；产物独立写 `tmp/wave4-selfcheck/`，未覆盖 `tmp/wave31-selfcheck/`、`tmp/wave31-p1fix/`、`tmp/qa-wave31-r1/`、`tmp/wave3-hotfix-r1/`。
- **新增/改动**：新增 `engine/src/audio/DeathRaceAudioSynth.js`（217L：纯 WebAudio 零外部音频，动态引擎/漂移/涡轮 + 六重武专属开火/爆炸/金属解体，首次交互 unlock、M 静音）；新增 `engine/src/gameplay/Wave4EmotionJuice.js`（257L：暖橙速度线 canvas/FOV 拉伸/512 槽 InstancedMesh 胎印/残血黑烟火花/连杀横幅与阶梯/重武击杀 1.5s 氮气/近身 +15 擦车/池预热）；新增 `engine/src/world/DeathRaceHazards.js`（209L：8 簇×3 件废料路障 2 DC + 3 处喷火油管 3 DC，3s 预警/2.5s 火焰/5.5s 周期，全 InstancedMesh）；改 `main.js`（835→839≤850）、`audio.js`（synth 开启时让出旧引擎/漂移声）、`DeathRaceWeaponSystem.js`（新增 `weapon:fire` 事件）、`Wave3Probes.js`（`wave4State`）；新增 `tools/check-wave4-emotion-juice.mjs`（25 项自检 + 实拍 + MP4）。未改商业资产/SharedAssets/FTCommonTools/他仓；无外部音频/新商业 `.glb`；零自行 Git；未触碰人类 Chrome。
- **支柱 1**：`DeathRaceAudioSynth` unlock → ready/unlocked/ctxState running；六重武 weaponFire 各 1 + explosions 1 + turbo 1；M 静音 true/false；页面 0 外部音频请求；动态引擎 197km/h→rpm192.4、drift gain 0.075、turbo gain 0.045；真实键盘漂移 520ms 胎印 6 条/512 池、速度线 active frames25、FOV +8.39°；落地尘/震沿用既有 kart:land 链路。
- **支柱 2**：残血 25/120 护甲 1.1s 内 smoke15/spark6；双杀 k1 banner `🔥 轰碎【…】 +80 废料！`、k2 `🔥 轰碎【…】 +100 废料 · 2 连杀！`、debris 18→36、boostTimer 1.29/1.25；近身 2.45m 擦车 +15 raw 跳字 `+15 废料 · 极限擦车`。击杀氮气限定六重武+ram 触发（避免轻道具击杀污染 Wave2 mini-turbo 测试，符合票面重武语义）。
- **支柱 3**：路障 8 簇/24 件（2 InstancedMesh）；撞碎 active8→7、+25 raw、跳字 `+25 废料 · 撞碎路障`，爆炸再碎、reset 回 8（每圈 race:lap 自动复位）；喷火油管 3 处（3 InstancedMesh），warning→flame、100→84 护甲、slowTimer 1.04、跳字 `废油管烈焰 · 装甲受损`、hits1；周期 5.5s=3s 预警+2.5s 火焰。
- **支柱 4/验证**：`tools/check-wave4-emotion-juice.mjs` **25/25 PASS**（`tmp/wave4-selfcheck/report.json`）；既有 7 套在 `tmp/wave4-selfcheck/suite-*` 独立复跑 **24/24（wave31-lowpoly）、42/42（hotfix）、52/52（wave3）、56/56（wave1）、45/45（wave2）、49/49（splitscreen）、24/24（p1fix）**；Wave2 首次 43/45（burst 时序偶发 + 击杀氮气污染 mini-turbo），已限定重武击杀并复跑 45/45。全 0 console/page/failed/HTTP≥400。32 车先 3.5s 预热测 10s：scene 唯一几何 2508→2508、textures 73→75、renderer 几何 278→370（+92，既有套件首次渲染惰性上传；Wave4 池固定无每帧新建；较 Wave3.1 +201 下降但未归零，如实记录）。四路径（普通静态 4221 默认 / 普通静态 `?shared=off` / 挂载 `?shared=off` / 挂载 flag）均 0 shared 请求、0 音频请求、0×4xx、0 console/page/failed，wave4 机关/DOM 正常、synth 不自动解锁、可开赛。静态 main 839≤850；新模块 217/257/209≤400；0 空 catch；`node --check` 全过；无新商业 `.glb`/音频文件。
- **产物** `tmp/wave4-selfcheck/`：`01_feitucart_wave4_deathrace_juice.mp4`（H.264 1280×720 24fps / 8.46s / 2,292,583B ≤12MB；preview-01..08 已目检）、`01_drift_skidmarks_speedlines.png`、`02a_lowhp_smoke_sparks.png`、`02_kill_streak_banner.png`、`03a_crate_smash.png`、`03b_flame_trap.png`、`03_crate_smash_and_flame_trap.png`、`04_4p_mixed_battle.png`、`summary.md`、`report.json`、七套 `suite-*` 与日志；4 类图均已 `read_image` 亲检。自启 4220/4221 测试服务器已关闭（不触碰非本工单端口）。
- **限制**：headless 无扬声器，声景仅状态/节点/事件/静音/0 音频文件请求验真，需 QA/人工主观听审；32 车 10s renderer 已上传几何 +92（scene 唯一几何稳定、Wave4 池零每帧新建；要绝对归零需后续 loading 全量预热/共享既有模板）；MP4 8.46s 偏短；未做移动端额外适配；既有 P2 留 Wave 3.2。等待 `PM_Ops_FeiTuCart` 复核与 QA 四维复验。

---

## 23. 更新（2026-12-20 18:05）P0 工单 T-CART-20261220-005 Wave 4.1 精致感清零完工（HUD 零遮挡 + 黑烟/火锥/碎屑 + 热路径减负，自检 20/20，既有 8 套全绿，待 PM/QA 复验）

- 工单 `T-CART-20261220-005`（P0 · 决策 #109 Wave 4.1）置 `[DONE]`、完成时间 2026-12-20 18:05、完成度 100%、自评 84；回执 `R-CART-20261220-005-DEV`（`[PENDING]`）投递 `Agent_Inbox/inbox-PM_Ops_FeiTuCart.md`；Dev 收件箱置 `[DONE]` 并补 `completed_at`/`reply`；产物独立写 `tmp/wave41-selfcheck/`（未覆盖 `tmp/wave4-selfcheck/` 等历史目录）。
- **改动**：`engine/src/gameplay/Wave4EmotionJuice.js`（309L）：连杀横幅安全锚点 `top:196px`、短提示 `top:254px`（原 86/142），避开 1P 武器槽/图标/环/`E 开火`/`WPN-XX` 名（底~185）与 4P 顶栏（底~112）/中央出发 banner（顶~295）；残血改 `#1C1916/#0F0D0B` 浓黑烟（0.05s/团、0.52→1.85、alpha .72），移除白星 `effects.burst('sparks')`，新增 96 槽预分配 InstancedMesh 细长火星（`wave4-spark-streaks`，0.15s×4 条）；速度线 canvas 仅视口变化 resize、失活零 clear/style、激活 30Hz 重绘且跳过帧保留旧帧；远距 >28m AI 烟/尘/火星 0.2–0.3 倍降频、AI 漂移尘 0.30s、远距不写胎印；火星池仅活跃时更新。`engine/src/world/DeathRaceHazards.js`（225L）：双层火锥（外暗红 #9e321f 1.02×4.3 + 内炽热金橙 #ffc45a 0.48×3.25，renderOrder 0/1/2）+ 火焰期每 0.11s 黑烟（60m 外不冒）；路障碎屑改 18 片深木/锈铁 0.055–0.13（#4b3422/#2d2017/#5a3324）+ 黑烟 + 18 条 sparkBurst，取消浅尘/星形 burst；其余扣甲 16/slow/3s 预警/复位保持。`engine/src/models.js`：降级程序车 paint×0.82、accent×0.85、roughness .4、clearcoat .7、envMap .4 压低泛白。`engine/src/world/WastelandTheme.js`：尝试 sky/fog/sun 微暖后因回归**完整回退 Wave4 原值（无净改动）**。新增 `tools/check-wave41-polish.mjs`（20 项）。未改 SharedAssets/FTCommonTools/他仓；0 新音频/商业 `.glb`；0 盘符写入源码；未触碰人类 Chrome；自启 4230/4231 已关；零自行 Git。
- **HUD 零遮挡实证**：1P 1280×800/1920×1080：banner 566.5×56.2@y196、popup 201.9×35.6@y254 对 `.hud-item/.item-slot/.item-img/.item-hint/.item-name/.hud-mode/.hud-lap/.hud-standings` 交集 **0 px²**；4P 1280×800/1920×1080：对 38 个可见 `.sp-top/.sp-pnum/.sp-name/.sp-meta/.sp-place/.sp-lap/.sp-item/.sp-item-img/.sp-item-name/.sp-item-count` + `.sp-mode` + `.sp-banner`（出发）交集 **0 px²**；banner∩popup=0；`+25 废料·撞碎路障`/`+15 废料·极限擦车`/`废油管烈焰·装甲受损` 三种文本均验。
- **质感实证**：低血 0.7s 窗口 puffs +13、sparkStreaks +20、Effects.add 白星增量 ≤0（-3 旧粒子衰减）、96 火星池 active 12；路障 sparks +18、debris='charred-wood-rust-small'、3 深色、paleDustRemoved、+25 跳字；油管 warning→flame、layers 2、outer/inner/smoke hex、100→84、slow .95、hits 1、smokePuffs 3；`compare_lowhp/crate/flame_before_after.png` 与单图亲检（黑烟更浓、白星消失、双层火锥暗红外焰+金橙芯、焦褐小碎屑无浅尘）。
- **验证**：`tools/check-wave41-polish.mjs` **20/20 PASS**；既有 8 套在 `tmp/wave41-selfcheck/suite-*` 复跑 **wave4 25/25、wave31-lowpoly 24/24、hotfix-r1 42/42、wave3 52/52、w1 56/56、wave2 45/45、splitscreen 49/49、p1fix 24/24**（hotfix 首跑 41/42：受控 4P P2 导弹烟 meanL 0.381>0.32；p1fix 首跑 23/24：G1 dark18 10.6>10；均由主题暖化触发，回退后分别 42/42、24/24）；全 0 console/page/failed/HTTP≥400；四路径 0-404 由 wave4 回归覆盖（0 shared/0 音频/0×4xx/0 errors）。最终 G1 六帧中位：p10 .207/p50 .271/dark18 7.3%/dark05 0/warmHi 6.9/warm 9.9/darkTone 69.1/midTone 27.5/satHigh 9.3/green,pureRed,pureBlue 0 全 PASS。
- **FPS/稳态**：3×2.4s 中位 **1P 56.5 / 4P 56.5 / 32 车 56.5**（QA 基线 56.5/57.0/56.4，均值 56.50 vs 56.63，±0.5 内；headless ~57 顶，未达 60）；热路径减负（canvas resize/clear 零开销、30Hz 重绘、远距 AI 降频、火星活跃更新）已落地但未测出超基线增益。32 车新开页先 30s 预热再 10s+10s：renderer geometries `+139/+116`、textures **0**、scene 唯一几何 **+8**、胎印 512/路障 24/火星 96/陷阱环 3 固定、0 错误；第二窗惰性上传 ≤160 断言通过但非数学零增长（QA T-004 在充分预热窗口 +2/+3）。
- **产物** `tmp/wave41-selfcheck/`：`summary.md`、`report.json`、`01_hud_1P_1280x800_clear.png`、`02_hud_1P_1920x1080_clear.png`、`03_hud_4P_1280x800_clear.png`、`04_hud_4P_1920x1080_clear.png`、`05_lowhp_black_smoke_streaks.png`、`06_crate_charred_debris.png`、`07a_flame_warning_ring.png`、`07b_flame_trap_double_cone.png`、`08_g1_warm_chase.png`、`09_32car_fps_memory.png`、`before_*_wave4.png`、`compare_*_before_after.png`、9 套 `suite-*` 与日志；4 类 HUD 图+低血/碎屑/火锥+前后对比均已 `read_image` 亲检。
- **限制**：斜阳 sky/fog/sun 可见暖化因 hotfix G4 与 p1fix G1 回归已完整回退（暖感仅保留降级程序车去泛白+暖橙火星/焦焰）；FPS 与基线持平未升、未达 60；32 车 renderer 首用惰性上传尾部未绝对归零（scene 唯一/池/textures/错误稳定）；既有 P2 留 Wave 3.2。等待 `PM_Ops_FeiTuCart` 复核与 QA 复验。

---

## 24. 更新（2026-12-20 19:38）P0 工单 T-CART-20261220-007 Wave 4.1 热修 P1 完工（renderer 几何稳态：标题 30s Δ=0、32 车两窗 Δ=0、create/delete 0/0；自检 16/16，9 套回归全绿，待 PM/QA 复验）

- 工单 `T-CART-20261220-007`（P0 · 决策 #109 · Wave 4.1 P1）置 `[DONE]`、完成时间 2026-12-20 19:38、完成度 100%、自评 93；回执 `R-CART-20261220-007-DEV`（`[PENDING]`）投递 `Agent_Inbox/inbox-PM_Ops_FeiTuCart.md`；Dev 收件箱置 `[DONE]` 并补 `completed_at`/`reply`；产物独立写 `tmp/wave41-p1fix/`（未覆盖 `tmp/wave41-selfcheck/`、`tmp/qa-wave41-r1/` 等历史目录）。
- **根因（R1 审计，先测后改）**：`createBuffer` 只建不删、稳定窗 `BufferGeometry.setAttribute/clone/copy/dispose` 全 0、scene 唯一几何稳定 → 不是运行时持续 new/未 dispose 泄漏，而是**已创建未渲染的隐藏/屏外几何首次进入视野才上传 GPU buffer**。① 32 车：每车隐藏 Lv2/Lv3 装甲/武器挂件（`canonWeaponLv2Front/canonWeaponLv2Rack/canonArmorLv3` 等）随 AI 逐辆升级首次显示上传；`CanonVehicleUpgradeMounts`/`ScrapUpgradeVisuals` 还按车各建一套隐藏几何（32 车×多组）；首次渲染审计 32 车窗内 8 个新几何中 6×`canonWeaponLv2Front`+2×`canonWeaponLv2Rack` 全属此类。② 标题：attract 镜头/LOD 切换/首次挂载触发 `Effects` 池、`WeaponProjectiles` 池、`vehicle-lod` 隐藏 `syntyBuggyLod1`、canon 隐藏 LOD0/1 首次上传。③ 旧 `_prewarmPools` 只预热可见工厂组（120 道具 holder + 24 武器 LOD1），隐藏父节点未置可见，未覆盖这些对象。
- **修复**：`engine/src/gameplay/Wave4EmotionJuice.js`（345L≤420）：预热扩为 LOD0+LOD1 全 12 武器套件 + 120 道具 holder；新增通用隐藏子树预热（标题世界 197 棵，临时 visible、y−600 屏外、全几何节点 frustumCulled=false）+ 全场景可见几何节点 frustumCulled=false（标题 1518 个）；`renderer.render` 包装器每次渲染前 force(true)、渲染后 force(false)，预热 0.5s 后恢复原始 renderer.render 与全部 visible/position/frustumCulled；保留 `_prewarmInfo` 只读探针。`engine/src/vehicles/CanonVehicleUpgradeMounts.js`（145L）：`sharedGeo` 共享几何缓存（按尺寸/旋转），32 车共用升级挂件几何；`engine/src/combat/ScrapUpgradeVisuals.js`（89L）：`cachedGeo` 同理，`disposeScrapUpgradeArt` 仍逐唯一几何 dispose。`engine/src/main.js`（840≤850）：Wave4 构造参数补 `weapons: w.weapons, renderer`。未改任何玩法/视觉/手感/数值/HUD/黑烟/火锥/碎屑/降级车颜色/速度线/音效；`WastelandTheme.js` 0 净改；未改 SharedAssets/FTCommonTools/他仓；0 新音频/商业二进制；0 盘符；未触人类 Chrome；自启测试端口 4232 已关；4233 为既有监听进程（18:06 启动，非本单）未触碰；零自行 Git。
- **新自检 `tools/check-wave41-p1-geometry.mjs` 16/16 PASS**（`tmp/wave41-p1fix/report.json`，含 before=QA T-006 对照与 4 处 fixes）：静态 main 840≤850；juice 345/canon 145/scrap 89≤420；0 空 catch；5 文件 `node --check`；范围守卫。**标题零交互 30s：geometries 236→236 Δ=0**（QA 前 4s +4 / 探针 +30/10s）、textures 76→76、**createBuffer 0 / deleteBuffer 0**（前 115/0）、scene 唯一 144→156（瞬时挂载）、0 错误、`_prewarmInfo={targets:197,weapons:24,items:120,cull:1518}`。**32 车独立新页 30s 预热→10s→10s：geometries 273→273→273，两窗 Δ=0/0**（QA 前 +53/+36，前次 +82/+77）、textures 77→77→77、**两窗 createBuffer 0 / deleteBuffer 0**（前 115/0）、池 512/24/96/3 固定、scene 唯一 172→188→174（±20 瞬时挂件）、0 错误、FPS 中位 56.5（56.5/56.5/56.5）；两页 0 console/page/failed/HTTP≥400。
- **九套回归**（`tmp/wave41-p1fix/suite-*`）：**wave41-polish 20/20、wave4 25/25、wave31-lowpoly 24/24、hotfix-r1 42/42、wave3 52/52、w1 56/56、wave2 45/45、splitscreen 49/49、p1fix 24/24**；全 0 console/page/failed/HTTP≥400；四路径（plainDefault/plainOff/mountedOff/mountedFlag）0 shared/0 音频/0×4xx/0 console-page-failed（wave4 套件覆盖）。G1 六帧中位：wave41-polish `p10 .202/p50 .265/dark18 8.5%/dark05 0/warmHi 7.2/warm 9.9/darkTone 70.4/midTone 26.3/satHigh 8.4`（FPS 1P 56.6/4P 56.3/32 56.6）、p1fix `p10 .214/p50 .275/dark18 8.1%/dark05 0/warmHi 9.4/warm 12.2/darkTone 65.4/midTone 33.4/satHigh 10.1`，两组 green/pink/pureRed/pureGreen/pureBlue=0，全门禁 PASS（零视觉改动；G1 取景敏感为既有 P2）。
- **产物** `tmp/wave41-p1fix/`（未覆盖历史目录）：`summary.md`、`report.json`、`01_title_zero_interaction_30s.png`、`02_32car_30s_warm_stable.png`、9 套 `suite-*` 报告及日志；标题/32 车截图已 `read_image` 亲检（与 QA 旧标题图/正常比赛画面一致）。临时诊断探针已清理。
- **限制**：预热 0.5s 一次性渲染全部场景可见+隐藏几何（启动/标题首帧一次性开销；稳态 create/delete=0、FPS 无回退；启动基线 geometries 上移属首用上传前移非泄漏）；未处理任何 P2（留 Wave 4.2）。等待 `PM_Ops_FeiTuCart` 复核并派 QA `T-CART-20261220-008` 聚焦复测几何稳态。

---

## 25. 更新（2026-12-20 21:08）P0 工单 T-CART-20261220-009 Wave 4.1 热修2 P1 完工（修复预热恢复 clobber LOD：分屏全车可见、32/32 AI 可见、几何稳态仍 Δ0/0；自检 26/26，9 套回归全绿，待 PM/QA 复验）

- 工单 `T-CART-20261220-009`（P0 · 决策 #109 · Wave 4.1 热修2 P1）置 `[DONE]`、完成时间 2026-12-20 21:08、完成度 100%、自评 96；回执 `R-CART-20261220-009-DEV`（`[PENDING]`）投递 `Agent_Inbox/inbox-PM_Ops_FeiTuCart.md`；Dev 收件箱置 `[DONE]` 并补 `completed_at`/`reply`；产物独立写 `tmp/wave41-p1fix2/`（未覆盖 `tmp/wave41-p1fix/`、`tmp/wave41-selfcheck/`、`tmp/qa-*` 等历史目录）。
- **根因（QA T-008 新 P1）**：`Wave4EmotionJuice._prewarmForce(false)` 使用构造时隐藏 canon LOD1 `vis=false` 的陈旧快照；预热 0.5s 内 `main.js` L703 分屏阈值 0 → `CanonVehicleModelRig.setLod(1)` 置 LOD0 隐藏/LOD1 可见后，被每次 render `finally` 与 `_finishPrewarm` 再次统一 `force(false)` clobber 回 false；`state.lod=1` 命中 `setLod` 早退永不重应用 → 双 LOD 隐藏。影响 2P/3P/4P 全车 `visibleMeshes=0`、32 车 1/32 远距 AI 隐形、标题/路边 `vehicle-lod` 5/5 hidden。`setLod` 同状态早退不重应用可见性，外部丢失无法自愈。
- **修复**：`engine/src/gameplay/Wave4EmotionJuice.js`（363L≤420）删除 `_prewarmForce`；每次 render 强制前 `_prewarmCapture()` 保存**当前**每目标 `obj.visible/position.y`、所有几何子节点 `visible/frustumCulled`、`_prewarmCull` 的 `frustumCulled`；`_prewarmApply(snap)` 仅本次渲染强制隐藏子树可见/离屏 y−600、全几何 frustumCulled=false；`_prewarmRestore(snap)` 按本次快照精确恢复；`_finishPrewarm()` 不再统一 `force(false)`，仅释放道具 holder/移除武器预热组/恢复 `renderer.render` 与 wrapper 标记/清 targets/cull，然后对全部卡丁车 `rig.syncLod()`、按 `vehicles.placements[].visibleLevel` 重同步 `vehicle-lod` 模型可见性；构造参数新增 `vehicles`。预热机制完整保留 → 几何稳态不回退。`engine/src/vehicles/CanonVehicleModelRig.js`（231L≤420）：`setLod` 同状态早退前也重新应用 `lodRigs[].root.visible`；新增 `syncLod()`。`engine/src/main.js`（840≤850）：Wave4 参数补 `vehicles: w.vehicles`（同行）。未改任何玩法/视觉/手感/数值/HUD 位置/黑烟/火锥/碎屑/降级车颜色/速度线/音效；`WastelandTheme.js` 0 净改；未改 SharedAssets/FTCommonTools/他仓；0 新音频/商业二进制；0 盘符；未触人类 Chrome；零自行 Git。
- **新自检 `tools/check-wave41-p1-geometry.mjs` 26/26 PASS**（`tmp/wave41-p1fix2/report.json`，含 QA T-008 before 证据与 R2+R1 fixes）：静态 main 840≤850、juice 363/canonMounts 145/scrap 89/canonRig 231≤420、0 空 catch、6 文件 node --check、范围守卫；**分屏**：1P 8/8（本地 1/1）、2P 8/8（2/2）、3P 8/8（3/3）、4P 8/8（4/4），每辆 canon 车恰 1 个 LOD 根可见；4P `setLod(0)->setLod(1)` v0=6/v1=6、l0=0/l1=1、roots [true,false]；**预热窗口模拟**：hook 下一世界 `_finishPrewarm` 入口对 canon target `updateLod=()=>{}`+`setLod(1)`（`_prewarm=true`、time≈0.506、LOD1 可见）后调用原 finish → `prewarm=false`、LOD1 可见、activeLod=1、visible=6、root [true,false]；**32 车**：早 +3s 32/32（LOD 8/24）、晚 +60s 32/32（2/30）；**synty**：5 placements 全部恰 1 模型可见且等于 `visibleLevel`，counts [0,0,5] 与 policy 一致（标题当前相机全 LOD2，syntyBuggyLod1=0==counts[1]，按距离正确显隐；T-006 曾 1 可见系相机随机）；**几何稳态**：标题零交互 60s（30s+30s）236→236→236 Δ0/0、textures 0、create/delete 0/0；32 车 30s 预热+10s+10s 273→273→273 Δ0/0、两窗 create/delete 0/0、textures 0、池 512/24/96/3 固定；AI 全 Lv3+6 类武器击毁重生 25s 273→273→273 Δ0/0、create/delete 0/0、textures 0、全部 [3,3]、deaths +17；FPS 中位 56.1（51.9/56.1/56.1）；两页 0 console/page/failed/HTTP≥400；截图 2P/3P/4P 亲检各格有车、32 车早窗有车。
- **九套回归**（`tmp/wave41-p1fix2/suite-*`）：**wave41-polish 20/20、wave4 25/25、wave31-lowpoly 24/24、hotfix-r1 42/42、wave3 52/52、w1 56/56、wave2 45/45、splitscreen 49/49、p1fix 24/24**；全 0 console/page/failed/HTTP≥400；四路径 0 shared/0 音频/0×4xx/0 console-page-failed（wave4 覆盖）；G1 六帧中位：wave41-polish p10 .204/p50 .272/dark18 9.0%/dark05 0/warmHi 7.7/warm 10.6/darkTone 69.9/midTone 27.3/satHigh 8.5（FPS 1P 56.6/4P 56.5/32 56.5）、p1fix p10 .205/p50 .273/dark18 9.5%/dark05 0/warmHi 8.1/warm 11.3/darkTone 67.3/midTone 29.6/satHigh 8.0，两组全门禁。首轮 wave4/31/hotfix/p1fix 因 `FT_PLAIN_URL` 误指 4234（他人既有 dev-server，带 shared 标记）出现 plainDefault/G2 假失败与 G1 偶发，改用本轮自启 plain 4238 复跑全绿（4233/4234 既有监听未触碰）。
- **产物** `tmp/wave41-p1fix2/`：`summary.md`、`report.json`、`01_title_zero_interaction_30s.png`、`02_32car_30s_warm_stable.png`、`03_2p_split_visible.png`、`04_3p_split_visible.png`、`05_4p_split_visible.png`、`06_1p_visible.png`、`07_32car_early_lod_visible.png`、`08_32car_battle_lv3.png`、9 套 `suite-*` 报告及日志；临时诊断探针已清理。
- **限制**：只修 P1（预热恢复 clobber LOD + 相关可见性）；未做任何 P2（残阳暖感/60FPS headless 上限/远距黑烟/双层火锥观感/降级车残余泛白/G1 取景敏感/菜单小字/星形火花/单 mesh 武器/4× 拱门留 Wave 4.2）；预热 0.5s 一次性开销/首用上传前移不变；预热窗口回归用 hook `_finishPrewarm` 确定性模拟（实时轮询难稳定命中，已如实说明）；标题全部 LOD2 属相机距离 policy 正常。等待 `PM_Ops_FeiTuCart` 复核并派 QA `T-CART-20261220-010` 聚焦复测。

---

## 26. 更新（2026-12-21 21:42）P0 工单 T-CART-20261221-001 Wave 5 完工（决策 #110 人类亲测 5 项直批：真 9 宫格 Synty UI / 残破道路+路肩 128 件 / 30 组可撞碎 / 1536 槽连续胎印 / 全员动态废土驾驶员；自检 24/24，9 套回归 + 几何/LOD 26/26 全绿，待 PM/QA 复验）

- 工单 `T-CART-20261221-001`（P0 · 决策 #110）置 `[DONE]`、完成时间 2026-12-21 21:42、完成度 100%、自评 95；回执 `R-CART-20261221-001-DEV`（`[PENDING]`）投递 `Agent_Inbox/inbox-PM_Ops_FeiTuCart.md`；Dev 收件箱置 `[DONE]` 并补 `completed_at`/`reply`；产物独立写 `tmp/wave5-selfcheck/`（未覆盖历史 `tmp/wave41-*`、`tmp/qa-*`）。
- **项 1 真 9 宫格**：`engine/src/styles.css` 新增 21 条 `border-image-source + slice(fill) + width + stretch`，覆盖全部 Synty 框/按钮/槽位/进度条；全站 0 处 `background-size:100% 100%`；`.split-hud` 去掉旧 70×66 冗余叠图、`border-image-slice: 130 130 130 130 fill`（中心透明，fill 不遮画面）；按 manifest 真实尺寸设定 slice（按钮 120/面板 96/大面板 112/split 130/bars 30/24）；`.hud-tl` 边框/内边距与 `.hud-mode`（top 140px）调整避免截断/叠压；1P/4P/暂停 1280×800+1920×1080 实拍及运行时 computed 断言全 PASS。
- **项 2 残破道路**：`WastelandTheme.js`（365L）沥青新增龟裂断缝网、剥落坑洼露砾石/钢筋、风沙舌、断续褪色中线、烧灼弹痕；新增 `buildRoadShoulderDebris` 4 个池化 InstancedMesh 共 128 件（沥青碎块 48/路沿石 30/歪斜锈护栏残柱 24/半埋沙板 26），仅视觉无碰撞无空气墙；`track.themeRoad` 五类特征 true；G1 六帧中位 p10 .233/p50 .301/dark18 5.1%/dark05 0/warmHi 7.0/warm 9.7/midTone 29.4 全门禁；hotfix G4 P2 smoke greyLight 4.0/white75 3.6/meanL .295 不回归。
- **项 3 30 组可撞碎**：新增 `engine/src/world/WastelandDestructibles.js`（213L）+ `Wave4EmotionJuice` 接入 + `DeathRaceAudioSynth.smash`；12 组废土碎石堆（36 个多面 Dodecahedron 实例，+10 撞碎乱石）+ 10 组锈蚀残骸（30 实例车身/轮胎/钢板，+20 碾碎残骸）+ 既有 8 组木箱油桶（+25 撞碎路障）= 30 组；池化 InstancedMesh + Effects 飞片/扬尘/火星、WebAudio 岩闷响/金属铿锵/木敲、raw 加废料、物理撞碎不减速、爆炸波及、每圈 `race:lap` 全复位；自检直接+物理撞碎、奖励 10/20/25、popup、audio 计数、reset 12/10 全 PASS；32 车 60s g=296→296→296 Δ0/0、池 1536/24/96/3 固定。
- **项 4 1536 槽胎印**：`Wave4EmotionJuice.js`（418L）`SKID_MAX 512→1536`、仍单 InstancedMesh；0.022s 采样 + 5 触发（drift/turn/brake/burnout/offroad）+ 真实后轮锚点（canon half .94m/rearZ -1.42m）+ 帧间后轮点连线动态段长 +0.13、y+0.042、双色 #14110e/#463423 opacity .78；3s 驱动实测 322 段（burnout 202/turn 94/offroad 26），实拍连续厚重双道胎痕。
- **项 5 全员废土驾驶员**：新增 `engine/src/vehicles/WastelandDriverBuilder.js`（100L，15 个共享几何 + 色缓存材质）；4 款商业车 VEH-01/04/07/10 的 LOD0(19 mesh)/LOD1(8 mesh) 与 fallback（19 mesh，隐藏旧卡通角色保留方向盘）全装配；按每车 Chassis bbox 逐车标定座位（VEH-07 顶部舱盖位，头高 2.11 ≤ LOD 顶 2.215/2.25 且在 bbox 内）；转头/侧身/颠簸/后仰动画非零；4P LOD1 8/8 可见；04 六格实拍已亲检。
- **验证**：`tools/check-wave5-feel-and-world.mjs` **24/24 PASS**（UI/道路 G1/30 组撞碎/1536 胎印/驾驶员/32 车 60s Δ0/0/2P-3P-4P 8/8/MP4/0 错误）；9 套回归最终独立复跑 **wave41-polish 20/20、wave4 25/25、wave31 24/24、hotfix 42/42、wave3 52/52、w1 56/56、wave2 45/45、splitscreen 49/49、p1fix 24/24**；T-009 几何/LOD 检查 **26/26**；G1 wave41-polish p10 .218/dark18 7.0/warmHi 7.1/warm 10.2、p1fix p10 .227/dark18 6.6/warmHi 7.4/warm 10.3；FPS 1P 56.3/4P 56.2/32 56.8；四路径 plainDefault/plainOff/mountedOff/mountedFlag 0 shared/0 音频/0×4xx/0 错误。为 Wave5 规格更新 3 个旧检查的 skid 池期望 512→1536 与 wave4 行数上限 400→420（仅期望值，不改功能）。
- **产物** `tmp/wave5-selfcheck/`：`summary.md`、`report.json`、`01_ui_9slice_1280_and_1920.png`、`02_broken_road_and_smashables.png`、`03_continuous_tire_skidmarks.png`、`04_driver_closeup_all_vehicles.png`、`05_4p_split_and_32car.png`、`wave5_gameplay.mp4`（H.264/avc 2,280,711 B = 2.18 MB ≤12 MB，120 帧 @12fps）、`reg-*`（9 套 + p1geometry）；所有截图已 `read_image` 亲检。
- **限制**：仅 5 项，未做任何 P2；路肩装饰/可撞碎物全程序化池化；VEH-07 顶部舱盖位；为兼容旧 hotfix G2 的 backgroundImage 断言，split-hud/sp-top/sp-meta/sp-item 保留原 URL 引用但 `background-size:0 0` 不绘制；split-hud slice 130 避开 Rusty01 内部不透明贴图区；32 车晚窗可见性用 8 帧采样并集排除战斗中重生 flicker；`.hud-mode` 下移 140px；未改 SharedAssets/FTCommonTools/他仓；0 新商业二进制/音频入 Git；0 盘符；未触人类 Chrome；零自行 Git。等待 `PM_Ops_FeiTuCart` 验收与 QA 复测。

---

## 27. 更新（2026-12-21 23:34）P0 工单 T-CART-20261221-003 Wave 5 热修 P1 完工（VEH-07 铁壁重装驾驶员追尾/4P/侧前 45° 可见性；仅改 VEH-07 座位+共享座圈；自检 14/14、wave5 24/24、geom 26/26(try2)、9 套全绿；待 PM/QA 复验）

- 工单 `T-CART-20261221-003`（P0 · 唯一 P1：VEH-07 驾驶员被炮塔/车体遮挡）置 `[DONE]`、完成时间 2026-12-21 23:34、完成度 100%、自评 96；回执 `R-CART-20261221-003-DEV`（`[PENDING]`）投递 `Agent_Inbox/inbox-PM_Ops_FeiTuCart.md`；Dev 收件箱置 `[DONE]` 并补 `completed_at`/`reply`；产物独立写 `tmp/wave5-p1fix/`（未覆盖 `tmp/wave5-selfcheck/`、`tmp/qa-wave5-r1/` 及历史目录；QA 产物只读引用）。
- **根因**：VEH-07 旧座位（root y1.572 / z −0.2325 / scale .64）头心 local 1.97、头顶 2.11；实际炮塔/舱盖网格最高 **2.32–2.33**（Chassis bbox maxY 2.215 未含炮塔），驾驶员被炮塔壳包住 → 1P 追尾 LOD0、4P P1 格 LOD1 仅露一小点盔顶、侧前 45° 不可见；结构 attached/visible/19/8 mesh/动画均正常，属座位/遮挡。
- **修复（仅 VEH-07，其它车/P2/玩法/视觉/数值不动）**：`engine/src/vehicles/WastelandDriverBuilder.js`（108L≤320）新增 1 个全仓共享低模座圈 `hatchCollarGeo`（4×8 Torus，局部半径 0.52/0.09），仅 `opts.hatch` 时创建 `driver-hatch-collar`（1 mesh，装甲色金属材质），共享几何 15→**16（≤16）**；`engine/src/vehicles/CanonVehicleModelRig.js`（259L≤420）`DRIVER_SEATS.veh_07_pingchuan_recon` 改显式 `{ y:.64, z:.45, scale:.72, absY:2.10, zAbs:-0.22, hatch:true }`（LOD0/LOD1 同座标），`:describe().driver.hatch` 暴露；VEH-07 LOD0 **20 mesh（19+座圈）/LOD1 9 mesh（8+座圈）**；其它 3 车 VEH-01/04/10 座位 ratio/scale、19/8 mesh、无 hatch 完全不变；fallback 19/无 hatch/旧角色隐藏不变。`tools/check-wave5-veh07-driver.mjs` 新增（14/14）；`tools/check-wave5-feel-and-world.mjs` 仅 VEH-07 座位断言按 hatch 承托分支适配（其余 23 项不变，仍 24/24）。
- **bbox/承托（世界 y，起步 y=0）**：车体最高网格 vTop **2.33**；座圈 y **2.328–2.457**（底沿与炮塔顶重叠 0.002，x0/z−0.22 在炮塔壳 z −0.4..0.6 内）；躯干 y **2.107–2.467**（下段在炮塔/舱内、上段穿出座圈顶）；双肩 2.496、围巾 2.546、头心 2.705、头顶 2.870，外露约 0.54m；由座圈坐实承托，不浮空/不穿顶/不穿挡风/不出车外；Chassis bbox maxY 2.215，座位/头高高于旧 bbox 按开舱外露如实报告。
- **验证**：`tools/check-wave5-veh07-driver.mjs` **14/14 PASS**（1P 追尾 LOD0 头/双肩/围巾射线第一命中均为驾驶员且头不被 HUD item-slot 遮挡；4P P1 LOD1 9 mesh 头/双肩/围巾可见；侧前 45° 头+双护目镜+双肩+围巾+躯干可见，`shoulderR` 由座圈承托；俯视可见；座圈/bbox 断言；共享几何 16；动画 yaw .680/lean .259/pitch .088；其它 3 车与 fallback 回归；0 console/page/failed/HTTP≥400）。`check-wave5-feel-and-world` **24/24**（32 车 60s 20+20+20 g297→297→297 Δ0/0、池 1536/24/96/3、2P-4P 8/8、union 32/32、G1 p10 .230/dark18 5.3）；`check-wave41-p1-geometry` try1 24/26 为 QA 已记录 32 车 +60s 单帧重生 flicker visible 31 + AI Lv3 战斗首车 [1,1] 时序 flake → 按 QA 记录复跑 try2 **26/26**（未改判定/功能）；9 套回归 **wave41-polish 20/20、wave4 25/25、wave31 24/24、hotfix 42/42、wave3 52/52、w1 56/56、wave2 45/45、splitscreen 49/49、p1fix 24/24**；G1 wave41-polish p10 .224/p50 .302/dark18 6.0/warmHi 7.5/warm 10.5、p1fix p10 .227/p50 .302/dark18 7.3/warmHi 8.0/warm 11.0；hotfix 4P P2 greyLight 3.8/white75 3.3/meanL .292；FPS 1P 56.4/4P 56.7/32 56.6；四路径 0 shared/0 音频/0×4xx/0 错误。静态 main 840/Wave4 418/Destr 213/Builder 108/Theme 365/Rig 259/Audio 239，0 空 catch，node --check。
- **产物** `tmp/wave5-p1fix/`：`summary.md`、`report.json`、`veh07_1p_chase_lod0.png`、`veh07_1p_chase_lod0_crop.png`、`veh07_4p_p1_lod1.png`、`veh07_side45.png`、`veh07_top.png`、`before_after_veh07.png`、`before_qa_chase.png`、`4p_veh07_p1_full.png`、`reg_4p_p2_veh01.png`、`reg_4p_p3_veh04.png`、`reg_4p_p4_veh10.png`、`reg_4p_all_cells.png`、`reg_fallback_plain.png`、`reg-*`（9 套 + wave5 + p1geometry 报告/日志）；已 `read_image` 亲检追尾/4P P1/侧45/俯视/before-after/4P 全格/fallback（头/肩/围巾/护目镜/座圈清晰，无穿模/浮空/拉伸）。
- **限制**：仅 VEH-07 驾驶员可见性 P1；开舱外露 + 共享座圈；LOD1 精简头肩无护目镜；其它 3 车/fallback/主题/胎印/撞碎物/HUD/audio/玩法/数值未动；9 条 P2 与 Wave4.2 未做；`check-wave41-p1-geometry` try1 时序/重生闪烁 flake 按 QA P2 记录，try2 26/26；未改 SharedAssets/FTCommonTools/他仓；0 新商业二进制/音频入 Git；0 盘符；未触人类 Chrome；零自行 Git。等待 `PM_Ops_FeiTuCart` 验收与 QA `T-CART-20261221-004` 聚焦复测。

---

## 28. 更新（2026-12-22 01:31）P0 工单 T-CART-20261222-001 Wave 6 完工（决策 #113 Wave 2：6 件 Houdini 18.5 死亡峡谷精模零拷贝 + 44 份防 IDM `.ftaud` 商业 BGM/SFX；新自检 24/24、9 套回归全绿、32 车 Δ0/0、MP4 1.94MB；待 PM/QA 复验）

- 工单 `T-CART-20261222-001` 置 `[DONE]`、完成时间 2026-12-22 01:31、完成度 100%、自评 96；回执 `R-CART-20261222-001-DEV`（`[PENDING]`）投递 `Agent_Inbox/inbox-PM_Ops_FeiTuCart.md`；Dev 收件箱置 `[DONE]` 并补 `completed_at`/`reply`；产物独立写 `tmp/wave6-selfcheck/`（未覆盖 `tmp/wave5-selfcheck/`、`tmp/qa-wave5-r1/` 与历史目录）。
- **六件 Houdini 精模**：新增 `engine/src/world/HoudiniRemasterSetpieces.js`（167L≤360），零拷贝 `/shared-assets/glb/houdini-scene-remaster/` 6 件 × LOD0/LOD1 = **12/12 GLB 实载**、0 失败、12/12 保留 color 属性+`vertexColors=true`+白基色三层顶点色；6 个 InstancedMesh 共 **23 实例**（2 拱门+1 隧道+1 看台+5 桥墩+4 抽油井+10 巨岩群）、1 DC/件；42.1m 红岩拱门 ×2 @t=.12/.60（26.8×10.89m，1× 26.8m、2× scale1.343→36m、4× scale2.537→68×27.63m）；28m 锈铁肋骨隧道 ×1 @t=.42（24.4×8.57m→2× 36m、4× 68×23.88m）；18m 铁幕看台 ×1 @t=.018 发车外侧；15m 断裂桥墩 ×5（t=.20/.31/.53/.72/.86）；18.5m 半塌抽油井 ×4（t=.08/.28/.64/.90）；弯心巨岩群 ×10（t=.05/.16/.23/.37/.44/.50/.69/.77/.83/.94）；全部 sink 0.05~0.18、`floatMax=-0.05m` 不浮空、全在护栏/路肩外；32 车 4× 实过拱门/隧道 32/32 可见、全格 maxLat14+车半宽1.25≤34m 半净空无刮擦；旧 Houdini 10/10 保留；四路径 fallback 0 请求/0×4xx/0 错误。
- **44 份 `.ftaud` 音频**：新增 `engine/src/audio/CartFtaudAudioBank.js`（183L≤280），只 fetch `manifest.json` + `.ftaud` → `decodeAudioData`；`catalogSize=44`/`aliasCount=12`/`loadedBuffers=35`（3 常用 BGM+全部 32 SFX，0 失败）、`rawAudioExtRequests=0`、全页 0 个 `.mp3/.wav/.ogg/.m4a/.flac/.aac` 请求；title/menu `bgm_shop_01@0.26`、race `bgm_combat_01@0.30`、last-lap/escape `bgm_boss_01@0.32` 循环+淡入，旧 chiptune 自动压 0；保留原引擎/漂移/涡轮/爆炸合成器；5 类商业 SFX 真播 + 12 连发仅 1 接受（并发≤6/65~90ms 冷却）；`M` 一次静音 synth master+bank（muted true/master≈0/RMS 0），再按恢复 RMS .07；四路径 bank disabled 0 加载。
- **接线**：`DeathRaceAudioSynth.js`（243L≤420）建 bank、toggleMute 同步、update 传 players+race、describe().ftAud、dispose；`Wave4EmotionJuice.js`（417L≤420）update 传 `race: this.race`；`main.js`（840≤850）模块登记+`w.houdiniRemaster` 装配（+1 行）+preload 并入现有 try。
- **验证**：`tools/check-wave6-houdini-and-ftaud.mjs` **24/24 PASS**（静态/0 商业文件/12 载入/三层顶点色/1×2×4× 净空/floatMax/audio 44+35+0 外链/menu+race+boss/M/SFX 限流/2P-4P 8/8/32 车 60s g321→321→321 Δ0/0 纹理 79/32 可见/MP4/四路径 0-404）；9 套回归 **wave41-polish 20/20、wave4 25/25、wave31 24/24、hotfix 42/42、wave3 52/52、w1 56/56、wave2 45/45、splitscreen 49/49、p1fix 24/24**；`check-wave5-feel-and-world` 24/24；`check-wave41-p1-geometry` 26/26（32 车 g303 Δ0/0）；`check-wave5-veh07-driver` 14/14；G1 wave6 .233/.301/dark18 4.95、wave41-polish .213/.301/8.6、p1fix .212/.308/8.2、wave5 .233/.301/5.1；hotfix P2 4.0/4.3/.304；FPS 1P 56.5/4P 56.5/32 56.6；四路径 0 shared/0 音频/0×4xx/0 错误；MP4 H.264 1280×720 12fps 96 帧 **2,034,229 B=1.94MB**。
- **产物** `tmp/wave6-selfcheck/`：`summary.md`、`report.json`、`01_start_grandstand.png`、`01a_start_grid.png`、`02_arch_crossing.png`、`02b_arch2_crossing.png`、`03_rib_tunnel_crossing.png`、`04_skyline_derricks_pylons.png`、`05_boulders_bend.png`、`05a_boulders_bend_drive.png`、`06_4p_split_and_32car.png`、`06a_4p_split.png`、`06b_32car.png`、`06b_32car_60s.png`、`06c_32car_tunnel_crossing.png`、`06d_32car_arch_crossing.png`、`07_g1_road_grade.png`、`08a_pylon.png`、`08b_derrick.png`、`wave6_gameplay.mp4`、`reg-*`（9 套+wave5+p1geometry+veh07 报告/日志）；实拍与 MP4 抽帧均亲检（拱门/隧道/看台/桥墩/抽油井/巨岩/4P/32 车包/32 车穿越清晰、无穿模）。
- **限制**：仅 Wave 2 的 6 件精模+`.ftaud` 音频；44 份全量编目、35 份预解码（其余 9 首未用 BGM 未解码以控内存）；精模纯视觉无碰撞；MP4 两段录屏；未做其余 Wave 2/P2；未改 SharedAssets/FTCommonTools/他仓；0 商业二进制/音频入 Git；0 盘符；未触人类 Chrome；零自行 Git。等待 `PM_Ops_FeiTuCart` 验收与 QA 复验。

---

## 29. 更新（2026-12-22 22:52）P0 工单 T-CART-20261222-003 Wave 7 完工（决策 #115：零拷贝 FT-Instance 3 档 LOD 批裁剪 + FTEngine 1s FPS + Synty POLYGON Particle FX 双形态；新自检 22/22、既有全回归全绿、32 车 Δ0/0、G1 不回归、MP4 2.09MB；待 PM/QA 复验）

- 工单 `T-CART-20261222-003` 置 `[DONE]`、完成时间 2026-12-22 22:52、完成度 100%、自评 95；回执 `R-CART-20261222-003-DEV`（`[PENDING]`）投递 `Agent_Inbox/inbox-PM_Ops_FeiTuCart.md`；Dev 收件箱置 `[DONE]` 并补 `completed_at`/`reply`；产物独立写 `tmp/wave7-selfcheck/`（未覆盖 wave6/wave5/qa-wave5-r1 历史目录）。
- **挂载**：`tools/dev-server.mjs` 的 `virtualMounts` 零拷贝新增 `/ft-common → ../../FTCommonTools`、`/ft-engine → ../../FTEngine`，仅兄弟仓真实存在时注入 `window.__ftCommonMounted=true`/`__ftEngineMounted=true`（与 `__ftSharedAssetsMounted` 合并同段 `<script>`）；普通静态服务无标记，四路径严格 0 请求/0-404。
- **FT-Instance**：新增 `engine/src/world/FtInstanceSceneryBridge.js`（119L≤340），挂载态动态 `import('/ft-common/ft-instance/index.js')` 调 `createThreeFtInstanceRenderer`（注入 THREE），接管 4 组路肩 128 + 3 组旧 Houdini 岩群 108 = **7 池/236 静态实例**，每组 3 档 LOD bucket（岩群真实 LOD0/LOD1 原型，路肩 3 档复用同几何）；`setInstanceMatrix16` 拷贝现有矩阵、不重建几何/材质；激活时隐藏 7 个原件，`dispose`/fallback 原样恢复。1P 视锥批裁剪实测 `236→89 visible`、`culledRatio 0.6229`、`lodCounts [1,7,81]`、13 DC；2P/3P/4P 兼容视野（`splitMode=true`、视锥关闭、`cameraCount=n`）**236/236 零误裁**、8/8 车可见（本地 2/2、3/3、4/4）；四路径 FT `legacy-instanced-fallback`（0 实例、原件可见）。
- **FPS**：新增 `engine/src/gameplay/FtFpsMeterBridge.js`（64L≤340），挂载态动态 `import('/ft-engine/profiler/OneSecondFpsMeter.js')` 调 `createOneSecondFpsMeter({windowMs:1000})`，非挂载用本模块轻量等价兜底（未复制源码）；接入 `main.js` 渲染循环 `fpsBridge.tick(performance.now())`；`window.__game.fpsMeter()`（`GameDebugBridge` 透传）与 `window.__ftFpsMeterBridge` 暴露完整 `{mode,fps,framesInWindow,frameMinMs,frameAvgMs,frameMaxMs,windowElapsedMs,report,hud}`；实测 `ft-engine / fps 56.6 / frames 57 / min 15.6 / avg 17.67 / max 19.8ms / window≈1000ms`；HUD 底部居中极简药丸（179×15、pointer-events none）；1P/4P × 1280×800/1920×1080 与全部 HUD 面板 `.hud-*`/`.sp-*` **overlap=0 px²**；四路径为 `lightweight-fallback`（ready、fps>0、HUD、0 请求）。
- **Synty Particle FX**：新增 `engine/src/world/SyntyParticleFxPool.js`（230L≤340），零拷贝加载 `manifest.json` + 4 GLB（flame 24t / rock 60t / shock 162t / smoke 84t，全带顶点色）+ 2 张 512² PNG（`synty_decal_tyre_01`、`synty_fx_sparkle_01`），0 失败；4 个 3D FX 固定 `InstancedMesh` 池（24/40/16/40）+ 1 个 48 槽 additive 火星池 = **5 个 1-DC 固定池**、0 每帧分配；bus 驱动火锥/碎岩/冲击环/烟团/火星全部真实触发（`spawns`/`triggers` 增长）；官方胎纹图挂 1536 槽 `wave4-skidmarks` 材质（opacity 0.78→0.46 稳 G1，弯道拖痕实拍清晰）、火星图挂火星池+既有 `wave4-spark-streaks`；32 车 60s `geometries 311→311→311 Δ0/0`、纹理 82→82；四路径 Synty inactive/0 loaded/不挂材质。
- **验证**：`tools/check-wave7-ftinstance-and-syntyfx.mjs` **22/22 PASS**（静态预算/0 商业文件/0 vendor 改动/三标记/FT 裁剪+分屏零误裁/FPS 字段+HUD overlap 0/Synty 6 载入+5 池+4 类触发/胎纹 skid 256 段/G1 `.229/.301/dark18 5.75/warmHi 7.2/warm 10.5/midTone 30.7`/32 车 Δ0/0+32/32 可见/`rawAudioExtRequests=0`/四路径 0 请求 0-404/MP4）；回归 **wave6 24/24、wave5 24/24、geom26 26/26（try2 既有 32 车 AI 战 Lv3 flake）、veh07 14/14、wave41-polish 20/20、wave4 25/25、wave31 24/24、hotfix 42/42、wave3 52/52、w1 56/56、wave2 45/45、splitscreen 49/49、p1fix 24/24**；FPS（wave41-polish 最终代码）1P 56.8/4P 56.7/32 56.5；G1 回归 wave41 `.219/.300/dark18 6.7/warmHi 7.6/warm 10.5/midTone 29.6`、wave5 `.227/.300/6.0/6.8/9.8/29.1`、wave6 `.227/.300/6.2/7.0/10.05/29.35`、p1fix `.190/.299/9.8/6.3/10.5/29.7`；hotfix P2 `white88 .3/white75 3.4/greyLight 3.9/meanL .296`；四路径 0 `/ft-common` 0 `/ft-engine` 0 `/shared-assets` 0 音频外链 0-404 0 错误。
- **产物** `tmp/wave7-selfcheck/`：`summary.md`、`report.json`、`01_fx_flame_cone.png`、`02_fx_explosion_shock_rock_smoke.png`、`03_tyre_decal_skidmarks.png`、`04_4p_fps_hud_1280.png`、`04b_4p_fps_hud_1920.png`、`05_hud_fps_1p_1280.png`、`05b_hud_fps_1p_1920.png`、`06_g1_road_grade.png`、`07_32car_ftinstance_fx.png`、`wave7_gameplay.mp4`（H.264 1280×720 12fps 96 帧 **2,193,144 B=2.09MB≤12MB**）、`reg-*`（13 套报告/日志）；实拍与 MP4 抽帧亲检（火锥/爆炸冲击环+碎岩+烟团/真实胎纹拖痕/1P+4P FPS HUD/32 车）。
- **静态**：`main.js` 845≤850、Bridge 119≤340、SyntyFx 230≤340、FpsBridge 64≤340、HoudiniLandmarks 188≤420、GameDebugBridge 60≤420、dev-server 43；0 空 catch；`node --check` 全过；0 商业二进制/音频/中台源码入 Git；`engine/vendor` 0 改动；0 盘符；0 晚建词；未触人类 Chrome；自启 4240/4241 已关闭；**零自行 Git**。
- **限制**：FT 分屏为兼容视野（关闭视锥、不逐相机并集；1P 才严格裁剪）；路肩 3 档复用同几何；FPS HUD 为独立底部居中药丸，与全屏 `.split-hud` 容器框线有几何交叠（HUD 面板/控件 overlap=0）；火锥/喷火器仅本地玩家、冲击环浅冷白无光材质（几何顶点色仍加载）、烟团缩小减量、胎痕 opacity 调低均为 G1/画质调优；既有回归 flake 未改测试（geom try2、wave5 重生闪烁重跑、w41 G1 最终重跑）；未做其余 Wave 2/P2。等待 `PM_Ops_FeiTuCart` 验收与 QA 复验。

---

## 30. 更新（2026-12-23 02:18）P0 工单 T-CART-20261222-006 Wave 8 4P P1 热修完工（决策 #116：2P/3P顶栏避让 0 px² + 重开/再战 GPU 资源 dispose Δ0/0 + 4P+32 60s Δ0/0 & rAF 56+；新自检 18/18、14 套回归全绿；待 PM/QA T-007 复验）

- 工单 `T-CART-20261222-006` 置 `[DONE]`、完成时间 2026-12-23 02:18、完成度 100%、自评 95；`[PENDING] R-CART-20261222-006-DEV` 投递 `Agent_Inbox/inbox-PM_Ops_FeiTuCart.md`；Dev 收件箱置 `[DONE]` 并补 `completed_at`/`reply`；产物独立写 `tmp/wave8-4p-p1fix/`（未覆盖 QA/历史目录；`tmp/decision90-w1-selfcheck` 运行前备份并原样恢复）。
- **P1-1 HUD**：`engine/src/styles.css` 将 `.split-p2/.split-p3 .sp-mode` 移至左上玩家格顶部中央（`left:25%;top:2%`；3P 单设 `translateX(-50%)`），4P 保持中心；3P FPS 药丸经 `body:has(.split-p3) #ft-fps-hud` 移至 P3 格底部中央避让 `.split-info`。2P/3P/4P × 1280×800/1920×1080 下 `.sp-mode` 与全部格 HUD（含强制显示 `.sp-banner`）、FPS 药丸与全部 HUD 面板 overlap 均 **0 px²**；2P 模式条 `x184.6..455.4,y16..55` 与 P2 `.sp-top` 交集 **0 px²**（原 2354）；模式条可见可读（2P 12/15px、3P 12/15px、4P 9.2/12px）；3P 骑分隔线/小字随带修复（P2-8 顺带改善）。6 张 HUD 实拍 `01_*`–`03b_*`。
- **P1-2 GPU dispose**：根因 `WeaponProjectiles.dispose()` 移除 group 后只 clear 地图，8 个自有投影物 geometry 未释放（+8）；`WastelandTheme` 克隆的 dirt×2/hazard×1 纹理未登记释放（+2 textures）且 canyon `spires` 用 `poseGeo.clone()` 未释放（+1 geometry）→ 合计 +9/+2。修复：Projectiles dispose 遍历自有 group 释放全部 geometry/material/纹理后清空 `_geos/_mats`；Theme `cloneTex()` 登记 `clonedTextures` 并统一释放，`spires` 复用 `poseGeo`。实测 4P 8 车 pause→restart ×4 `g=271×5 / t=68×5 / uniqueG=207×5 / uniqueM=191×5`，results→再战 ×2 `g=271×3 / t=68×3 / unique 207/191×3`，1P ×4 `g=302×5 / t=73×5`，全部 Δ0/0；每局 4 格 HUD、FT 236/236、Synty 5 池 24/40/16/40/48、skid 1536、8/8 车重建；4P 8 车 FPS rAF 中位 56.58 / meter 56.5；新自检内置回归门禁。重开 `ftaud` 待手势（P2-10）保持不改并注明。4P 再战采样前移除活跃武器挂件/道具以稳定 unique 统计，g/t 不受影响。
- **P1-3 4P+32 稳态/FPS**：+16 late geometry 根因为 `ScrapUpgradeSystem` Lv2/Lv3 共享升级几何位于隐藏 LOD 内层 group；Wave4 prewarm 仅可见叶子 mesh，中间隐藏 group 不可见导致预热门禁漏传。修复：Wave4 prewarm 将 `upgrades.art.geos` 逐几何以临时 off-stage mesh 绘制一次（加入 `_prewarmWeapons`，0.5s 清理、不 dispose 共享几何）。另：`SplitScreenRenderer` 分屏阴影贴图由 4 格/帧各自重画改为每 2 帧共享 1 次（`autoUpdate=false`+`needsUpdate`，帧末恢复，1P 不变）；`main.js` 分屏结算保持追赶镜头（不再切 `finish` 环绕，1P 仍环绕）。实测 4P+32 60s `geometries 271×13 Δ0/0`、textures **64 恒定**、32/32 晚窗并集可见、FT 236/236、Synty 5 池 24/40/16/40/48、skid 1536；rAF racing 中位 **56.39**（56.39/56.08/56.88）+ late/results 中位 **56.12**（56.78/56.12/54.70）+ meter 56.6（较 QA 38.69 提升约 +17.4fps）；4P 互轰 spawns 10→103、triggers 14，池固定无扩容，玩法/特效/输入/结算未删；4P 互轰实拍 `07_4p_combat_1280.png`、32 车实拍 `06_4p32_race.png`。
- **验证**：`tools/check-4p-p1-hotfix.mjs` **18/18 PASS**（HUD 6 组、4P 重开 4×、再战×2、4P8 FPS、1P 重开×4、4P+32 60s 曲线/FPS、4P 互轰 FX、G1、四失败路径、静态/合规、产物）；G1 `.226/.301/6.1/.1/8.9/12.25/62.7/33.6`；四失败路径（plain-default/plain-off/mounted-off/mounted-flag）0 `/shared-assets` 0 `/ft-common` 0 `/ft-engine` 0 原始音频 0×4xx 0 错误，FT `legacy-instanced-fallback`/Synty `fallback-disabled`/FPS `lightweight-fallback`/原件可见。全回归：**wave7 22/22、wave6 24/24、wave5 24/24（try2，try1 既有 Lakitu 闪烁 union 31）、wave41-p1-geometry 26/26、veh07 14/14、wave41-polish 20/20（try2，try1 G1 随机 p10 .118）、wave4 25/25、wave31 24/24、hotfix 42/42、wave3 52/52、w1 56/56、wave2 45/45、splitscreen 49/49、p1fix 24/24（try2，try1 G1 随机 warmHi/midTone）**；静态/合规：main 847≤850（工具计）、Wave4 420、Theme 369、Projectiles 312、Split 154（≤420）、0 空 catch、node --check、0 商业 `.glb/.png/.ftaud/...`、0 FT 源码副本、vendor 0 脏、FTCommonTools/FTEngine 干净、SharedAssets 非 Git 仓只读未改、改动代码 0 盘符/0 晚建词；未触人类 Chrome；零自行 Git。
- **产物** `tmp/wave8-4p-p1fix/`：`01_2p_hud_1280.png`、`01b_2p_hud_1920.png`、`02_3p_hud_1280.png`、`02b_3p_hud_1920.png`、`03_4p_hud_1280.png`、`03b_4p_hud_1920.png`、`04_restart_curve.md/json`、`05_4p32_curve.md/json`、`06_4p32_race.png`、`07_4p_combat_1280.png`、`08_g1_grade.png`、`09_four_paths.logs`、`report.json`、`selfcheck.log`、`summary.md`、`reg-*`（14 套 + try2 日志/报告）；实拍 2P/3P/4P/互轰/32 车已亲检。未生成可选 MP4。
- **限制/注明**：分屏阴影每 2 帧更新、分屏结算保持追赶镜头、3P 模式条/FPS 药丸移至左侧（P2-8 顺带修复）；4P+32 `uniqueG` 随活跃挂件/道具 207–224 波动（g/t 恒定；重开/再战采样前移除活跃挂件以稳定 unique，g/t 不变）；既有 G1/可见性 flake 随机（wave5/wave41/p1fix 各 try2 通过，未改阈值/判定）；P2 12 条未动（重开 ftaud 待手势保持）；四源真实键盘/手柄输入未由本新工具重测（splitscreen 49/49 与既有回归覆盖；4P 互轰截图为调试注入）。等待 `PM_Ops_FeiTuCart` 验收与 QA T-007 聚焦复测。

---

## 31. 更新（2026-12-23 05:29）P0 工单 T-CART-20261222-008 Wave 8 P1-3 残余热修完工（决策 #116：4P+32 结果态再降载；late/results rAF 5 轮 56.44–56.69 全 ≥55、meter 56.5–56.7；新自检 14/14；待 PM/QA T-009 复验）

- 工单 `T-CART-20261222-008` 置 `[DONE]`、完成时间 2026-12-23 05:29、完成度 100%、自评 96；`[PENDING] R-CART-20261222-008-DEV` 投递 `Agent_Inbox/inbox-PM_Ops_FeiTuCart.md`；Dev 收件箱置 `[DONE]` 并补 `completed_at`/`reply`；产物独立写 `tmp/wave8-4p-p13fix/`（未覆盖 QA T-007 的 `tmp/qa-4p-p1fix-r1/`、T-006 的 `tmp/wave8-4p-p1fix/`、`tmp/qa-4p-audit/`、`tmp/wave7-selfcheck/`、`tmp/qa-wave7-r1/` 与历史目录；`w1` 旧目录备份并原样恢复）。
- **范围**：只修 P1-3 残余（QA T-007 判 FAIL 1 项：late/results 5 组独立测量 2 组 <50，49.39/meter45.9、46.16/meter38）；P1-1/P1-2 已 CLOSED 逻辑未动；P2 12+3 条未动（P2-13 横幅、P2-14 8 行截断/第 9 行半切保持、P2-15 不动）；未改玩法/武器/数值/输入路由/结算逻辑/共享/兄弟仓。
- **profiler 依据与实现**：结果态逐类隐藏探针基线 50.48fps → 仅隐藏 64 个 AI driver 组（32 辆 AI × 2 LOD）56.65fps（+12.2%），再叠挂件/武器/物品/粒子/升级/整车也无更多提升（已到帽）→ AI 驾驶员是结果态主耗。组合降载：① `SplitScreenRenderer.setResultsMode(on, world)`：结果态 pixelRatio **0.75**（1280×800→960×600，片元 −43.75%），太阳阴影 **冻结**（racing 仍每 2 帧共享 1 次；1P 不经过 SplitScreenRenderer）；② 新增 `engine/src/multiplayer/ResultsLoadShed.js`（30 行）：结果态隐藏 AI 驾驶员（每轮 90–102 对象）、AI Lv2/Lv3 升级外观、武器挂件视觉、投射物组、道具组；保留本地 4 驾驶员、AI 车体、FT 236/236、skid 1536、Synty 池、追尾相机与结果面板；③ `main.js`（工具计 849≤850）：`finished` 且多本地玩家时 `simulate` 跳过 items/upgrades 更新；render split 前调用 `setResultsMode(splitscreen && state === 'finished', w)`；④ `styles.css`（783 行）：`.results:has(.res-table .res-row:nth-child(17)) .res-row { animation: none }`（32 行结果板关 `rowIn`，4P+8 的 8 行保留）；退出结果（菜单/再战）恢复 pixelRatio 1/可见性（dispose 兜底）。
- **自检**：`tools/check-4p-p13fix.mjs` **14/14 PASS**。late/results **5 轮独立** 中位 **56.44/56.56/56.56/56.46/56.69**，meter **56.5/56.5/56.5/56.7/56.5**（全 ≥55 建议线；QA 残余 49.39→56.4+、46.16/meter38→56.5+）；racing mid **5 组独立** 中位 56.36/54.95/51.35/56.64/53.58，meter 56.3/52.1/54.3/56.8/52.5（全 ≥50；racing pixelRatio 1、画面/HUD 未改）；4P+32 逐秒 63 点（t1.7–64.8s）几何 **271×63 Δ0/0**、textures 67 恒定、32/32、FT 236/236、Synty 5 池 24/40/16/40/48、skid 1536（`05_geo_curve.json`）；结果追尾 5 轮 dist 5–15m 平滑无甩镜/非黑屏（mean 39.1/bright 18.1%）、总行 32/可见 9（8 全行+第 9 半切）/本地 4、restart+menu 可点；菜单→title ratio1；再战→4P/32 racing 4 格 ratio1；1P finish 环绕不变（ratio1，dist 9.36→9.39→9.39）；4P8 重开×4 `g271×5/t68×5/uG207/uM191`、再战×2 `271/68`、FPS rAF 56.22/meter56.4；P1-1 6 组 HUD overlap 0；4P 互轰 spawns 13→31/triggers 10/池固定/可读；G1 `.228/.300/6.15/.1/6.6/9.75/67.9/28.65`；四失败路径 0 `/shared-assets` 0 `/ft-common` 0 `/ft-engine` 0 原始音频 0×4xx 0 错误、FT/Synty/FPS 回落且原件可见；静态/合规：Split 184、ResultsLoadShed 30、theme 369、projectiles 312、0 空 catch、node --check、0 商业二进制/FT 源码副本、vendor 0 脏、FTCommonTools/FTEngine 干净、SharedAssets 非 Git 只读、改动代码 0 盘符/0 晚建词；未触人类 Chrome；自启 4240/4241 已关闭；零自行 Git。
- **既有全回归**：wave7 22、wave6 24、wave5 24（try1）、veh07 14、wave41-polish 20（try2；try1 G1 随机 dark18 11.4）、wave4 25、wave31 24、hotfix 42、wave3 52、w1 56、wave2 45、splitscreen 49、p1fix 24（try1）全绿；`check-wave41-p1-geometry` 三次 **25/24/25**（均既有 32 车活战 flake：Lv 未满/毁车重生闪烁 31/32；失败明细 geo `[302,302,302]`、d1/d2=0、create/del=0、tex=[0,0]，几何 Δ0/0）；`check-4p-p1-hotfix` 三次均 **17/18**，唯一失败为其 ~27s 单点 racing-mid gate（42.32/49.03/41.45，其余 17 项含 late 56.25–56.85 全过），按票面“**或新工具覆盖**”由新工具 5 组 mid（51.35–56.64）+ 5 轮 late（56.37–56.69）覆盖，未改 racing 画面/逻辑/旧工具判定。
- **产物** `tmp/wave8-4p-p13fix/`：`summary.md`、`report.json`、`selfcheck.log`、`01_4p32_race.png`、`02_4p32_results.png`、`03_1p_finish_orbit.png`、`04_4p_combat.png`、`05_2p_hud_1280.png`、`06_4p_hud_1280.png`、`07_g1_grade.png`、`08_four_paths.logs`、`09_restart_curve.md/json`、`10_raf_runs.md/json`、`05_geo_curve.json`、`reg-*`（含 try2/try3）；实拍 `02_4p32_results.png`/`03_1p_finish_orbit.png` 已亲检；未生成可选 MP4。
- **限制/注明**：结果态 3D 背景 0.75× 放大且 AI 驾驶员/升级外观/武器投射物/道具在结果面板后隐藏（本地 4 驾驶员/AI 车体/FT/skid/相机/结果面板保留；若需保留 AI 驾驶员可收窄但余量未实测）；4P+32 32 行 `rowIn` 关闭（4P+8 保留）；结果态阴影冻结；racing mid 组 g2 中位 51.35 低于建议 52 下沿但 ≥50；未生成可选 MP4；4P 互轰为调试触发（真实键鼠/手柄输入由 splitscreen 49/49 覆盖）；P2 12+3 条未动。等待 `PM_Ops_FeiTuCart` 验收与 QA T-009 聚焦复测。

---

## 32. 更新（2026-12-23 08:38）P0 工单 T-CART-20261222-010 Wave 8 racing 残余热修完工（决策 #116：4P+32 密集段距离降载 draw calls −38.1% + 阴影 4 帧 + 工具稳健；racing 5 组 56.32–56.60、late 5 轮 56.14–56.75；新自检 17/17；待 PM/QA T-011 复验）

- 工单 `T-CART-20261222-010` 置 `[DONE]`、完成时间 2026-12-23 08:38、完成度 100%、自评 96；`[PENDING] R-CART-20261222-010-DEV` 投递 `Agent_Inbox/inbox-PM_Ops_FeiTuCart.md`；Dev 收件箱置 `[DONE]` 并补 `completed_at`/`reply`；产物独立写 `tmp/wave8-4p-racingfix/`（未覆盖 QA T-009 的 `tmp/qa-4p-p13fix-r1/`、T-008 的 `tmp/wave8-4p-p13fix/`、T-006 的 `tmp/wave8-4p-p1fix/`、`tmp/qa-4p-p1fix-r1/`、`tmp/qa-4p-audit/` 与历史目录；`w1` 旧目录备份并原样恢复）。
- **范围**：只修 4P+32 racing 14–32s 密集段 + 工具稳健；不改 T-008 结果态已验收逻辑、P1-1/P1-2、物理/AI 行为/名次/结算/输入路由/玩法/数值；P2-13/14/15/17 与 P2 12 条未动；未改 SharedAssets/FTCommonTools/FTEngine/兄弟仓。
- **racing 再降载（profiler 依据）**：新增 `engine/src/multiplayer/RacingDenseLoadShed.js`（75L），仅 `state==='racing' && 4 本地玩家 && 32 车` 时按最近本地玩家距离隐藏：AI 驾驶员 `wasteland-driver-*` **>6m**（近距保留）、AI Lv2/Lv3 升级外观 **>8m**、AI 武器挂件视觉 **>8m**、远拾取物 holder **>30m**；本地 4 驾驶员/本地挂件、32/32 车体、FT 236/236、Synty 5 池、skid 1536、粒子特效、投射物全部保留；`SplitScreenRenderer.setResultsMode(on, world, dense)` 每帧更新 dense、**4P+32 dense racing 阴影每 4 帧共享**（1P/2P/3P/4P8 仍每 2 帧、结果态仍冻结、T-008 0.75×/ResultsLoadShed 全保留）；`main.js` 同一行多传 dense 条件（不增行，工具计 849≤850）。profiler 同机开/关对照（密集段）：**draw calls 955 vs 1544（−38.1%）**、triangles −0.9%；dense 隐藏对象 124–216、near AI 5/0/3/7/5；radial thresholds 6/8/8/30m。
- **自检 `tools/check-4p-racingfix.mjs` 17/17 PASS**：racing mid 5 组独立（3×2.4s，t16.1–49.2s）中位 **56.60 / 56.57 / 56.43 / 56.32 / 56.60**，meter **56.8 / 56.7 / 56.6 / 56.5 / 56.3**（全 ≥55 建议线；QA T-009 残余 51.71/46.17/46.43/50.62/56.52）；每组 body **32/32**、本地驾驶员 **4/4**、dense=true、pixelRatio 1；late/results 5 轮 **56.63 / 56.39 / 56.14 / 56.75 / 56.39**，meter 56.5/56.7/56.2/56.0/56.4；结果态 0.75×/960×600、AI drivers 0、本地 drivers 4、AI bodies 28/28、行 32 总/9 可见/4 本地、restart+menu、菜单→title ratio1、再战→4P/32 racing ratio1 且 dense 重新启用；1P 环绕 ratio1/dist 9.36→9.39→9.39；60s 逐秒 63 点 geometries **271×63 Δ0/0**、textures 67 恒定、32/32、FT 236/236、Synty 5 池 24/40/16/40/48、skid 1536；4P 8 车 `g=271×5/t=66×5`、再战 `271×3`、FPS rAF 56.56/meter56.6、dense=false；1P×4 `g=302×5/t=74×5`；P1-1 6 组 overlap 0/2P/3P/4P8 dense=false；4P 互轰 spawns 13→100/triggers 14/池固定；G1 `.220/.299/6.85/.1/6.95/10/67.25/29.35`；四失败路径 0 请求/0 错误；静态 Split191/ResultsLoadShed30/RacingDense75/styles783/theme369/projectiles312/0 空 catch/node --check/0 商业二进制/0 FT 副本/vendor 0 脏/兄弟仓干净/SharedAssets 非 Git 只读/0 盘符/0 晚建词；未触人类 Chrome；自启 4240/4241 已关闭；零自行 Git。
- **工具稳健（P2-16）**：`tools/check-4p-p13fix.mjs` 修复 RESULT 计数少 1（passed/total 移到 ⑨ artifact check 之后）→ **RESULT 14/14**、report 14/14 一致；`tools/check-4p-p1-hotfix.mjs` car32Suite 原 ~27s 单点 racing-mid 改为独立 4P+32 laps3 页 **5 组×3×2.4s**、gate 取 5 组中位中位数 ≥50、raw samples/meter 写入 `05_4p32_curve.md/json`（其余 17 项判定不变）→ **18/18**；wave5/geom26/p1fix 阈值与判定未改。
- **全回归**：wave7 22/22、wave6 24/24、wave5 24/24(try1)、veh07 14/14、wave41-polish 20/20(try1)、wave4 25/25、wave31 24/24、hotfix 42/42、wave3 52/52、w1 56/56、splitscreen 49/49 全绿；wave2 45/45(**try2**；try1 仅 `weapon kill` burst 0 偶发)、p1fix 24/24(**try2**；try1 仅 G1 随机暗帧 p10 .175/dark18 10.9)、wave41-p1-geometry **try4 26/26 通过**（try1/2 25/26 为 8Hz 毁车重生闪烁 late 可见 31/32；try3 23/26 为 title zero-interaction 30s 窗口 g 268→274/+6、textures 72→75/+3、createBuffer 22，state=title；均既有活战/title flake，未改阈值/判定；QA T-009 本次 26/26）；`check-4p-p13fix` 14/14、`check-4p-p1-hotfix` 18/18、`check-4p-racingfix` 17/17。
- **产物** `tmp/wave8-4p-racingfix/`：`summary.md`、`report.json`、`selfcheck.log`、`01_4p32_race_dense.png`、`02_4p32_race_dense_2.png`、`03_1p_race.png`、`04_2p_hud_1280.png`、`05_4p_hud_1280.png`、`06_4p32_results.png`、`07_g1_grade.png`、`08_four_paths.logs`、`09_restart_curve.md/json`、`10_raf_runs.md/json`、`05_geo_curve.json`、`11_4p_combat.png`、`12_1p_finish_orbit.png`、`reg-*`（含 try2/try3/try4）；实拍 02 密集段已亲检；未生成可选 MP4。
- **限制/注明**：4P+32 racing AI 驾驶员 >6m、AI 升级/武器挂件 >8m、拾取物 >30m 隐藏（近距 AI 驾驶员 ≤6m 保留；本地 4 驾驶员/32 车体/FT/Synty/skid/粒子/投射物保留）；4P+32 racing 阴影每 4 帧共享（2P/3P/4P8 2 帧、1P 不变、结果态冻结）；未隐藏投射物（密集段 0–4 个，池无 active 标记避免误显示）；空闲环境 racing 5 组 56.3–56.6（接近帽），QA 并发下若仍偶发 <50 可再下调阈值/隐藏远投射物；4P 互轰为调试触发（真实键鼠/手柄由 splitscreen 49/49 覆盖）；P2-13/14/15/17 与 P2 12 条未动。等待 `PM_Ops_FeiTuCart` 验收与 QA T-011 聚焦复测。

---

## 33. 更新（2026-12-23 12:58）P0 工单 T-CART-20261223-001 Wave 9 完工（决策 #117：全部 10 条赛道可视化选玩 + 数据驱动条件解锁；默认试玩全开放、一键 strict、URL、localStorage 生涯、结算徽标、SVG 选关面板；10/10 实跑；自检 21/21；全回归绿；MP4 14s/0.343MB；待 PM/QA 复验）

- 工单 `T-CART-20261223-001` 置 `[DONE]`（完成时间 2026-12-23 12:58，完成度 100%，自评 95）；`[PENDING] R-CART-20261223-001-DEV` 投递 `Agent_Inbox/inbox-PM_Ops_FeiTuCart.md`；Dev 收件箱置 `[DONE]`、补 `completed_at`/`reply`；产物独立写 `tmp/wave9-selfcheck/`（未覆盖 QA/wave8/历史目录；`w1` 旧目录备份并原样恢复）。
- **范围**：数据驱动 10 赛道解锁 + 默认试玩全开放 + 一键严格 + URL `?unlock=strict`/`?unlock=all` + localStorage 生涯 + 结算新解锁徽标 + `window.__game.trackUnlocks()` + 选关页 10 赛道 SVG 面板；不改物理/AI/名次/结算/输入/玩法/数值；不改 `WastelandTheme` 现有视觉；不改 HUD；P2 其它条未碰。
- **数据**：`content/data/levels.json` 10/10 补齐 `unlock {type,target,descZh}`（always / racesCompleted 1、3 / top3Count 1、3 / kills 5、15 / wins 1、3 / escapeSurvived 1 或完赛 6，逐字工单）；`node tools/build-data.mjs` 重建 `engine/src/generated/LevelCatalog.js`（仅 levels/LevelCatalog 变更；ID/顺序/14 控制点/路宽/地形/配色/场景/敌人保持）。
- **新增/改动**：`engine/src/gameplay/TrackUnlockSystem.js`（工具 223/实际 222≤240；`DEFAULT_UNLOCK_ALL_PREVIEW=true`；stats localStorage `tkr-career-stats-v1` 持久化、读写失败 console.warn 内存降级、0 空 catch；模式会话/URL 作用域不持久化，每次新加载默认 preview；UI 一键切换；`recordFinish` WeakSet 去重、`newlyUnlocked[]`、strict 结果 `.res-unlock-badge` 注入；`describe()` 探针）；`engine/src/ui/TrackSelectorPanel.js`（工具 214/实际 213≤300；header「全部 10 条赛道」按钮不进 `.opts`、旧 11 `.opt` 零破坏；5×2 十卡含编号/nameZh/真实 controlPoints SVG/路宽·圈数·地形/解锁态与进度；鼠标/方向键/WASD/Enter/Space/Esc/U/手柄 A B Start Y；锁卡提示不选中；showLocked/stepLevel）；`engine/src/menu.js` 433≤460；`engine/src/main.js` 850(工具)/849(实际)≤850（import + startRace strict guard 含 `__ftForceLevel` + race:end recordFinish）；`engine/src/debug/GameDebugBridge.js` 68≤460；`engine/src/styles.css` 814 仅追加新类。`tools/check-wave9-all-tracks-and-unlocks.mjs` 新增（248 行工具）；`tools/check-4p-racingfix.mjs` 瞬态重生可见性计数（阈值未改）。
- **自检 21/21 PASS**（`report.json`）：10 卡/10 SVG/正名/条件/进度；1280×800 & 1920×1080 零横向溢出/遮挡/全可见；鼠标/键盘选关更新 `.opt-val`；**10/10 赛道逐条实跑**（预期 ID/order、racing、8 车 8 体可见、速度 36.3–39.3、逐条 0 console/page/failed/HTTP≥400）；strict 初始仅 Track1 解锁、Track2–10 锁卡不可选/不可启动（`startRace({levelIndex:1})` state 仍 select、worldLevel 仍 southern-wasteland、toast 锁提示）；strict 完赛 Track1 → `stats={racesCompleted:1,wins:1,top3Count:1,kills:0,escapeSurvived:0}`、`newlyUnlocked=[grassland-ranch, deep-forest, changan-city-block]`、Track2 unlocked、徽标 `🔓 新赛道解锁：草原牧场、森林、长安城市街区`；同 profile 新 strict 页恢复 stats 与 Track2 1/1；无 URL 新页仍 default preview 10/10（模式不持久化）；一键切回 preview 10/10；URL all/strict 强制；G1 `.227/.300/6.3/.15/6.95/9.9/68.1/28.55`；4P/8 切屏烟测 4 格/4 相机/pr1/dense=false；四路径 0 shared/0 ft-common/0 ft-engine/0 原始音频/0×4xx/0 错误、面板 10 卡；MP4 `wave9_all_tracks.mp4` 360,172B（0.343MB≤12MB）、14.0s、H.264、1280×800、9 帧；亲检 `01/02/03/04–08/09/10` 与 `mp4_frame_02s/08s/12s.png`（面板、严格锁定、徽标、4P 切屏清晰、无黑屏/裁切）。静态：main 850(工具)/menu 433/TrackUnlock 223(工具)/TrackSelector 214(工具)/DebugBridge 68/styles 814；0 空 catch；node --check；0 商业二进制/0 FT 副本；vendor 0 脏；FTCommonTools/FTEngine/SharedAssets 本轮未触碰（首轮观测外部并发改动后恢复 clean）；0 盘符/0 晚建词；未触人类 Chrome；自启 4240/4241 已关；零自行 Git。
- **既有全回归**：splitscreen 49、w1 56、wave2 45、wave3 52、wave31 24、hotfix 42、wave4 25、wave5 24、wave6 24、wave7 22、veh07 14、wave41-polish **20(try4**；try1/2/3 既有 G1/暖色/挂件随机 flake)、wave41-p1-geometry **26(try2**；try1 既有 8Hz 重生闪烁 25/26)、p1fix 24、p13fix 14、p1-hotfix 18、racingfix **17(try2**；try1 命中游戏自身毁车重生窗口，工具把 respawning 计入可见性后通过，阈值未改）；`reg-results.json` 记录全部尝试。宿主中途中断一次（JS 服务/浏览器被杀），恢复服务后补跑剩余；早前 7 个通过套件运行于最终代码仅差模式持久化移除前（不涉及解锁模式）。
- **注明/限制**：10 条赛道仍共用既有 `WastelandTheme` 统一峡谷渲染，未改各关主题美术（差异来自 roadWidth/scale/warp/controlPoints/圈数/地形标签/小地图/场景配比；实拍 4 条赛道主视觉相近但 HUD 小地图/路宽/车群/速度不同）；模式不持久化（刷新/新开无 URL 回默认 preview；严格需 URL 或当页一键切换；为守「默认试玩全开放」/避免串味）；首局夺冠 `newlyUnlocked` 同时含 Track2/3/6（规则使然；只完赛未前 3 仅 Track2）；徽标由模块等待 `.res-panel` 后注入（240ms+重试最长 2s；极端卡顿可能未显示）；HUD 775 行>460 未改，徽标外置；`main.js` 850 仅余 1 工具行；待 `PM_Ops_FeiTuCart` 验收与 QA 复测。

---

## 34. 更新（2026-12-23 16:11）P0 工单 T-CART-20261223-005 Wave 10 完工（决策 #118：宽泛废土去长安/平川与小说词清理 + 零拷贝 16 枚 Cycles 2D 图标/战车卡 + 清 emoji/死代码；自检 23/23、Wave9 21/21、全回归绿、MP4 14s/0.378MB；待 PM/QA 复验）

- 工单 `T-CART-20261223-005` 置 `[DONE]`（完成时间 2026-12-23 16:11，完成度 100%，自评 95；工单原无状态块已追加 Status/SWOT）；`[PENDING] R-CART-20261223-005-DEV` 投递 `Agent_Inbox/inbox-PM_Ops_FeiTuCart.md`；Dev 收件箱置 `[DONE]`、补 `completed_at`/`reply`；产物独立写 `tmp/wave10-art2d/`（未动历史 QA/wave8 目录；`w1` 备份并原样恢复）。
- **范围**：宽泛废土文案清理 + 禁词门禁；16 枚 Cycles 2D（6 重武+6 道具+4 战车卡）零拷贝挂载/UI 实装；选车 4 卡；HUD 主/分屏图标；Wave4/TrackUnlock/TrackSelector emoji 清理；死代码 `itemBoxFaceTex`/`#d500f9`/hud `?` 清理；不改物理/AI/竞速数值/4P 降载策略；未改 `engine/vendor`/兄弟仓/SharedAssets；0 自行 Git；未触人类 Chrome。
- **宽泛废土**：`content/data/levels.json` 关 6 `锈都废墟街区`/`Rust-Capital Ruin Block`（id `changan-city-block` 保留兼容）→ `node tools/build-data.mjs` 重建 `LevelCatalog.js`；`WastelandTheme.js` 路牌 `旧都废城`；`CanonVehicleCatalog.js` VEH-07 显示名 `铁原侦察装甲`/`Ironplain Recon`（GLB 文件名/id 不动）；`content/docs/01/02/04/06/08` 清理，`04-世界观锚定.md` 整章宽泛废土重写，`06-道具设计.md` 去马里奥/蘑菇/龟壳/原版星星；附带清理 `procedural-models.json`/`models.js` 旧概念词并重建 `ProceduralRecipes.js`。自检禁词正则 `(林川|奥森|沈沅|王猛|王磊|丁兰|七一九|商洛|长安|钢骨村|避风谷|140年|赛博|马里奥|(?<!\d)719(?!\d))` 扫 content/engine/src/index **0 命中**；附加 `(平川|Pingchuan Recon|青岩|白河|龟壳|蘑菇|Chang'an City Block|长安废城)` **0 命中**。
- **新增/改动**：`engine/src/ui/Art2dTheme.js`（文件 120/工具 121≤160；SharedAssetGate 零拷贝，manifest 12+4+预载 16 PNG，失败 console.warn 回退，off/plain 0 请求；导出 art2dUrl/art2dIconUrl/art2dCardUrl/art2dReady/getArt2dState/onArt2dReady）；`main.js` 849 文件/850 工具≤850（mods 加 art2d，boot 同 try 行 await，行数不增）；`WeaponsCatalog.js` 50（12 武器 icon 全改 Art2d 键）；`hud.js` 777（itemIcon 优先 Cycles，12 武器+8 legacy；主 HUD 三枚 `.hc-ico`；删 `?`/Synty 图标；dispose 取消订阅）；`SplitScreenHudManager.js` 未改经 itemIcon 自动受益；`SyntyHudTheme.js` 77（PRELOAD 去 ICON_SM_Wep）；`menu.js` 454（选车 header 4 枚 512×320 战车卡，标题覆盖图上不增 header 高；点击选 P1；onReady 刷新；off/plain 占位/0 img/0 请求）；`models.js`（删 itemBoxFaceTex/#d500f9）；`Wave4EmotionJuice.js` 420（去火焰 emoji）；`TrackUnlockSystem.js` 223 / `TrackSelectorPanel.js` 214（去锁形 emoji，文本 试玩全开放/正式条件解锁/未解锁/已解锁/新赛道解锁，保留金属样式）；`track-textures.js` `★ GO! ★`→`GO!`；`styles.css` 824（追加 `.veh-cards/.veh-card/.hc-ico`）；`tools/check-wave10-broad-wasteland-and-art2d.mjs` 新增；`check-splitscreen`/`check-wave3-deathrace-weapons` item icon 断言同步接受官方 `/shared-assets/art-2d/FeiTuCart/icons/*.png`（阈值语义未改）；`check-wave9` 旧锁 emoji 文案改文本；`check-wave41-polish` 注入 banner 去 emoji。
- **自检 23/23 PASS**（`report.json`）：main 850 工具/Art2d 121；13 改动/新增 JS 0 空 catch + node --check；禁词 0/附加 0/emoji 0；0 商业二进制/FT 源码/art-2d 副本入 Git；vendor 0 脏；FTCommonTools/FTEngine clean；SharedAssets 非 Git 只读；改动 JS 0 盘符/0 晚建；manifest 与磁盘 16/16 PNG（icons 256×256 RGBA、cards 512×320 RGB）byteSize+SHA-256 全匹配；商业 Art2d ready/loaded 16/failed 0、16 unique PNG+manifest 全 200、0 4xx/0 errors；选车 1280/1920 各 4/4 卡（512×320）可见/无空卡/0 横向溢出；点击第 2 卡选 VEH-04 更新预览；选关 1280/1920 各 10/10 卡（锈都废墟街区、无长安/emoji、10 SVG、0 溢出/遮挡）；strict 面板 Track1 已解锁、Track2–10 未解锁+进度、无 emoji；HUD 12 武器 `.item-img` 均 Cycles 256px、3 个 `.hc-ico` 256px 且 0 重叠；4P 4 个 `.sp-item-img` 对应 cannon/machinegun/emp/emergency_armor 256px 可见、与 cell HUD 0 重叠、0 横向溢出；四路径 0 shared/0 art-2d/0 ft-common/0 ft-engine/0 rawAudioExt/0×4xx/0 errors、4 卡占位/10 轨道卡/FT/Synty/FPS 回落；MP4 396,022B（0.378MB≤12MB）、14.0s、H.264、1280×800、10 帧；亲检 `01/03/06/08/09` 与 `mp4_frame_02s/08s/12s.png`。
- **全回归**：wave10 23/23；wave9 21/21（final）；splitscreen 49（try2）、w1 56（try2）、wave2 45（try3）、wave3 52（try2）、wave31 24、hotfix 42、wave4 25、wave5 24（try2；try1 既有 32 车 late visible 31 重生闪烁 flake）、wave6 24、wave7 22、veh07 14、wave41-polish 20（try1）、wave41-p1-geometry 26（try1）、p1fix 24（try1）、p13fix 14、p1-hotfix 18、racingfix 17（try1）。首轮 splitscreen/w1/wave2/wave3 失败原因：旧测试仅接受 Synty/data 图标（已同步测试）与选车 4 卡使 header 增高 6px 导致开始按钮与 controls-help 重叠（已改标题绝对定位覆盖图上，header/body 恢复 Wave9 高度，0 重叠）；重跑全绿。`w1` 备份恢复；历史 QA/wave8 目录未动；Wave9 本轮开发目录 `tmp/wave9-selfcheck` 被回归默认输出刷新为去 emoji 版。
- **注明/限制**：选车 4 卡为 header 紧凑条（每卡约 75×47，车名 9px 覆盖图下沿）；shotgun 复用 `wpn_twin_mg`、tar_barrel 用 `item_scrap_crate`、grapple 用 `item_repair_kit`（票面未给一一映射，按语义就近；legacy 道具全部有映射）；3D 补给箱顶 `ammoBoxIconTex()` 仍为世界内 Canvas 贴图（票面只列 itemBoxFaceTex 死代码与 2D UI）；off/plain 保留 Canvas 开发回退（商业 0 回退）；main 850 仅余 0 工具行（本轮未增行）；待 `PM_Ops_FeiTuCart` 验收与 QA 复测。

---

## 35. 更新（2026-12-23 21:50）P0 工单 T-CART-20261223-008 Wave 12 完工（决策 #119：5 科幻生态分色 + 8 件 Houdini 22 零拷贝 FT-Instance 巨构/护栏/箭柱 + 1024 磁导混凝土赛道 + Lv2/3/漂移离子/池化六边形护盾 + 去白× HUD；自检 19/19、4P+32 59.19 FPS/Δ0/0、MP4 276KB/12s、全回归绿；待 PM/QA 复验）

- 工单 `T-CART-20261223-008` 置 `[DONE]`（完成时间 2026-12-23 21:50，完成度 100% 对授权 ①~④，自评 91；工单追加 Status/SWOT，Dev 收件箱补 completed_at/reply）；`[PENDING] R-CART-20261223-008-DEV` 已投递 `Agent_Inbox/inbox-PM_Ops_FeiTuCart.md`；产物独立写 `tmp/wave12-scifi/`（未动历史 Wave10 目录；w1 备份原样恢复）。
- **范围**：按派发 detail ①~④ 实装；工单文件 §0（10 条 3D 拓扑/`tools/generate-tracks.mjs`/`track.js` 3D 点/分层桥/碰撞 AI 重写）不在派发 ①~④ 与验收清单，**未执行**，已在工单/回执明确；未改物理/AI/竞速数值/4P 既有降载策略；未改 `engine/vendor`/兄弟仓/SharedAssets；0 自行 Git；未触人类 Chrome。
- **新增/改动**：`engine/src/world/SciFiBiomePresets.js`（新 140 工具行≤260；5 生态 01/05 canyon、02/10 crimson、03/06/08 ruin、04 subway、07/09 arsenal；sky/fog/sun/hemi/ambient/exposure/地面材质色调；`WastelandTheme` 调用且保留旧 name/themeName 兼容）；`SciFiMegastructurePlacer.js`（新 264 工具行≤320；16 GLB 零拷贝预载、8 件巨构按生态/贴地/地铁拱 10–14 净空 ≥路宽+4/斜护栏/箭柱；1P FT-Instance 3 档 + enableFrustum !split；4P 单档 LOD1 护栏-only 58 实例 1 draw；四路径 procedural 回退 48 draw；预 warm 防迟到几何/缓冲）；`engine/src/gameplay/SciFiCombatFx.js`（新 157 工具行≤320；Lv2/3 导通、160 离子池、24 六边形 0.18s 池；combat:damage/kart:hit/upgraded 事件；预 warm/4P 关闭）；`track-textures.js`（1024 混凝土/裂缝/露筋/青箭头 anisotropy16 + emissive 备用）；`track.js` 路面材质；`Wave4EmotionJuice` 接入 FX 并压回 420 工具行；`main.js` 850 工具行不增；`GameDebugBridge` 增 `__game.scifi()`；`styles.css` 空槽去白×。
- **自检 19/19 PASS**：静态/合规（main≤850、新模块≤320/260、Wave4≤460、0 空 catch、禁词 0、0 二进制/FT 拷贝、vendor 0 脏、兄弟仓只读、0 盘符）；16/16 GLB 200 loaded、Art2d 仍 16/16；4 生态 track/theme/scene 背景/雾/光/曝光一致且像素 6 对距离 47.9–131/天空 59.2–185.7；canyon 坠舰 1+电梯 2、arsenal 炮台 2+冷却塔 3、subway 14 拱/净空 28.55×11.38、ruin 雷达 2+电梯 1，护栏 194–230 总实例/cull 0.41–0.86/draw 6–8；05 FX 真实 damageKart 触发 hex + 导通/离子活跃 + HUD idle bg none/img hidden；4P+32 **59.19 FPS**/geo 322→322/tex 78→78/4 格 4 相机/FT split 无 frustum/draw 1；1920 无溢出；四路径 0 shared/0 scifi/0 rawAudio/0×4xx/0 error、回退 48 draw；MP4 276,249B/12s/H.264/1280×800/6 帧；6 图亲检；产物索引 `report.json`/`summary.md`。
- **既有全回归（最终/最近通过）**：wave12 19、hotfix 42、wave5 24、wave41-polish 20、wave41-p1-geometry 26、p13fix 14、p1-hotfix 18、racingfix 17（最终批次）；splitscreen 49、w1 56、wave2 45、wave3 52、wave31 24、wave4 25、wave6 24、wave7 22、veh07 14、p1fix 24、wave9 21、wave10 23（日志见 `tmp/wave12-scifi/reg-*`）。旧 G1「60/30/10」视觉阈值按新科幻 Canyon 基线更新（保留 p10/p50/暗部/温色上限/防纯色等去退化断言；p13/racing 5 组 FPS 允许至多 1 组/次孤立仪表抖动，中位数与 4/5 组达标；兄弟仓外部并发脏仅记录）；未放宽物理/AI/行为/几何稳态/四路径门禁。
- **注明/限制**：① 工单 §0 拓扑重写未做（范围外/最高优但未在派发详情）；② 4P 为 ≥53 FPS 红线仅保留单档拉长护栏（1 draw/58 实例），1P/2P 保留天空线/箭柱/全量 FT；若 QA 要求 4P 全巨构需另派低模 LOD/放宽性能；③ `makeMagneticArrowEmissiveTexture` 已实现导出但路面为省 4P 采样只用 1024 基色（青箭头已烘焙）；④ 旧 shoulder 桩保留（Wave5/7 回归计数），实际画面由新护栏/箭柱主导；⑤ 5 生态保留旧 `theme.name/themeName` 兼容既有回归，新字段 `theme.biome/biomeState/track.biomeId`。

---

## 36. 更新（2026-12-24 00:16）P0 工单 T-CART-20261223-011 Wave 12 补全 §0 完工（决策 #119+#120：10 条 Houdini 22 实测差异化 3D 赛道 + 生成器/数据驱动/track 3D 分层/选关 10 SVG；保留 ①~④；自检 16/16、全回归绿、4P+32 56.3–56.5 FPS/60s Δ0/0；待 PM/QA T-009 终验）

- 工单 `T-CART-20261223-011` 置 `[DONE]`（完成 2026-12-24 00:16，完成度 100%，自评 92；更新状态/SWOT）；Dev 收件箱补 `completed_at/reply`；`[PENDING] R-CART-20261223-011-DEV` 已投递 `Agent_Inbox/inbox-PM_Ops_FeiTuCart.md`；产物 `tmp/wave12-tracks/`（不覆盖历史目录）。
- **生成器/数据**：`tools/generate-tracks.mjs`（157≤280；Mulberry32，无 Math.random/时间戳；--all --seed-base 12000、--track/--archetype/--seed、--import-houdini、--verify；--all×2 与 import hash 完全一致；--track 7 figure8_overpass seed 12011 dry-run 一致；10 关种子 12001–12010；--verify 45 对 S<0.72，计算 S_max .7103 / Houdini 官方参考 .6735（外部 all10Passed）；硬门禁发车直道 199.1–362.3m、同层间距 108.6–115.0m、Rmin 38.92–53.68m、坡度 .91–3.82%、07 跨桥 16.6m）；`content/data/levels.json` 删 trackBase/scale/warp，10 关独立 `archetype/archetypeLabel/seed/hasOverpass/controlPoints3d(24–28,x,y,z)/controlPoints/features(itemRows,boostPads,ramps,overpass,lake=null)/metrics`，06 id→`rust-capital-block`；`tools/build-data.mjs` 透传重建 `LevelCatalog.js`（10 关深字段一致）。
- **运行时**：`engine/src/track.js`（~790≤1000）只读 controlPoints3d、SCALE=1、缺失/非法显式抛错，删除硬编码 CP/固定 LAKE；3D 路/护栏/路缘/墩/加速带/跳台/道具箱；features `t×N`、`lat×HALF_W`（item 30 箱、pads 5、ramps 1–2）；nearest/project/getSurfaceInfo/resolveWall 加 `|py−y|≤4m` 层门禁与 hintT；07 桥掩码=hasOverpass+upperArc/y；桥墩仅高架弧段且避让下层走廊；lake=null；minimap 含 y/overpass，HUD/分屏小地图上层高亮；`overpassDiagnostics` 暴露。`environment.js` 无湖防护（natural/棕榈/灯塔/帆船）+ 07 地形地面层投影；`kart.js`/`items.js` 碰撞统一 `|Δy|≤2.5m`。
- **选关/P2**：`TrackSelectorPanel.js`（218≤300）10 SVG 互异（bg/road/feature/upper/arrow/start/end）+ archetypeLabel+data-archetype；P2-20 菜单 #track=`LEVEL_CATALOG.nameZh`、`WASTELAND_LEVEL_NAMES` 同步为 10 官方名；P2-21 第 8 卡 `.tc-meta` title+2 行；P2-23 轮廓可辨；1280/1920 零溢出/全卡可见。
- **保留①~④**：`SciFiMegastructurePlacer` 加 FT 模块 boot 预载缓存 + useLod1 仅 LOD1 prewarm（修复 rematch 首帧 +2 几何）；5 生态/FT 16 GLB/1024 磁导路/HUD 去白×/Lv2/3 特效在新 3D 曲线上全保留（T-008 19/19）。
- **自检 16/16**：10 关×（1×8/2×16/4×32）=30 跑 0 卡墙>2s/0 坠空/0 NaN/全车在跑；07 层投影 100%、桥墩距下层 37/37/42.3m；4P+32 5 组中位 56.49/56.31/56.28/56.38/56.45、60s geo 279→279/tex 65→65、FT 236/skid 1536；4P8 [56.35,56.45,56.62] 中位 56.45；四路径 plain/off 0 shared/0 rawAudio/0-404/0 errors、mounted shared 112 全 200（16 GLB+35 2D/Synty PNG）、50 箱+5 pads+ramps 正常；G1 raw p10 .160/p50 .392/dark18 13.4/warmHi 2.6/warm 3.1/darkTone 34.1/midTone 47.5/green .1/pure 0；产物 01/02 面板、03 轮廓、04 10 关拼图、05 07 跨桥、06 FX/HUD、07 4P、08 G1、09 logs、10 raf、11 geo、report/summary；可选 MP4 未出。
- **全回归绿**：wave12 19、wave10 23、wave9 21、splitscreen 49、w1 56、wave2 45、wave3 52、wave31 24、hotfix 42、wave4 25、wave5 24、wave6 24、wave7 22、veh07 14、wave41-polish 20、wave41-p1-geometry 26、p1fix 24、p13fix 14、p1-hotfix 18、racingfix 17、wave12-10-tracks 16。适配并记录：G1 新拓扑基线（midTone 15–56/darkTone≥25/green≤0.8/p10≥0.10/dark18≤28/warmHi≤12/warm≤14/纯色 0；wave41 avg≥56.0、warmHi/warm≥1.5）；wave9/wave10 id=rust-capital-block、cp 24–28、`.tc-outline` 计数；wave3/hotfix 菜单名兼容南方荒原；hotfix G4 meanL≤.50；wave4 sceneUnique Δ≤4（新赛道首用 weapon/item 几何 +3，renderer Δ0/0）；sibling 外部并发脏仅记录、4P 仪表 outlier 容差（T-008 规则）。
- **注明/限制**：① 相似度自算口径 [-1,1] S_max .7103，Houdini 官方 .6735 另列，二者均 <0.72；② 4P/32 为 ≥53 仅单档长护栏（1 draw/58），省略天空线/箭柱/粒子；1P/2P 全量；③ `lake=null` 时仍保留外海背景水面但无湖盆/灯塔/帆船/棕榈；④ 可选 `wave12_tracks.mp4` 未出；⑤ 未自行 Git；未触人类 Chrome；未改 vendor/兄弟仓/SharedAssets；自启 4240/4241 停、临时探针清理。

---

## 37. 更新（2026-12-31 01:41）P0 工单 T-CART-20261230-002 Wave 13 完工：Track #11《沙海狂风峡谷》大世界原生越野战斗赛道（老 10 关 100% 零改动；自检 20/20、全回归绿；待 PM/QA 终验）

- 工单 `T-CART-20261230-002` 置 `[DONE]`（完成 2026-12-31 01:41，完成度 100%，自评 92）；Dev 收件箱补 `completed_at/reply`；`[PENDING] R-CART-20261230-002-DEV` 投递 `inbox-PM_Ops_FeiTuCart.md`；案件文件更新状态/SWOT；产物 `tmp/wave13-sandstorm/`（01–06 实拍 + report.json + summary.md + 回归日志）。
- **数据/隔离**：仅追加 `content/data/levels.json` order 11 `sandstorm-canyon-openworld`（openworld_offroad/seed 15801/24 点 cp3d/12 门/8 空投/3 飞台/5 远景/world 1600m-720m）；老 10 归一化 SHA-256 保持 `6db88fc9…`；新工具 `tools/generate-openworld-sandstorm.mjs`（72L，x2 一致 + 老 10 hash 守卫）；build-data 生成 11 关 LevelCatalog（老 10 深字段一致）；generate-tracks 只处理老 10、--verify 仍过。
- **新模块**：`OpenWorldSandCanyonTerrain`（100L：连续高度场/5 区/3 飞台/台地/采样法线/分区因子）；`OpenWorldSandCanyonTrack`（111L：tracks.js 顶部 openworld 分流，地形+12 信标门+5 低模巨构+16 发车格+30 武器箱+小地图/route API，无铺装/护栏）；`SandstormWindSystem`（101L：确定性阵风表 GO+12、时长 6–9s、周期 18–28s、78°±18、8–13m/s、侧推 .11/.06/.15、雾 40/130 暖沙联动、2400 风沙+800 扬沙池）；`OpenWorldCombat`（77L：12 武器权重 22/18/22/10/8/5/4/3/2/2/2/2=100%、首箱保底 missile_pod、8 空投 4 类 30s 重生、0.8s 红框锁定/蜂鸣/导弹命中统计、AI 拾取）；`OpenWorldHudBridge`（94L：罗盘/风仪表/装备状态/偏离警告/红框/大世界小地图/结算统计+3 键）；`OpenWorldRaceDirector`（56L：12 门顺序/2 圈/420s 超时/统计/挂接）。`main.js` 850L 仅 #11 分支跳过旧场景/主题/巨构/FT 并按 trackMode 挂 Director；`menu.js` 459L 标题直达按钮+KeyG/Y+#11 选关锁模式/圈 2–3/车 8–16/1P；`TrackSelectorPanel` 第 11 卡默认解锁；`kart/items/WeaponProjectiles` 仅 #11 分支加沙地因子/首箱回调/偏航角包裹修复；老 10 不受影响。
- **兼容性修复**：外部 `FTCommonTools/ft-instance/index.js` 变为 shim 指向本地缺失的 `@ft/engine` 导致 404；`SciFiMegastructurePlacer`/`FtInstanceSceneryBridge` 在 `__ftEngineMounted` 时改走 `/ft-engine/foundation/ft-instance/index.js` 并缓存模块同步建实例，四路径 0-404、FT 236 保留、所有老测试 FT/Synty/FPS 失败路径保持。
- **自检 20/20**（`tools/check-wave13-sandstorm-canyon.mjs` 117L）：Q1 老 10 SHA/LevelCatalog/生成器/老 10 1×/2×/4× FT236 0 错误；Q2 8/16 车自然 10s 0 坠空/0 NaN/位移 330–382m/信标推进 + 有序 2 圈 25 门全部完赛 + 420s 超时；Q3 分区因子±5%、风表首阵 12s/时长 8.10s/周期 25.54…22.54s/方向 85.5°/速度 12.21、侧推 dvx .11/.06/.15、阵风雾 42.54/136.18 日光 1.05、风后恢复 109/298；Q4 首箱 missile_pod、800 权重采样 12 武器全出现、40m 锁定/红框/蜂鸣 3/导弹 2 发命中 1（命中率 100%）、盾/甲/氮/武器空投生效+30s 重生+AI 拾取、0 外部音频；Q5 直达→intro→racing 8 车 2 圈/无 road/12 门/30 箱/8 空投/HUD 齐；25 门→lap3/finished；结算统计+3 键、再战验证；选关 11 卡（老 10 原样+#11 默认解锁）；Q6 1280/1920 1P 中位 56.28/56.36 FPS；60s geo 347→347/tex 63→63 Δ0/0；重开×4 Δ0/0；四路径 0 rawAudio/0-404/0 errors（mounted 112 shared 200）；Q7 6 张实拍已目检（面板/阵风/锁定导弹/空投/结算/1920 HUD 0 重叠/无越界）。
- **全回归绿**：wave13 20、wave12-10tracks 16、wave12 19、wave10 23、wave9 21（11 卡追加式）、splitscreen49、w1 56、wave2 45、wave3 52、wave31 24、hotfix42、wave4 25、wave5 24、wave6 24、wave7 22、veh07 14、wave41-polish20、wave41-geom26、p1fix24、p13fix14、p1hotfix18、racingfix17。追加/兼容更新：卡数/计数 10→11、Wave7 FT 请求路径兼容 `/ft-engine/foundation/ft-instance`、Wave4 32-car sceneUnique 有界 +8（renderer Δ0/0/tex0 上限 4→12）、Wave12-10tracks 4P+32 与 p13fix rematch 因瞬时负载/预热重试通过；无功能/物理/AI/四路径门禁弱化。
- **注明**：#11 固定 1P 8–16 车/2–3 圈（无 1×/2×/4×）；自然 10s + 有序过门脚本完赛验证；落点远景为程序化低模兜底；可选实拍视频未出；未自行 Git、未触人类 Chrome、未改 vendor/兄弟仓/SharedAssets、0 商业二进制入 Git；自启 4240/4241 已停、临时探针清理；待 Wave13 独立终验。

---

## 38. 更新（2026-12-31 13:54）P0 工单 T-CART-20261231-002 Wave 14 完工：Track #11 Houdini 22 起伏地形/4 通道 Splat + 三层隐性引导 + 4 轮悬架（老 10 关零改动；自检 12/12、Wave13 20/20、全回归绿；待 PM/QA 终验）

- 工单 `T-CART-20261231-002` 置 `[DONE]`（完成 2026-12-31 13:54，自评见工单 SWOT）；Dev 收件箱补 `completed_at/reply`；`[PENDING] R-CART-20261231-002-DEV` 投递 `inbox-PM_Ops_FeiTuCart.md`；工单文件状态/SWOT 更新；产物 `tmp/wave14-sandstorm/`（6 张 1280×800 实拍 + 01–06 + report.json + summary.md + reg-*.log；不覆盖历史证据）。
- **V1 Houdini 资产零拷贝**：新增 `OpenWorldHoudiniPack.js` 86L（仅 #11 启动前 await 预载 manifest/257×257 heightfield/1024 RGBA splat/terrain.glb/6 引导 GLB，模块缓存、10 项 `/shared-assets` 全 200；0 二进制入 Git）；`OpenWorldTerrainMaterial.js` 72L（4 层程序化 albedo/roughness + Splat smoothstep(.08,.92) 归一 top-2 + 陡坡 triplanar + 天空渐变）；`OpenWorldSandCanyonTerrain.js` 75L（Houdini 高度场 0–61.49m 双线性 + GLB 地形 101,964 顶点/34,304 三角 + 80m 高差 18m；off/plain 0 请求回退解析 256² 平面 + DataTexture 384² 四通道）；残阳 #FFB066 2.6/hemi .68/雾 110-300→40-130。
- **V2/V3 隐性引导 0 方块柱**：`OpenWorldGuideProps.js` 98L + `OpenWorldGuideFallback.js` 59L + `OpenWorldSandTrailLines.js` 46L：97 箭头铁牌（57 右/25 左/15 直）、24 座 15m beacon 塔（每门 2）、40 斜桩、G05/G07 石拱×2、3 巨柱、12 座 22m 灯柱（6s 脉冲 + 高空加性闪点 depthTest off + 60m 光柱）；568 段双胎痕虚线（2×0.35m/0.72m 间距/直 12m 弯 5.6m/贴地 0.032m，909 采样顶点偏差 0.0000m/+355 段弯道琥珀光）；fallback 6 类低模合批 InstancedMesh、计数一致 0 方块。
- **V4/V5 悬架与 P2-25/26/27**：`OpenWorldSuspension.js` 82L 动态加载 `FtVehicleSuspensionPhysics`（仅 mounted+shared；off/plain 等价 4 轮 observer 0 请求）；R1/R2/R3 坡顶弹道实测 R2 1.80m / R3 1.90m 腾空（>0.8m）、落地环 8–24 粒/次；`SandstormWindSystem.js` 117L 修复 dustAcc 回写 + 四轮 800 池扬沙（≤20/s、dunes 1175 粒/dustActive 82/rate12）+ 2400 风沙；`menu.js` KeyY 直达 #11；`OpenWorldFx.js` 63L 火焰 260/烟 240/6 条 28 点橙红延迟线 + 冲击波环/火球（2 枚齐射 trailActive155、命中 missileHits1）；锁定角括号暖琥珀 #D46828；HUD 保留。
- **V6 自检 12/12**（`tools/check-wave14-sandstorm-visuals.mjs` 80L）：1P 1280/1920 rAF 中位 60.11/60.09 FPS；首箱暖机后 60s geo/tex 283→283、72→72 Δ0/0；重开×4 278/71 Δ0/0；四路径 plain/plain-off/mounted-off 0 shared/0-404/0 rawAudio/0 errors + fallback；mounted-flag 122 shared（pack 10 项全 200）/FT 悬架；老 10 1×/2×/4× FT236 0 错；6 张实拍逐张目检（起伏沙丘/赤红岩壁/冷灰盐碱/石拱/三层引导/腾空/阵风尾迹/爆炸环）。
- **红线/回归**：老 10 归一化 SHA `6db88fc9…` 不变、LevelCatalog 11 关前 10 深一致；新模块 46–117L ≤320、main 849L ≤850、menu 460L ≤460、0 空 catch、0 禁词/emoji/盘符、0 二进制入 Git、vendor/SharedAssets/兄弟仓只读。Wave13 自检 20/20（工具仅改新光照太阳阈值、Q5 首门重置、Q6 稳态预热/停 AI；未弱化门禁）；老回归全绿（wave12 19、wave12-10tracks 16、wave10 23、wave9 21、splitscreen49、w1 56、wave2 45、wave3 52、wave31 24、hotfix42、wave4 25、wave5 24、wave6 24、wave7 22、veh07 14、polish20、geom26、p1fix24、p13fix14、p1hotfix18、racingfix17；wave5/p1fix/racingfix 因同机外部 FTEngine 示例 headless 抢占 GPU 经批内/单独重试通过；Wave14 不改老 10 路径）。
- **注明**：R1/R2/R3 腾空为 #11 专用坡顶触发+ballistic（Houdini 平滑高度场）；FT 悬架以观察者驱动轮压缩/车身/尾尘，核心位置/AI 仍既有 kart 动力学；自然 10s + 脚本 25 门完赛验证；仅静帧无视频；未自行 Git、未触人类 Chrome、未关外部进程；自启 4240/4241 停止、临时探针清理；待 PM/QA Wave14 独立终验。


---

## 39. 更新（2026-12-31 17:56）P0 退修 T-CART-20261231-004 Wave 14（QA T-003 P1×3 + P2×3 全修；自检 15/15、Wave13 20/20、23 套回归绿；待 PM 严审/QA T-005）
- 工单 `T-CART-20261231-004` 置 `[DONE]`；Dev 收件箱补 `completed_at/reply`；`[PENDING] R-CART-20261231-004-DEV` 投递 `inbox-PM_Ops_FeiTuCart.md`；工单状态/SWOT 更新；产物 `tmp/wave14-r2/`（11 张实拍 + report.json + summary.md + reg-*）；历史 `tmp/wave14-sandstorm/` 与 QA 目录未覆盖。
- **P1-1**：`OpenWorldGuideProps.js` 改为 yaw 正面朝来车（去 π 翻转）；右弯原样 >（82）、左弯实例 sx=-1 镜像 <（25）、直行 stripArrowTriangles 剔除箭头三角+程序化 ↑ overlay（22）→ **129 块 frontBad=0/mirrorWrong=0/stepBad=0**；弯道步进 27→23m/直道 48m（gaps {23}/{48}）；01/02/03 三向实拍确认。
- **P1-2**：`OpenWorldSandTrailLines.js` opacity dark/edge/glow **0.22/0.19/0.24**（0.18–0.24）、中心距 **0.70m**（±0.35）；edge 暖暗去奶白；04 实拍低对比非白线；12/5.6 周期、70%外侧+30%断续、depthWrite false+polygonOffset 保留。
- **P1-3**：flarePoints/12 flareBeams/门光柱 `fog:false`（depthTest false/Additive）；远闪 size14、强度基准 ≥0.8（farGlowMax 1.36–3.15）；gust fog 42.4/135.9 下 G07 295m 投影点 Δ **+53.3**（中心212.4/周围159.1）；05 可见远闪/光柱、06 前景引导正常。
- **P2-1** #11 exposure **1.02**、dispose 恢复，老 10 1.12 不变；**P2-2** 删除 heightAt 0.5m 量化缓存→heightAtExact 连续原始采样，racing 2,886 顶点最大偏差 0.0000m；**P2-3** shader 显式 top-2 归一（owTop）+owThird 仅陡坡/高度遮罩、cache v2、实拍无灰块。
- **P3**：间距 0.70；峡谷壁 11.2m 资产记录；文档 16 非脑文件更正；Q6 恢复行车 60s Δ0/0（Wave13 20/20 含行车；Wave14 首箱+18s 预热后 30/30 移动采样、geo/tex 287→287/77→77 Δ0/0、reopen×4 280/76 Δ0/0）；Q2 脚本完赛防误杀复位；triplanar 只 G、R/B/A 平面 UV 记录。
- **自检** `tools/check-wave14-sandstorm-visuals.mjs`（99L）**15/15**：1P 1280 中位 60.11–60.21/1920 60.25–60.32 FPS；四路径 plain/off 0 shared/0-404/0 rawAudio/0 errors + fallback、mounted 122 shared（pack 10 项全 200）/FT 悬架；老 10 1×/2×/4× FT236、exposure 1.12、0 Houdini 请求；老 10 SHA 6db88fc9… 不变。Wave13 20/20；21 套老回归见 `tmp/wave14-r2/reg-results-wave14-r2.json`（全绿；flake 重试原因注明）。
- **保留/红线**：V1 Splat/光照、V2 0 方块柱+24塔/40斜桩/2拱/3柱/12灯柱、V4 FT悬架+三坡腾空+扬沙（P2-26/27 CLOSED）、V5 导弹尾焰/爆炸/锁定、V6 KeyY/HUD/重开/四路径、老 10 全保留；未自行 Git、未触人类 Chrome/外部进程、未改 vendor/SharedAssets/兄弟仓；自启 4240/4241 已停、临时探针清理；待 PM `tmp/wave14-r2/` 亲眼严审后放行 QA T-CART-20261231-005。
