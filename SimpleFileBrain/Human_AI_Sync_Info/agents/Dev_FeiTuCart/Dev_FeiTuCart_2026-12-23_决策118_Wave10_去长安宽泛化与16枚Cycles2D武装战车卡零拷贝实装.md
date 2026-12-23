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
