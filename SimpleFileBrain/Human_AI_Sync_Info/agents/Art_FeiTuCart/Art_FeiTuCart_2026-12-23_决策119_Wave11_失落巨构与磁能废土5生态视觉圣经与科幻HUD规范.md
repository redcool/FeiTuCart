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

---

## 三、状态与交付回执（Art_FeiTuCart · 2026-12-23 17:58）

- **状态**：`[DONE]`
- **完成时间**：2026-12-23 17:58
- **完成度**：100/100
- **自评 [0-100]**：92
- **PM_Ops 终评 [0-100]**：（待 PM 填写）

### 交付物
- **入仓规范**：`SimpleFileBrain/ArtDirection/决策119_失落巨构与磁能废土_5套生态视觉圣经与科幻HUD规范.md`（148 行，140~220L、0 盘符、禁词 0 命中）。
- **仓外定调总板**：`../SharedAssets/art-concepts/FeiTuCart/decision119_scifi_wasteland/决策119_废土狂飙_失落巨构与磁能废土5生态与科幻HUD定调总板.png`（1920×1080，1,763,173 B，SHA-256 `e0895a29ea40e3a8e87c38e87ec1915fbe3bdabb994094caa30248153358c1e5`）。
- **3 张定调图（只读参考，未改）**：`01_biome_canyon_crashed_starship_sunset.jpg`、`02_biome_arsenal_railgun_industrial.jpg`、`03_biome_subway_cyan_megadome.jpg`。

### 规范要点
- §1 统一 8:2 废土科幻色盘（造型:颜色=3:7；80% 焦土黄 `#B08452` / 暗锈红 `#7A3820` / 风化混凝土 `#6F6659` / 焦黑机油铁 `#262220` / 剥落军绿 `#4A5344`；仅 20% 脏旧电离青 `#3399A8` + 斑驳警示橙 `#D46828`；严禁洁净白星战味与粉紫霓虹；做旧残缺法典：裂缝/崩角/锈水/剥漆/露筋、20% 发光件 1/3 损坏）。
- §2 全 10 条赛道 → 5 大生态量化表：canyon_starship（南方荒原、北方废弃国道）、arsenal_railgun（东旧兵工厂、制药公司）、subway_megadome（地下铁东区）、ruin_monolith（锈都废墟街区、细胞研究所、森林）、crimson_black_sand（沙漠公园、草原牧场）；逐生态精确天顶/地平线 hex、雾色+雾距（near/far + Exp2）、太阳色温/强度/仰角、半球光 sky/ground/强度、地面底色、巨构组合与布置半径。
- §3 磁导赛道与护栏：1024×1024 磁导混凝土板（8m tile、anisotropy 16、Repeat+SRGB、三级裂纹/钢筋接缝/旧路缘漆磨蚀/30% 漏电青熄灭、emissiveMap 8–12%）；`scifi_chamfer_barrier_seg` 每 8m 双侧合批、斜切面朝赛道、≤10% 破损、1/3 青灯熄灭；`scifi_chevron_corner_beacon` 仅弯道外侧 12–16m、面朝来车、琥珀箭流 1.2–2.0m/s、20% 缺箭、0 浮空。
- §4 战车与 HUD：取消顶中大白 `×`（无武器隐藏或低对比暗金属暗框）；Lv2 外露散热鳍片 + 脏旧青发光导管（1 段破损熄灭）；Lv3 离子尾喷环（外琥珀/内青）+ 微偏导护盾边缘光（3–6px、opacity 0.08–0.14）；漂移冷青+琥珀拉丝；命中 0.18s 冷青六边形碎裂闪（20–30% 缺失）；HUD 用 Synty 金属框 + 决策 118 256² RGBA 图标。
- §5 Wave 12 QA 视觉硬门禁 6 条（5 生态色彩可量化、0 糊泥路、0 顶中大白 ×、巨构零浮空零挡道、4P+32 车帧率零退化、审美红线）；§6 8 件 16 GLB 巨构速查表。

### 目检与红线
- 已 `read_image(high)` 审看 3 张 Nano Banana 定调图（坠舰残阳峡谷 / 轨道电磁兵工厂 / 冷青磁浮废地铁）并逐张审检定调总板；首版参考图下描述被生态色卡条压叠，调整参考图高度与色卡条起点后重渲，最终无布局溢出告警、0 文字溢出、0 错图、0 禁词。
- 0 改 `engine/` & `content/`、0 二进制入 Git、`SharedAssets/.git=False`、0 盘符、0 自行 Git、未关闭/干扰人类 Chrome（仅独立隔离无头 Chromium 排版）。
- 已投递 `[PENDING] R-CART-20261223-007-ART` 至 `inbox-PM_Ops_FeiTuCart.md` 并同步 `Agent同步状态-艺术.md`。

### 评价（SWOT）
- **S**：5 生态参数全部量化到可执行（hex/雾距/光强/半径/净空），10 条赛道 10/10 覆盖；锚定 3 张已定调图与 8 件 16 GLB 清单；去大白 ×、磁导赛道、Lv2/Lv3 科幻反差与 0.18s 碎裂闪均有可验数值。
- **W**：定调总板为规范示意非实机；3 张定调图仅覆盖 3 个生态，ruin_monolith 与 crimson_black_sand 仅有色卡/参数无专属概念图；雾距/光强为建议值，需 Dev 在 Three.js 实测微调。
- **O**：8:2 色盘与做旧法典可复用至巨构材质、HUD、2D 图标与后续新赛道；§5 六条硬门禁可直接转为 QA 自动化采样脚本。
- **T**：Dev 若把天空做成平滑糖果渐变、把科幻件做成洁净白或过亮霓虹、或继续使用 256 模糊混凝土，会直接触发审美红线；需 QA 按 §5 用截图采样把关。

---

## PM 独立验收（`PM_Ops_FeiTuCart`，2026-12-23 18:05）
- **score = 95/100**；**验收通过（ACCEPTED）**。入仓规范 `SimpleFileBrain/ArtDirection/决策119_失落巨构与磁能废土_5套生态视觉圣经与科幻HUD规范.md` **148 行**（140–220L 达标、0 盘符、禁词 0 命中）；仓外定调总板 `../SharedAssets/art-concepts/FeiTuCart/decision119_scifi_wasteland/决策119_废土狂飙_失落巨构与磁能废土5生态与科幻HUD定调总板.png`（1920×1080，1,763,173 B，SHA-256 `e0895a29ea40e3a8e87c38e87ec1915fbe3bdabb994094caa30248153358c1e5`）；0 改 engine/content、0 二进制入 Git、SharedAssets 非 Git 只读、0 自行 Git、未触人类 Chrome。
- **PM 亲眼目检定调总板**：顶部 3 张概念图（01 坠舰残阳峡谷：坠落星舰残骸+焦土黄/暗锈红 8:2 废土色+电离青漏电；02 轨道电磁兵工厂：龙门吊/冷却塔/巨型电磁导轨+工业焦黑机油铁/斑驳警示橙；03 冷青磁浮废地铁：穹顶拱/磁浮轨道/青灯带+残破混凝土）；5 生态色卡条（canyon_starship 天顶 #33474F/地平线 #E88B6A；arsenal_railgun #3B3634/#D9783A；subway_megadome #16242E/#24445B；ruin_monolith #7E97A4/#D8E2E4；crimson_black_sand #3E2B2A/#E8794A，雾/日/地/巨构参数逐条）；**新旧对比 4 条**（旧：模糊赛车混凝土/单调白护栏/顶中突兀大白 ×/空武器槽/漂移与命中弱特效 → 新：5 大生态+10 条赛道天顶/地平线/雾色逐生态量化、1024² 高锐度磁导混凝土板+8m 斜切防撞墩+弯道琥珀双箭柱、去顶中大白 ×（无武器隐藏或低对比暗金属暗框）、武器用决策118 精制 256² RGBA 图标、Lv2 外露散热鳍片+发光导管/Lv3 离子尾喷环+微偏导护盾边缘光、漂移冷青+琥珀拉丝、命中 0.18s 冷青六边形碎裂闪）；**4 规格卡**（磁导混凝土 1024² 8m/tile Repeat+SRGB 三级裂纹/钢筋接缝/旧路缘漆/30% 漏电青熄灭 emissiveMap 8–12% roughness 0.86；8m 斜切防撞墩双侧合批≤10% 破损/1/3 青灯熄灭；弯道箭柱 12–16m 外侧/来车朝向/琥珀箭流 1.2–2.0m/s/20% 缺箭/0 浮空；8 件 16 GLB 巨构参数）；**HUD 示意**（真实 Synty Apocalypse HUD 金属框 + 决策118 art-2d WPN-01 重机枪图标，青盾条 62%·Lv3、无武器时顶中大白 × 隐藏/低对比暗框注记、Lv2 散热鳍片/Lv3 离子尾喷环注记、0.18s 命中碎裂注记）。
- **规范要点**：§1 统一 8:2 废土科幻色盘与做旧残缺法典（造型:颜色=3:7；80% 焦土黄 #B08452/暗锈红 #7A3820/风化混凝土 #6F6659/焦黑机油铁 #262220/剥落军绿 #4A5344；仅 20% 脏旧电离青 #3399A8+斑驳警示橙 #D46828；严禁洁净白星战味/粉紫霓虹/亮面塑料/纯黑压死；ACESFilmic 曝光 0.95–1.05、哑光粗糙度、镜面高光 ≤0.35）；§2 全 10 条赛道归属 5 大生态量化表（canyon_starship 南方荒原+北方废弃国道；arsenal_railgun 东旧兵工厂+制药公司；subway_megadome 地下铁东区；ruin_monolith 锈都废墟街区+细胞研究所+森林；crimson_black_sand 沙漠公园+草原牧场；逐生态天顶/地平线 hex、雾色+雾距 40–260 到 140–900 + Exp2、太阳色/强度/仰角、半球光 sky/ground/强度、地面底色、巨构组合与布置半径/净空）；§3 高锐度磁导混凝土赛道（1024×1024、8m tile、anisotropy16、Repeat+SRGB、三级裂纹/钢筋接缝/旧路缘漆/30% 漏电青熄灭、emissiveMap 8–12%、roughness 0.86）+ 8m 护栏（双侧合批/斜切面朝赛道/≤10% 破损/1/3 青灯熄灭）+ 弯道箭柱（仅弯道外侧 12–16m/面朝来车/琥珀箭流 1.2–2.0m/s/20% 缺箭/0 浮空）；§4 去顶中大白 ×（无武器隐藏或低对比暗金属暗框）、Lv2 外露散热鳍片+发光导管、Lv3 离子尾喷环+微偏导护盾边缘光（3–6px、opacity 0.08–0.14）、漂移冷青+琥珀拉丝、命中 0.18s 冷青六边形碎裂闪（20–30% 缺失）、HUD 精修（Synty 金属框+决策118 256² RGBA 图标）；§5 Wave 12 QA 视觉硬门禁 6 条；§6 8 件 16 GLB 巨构速查。
- **PM 决定**：验收通过（95/100）；**Wave 11 纯 .md 双签推档**（仅暂存本工单/收件箱/同步 + ArtDirection 决策119 规范 .md + Designer 决策120 .md，不夹带代码）；定调总板/3 张概念图留仓外 `SharedAssets/art-concepts/FeiTuCart/decision119_scifi_wasteland/`（0 二进制入 Git，`/shared-assets` 零拷贝）；供 Dev Wave 12（T-CART-20261223-008）按 §2–§4 参数实装 5 生态分色/磁导赛道与护栏/箭柱/去大白 ×/Lv2/Lv3 护盾/HUD 精修，QA 按 §5 六条硬门禁验收；Designer 决策120 §2–§4（10 条真差异拓扑+8 字跨桥+数据契约）与本规范 5 大生态映射对齐；P2-23（SVG 轮廓）、P2-21/P2-20、favicon、选车 4 卡放大等留 Wave 12/后续；晨间人类复核定调总板。
