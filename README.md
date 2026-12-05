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
│     └─ FTCommonTools/ 通用模块（git 子模块，锁定到具体提交）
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

| 模块 | 用途 | 状态 |
| --- | --- | --- |
| `responsive-viewport` | 横竖屏适配、像素比上限、安全区、建议视场角 | 已接入引擎 |
| `floating-joystick` | 浮动虚拟摇杆（触控与鼠标拖动） | 已接入引擎 |
| `input-actions` | 键盘 / 手柄 / 模拟源统一成动作 | 已接入引擎 |
| `structured-logger` | 结构化日志 | 未接入 |
| `procedural-audio` | 程序化音频 | 未接入 |
| `csv-binary-table` | CSV 与二进制表编解码 | 未接入 |

## 跨项目协作

- **文件记忆中心**：`H:\aiworks\openGamePrj\SimpleFileBrain`（远程 `redcool/SimpleFileBrain`）。
  旧路径 `H:\ai_works\SimpleFileBrain` 已废弃。人写 `*.txt`，agent 写 `*.md`。
  本项目在 `Human_AI_Sync_Info/Agent同步状态-废土狂飙.md` 里维护同步记录。
- **通用工具与模块**：`H:\aiworks\openGamePrj\FTCommonTools`（以 git 子模块挂在 `engine/vendor/FTCommonTools`）。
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
node tools/sync-to-studio.mjs <游戏目录>          # 把 engine 层同步进 Studio 记录
```

同步目标：

```
H:\aiworks\openGamePrj\opengame-data\games\136cc693-7362-47a8-b040-7190d1eeacbf
```

## 命令

```powershell
# 改完 content/data 后重新生成运行时模块
node tools/build-data.mjs

# 同步到 Studio 试玩
node tools/sync-to-studio.mjs

# 通用模块单测
node --test .\engine\vendor\FTCommonTools\responsive-viewport\ViewportLayout.test.mjs
```

## 角色与去任天堂化

八个车手已换成废土身份（拾荒者 / 机械师 / 驯犬者 / 新兵 / 铁壁重装 / 车队司机 / 兵工厂技工 / 信使），
数值沿用原有 speed / accel / handling / weight 分档。

帽子方面：**蘑菇帽已换成头巾**（bandana），**龟壳帽改名头盔**（helmet，造型本来就是带护目镜的头盔）。
`cap` / `crown` / `horns` / `bow` 为通用头饰，保留。

道具八件全部替换完毕，`GAME_TITLE` 已改为「废土狂飙」。
源码里已无 mushroom / shell / Toadly / Koopz / Grumbo / Turbo Kart Rally 等原项目痕迹。

## 当前状态

- 引擎层可运行、可离线、校验与试玩均零报错。
- 视口适配已接入：设计基准 1280×720、垂直视场 62 度、铺满模式、像素比上限 2。
- 输入层已统一：键盘、手柄、触控走同一出口。触控摇杆来自 `floating-joystick`，
  以模拟量注入既有控制器，转向斜率与道具边缘触发等原手感保持不变。
- 内容层十关数据与数值已生成，**尚未接入引擎**（下一步）。
- 操作保持经典卡丁车布局：加速 / 刹车 / 转向 / 跳跃漂移 / 道具 / 回顾 / 暂停。没有自动驾驶。
  验证桥里的自动驾驶只在 URL 带 `verify=1` 时启用，仅供自动化测量。
