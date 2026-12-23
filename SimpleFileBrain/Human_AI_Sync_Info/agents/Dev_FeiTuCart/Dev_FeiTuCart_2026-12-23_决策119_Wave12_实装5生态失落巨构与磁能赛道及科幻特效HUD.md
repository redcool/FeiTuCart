# 工单：T-CART-20261223-008（决策 #119 Wave 12 · 全面实装「失落巨构 × 磁能废土」5 生态分色 + Houdini 22 巨构天际线 + 高锐度磁能赛道 + 科幻战车/护盾特效与 HUD 精修）

- **工单编号**：`T-CART-20261223-008`
- **发起方**：顶层 `PM`（代表人类主理人 `gamebox1` 决策 #119；排队接力在 Wave 11 视觉圣经推档后 0ms 自动启动！）
- **承接方**：`Dev_FeiTuCart`（废土狂飙·研发）
- **优先级**：`P0` · **写域**：`code`
- **权威蓝图**：
  - 美术圣经：`FeiTuCart/SimpleFileBrain/ArtDirection/决策119_失落巨构与磁能废土_5套生态视觉圣经与科幻HUD规范.md`
  - 赛道拓扑策划总案（决策 #120 增补！）：`FeiTuCart/SimpleFileBrain/GameDesign/决策120_10条真正差异化程序化赛道拓扑与随机生成规范.md`
  - 中台 Houdini 22 巨构资产（只读零拷贝）：`../SharedAssets/glb/houdini-scifi-megastructures/{manifest.json,*.glb}`（8 件 16 GLB）
  - 中台 Houdini 22 10 拓扑样条（只读参考/导入）：`../SharedAssets/tracks/houdini-procedural-tracks/track_splines_10_archetypes.json`

---

## 一、五大核心实装模块（彻底改造《废土狂飙》赛道拓扑 + 视觉质感，零伤 4P/物理性能！）

### 0. 根治「十关一圈」（决策 #120 最高优必达！）：实装 10 条真正差异化 3D 随机赛道 + `tools/generate-tracks.mjs`
- **新增确定性随机赛道生成工具 `tools/generate-tracks.mjs`（`<=280L`）**：按策划案算法（支持 `--seed` 重新随机生成并支持直接导入中台 Houdini 22 `track_splines_10_archetypes.json`），带自动防自交（同层非相邻间距 `>=76m` 兼容 `4×=64m` 宽道、`>=150m` 平坦发车直道、最小转弯半径 `>=38m`、07 号 8 字跨桥垂直净空 `>=15m`）硬校验；
- **升级 `content/data/levels.json` & `tools/build-data.mjs`**：彻底废弃单一 `trackBase` 微抖模式，为全 10 条赛道写入各自独一无二的 `archetype` / `seed` / `controlPoints3d`（含真实 `y` 海拔起伏与 07 号立体 8 字跨桥）并生成 `LevelCatalog.js`；
- **升级 `engine/src/track.js`**：`applyLevelLayout()` 真正消费 `level.controlPoints3d` 构建 3D 路面、护栏、AI 寻路与碰撞（严禁再退回硬编码 `CP`！确保 07 号 8 字跨桥上下两层互不误撞、32 车 1×/2×/4× 通畅不卡墙不坠空）；
- **升级 `TrackSelectorPanel.js`**：10 张赛道选关卡片实显 10 种一眼截然不同的真实 SVG 轮廓 + 拓扑原型短标（如 `8字跨桥`/`发卡山道`/`高速三角环`/`90°街区`），并用量化脚本证明 10 条赛道两两归一化轮廓显著差异！

### 1. 终结「十关一面」：5 大「8 废土 : 2 科幻（无主之地 4 × 狂怒 RAGE）」生态天空、雾效与光照主题（新建 `engine/src/world/SciFiBiomePresets.js` `<=260L`）
- **严守《总宪章 v1.8》铁律（造型3:颜色7、废土8:科幻2、一切皆有残缺做旧，严禁洁净「星球大战」味！）**：严格对齐 `决策119` 美术圣经 §2，将 10 条赛道映射到 **5 套截然不同的高对比废土科幻生态**（同时零拷贝消费中台 `v2-borderlands-rage-80-20` 残缺做旧版 8 件 Houdini 22 巨构）：
  - `canyon_starship`（坠舰残阳峡谷）
  - `arsenal_railgun`（轨道电磁兵工厂）
  - `subway_megadome`（冷青磁浮废地铁）
  - `ruin_monolith`（苍白钛钢旧都与废研所）
  - `crimson_black_sand`（赤锈风暴台地与牧场）
- 彻底替换旧版死沉泥褐色天空，确保**不同赛道切换时，截图色调、天空渐变、氛围光照与天际线剪影 0.3 秒一眼天壤之别**！

### 2. 零拷贝 `FT-Instance` 实装 8 件 Houdini 22 失落巨构与磁能赛道套件（新建 `engine/src/world/SciFiMegastructurePlacer.js` `<=320L`）
- 零拷贝从 `/shared-assets/glb/houdini-scifi-megastructures/` 加载 6 件 1-DC 巨构（坠毁轨道母舰/倾斜太空电梯/轨道电磁炮台/反应堆冷却塔/废地铁穹顶拱/雷达摩天残骸）+ 2 件赛道套件（斜切防撞护栏段 + 弯道琥珀双箭柱），接入既有 `FT-Instance` 实例化渲染（1P 视锥裁剪 + 2P~4P 零误裁）：
  - **严格防浮空、防穿模、防挡道**：`scifi_subway_megadome_arch` 沿 `地下铁东区` 赛道周期居中跨道架设（实测净空通畅 32 车零刮擦）；其余巨构严格按 `trackHalfWidth + 安全缓冲` 锚定于赛道外侧高地与天际线地平线（`y` 精准贴地）；
  - 急弯外侧成组部署 `scifi_chevron_corner_beacon` 琥珀弯道箭柱（带脉冲微光引导玩家入弯！）；
  - **`?shared=off` / plain 静态服严格 `0` 请求 `0-404`**，无缝回退简洁程序化科幻轮廓。

### 3. 路面质感质变：高锐度裂纹混凝土板 + 电离青磁导加速带 + 去单调旧护栏
- 升级 `track-textures.js`：淘汰低清马赛克噪点与手画黑线，生成**高锐度 `1024×1024` 预制裂纹混凝土大板接缝 + 暴露微钢筋 + 赛道中心/加速区发光电离青 `#3CE8FF` 磁导箭头带**（辅以各向异性过滤 `anisotropy` 防近景发糊！）；
- 升级护栏与路边残垣：消除此前右侧略浮空的粗糙米色残块与单调纯白桩子，改用斜切防撞护栏段 + 弯道琥珀导引柱。

### 4. 战车科幻反差特效 & 战术科幻 HUD 精修
- **干掉顶中突兀大白 `×` 空槽**：在 `hud.js` / `styles.css` 中，当玩家当前无武器时隐藏该硕大白色 `×` 图标（改为极低调半透明暗金属空槽或收起），拾取武器后高亮弹出 Cycles 2D 重武图标与科幻充能辉光；
- **战车 `Lv2/Lv3` 科幻视觉跃迁 & 打击特效**（复用现有池化结构，严控 `geometries Δ0/0`！）：
  - 车辆 `Lv2/Lv3` 升级件叠加电离青 `#3CE8FF` / 琥珀 `#FF9A2E` 发光散热鳍片与能量尾喷环；
  - 漂移涡轮升级为「扬沙尘烟 + 电离青/琥珀双色离子拉丝尾焰」；
  - 武器命中/护盾减伤触发池化 `0.18s` 透明电离青六边形护盾碎裂闪光（绝不每帧 `new Geometry`，严格稳守 `60s Δ0/0`！）。

---

## 二、铁律门禁与验证交付
- **性能与合规红线**：
  - `engine/src/main.js <= 850L`、新模块 `<= 320L`、`0` 空 `catch`；
  - **4P+32 车帧率与稳态零退化**：`4P+32` 密集段保持 `>= 53 FPS`、`60s geometries Δ0/0`、`rawAudioExtRequests === 0`、四路径 `0-404`；
  - **0 商业二进制与 0 FT 源码拷贝进 Git**、严禁改子模块或兄弟仓、禁词 `0` 命中、0 盘符、绝禁关闭人类 Chrome、零自行 Git；
- **验证与双证**（新增 `tools/check-wave12-scifi-megastructures-and-biomes.mjs`，产物 `tmp/wave12-scifi/`）：
  1. 实拍至少 **4 个不同生态赛道高清图**（`01_biome_canyon_starship.png`、`02_biome_arsenal_railgun.png`、`03_biome_subway_megadome.png`、`04_biome_ruin_monolith.png`），量化断言各生态像素主色调与天空色温显著分离（彻底告别十关一面！）；
  2. 实拍近景路面+弯道琥珀箭柱+漂移离子尾焰+护盾碎裂闪光+去大白 `×` 新 HUD 图（`05_scifi_combat_fx_and_hud.png`）与 4P 分屏图（`06_4p_scifi_racing.png`）；
  3. 录 `<=12MB` H.264 MP4（多生态切图 + 巨构穿梭 + 武装对轰漂移）并亲眼 `read_file(high)` 审验全部 6 图；跑全套回归（含 Wave 8 4P / Wave 9 10 赛道 / Wave 10 禁词与 16 枚 2D）全绿后投递 `[PENDING] R-CART-20261223-008-DEV` 至 `inbox-PM_Ops_FeiTuCart.md`。
