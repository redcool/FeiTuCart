# 废土狂飙 FeiTuCart

废土题材的卡丁车竞速游戏。目标平台：手机与 Steam。

世界观锚定作者自建长篇《废土中的正义》（大寂灭后约一百四十年，天启的猎杀机械游荡荒原）。

## 两层结构

```
FeiTuCart/
├─ content/            内容层：唯一真源，与引擎无关
│  ├─ data/            数值与关卡（tuning.json / levels.json）
│  ├─ docs/            策划文档 01–05
│  └─ art/             美术规范与配色基准
├─ engine/             引擎层：可运行的游戏
│  ├─ index.html       入口（离线 import map）
│  ├─ src/             模块：比赛/相机/AI/道具/特效/HUD/音频/资产管线
│  ├─ assets/models/   外部模型（Kenney Car Kit，CC0，随仓库分发）
│  └─ vendor/
│     ├─ three/        Three.js r170 离线构建
│     ├─ jsm/          EffectComposer、UnrealBloom 等 addon
│     ├─ FTCommonTools/ 通用模块（git 子模块，锁定到具体提交，v0.1.5.0）
│     └─ FTEngine/     FTEngine 按需同步（当前 profiler 域，带锁文件）
├─ ft-engine.sync.json  FTEngine 同步清单（声明需要的域）
├─ tools/
│  ├─ build-data.mjs      content/data → engine/src/generated
│  └─ sync-to-studio.mjs  engine → OpenGame Studio 游戏目录
├─ tmp/                 临时文件与第三方参考源码
└─ .trash/              归档（旧渲染层、废弃资源）
```

**规则：`content/` 只写内容，`engine/` 只写实现，两边不互相塞代码。**

## 引擎来源与许可

引擎层派生自开源项目 [turbo-kart-rally](https://github.com/bridge-mind/turbo-kart-rally)（MIT，© 2026 BridgeMind），
已做三项改造：Three.js 与 addon 本地化（去掉 CDN 与 Google Fonts）、接入通用视口适配模块、加验证桥。

许可证文本见 `engine/LICENSE-turbo-kart-rally.txt`。

**注意**：MIT 只覆盖代码。原项目的道具与角色源自《马里奥赛车》概念（蘑菇、香蕉、龟壳、星星、闪电），
这些**不能沿用**，必须在改造中替换为废土自研道具组。发布前必须完成这一步。

## 通用模块

`FTCommonTools` 是独立仓库，以 **git 子模块**挂在 `engine/vendor/FTCommonTools`，锁定到某个具体提交。
这样一来：模块更新由子模块指针控制，不会出现"某个项目里躺着一份过期的复制品"。

```powershell
# 新克隆后必须先初始化子模块，否则引擎会缺文件
git submodule update --init --recursive

# 检查子模块是否就绪（缺内容会直接报错并给命令）
node tools/check-submodules.mjs

# 升级到通用模块的最新提交
cd engine/vendor/FTCommonTools && git pull && cd ../../..
git add engine/vendor/FTCommonTools && git commit -m "chore: bump FTCommonTools"
```

当前子模块锁定 **v0.1.5.0（`c75101d`）**，共 27 个模块。本项目实际使用的：

| 模块 | 用途 | 状态 |
| --- | --- | --- |
| `responsive-viewport` | 横竖屏适配、像素比上限、安全区、建议视场角 | 已接入引擎 |
| `floating-joystick` | 浮动虚拟摇杆（触控与鼠标拖动） | 已接入引擎 |
| `static-dev-server` | 本地离线试玩服务器（`tools/dev-server.mjs` 的薄封装） | 已接入 |
| `unitypackage-fbx-glb-pipeline` | Synty/UnityPackage → GLB 导出管线 | 已接入（`tools/export-synty-assets.mjs`） |
| `sync-ft-engine` | FTEngine 按域同步 + 锁文件 | 已接入（`ft-engine.sync.json`） |

未接入但已评估可用的：`input-actions`（含 `TouchGestureEngine` / `InputAssistProfile`）、`audio-mixer`、`procedural-audio`、
`structured-logger`、`csv-binary-table`、`mesh-decimation-pipeline`、`qa-automation-toolkit`、`cross-platform-shell` 等。
详细评估见 `content/docs/09-通用底座升级评估.md`。

## 跨项目协作

- **项目专属记忆大脑（5 席）**：本项目内嵌 `SimpleFileBrain/`，研发席记录在
  `SimpleFileBrain/Human_AI_Sync_Info/Agent同步状态-研发.md`。跨层协作统一走本项目执行 PM `PM_Ops_FeiTuCart`。
- **共享记忆中心**：`H:\aiworks\openGamePrj\SimpleFileBrain`（远程 `redcool/SimpleFileBrain`）。旧路径 `H:\ai_works\SimpleFileBrain` 已废弃。
- **通用工具与模块**：`H:\aiworks\openGamePrj\FTCommonTools`（以 git 子模块挂在 `engine/vendor/FTCommonTools`，v0.1.5.0）。
- **公共引擎**：`H:\aiworks\openGamePrj\FTEngine`（v0.5.7.0）。本项目按需同步 `profiler` 域到 `engine/vendor/FTEngine`，见 `ft-engine.sync.json`。
- **Blender 建模**：Blender 5.2 + blender-mcp 插件，经 SimpleMcpServer（`http://127.0.0.1:45678/mcp-stream`；脚本可 `POST /rpc`）的 `blender.*` 工具操作。启动 Blender 时设置环境变量 `BLENDER_MCP_PORT=9876` 即自动连上。已验证：导入模型、框选、视口截图回看。
- **共享资源**：`F:\Assets`（Synty 主用 `Assets\Synty Studios`，特效 `Assets\fx`，音效 `Assets\audio`）。
- **Unity 参考代码库**：`D:\Works\TestPower\Assets\PowerXXX`（需要 Three.js 底层模块时可查阅并按通用模块规范移植）。

## 独立启动（不依赖 OpenGame）

本工程是**独立可运行**的：`engine/` 目录就是完整站点，用任意静态服务器打开即可，不需要 OpenGame Studio。

```powershell
# 方式一：双击 startGame.bat（自动开浏览器）
# 方式二：命令行
node tools/dev-server.mjs --open
```

默认地址 **http://127.0.0.1:4190/**，端口被占用会自动向后找（`PORT=4200 node tools/dev-server.mjs` 可指定）。

服务器实现来自通用模块 `FTCommonTools/static-dev-server`（经子模块挂在 `engine/vendor/FTCommonTools/`），
本项目只保留一个薄启动器 `tools/dev-server.mjs`，不重复实现。

## 试玩入口

本机 OpenGame Studio 里的正式游戏记录（标题「废土狂飙」，横屏，状态 ready）：

**http://localhost:4173/api/games/136cc693-7362-47a8-b040-7190d1eeacbf/play/index.html**

更新流程：

```powershell
node tools/build-data.mjs                        # 数据有改动时
node tools/sync-to-studio.mjs                    # 默认把 engine 层同步进正式记录
```

同步目标（默认）：

```
H:\aiworks\openGamePrj\opengame-data\games\136cc693-7362-47a8-b040-7190d1eeacbf
```

> 旧的"引擎基座验证草稿" `d3cc45ac…` 不再作为默认目标。

**FTEngine 统计面板**：默认不挂载。URL 加 `?stats=1`，或在控制台调 `window.__game.enableStatistics()`，
挂载后 `F3` 切换显隐。

## 命令

```powershell
# 改完 content/data 后重新生成运行时模块
node tools/build-data.mjs

# 同步到 Studio 试玩
node tools/sync-to-studio.mjs

# 通用模块单测
node --test .\engine\vendor\FTCommonTools\responsive-viewport\ViewportLayout.test.mjs
node --test .\engine\vendor\FTCommonTools\static-dev-server\StaticDevServer.test.mjs

# 同步 FTEngine 声明的域（当前 profiler）
node .\engine\vendor\FTCommonTools\sync-ft-engine\sync-ft-engine.mjs --project .
```

## 角色与去任天堂化

八个车手已换成废土身份（拾荒者 / 机械师 / 驯犬者 / 新兵 / 铁壁重装 / 车队司机 / 兵工厂技工 / 信使），
数值沿用原有 speed / accel / handling / weight 分档。

帽子方面：**蘑菇帽已换成头巾**（bandana），**龟壳帽改名头盔**（helmet，造型本来就是带护目镜的头盔）。
`cap` / `crown` / `horns` / `bow` 为通用头饰，保留。

道具八件全部替换完毕，`GAME_TITLE` 已改为「废土狂飙」。
源码里已无 mushroom / shell / Toadly / Koopz / Grumbo / Turbo Kart Rally 等原项目痕迹。

## 当前状态

- 引擎层可运行、可离线、校验与试玩均零报错；正式记录已同步到最新版本。
- 视口适配已接入：设计基准 1280×720、垂直视场 62 度、铺满模式、像素比上限 2。
- 输入层已统一：键盘、手柄、触控走同一出口。触控摇杆来自 `floating-joystick`，
  以模拟量注入既有控制器，转向斜率与道具边缘触发等原手感保持不变。
- **十关已接入引擎**：`content/data/levels.json` 驱动赛道缩放/路宽/形变/配色/雾距/景物密度，
  标题页可选关（LEVEL 项），URL 亦可 `?level=N`。
- **道具行为重写 8/8 全部完成**：炸弹盒（引信 2.6s / 6.5m 爆炸 / 连锁）、贯穿弹（穿透 / 跳弹加速）、
  追踪弹（急转掉速）、推进剂罐/三联（热量与过热）、反应堆护盾（4.5s 无敌 + 脉冲 + 反弹）、
  电磁脉冲弹（4s 干扰：熄火/降速/锁道具）、天启巡航弹（锁定前方紧邻对手，8m 爆炸）。
  详见 `content/docs/06-道具设计.md`。
- 通用底座：FTCommonTools 升级到 v0.1.5.0；FTEngine `profiler` 域按需接入（`?stats=1`）。
  评估见 `content/docs/09-通用底座升级评估.md`。
- 操作保持经典卡丁车布局：加速 / 刹车 / 转向 / 跳跃漂移 / 道具 / 回顾 / 暂停。没有自动驾驶。
  验证桥里的自动驾驶只在 URL 带 `verify=1` 时启用，仅供自动化测量。

## 玩家试玩版状态（2026-12-16）

已达到玩家试玩版本。可玩内容与验证：

| 项 | 状态 |
| --- | --- |
| 八名废土车手 / 八件道具 | 全部换皮完成；八件道具的行为重写 **8/8** 完成 |
| 十关 | 标题页 LEVEL 可选（`?level=N` 亦可，N 为 1~10）；进度由 `content/data/levels.json` 驱动 |
| 操作 | 经典卡丁车：加速 / 刹车 / 转向 / 跳跃漂移 / 道具 / 回看 / 暂停（无自动驾驶） |
| 触控 | 左半屏浮动摇杆 + 右侧漂移/道具按钮，`probeTouch` 已验证接线 |
| 音频 | 程序化 WebAudio（菜单/比赛/音效），无需外部音频文件 |
| 外部资源 | Synty 道具/车辆 GLB + 图集（本地，不进库；缺失时自动回退程序化模型） |
| 离线 / 独立启动 | `startGame.bat` 或 `node tools/dev-server.mjs --open`（http://127.0.0.1:4190/） |
| Studio 试玩 | 正式记录 `136cc693…`，`openmotion_game_validate` 通过，试玩 `consoleErrors: []` |

已知限制（不影响试玩）：

- 手机触控真机手感尚未在真实设备上校准（仅无头探针与桌面验证）。
- Steam 壳（Tauri 2 / Capacitor）尚未开始。
- 十关共用同一套几何参数化（路宽/缩放/形变/配色/雾距/景物密度不同），尚无每关专属的独立场景模型。
- FT Statistics 的 `drawCalls` 受 `EffectComposer` 后处理影响，仅供参考（FPS/帧时间可用）。
## 本地多人分屏（2P~4P）与车辆 LOD（2026-12-18）

- 选人页新增 **PLAYERS**：`1P · SOLO / 2P · SPLIT / 3P · SPLIT / 4P · SPLIT`；其余席位由 AI 补齐。
- 2P 键盘拆分：P1 `WASD + 左Shift漂移 + Space/E道具`；P2 `方向键 + 右Shift漂移 + Enter/Ctrl道具`；P3/P4 与混搭用 Web Gamepad（最多 4 支；手柄不足时优先给 P3/P4）。
- 渲染：单 `WebGLRenderer` `setViewport + setScissor` 多视口 + 每玩家独立相机/追尾/FOV 补偿；2P+ 走轻量直接渲染（不跑 Bloom），1P 保留 composer 后效；3P 第 4 格为实时小地图 + 排名榜。
- HUD：每格轻量 HUD（名次/圈数/速度/道具图标/漂移条）；1280×800 与 1920×1080 下 0 重叠、0 截断。
- 道具：8/8 多本地玩家互砸零串号（4P 隔离实测）。
- 车辆 LOD：新增 `syntyBuggyLod1/Lod2`；赛道两侧废土越野车按距离/分屏/移动端切换 lod0/1/2，缺资源自动跳过。**核查说明**：赛车本体仍是程序化卡丁车（带车手/头饰/涂装），未用 GLB 替换；`veh-buggy.glb` 此前只加载未使用，本单把它作为赛道车辆景物接入 LOD。
- 验证脚本：`node tools/check-splitscreen.mjs`（隔离 Chromium，产出 3 张 PNG + `report.json`）；`node tools/record-splitscreen.mjs`（CDP 合成帧 + ffmpeg H.264 MP4）。产物在 `tmp/splitscreen-selfcheck/`。
- 详细说明见 `content/docs/10-本地多人分屏.md`。
- 当前限制：P2~P4 角色自动顺延不可单独选角；2P+ 无触控（1P 触控保留）；未做真机手柄热插拔与 30 分钟长稳；`main.js` 约 935L（集成胶水 + 遗留探针，建议下轮再拆）。
