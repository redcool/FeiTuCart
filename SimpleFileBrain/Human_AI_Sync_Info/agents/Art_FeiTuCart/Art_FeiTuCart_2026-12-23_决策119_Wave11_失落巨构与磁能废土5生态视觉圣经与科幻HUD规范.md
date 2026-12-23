# 工单：T-CART-20261223-007（决策 #119 Wave 11 · 「失落巨构 × 磁能废土」5 大科幻生态 LookDev 视觉圣经与科幻 HUD 精修规范）

- **工单编号**：`T-CART-20261223-007`
- **发起方**：顶层 `PM`（代表人类主理人 `gamebox1` 拍板决策 #119；排队接力在 Wave 10 推仓后 0ms 自动启动！）
- **承接方**：`Art_FeiTuCart`（废土狂飙·艺术）
- **优先级**：`P0` · **写域**：`art`（纯 `.md` + 仓外审稿图，**0 改代码 / 0 二进制进 Git！**）
- **必读视觉锚点（3 张已定调 Nano Banana 概念图，请先 `read_file(high)`！）**：
  - `../SharedAssets/art-concepts/FeiTuCart/decision119_scifi_wasteland/01_biome_canyon_crashed_starship_sunset.jpg`
  - `../SharedAssets/art-concepts/FeiTuCart/decision119_scifi_wasteland/02_biome_arsenal_railgun_industrial.jpg`
  - `../SharedAssets/art-concepts/FeiTuCart/decision119_scifi_wasteland/03_biome_subway_cyan_megadome.jpg`
- **同步中台资产清单（只读参考）**：`../SharedAssets/glb/houdini-scifi-megastructures/manifest.json`（8 件 16 GLB 失落巨构与磁能赛道件，同步由中台 `AssetDev` 供货）

---

## 一、任务目标（彻底终结「十关一面」与「有废土无科幻」，直驱 Wave 12 研发落地）

> **⚠️ 2026-12-23 15:30 人类主理人决策 #121 审美大方向校准（《总宪章 v1.8》）**：
> - **造型 : 颜色 = 3 : 7**（70% 视觉质感决定于颜色层次与做旧材质，绝不平涂干净色块！）；
> - **废土 : 科幻 = 8 : 2**（《无主之地 4》/ id《狂怒 RAGE》仅作气质参考而非死板铁律，鼓励做出我们自己的独特 Stylized Lowpoly 废土科幻味！）：**严禁洁净陶瓷白的「星球大战」味！** 80% 必须是日晒褪色焦土黄、暗锈红、焦黑油污、斑驳剥落旧漆、风化粗粝混凝土、破口缺角与崩落碎块（**废土上没有完美的，一切都有残缺**）；仅 20% 是从破损残骸里露出的脏旧漏电青（`#3399A8`）与斑驳警示橙（`#D46828`）等老旧科幻残痕！

1. **落盘入仓视觉圣经 `FeiTuCart/SimpleFileBrain/ArtDirection/决策119_失落巨构与磁能废土_5套生态视觉圣经与科幻HUD规范.md`（`140~220L`，0 盘符，0 禁词）**：
   - **§1 统一 8:2 废土科幻（无主之地 4 × 狂怒 RAGE）色盘与做旧残缺法典**：以 **80% 焦土黄 `#B08452` / 暗锈红 `#7A3820` / 焦黑机油铁 `#262220` / 风化粗粝混凝土 `#6F6659` / 剥落旧军绿 `#4A5344`（带磨损、裂纹、破口与碎块）** 为绝对主导，**仅 20% 脏旧电离青 `#3399A8` + 斑驳警示橙 `#D46828`**（模拟一半损坏/闪烁的旧纪元残存科幻设施），彻底杜绝干净星战白、廉价粉紫霓虹与脏泥褐发闷天空；
   - **§2 全 10 条赛道归属 5 大截然不同科幻生态量化表**（精确到 Three.js 天空顶/地平线/雾色/雾距/太阳光色温与强度/半球环境光 Hex + 地面底色 + 每生态专属巨构组合与布置半径）：
     1. **`canyon_starship`（坠舰残阳峡谷）** → 对应 `南方荒原`、`北方废弃国道`：鎏金暖橙地平线→深青灰天顶 + `scifi_crashed_starship_hull` + `scifi_space_elevator_pylon` + 现有红岩；
     2. **`arsenal_railgun`（轨道电磁兵工厂）** → 对应 `东旧兵工厂`、`制药公司`：炉火橙霾地平线→炭钢云顶 + `scifi_orbital_railgun_battery` + `scifi_reactor_cooling_tower`；
     3. **`subway_megadome`（冷青磁浮废地铁）** → 对应 `地下铁东区`：深钢蓝冷雾地下氛围 + 沿赛道周期架设 `scifi_subway_megadome_arch`（净空 `>=28×11m`）+ 冷青墙光带 + 琥珀弯心箭标；
     4. **`ruin_monolith`（苍白钛钢旧都与废研所）** → 对应 `锈都废墟街区`、`细胞研究所`、`森林`：冷白高空清透苍穹 + `scifi_solar_radar_monolith` + `scifi_space_elevator_pylon` + 风化工业残柱；
     5. **`crimson_black_sand`（赤锈风暴台地与牧场）** → 对应 `沙漠公园`、`草原牧场`：高对比赤金沙暴天际 + `scifi_crashed_starship_hull` + `scifi_solar_radar_monolith` + 风沙雾层次；
   - **§3 磁能废土赛道与护栏质感重塑规格**：彻底淘汰当前糊马赛克泥路与单调黑白护栏——给出高锐度 `1024×1024` 预制裂纹混凝土板拼接+钢筋接缝+电离青发光磁导加速箭头带（`track-textures.js` 参数规范），以及 `scifi_chamfer_barrier_seg` 斜切防撞墩 + 弯道外侧 `scifi_chevron_corner_beacon` 琥珀流动光箭布置规则；
   - **§4 战车 Lv2/Lv3 科幻反差 + 特效与 HUD 精修规范**：
     - 取消顶中突兀大白 `×` 空武器槽（无武器时隐藏或改低对比透明暗金属空框）；
     - 战车 `Lv2` 增加外露散热鳍片与发光导管、`Lv3` 增加离子尾喷环与微弱偏导护盾边缘光；漂移叠加冷青+琥珀离子拉丝尾焰；命中叠加 `0.18s` 透明冷青六边形能量护盾碎裂闪光；
   - **§5 Wave 12 QA 视觉硬门禁 6 条**（5 生态色彩差异可量化、0 糊泥路、0 顶中大白 `×`、巨构零浮空零挡道、4P+32 帧率零退化）。
2. **产出 `1920×1080` 高清视觉整合总览展板**（存仓外 `../SharedAssets/art-concepts/FeiTuCart/decision119_scifi_wasteland/决策119_废土狂飙_失落巨构与磁能废土5生态与科幻HUD定调总板.png`）：
   - 将 3 张 Nano Banana 核心生态概念图 + 5 大生态色温/天空色卡条 + 新旧对比要点 + 新版去大白 `×` 战术科幻 HUD 排版合成清晰的总览板，并亲眼 `read_file(high)` 审检 0 文字溢出 / 0 禁词！

---

## 二、红线与回执
- **0 改 `engine/` & `content/` 代码**；**0 二进制进 Git**（`SharedAssets/.git=False`）；**0 盘符**；**0 禁词**（0 长安/0 平川/0 钢骨村/0 小说人名）；**绝禁关闭人类 Chrome**；**零自行 Git**。
- 完工同步 `Agent同步状态-艺术.md`，投递 `[PENDING] R-CART-20261223-007-ART` 至 `inbox-PM_Ops_FeiTuCart.md`。
