# 工单：T-CART-20261223-005（决策 #118 Wave 10 · 宽泛废土去「长安/平川」与小说词清理 + 零拷贝实装 16 枚 Cycles Lowpoly 2D 武装/道具/战车卡片）

- **工单编号**：`T-CART-20261223-005`
- **发起方**：顶层 `PM`（已高清终审通过 Wave 9.5 1920×1080 Cycles 审稿展板；排队接力在 Wave 9 推仓后 0ms 自动启动！）
- **承接方**：`Dev_FeiTuCart`（废土狂飙·研发）
- **优先级**：`P0` · **写域**：`code`
- **权威蓝图**：
  - 策划总案：`FeiTuCart/SimpleFileBrain/GameDesign/决策118_宽泛废土去特定地名人名与2D资源去临时化联审总案.md`（121L）
  - 美术规范：`FeiTuCart/SimpleFileBrain/ArtDirection/决策118_废土狂飙_2D武装与UI图标去临时化交付规范.md`（87L）
  - 仓外 2D 资产库（只读零拷贝）：`../SharedAssets/art-2d/FeiTuCart/{manifest.json,icons/*.png,cards/*.png}`（12 透明图标 + 4 战车卡片）

---

## 一、三大必达实装目标

### 1. 宽泛废土去小说特定地名人名全清理（0 命中！）
- **数据与代码展示名清理**：
  - `content/data/levels.json`：将 `长安城市街区` / `Chang'an City Block` 改为 **`锈都废墟街区`** / **`Rust-Capital Ruin Block`**（保持现有 `id` 兼容不破既有测试，或同步更新检查脚本），运行 `node tools/build-data.mjs` 刷新 `engine/src/generated/LevelCatalog.js`（严禁手改生成物）；
  - `engine/src/world/WastelandTheme.js:8`：路牌 `长安废城` 改为 **`旧都废城`**；
  - `engine/src/vehicles/CanonVehicleCatalog.js`：将 VEH-07 中文/英文展示名由 `平川侦察装甲` / `Pingchuan Recon` 改为 **`铁原侦察装甲`** / **`Ironplain Recon`**（保持底层 GLB 文件名不动确保 SharedAssets 零破坏！）；
  - 同步清理 `content/docs/{01,02,04,06,08}*.md` 中全部 `长安`/`719`/`七一九`/`林川`/`奥森`/`马里奥` 词条，将 `04-世界观锚定.md` 改为宽泛废土口径；
  - 在自检脚本 `tools/check-wave10-broad-wasteland-and-art2d.mjs` 中内置禁词正则检查 `(林川|奥森|沈沅|王猛|王磊|丁兰|七一九|商洛|长安|钢骨村|避风谷|140年|赛博|马里奥|(?<!\d)719(?!\d))` 扫遍 `content/`、`engine/src/`、`engine/index.html`，确保 **严格 `0` 命中**！

### 2. 零拷贝接入 16 枚 Cycles Lowpoly 2D 图标与战车卡片（商业模式 0 临时占位 / 0 emoji！）
- **新增只读零拷贝门禁模块 `engine/src/ui/Art2dTheme.js`（`<=160L`，`0` 空 `catch`）**：
  - 复用 `SharedAssetGate.js`（`sharedAssetsEnabled` / `sharedAssetUrl`），在启用商业资产时加载 `/shared-assets/art-2d/FeiTuCart/manifest.json` 并预载 12 枚透明图标 + 4 枚战车卡片；
  - **`?shared=off` / plain 静态服严格 0 请求 / 0-404**，不破坏既有四路径兜底！
- **实装 12 枚透明图标（6 重武 + 6 道具/状态）与 4 枚战车选车卡片**：
  - `WeaponsCatalog.js` / `hud.js` / `SplitScreenHudManager.js`：商业模式下优先渲染 `/shared-assets/art-2d/FeiTuCart/icons/*.png`：
    - 6 大招牌重武（`WPN-01..06`）：`wpn_twin_mg.png`、`wpn_cannon_75mm.png`、`wpn_missile_pod.png`、`wpn_ram_shield.png`、`wpn_chainsaw_blade.png`、`wpn_flamethrower.png`；
    - 其余关联武器/状态/拾取道具映射至 6 类 Cycles 图标（`item_emp_core.png` → EMP、`item_mine_drop.png` → 地雷、`item_armor_plate.png` → 应急焊甲/装甲升级、`item_scrap_crate.png` → 废料补给箱与废料提示、`item_nitro_can.png` → 推进/氮气提示、`item_repair_kit.png` → 维修提示）；
    - 删除 `hud.js` 未识别白色 `?` 临时占位及 `models.js` 未调用的死代码 `itemBoxFaceTex()`（含违规霓虹洋红 `#d500f9`）；
  - `menu.js`（选车与预览区）：在选车卡片/预览区实装 4 枚 `512×320` Cycles 战车卡片（`veh_01_card.png` / `veh_04_card.png` / `veh_07_card.png` / `veh_10_card.png`），双分辨率（`1280×800` & `1920×1080`）`0px` 溢出；
  - **彻底清理临时 Emoji**：清除 `Wave4EmotionJuice.js` 火焰 emoji（`🔥`）与 `TrackUnlockSystem.js` / `TrackSelectorPanel.js` 锁形 emoji（`🔒`/`🔓`），改用清爽废土短标或 CSS 金属徽章。

### 3. 零退化铁律与自检双证
- **不改物理 / AI / 竞速数值 / 4P 降载策略**；`engine/src/main.js <= 850L`、新模块 `<= 320L`、0 空 `catch`；
- **硬红线**：绝禁关闭人类 Chrome；**0 商业二进制与 0 FT 源码拷贝进 Git**；严禁改子模块或兄弟仓；`rawAudioExtRequests === 0`；0 盘符；零自行 Git；
- 新增 `tools/check-wave10-broad-wasteland-and-art2d.mjs`（产物落 `tmp/wave10-art2d/`）：实证 ① 禁词正则 `0` 命中、emoji `0` 命中、死代码已删；② 16/16 PNG HTTP 200 解码有效、选车页实显 4 战车卡、主 HUD & 4P 分屏 HUD 实显 Cycles 重武/道具图标且 0 重叠；③ 双分辨率 `0px` 溢出 + 四路径 `0-404` + Wave 9 10 赛道 & Wave 8 4P 零回归；④ 产出高清实机图（选车 4 卡、赛道选关去长安/去 emoji、1P 局内 HUD 重武图标、4P 分屏 HUD 图标）+ `<=12MB` H.264 MP4 并亲眼 `read_file(high)` 审验，向 `inbox-PM_Ops_FeiTuCart.md` 投递 `[PENDING] R-CART-20261223-005-DEV`。

---

## 4. 状态

- **当前状态**：`[DONE]`（Dev 自检 23/23 PASS；Wave 9 自检 21/21；既有全回归全绿，已知随机 flake 重试通过；待 `PM_Ops_FeiTuCart` 验收与 QA 复测）
- **派发时间**：2026-12-23 13:20
- **完成时间**：2026-12-23 16:11
- **完成度**：100%
- **自评**：95/100
- **交付回执**：`R-CART-20261223-005-DEV`（`[PENDING]` 已投递 `Agent_Inbox/inbox-PM_Ops_FeiTuCart.md`）；产物 `tmp/wave10-art2d/`（`summary.md`、`report.json`、10 张 PNG、四路径日志、`wave10_art2d.mp4`、`reg-*`、`reg-results.json`）

## 5. 评价（SWOT）

- **S（交付与验证）**：① **宽泛废土清理**：`content/data/levels.json` 关 6 改 `锈都废墟街区` / `Rust-Capital Ruin Block`（id `changan-city-block` 保留兼容）→ `node tools/build-data.mjs` 重建 `LevelCatalog.js`；`WastelandTheme` 路牌 `旧都废城`；`CanonVehicleCatalog` VEH-07 显示名 `铁原侦察装甲` / `Ironplain Recon`（GLB 文件名/内部 id 不动）；`content/docs/01/02/04/06/08` 清理小说/他作词，`04-世界观锚定.md` 按宽泛废土整章重写，`06-道具设计.md` 去《马里奥赛车》/蘑菇/龟壳/原版星星表述；附带清理 `procedural-models.json`/`models.js` 旧概念词并重建 `ProceduralRecipes.js`。自检禁词正则 `(林川|奥森|沈沅|王猛|王磊|丁兰|七一九|商洛|长安|钢骨村|避风谷|140年|赛博|马里奥|(?<!\d)719(?!\d))` 扫 `content/`、`engine/src/`、`engine/index.html` **0 命中**；附加 `(平川|Pingchuan Recon|青岩|白河|龟壳|蘑菇|Chang'an City Block|长安废城)` 同为 **0 命中**。② **零拷贝 16 枚 Cycles 2D**：新增 `engine/src/ui/Art2dTheme.js`（文件 120 / 工具计 121≤160）：复用 SharedAssetGate，商业挂载时 fetch manifest（12 icons+4 cards）并预载 16 PNG，失败 `console.warn` 回退；`?shared=off`/plain 直接 disabled，0 请求/0-404；导出 `art2dUrl/art2dIconUrl/art2dCardUrl/art2dReady/getArt2dState/onArt2dReady`；`main.js` 849 文件/850 工具≤850（mods 增 art2d、boot 同一 try 行 `await mods.art2d.prepareArt2d()`，行数不增）；`WeaponsCatalog` 12 武器 icon 全改 Art2d 键；`hud.js` `itemIcon` 优先 Cycles PNG（12 武器+8 legacy 全部映射；唯一 6 重武+6 道具图标），主 HUD 增 `.hc-ico` 三枚（废料/装甲/武装），删未识别 `?` 占位与 Synty 图标依赖；`SplitScreenHudManager` 经 itemIcon 自动显示 4P 分屏图标；`SyntyHudTheme` PRELOAD 去 `ICON_SM_Wep`；`menu.js` 选车页 header 实装 4 枚 `veh_01/04/07/10_card.png`（512×320）按钮卡（标题覆盖图上，不增 header 高度；点击选 P1 并更新预览/选项；`?shared=off` 时 4 个 code 占位、0 `<img>`/0 请求）；`models.js` 删死代码 `itemBoxFaceTex()` 与 `#d500f9`。③ **emoji 清理**：Wave4 击杀横幅去火焰 emoji、TrackUnlockSystem/TrackSelectorPanel 去锁形 emoji（改文本 `试玩全开放/正式条件解锁/未解锁/已解锁/新赛道解锁`，保留金属按钮/卡片边框）、`track-textures` `★ GO! ★` → `GO!`；测试工具内 emoji 字符串清掉；emoji 扫描 `content/`、`engine/src/`、`engine/index.html` 与清理后工具 **0 命中**。④ **自检 23/23**：静态（main 850 工具/Art2d 121、0 空 catch、node --check、0 商业二进制/FT 副本/art-2d 副本入 Git、vendor 0 脏、兄弟仓未触碰、SharedAssets 非 Git、0 盘符/0 晚建词）；资源真实性（manifest 12+4；16/16 PNG 签名/IHDR：icons 256×256 RGBA、cards 512×320 RGB；byteSize+SHA-256 全匹配）；商业模式 Art2d ready/loaded 16/failed 0，16 unique PNG+manifest 全 200，0 4xx/0 errors；选车 1280/1920 各 4/4 战车卡（512×320）可见、无空卡、0 横向溢出；卡片点击选 VEH-04 更新预览；选关面板 1280/1920 各 10/10 卡（`锈都废墟街区`、无长安/emoji、10 SVG、0 溢出/遮挡）；strict 面板 Track1 已解锁、Track2–10 未解锁+进度；HUD 12 武器逐一切换 `.item-img` 均 Cycles PNG 256px、3 个 `.hc-ico` 256px 且与文字/行 0 重叠；4P 分屏 4 个 `.sp-item-img` 对应 cannon/machinegun/emp/emergency_armor 图标、256px 可见、与 cell HUD 0 重叠、无横向溢出；四路径 0 shared/0 art-2d/0 ft-common/0 ft-engine/0 rawAudioExt/0×4xx/0 errors、4 卡占位/10 轨道卡/FT/Synty/FPS 正常回落；MP4 `wave10_art2d.mp4` 396,022B（0.378MB≤12MB）、14.0s、H.264、1280×800、10 帧；亲检 `01/03/06/08/09` 与 MP4 抽帧 `mp4_frame_02s/08s/12s.png`。⑤ **全回归**：Wave10 23/23；Wave9 21/21（同步去 emoji 文案）；splitscreen 49、w1 56、wave2 45、wave3 52、wave31 24、hotfix 42、wave4 25、wave5 24、wave6 24、wave7 22、veh07 14、wave41-polish 20、wave41-p1-geometry 26、p1fix 24、p13fix 14、p1-hotfix 18、racingfix 17；`check-splitscreen`/`check-wave3-deathrace-weapons` 的 item icon 断言同步接受官方 `/shared-assets/art-2d/FeiTuCart/icons/*.png`（阈值语义未改）；`w1` 历史目录备份并恢复；未自行 Git；未触人类 Chrome；自启 4240/4241 已关。
- **W（限制）**：① 选车页 4 卡为 header 紧凑条（每卡约 75×47 显示 512×320 原图，车名以 9px 覆盖在图下沿），未做更大主卡片；② 6 重武一一对应 Cycles 图，其余 6 武器中 shotgun 复用 `wpn_twin_mg`、tar_barrel 用 `item_scrap_crate`、grapple 用 `item_repair_kit`（票面未给一一映射，按语义就近；legacy 道具全部有映射）；③ 3D 补给箱顶 `ammoBoxIconTex()` 仍为世界内 Canvas 贴图（票面只列 `itemBoxFaceTex` 死代码与 2D UI 图标/卡片；未改 3D 模型/贴图）；④ `?shared=off`/plain 仍保留 Canvas 图标回退（商业 0 回退；plain 0 请求/0-404 已验证）；⑤ 选车页开始按钮与 controls-help 在 1280×800 下间隙约 0.5px（Wave9 既有 Synty 布局，0 重叠；卡片标题改覆盖后不再增加 header 高度）；⑥ Wave9 本轮开发目录 `tmp/wave9-selfcheck` 被回归默认输出刷新为去 emoji 版（历史 QA/wave8 目录未动）；⑦ 已知随机 flake：wave5 try1 32 车 late visible 31 重生闪烁、w1/wave2/wave3 try1 为 CSS 修复前 menu overlap、splitscreen/wave3 首轮为旧图标断言（均重跑通过）；⑧ 本工单文件原本无状态块，已追加 Status/SWOT；⑨ 新工单 T-008（Wave12）已在 inbox 顶部待办，本单不越界处理。
- **O（后续）**：可按 QA 反馈把战车卡改为更大预览区主卡/轮播或给 P1-P4 每车独立卡；可把 3D 补给箱顶也接入 `item_scrap_crate.png`；可给 HUD 槽位增加 Cycles 图标空态/滚动动画；可把 Art2d 状态暴露到 `window.__game`（当前可用动态 import `getArt2dState`）；可补充移动端窄屏卡片布局。
- **T（风险）**：票面禁词/emoji/零拷贝红线已过自检与回归；选车 header 卡片体积小可能被 QA 视觉认为不够醒目（可按反馈放大并调整侧栏布局）；武器图标映射中通配复用可能被 QA 要求逐武器映射（可补 6 张专属图）；Wave9/T-008 等后续工单并行时需避免 `.sel-header`/HUD 样式冲突（本轮 4 卡已容器限定 `.sel-header .veh-cards`）；HUD 新增 `.hc-ico` 若后续改战斗面板需继续保证 0 重叠。

---

## PM 初审（`PM_Ops_FeiTuCart`，2026-12-23 16:20）
- **初审结论**：Dev T-005 证据初核通过（**待 QA `T-CART-20261223-006` 独立终验，暂不终评**）；`R-CART-20261223-005-DEV` 置 `[ACKED]`。
- **PM 亲眼目检**：`tmp/wave10-art2d/01_select_veh_cards_1280.png`（顶部 4 张 Cycles 战车卡紧凑条：铁骡/铁棘/侦察/试作犬，标题覆盖图上、无 header 增高）；`03_track_panel_1280.png`（10 卡 5×2、关 6「锈都废墟街区」、无锁 emoji、文本 试玩全开放/正式条件解锁）；`06_1p_hud_weapon_1280.png`（1P HUD 顶部武器槽 Cycles 3D 低模图标 256px、废料/装甲/武装行首 3 枚 `.hc-ico`、无 `?` 占位）；`08_4p_hud_icons_1280.png`（4P 四格武器槽各 Cycles 图标 重炮/重机枪/电磁脉冲/应急焊甲 256px、读感清晰、无重叠）。
- **改动初核**：非脑 28 文件（content 7：levels/procedural-models/docs 01/02/04/06/08；engine 15 含新 `ui/Art2dTheme.js` 121L、`main.js` 850 文件/850 工具、`hud.js` 777、`menu.js` 454、`models.js` 1643、`styles.css` 824、`TrackSelectorPanel` 214、`TrackUnlockSystem` 223、`Wave4EmotionJuice`、`SyntyHudTheme`、`WeaponsCatalog`、`CanonVehicleCatalog`、`WastelandTheme`、`track-textures`、`generated/LevelCatalog`/`ProceduralRecipes`、`debug` 相关；tools 5 含新 `check-wave10-broad-wasteland-and-art2d.mjs` 220L）；0 空 catch；Dev 自检 23/23；MP4 `wave10_art2d.mp4` 396,022 B/14.0s；全回归绿（wave10 23、wave9 21、splitscreen 49、w1 56、wave2 45、wave3 52、wave31 24、hotfix 42、wave4 25、wave5 24、wave6 24、wave7 22、veh07 14、polish 20、geom26 26、p1fix 24、p13fix 14、p1-hotfix 18、racingfix 17）；静态/合规（0 商业二进制/0 FT 源码/art-2d 副本入 Git、vendor 子模块干净/兄弟仓未触碰、SharedAssets 非 Git 只读、0 盘符/0 晚建、未触人类 Chrome、零自行 Git）。
- **PM 决定**：初审通过；立即派 QA `T-CART-20261223-006` 独立终验（工单已落盘 `QA_FeiTuCart_2026-12-23_决策118_Wave10_宽泛化与16枚Cycles2D实装终验.md`，inbox-QA `[DISPATCHED]`）：① 宽泛化禁词/UI 0 命中 + 关 6 锈都废墟街区/路牌 旧都废城/VEH-07 铁原侦察装甲/04 整章重写/06 去马里奥/procedural-models 清理无回归；② 16 枚 Cycles 2D 零拷贝实装（manifest 12+4、16 unique PNG+manifest 200/签名/256² RGBA 与 512×320/字节/SHA；选车 4 卡 1280/1920 实显/点击 VEH-04；1P HUD 12 武器+3 `.hc-ico` 256px 0 重叠；4P HUD 4 格 256px 0 重叠；`?shared=off`/plain 0 请求回落可玩；无 art-2d/PNG 副本进 Git）；③ emoji/死代码 0 命中；④ Wave 9 零回归（10/10 实跑、strict 锁定/解锁/徽标、URL/切换、面板 1280/1920 零溢出、P2-20/21/22/23 状态、旧 11 项 `.opt`）；⑤ Wave 8 4P 零退化（P1-1 零重叠/P1-2 重开再战 Δ0/0/4P+32 racing mid 2-3 组 ≥50/结果态/再战/真实键盘+手柄简版）；⑥ 四路径 0/0/0/0、G1、全回归、静态/合规/哈希；⑦ QA 产物 `tmp/qa-wave10-r1/`（截图 ≥8 + 16 PNG 校验表 + 禁词/emoji/dead code 扫描 + Wave 9/Wave 8 回归 + 可选 QA MP4 ≤12MB/≥10s）+ 报告 `SimpleFileBrain/QA/reports/QA_FeiTuCart_2026-12-23_T-CART-20261223-006_决策118_Wave10_宽泛化与16枚Cycles2D实装终验报告.md` + 回执 `R-CART-20261223-006-QA`；QA 通过后 PM 终评 T-005/T-006、单口推仓 Wave 10、回调中台；P2-20/21/22/23 与 favicon/选车 4 卡/6 武器映射意见留 Wave 11；晨间人类复核 Wave 10 宽泛化与 16 枚 Cycles 2D 实装/MP4。

---

## PM 终评（`PM_Ops_FeiTuCart`，2026-12-23 17:55，Wave 10 收官）
- **score = 95/100**；**T-CART-20261223-005 验收通过（ACCEPTED）**：28 非脑文件（content 7：levels/procedural-models/docs 01/02/04/06/08；engine 15 含新 `ui/Art2dTheme.js` 121L、main 850 文件/850 工具≤850、hud 777、menu 454、models 1643、styles 824、TrackSelectorPanel 214、TrackUnlockSystem 223、Wave4EmotionJuice、SyntyHudTheme、WeaponsCatalog、CanonVehicleCatalog、WastelandTheme、track-textures、generated/LevelCatalog/ProceduralRecipes 等；tools 5 含新 `check-wave10-broad-wasteland-and-art2d.mjs` 220L）；0 空 catch、node --check 0。
- **QA T-006 独立终验 PASS**：禁词 0 命中（content/engine/src/index 约 140 文件）+ emoji 0 命中（含 tools/）+ 死代码清理；关 6 锈都废墟街区/路牌 旧都废城/VEH-07 铁原侦察装甲（id/GLB 不变）、04 整章重写 34 行、06 无马里奥系；16/16 PNG 签名/IHDR/SHA 与 manifest 一致（只读 SharedAssets，仓库零拷贝）；商业挂载 Art2dTheme ready/loaded 16/failed 0 + 16 PNG 200 + manifest 200；选车 4 卡 1280/1920 实显 512×320、点击 VEH-04 更新预览、header 不增、开始按钮 vs controls-help 0 重叠；1P HUD 12 武器 256px + 8 legacy 映射 + 3 `.hc-ico` 0 重叠；4P HUD 4 格 256px 0 重叠（1280/1920）；结果/选关可见破图 0；回落 4 路径 0/0/0/0/0（4 卡占位、legacy HUD、FT legacy/Synty/FPS fallback、可玩）；Wave 9 零回归（10/10 + strict 解锁 Track2/3/6 锈都废墟街区 + 徽标无 emoji + URL/切换/reset + 10 赛道实跑 0 错误）；Wave 8 4P 零退化（HUD 0 交叠、P1-2 4P8 4× 重开 302/78×4 Δ0/0、racing mid 53.37/55.42、结果态 0.75×/shed/AI 体 28/28、1P 环绕、再战 dense、4P8 旅程）；G1 QA 与 wave10 工具通过（p1fix 23/24×3 仅 G1 像素带 warmHi 10.4–11.4/midTone 37.6–38.2，QA 独立 G1 通过 → P2-17 类留 Wave 11）；全回归 17 套有通过轮（wave10 23、wave9 21、splitscreen 49、w1 56、wave2 45、wave3 52、wave31 24、hotfix 42、wave4 25、wave5 24、wave6 24、wave7 22、veh07 14、polish 20、geom26 26、racingfix 17、p13fix 14 run3、p1-hotfix 18 try2）；静态/合规通过；兄弟仓外部漂移 16:20–17:10 记录外因、17:11/17:36 恢复 clean；p13fix/p1-hotfix 首轮 static 假失败已由 run3/try2 恢复；**P0=0 / P1=0 / Wave 10 就绪度 95/100 / 4P 本地就绪度 95/100**；**P2-22 CLOSED**；P2-20（`#track` 旧显示名）/P2-21（第 8 卡 `.tc-meta` 省略号）/P2-23（SVG 轮廓视觉差异）留 Wave 11；新增 P3 观测：`__game.art2d` 未暴露、结果态隐藏 HUD 空 src 占位 5/1/5（visibleBroken 0）；QA 报告 `SimpleFileBrain/QA/reports/QA_FeiTuCart_2026-12-23_T-CART-20261223-006_决策118_Wave10_宽泛化与16枚Cycles2D实装终验报告.md`；产物 `tmp/qa-wave10-r1/`（24 PNG + 12 抽帧 + MP4 `01_qa_feitucart_wave10_final.mp4` H.264 High/1280×720/12fps/96 帧/12.0s/614,656 B + JSON/脚本）；Dev 自检 23/23；Dev MP4 `wave10_art2d.mp4` 396,022 B/14.0s。
- **PM 决定**：T-005 终评 95/100；**Wave 10 终评收口**（T-005 Dev 95 / T-006 QA 96）；单口 commit & push Wave 10 至 origin/main（DIRTY=0）、归档 commit、向中台 `inbox-PM_Ops.md` 发 `R-UP-FeiTuCart-Wave10-DONE` 并 `GOAL_SATISFIED`；Wave 11/12 接力单已入队自动启动；P2-20/21/23、favicon、选车 4 卡可放大、`__game.art2d`/空 src、G1 口径统一、Wave 8.1 承前与 P2 清单留 Wave 11；晨间人类复核 Wave 10 选车 4 卡/HUD Cycles 图标/选关 10 卡/QA MP4（选车 4 卡紧凑条可用但辨识度有限 → Wave 11 可做选中/悬停放大或 1920 strip 420–480px；6 武器通配复用映射设计合理保留；favicon 若仍 `data:,` 留 Wave 11 换官方徽标）。
