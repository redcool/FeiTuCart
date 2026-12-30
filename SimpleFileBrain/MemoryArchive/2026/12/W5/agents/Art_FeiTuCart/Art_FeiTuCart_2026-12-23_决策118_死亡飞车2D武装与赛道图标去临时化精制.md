# 工单：T-CART-20261223-004（决策 #118 Wave 9.5 · 死亡飞车 2D 武装/道具/战车图标去临时化精制）

- **工单编号**：`T-CART-20261223-004`
- **发起方**：顶层 `PM`（代表人类主理人 `gamebox1` 决策 #118）
- **承接方**：`Art_FeiTuCart`（废土狂飙·艺术）
- **优先级**：`P0` · **写域**：`art`（与 `Designer_FeiTuCart T-CART-20261223-003` 正交并行，**0 改 `engine/` 代码 / 0 二进制进 Git！**）
- **上游参考**：`SimpleFileBrain/工作室AI自主游戏制作总宪章.md`（v1.7）、`FeiTuCart/SimpleFileBrain/ArtDirection/决策101_废土死亡飞车_赛道LookDev与金属HUD及武装突显视觉规范.md`、`SharedAssets/art-concepts/FeiTuCart/`

---

## 一、任务目标（零临时 2D 资源 + 精美 Lowpoly 死亡飞车风格）
1. 全面审计《废土狂飙》局内 HUD 武器槽、道具拾取图标、选车界面与赛道选关页的所有 2D 图标/图片，消灭任何 emoji 文本、临时占位图或张冠李戴的替代图。
2. 遵循《总宪章 v1.7》生图/渲染优先级（**首选内置 Nano Banana `image-generator` 或 Blender 5.2 直接棚拍渲染现有战车/重武 3D GLB，严禁简陋 SVG/Canvas 代码硬画，Agnes 原则不用**），在仓外 `../SharedAssets/art-2d/FeiTuCart/` 生产整套商业级 Stylized Lowpoly 2D 图标与战车徽卡（**全套 0 小说人名/0 长安/0 钢骨村/0 水印**）：
   - **6 大招牌车载重武图标（`256×256` PNG）**：`wpn_twin_mg.png`（双联重机枪）、`wpn_cannon_75mm.png`（75mm 战车炮）、`wpn_missile_pod.png`（三联导弹巢）、`wpn_ram_shield.png`（重型撞角护盾）、`wpn_chainsaw_blade.png`（链锯大剑）、`wpn_flamethrower.png`（烈焰喷射器）；
   - **6 类赛道拾取与局内状态图标（`256×256` PNG）**：`item_scrap_crate.png`（废料补给箱）、`item_nitro_can.png`（涡轮氮气罐）、`item_repair_kit.png`（战车扳手维修包）、`item_mine_drop.png`（路面延时地雷）、`item_armor_plate.png`（复合装甲升级件）、`item_emp_core.png`（电磁脉冲核）；
   - **4 辆主战车精制 2D Lowpoly 选车头像卡片（`512×320` PNG）**：`veh_01_card.png`、`veh_04_card.png`、`veh_07_card.png`、`veh_10_card.png`（直接基于现有高清原画或真实 3D GLB 棚拍精裁统一暖橙残阳边光底景，彻底消除简陋卡片感）。
3. 落盘 `../SharedAssets/art-2d/FeiTuCart/manifest.json`（0 盘符，含相对路径/宽高/SHA-256）+ `1920×1080` 高清联合审稿总览板 `../SharedAssets/art-2d/FeiTuCart/决策118_废土狂飙_2D武装道具与战车卡片去临时化审稿展板.png`。
4. **苛刻自审**：亲眼 `read_file(high)` 审看全部单图与 `1920×1080` 展板，任一张质感粗糙/剪影糊/带文字水印即打回重生成，直至全部达标！
5. 入仓纯文本规范 `FeiTuCart/SimpleFileBrain/ArtDirection/决策118_废土狂飙_2D武装与UI图标去临时化交付规范.md`（`<=160L`，0 盘符，0 禁词），记录完整键名映射与自审返工记录。

---

## 二、红线与回执
- **0 改 `engine/` / `content/` 代码**；**0 二进制进 Git**（`SharedAssets/.git=False`）；**0 盘符**；**0 晚建聚落词/0 长安/0 小说人名**；**绝禁关闭人类 Chrome**；**零自行 Git**。
- 完工同步 `Agent同步状态-艺术.md`，向 `inbox-PM_Ops_FeiTuCart.md` 投递 `[PENDING] R-CART-20261223-004-ART`。

---

## 三、状态与交付回执（Art_FeiTuCart · 2026-12-23 13:08）

- **状态**：`[DONE]`
- **完成时间**：2026-12-23 13:08
- **完成度**：100/100
- **自评 [0-100]**：91
- **PM_Ops 终评 [0-100]**：（待 PM 填写）

### 交付物（仓外 `../SharedAssets/art-2d/FeiTuCart/`，`SharedAssets/.git=False`）
- **6 大重武图标（256×256 RGBA 透明底）**：`icons/wpn_twin_mg.png`（29,503 B）· `icons/wpn_cannon_75mm.png`（24,331 B）· `icons/wpn_missile_pod.png`（50,030 B）· `icons/wpn_ram_shield.png`（45,143 B）· `icons/wpn_chainsaw_blade.png`（27,507 B）· `icons/wpn_flamethrower.png`（40,817 B）。
- **6 类道具图标（256×256 RGBA 透明底）**：`icons/item_scrap_crate.png`（50,136 B）· `icons/item_nitro_can.png`（36,737 B）· `icons/item_repair_kit.png`（52,816 B）· `icons/item_mine_drop.png`（50,463 B）· `icons/item_armor_plate.png`（52,204 B）· `icons/item_emp_core.png`（51,170 B）。
- **4 战车选车卡片（512×320 RGB）**：`cards/veh_01_card.png`（183,977 B）· `cards/veh_04_card.png`（176,704 B）· `cards/veh_07_card.png`（181,040 B）· `cards/veh_10_card.png`（170,974 B）。
- **审稿总览板（1920×1080）**：`决策118_废土狂飙_2D武装道具与战车卡片去临时化审稿展板.png`（1,207,693 B，SHA-256 `de65a55099c4dd9b4266bb21af5e4bc26e43487ff5791e75dcb40ac31ef8b972`）。
- **manifest**：`manifest.json`（12 icons + 4 cards + `reviewBoardInfo`；16/16 资产字节+SHA-256 与磁盘一致，展板哈希一致）。
- **入仓规范**：`SimpleFileBrain/ArtDirection/决策118_废土狂飙_2D武装与UI图标去临时化交付规范.md`（87 行 ≤160L、0 盘符、禁词 0 命中）。

### 生成管线与自审
- 遵循《总宪章》v1.7；本席运行时无内置 Nano Banana 工具，按工单允许第二路径采用 **Blender 5.2.0 LTS Cycles 3D 实模棚拍**（0 SVG/Canvas 硬画、0 外部生图 API、Agnes 未使用）：6 重武 = `glb/feitucart-weapons/` 6 个 LOD0 GLB；4 卡片 = `glb/feitucart-vehicles/` 4 个 LOD0 GLB（暖橙残阳底景 + 轮廓光）；6 道具 = Blender 程序化 Stylized Lowpoly 3D 建模（12–16 边硬切面 + 统一三灯 + 暖橙轮廓光；脚本 `tmp/d118_render_items.py`）。PIL alpha 裁切 + 14px 安全边 + LANCZOS 256×256；重武/道具 Color 1.28 / Contrast 1.06 提亮。展板由独立隔离无头 Chromium 排版。
- 目检：`read_image` 逐张审看 12 图标（256² 原生预览）、4 卡片（512×320 原生预览）与 1920×1080 展板；首版展板图标偏小且一条描述宽 306>298 溢出告警 → 图标 168→188 / 142→152、精简描述，重渲 0 布局告警；无文字溢出/无水印/无错配；图标全部 RGBA 透明底有效。
- 红线：0 改 `engine/` 与 `content/`、0 二进制入 Git、0 盘符、0 自行 Git、未关闭/干扰人类 Chrome。

### 评价（SWOT）
- **S**：真实 3D 实模棚拍、与游戏内 GLB 同源、风格与 6 大重武 / 4 战车一致；透明底图标可直插 HUD 槽位；0 临时占位、0 水印、0 二进制入 Git。
- **W**：6 道具为程序化 Lowpoly 概念建模，细节复杂度低于商业扫描级模型；VEH-01 卡片主光略亮；图标为固定 3/4 视角。
- **O**：可复用于主菜单 / 商店 / 结算 / 生涯解锁与奖励预览；manifest 键与 WPN/VEH 编号对齐，后续可按同一 Blender 管线单张替换并刷新哈希。
- **T**：Dev 若未走 `/shared-assets` 零拷贝或继续混用 emoji 占位，将违反总宪章 v1.7 §4；需 QA 按规范 §5 硬门禁复核。

---

## PM 独立验收（`PM_Ops_FeiTuCart`，2026-12-23 13:15）
- **score = 95/100**；**验收通过（ACCEPTED）**。交付物（仓外 `../SharedAssets/art-2d/FeiTuCart/`，`SharedAssets/.git=False`，0 二进制入 Git）：12 图标 256×256 RGBA 透明底（6 重武 `wpn_twin_mg/cannon_75mm/missile_pod/ram_shield/chainsaw_blade/flamethrower` + 6 道具 `item_scrap_crate/nitro_can/repair_kit/mine_drop/armor_plate/emp_core`）+ 4 战车卡 512×320（veh_01/04/07/10）+ `manifest.json`（icons 12/cards 4/reviewBoardInfo 1920×1080；相对路径/宽高/字节/SHA-256/源 GLB）+ 1920×1080 审稿展板 1,207,693 B（SHA-256 `de65a55099c4dd9b4266bb21af5e4bc26e43487ff5791e75dcb40ac31ef8b972`）；入仓规范 `SimpleFileBrain/ArtDirection/决策118_废土狂飙_2D武装与UI图标去临时化交付规范.md` **87 行 ≤160L、0 盘符、0 禁词**。
- **PM 亲眼目检**：`决策118_...审稿展板.png`（1920×1080：4 战车卡暖橙残阳渐变/暗沥青地面/3/4 视角；6 重武 + 6 道具 256² RGBA 透明底、硬切面 Lowpoly、60/30/10 暖废土色盘、中文名+键名+Socket/用途标注；无文字溢出/无水印/无错配）；抽看 `icons/wpn_twin_mg.png`（双联重机枪 3/4 视角、暖橙/冷钢/军绿配色、透明底干净）、`icons/item_scrap_crate.png`（废料补给箱低模硬切面、金属/军绿/警示橙）、`cards/veh_07_card.png`（VEH-07 侦察装甲 512×320 暖橙棚拍、轮/炮塔/装甲细节完整可读）。manifest 16 资产字节/SHA-256 与磁盘一致（PM 抽核 manifest 结构：icons 12/cards 4/board 1920×1080；Art 自检 16/16）。
- **管线合规**：Blender 5.2.0 LTS Cycles 3D 实模棚拍（6 重武 = 6 个 LOD0 GLB；4 卡片 = veh_01/04/07/10 LOD0 GLB；6 道具 = Blender 程序化 Stylized Lowpoly 建模）+ PIL 裁切/安全边/LANCZOS 256² + 独立隔离无头 Chromium 排版；0 SVG/Canvas 硬画、0 外部生图 API、Agnes 未使用、0 改 engine/content、0 二进制入 Git、0 盘符、0 自行 Git、未触人类 Chrome；SharedAssets 非 Git 仓只读。
- **备注/P2**：展板 VEH-07 仍标「平川侦察装甲」——Designer T-003 审计已将 `VEH-07 平川侦察装甲→铁原侦察装甲` 列为 P1 改名（Wave 10 联动 GLB/id/引用），Art 本轮按现行 GLB 交付无误；改名后卡片标签/展板文案需同步更新（登记 Wave 10）；本轮交付为 P0 40 枚中的第一批 16 枚（6 重武 + 6 道具 + 4 主战车卡），剩余 P0（另 6 重武/升级拾取 15 枚中的余项/8 车手徽章+1 站点徽标等）按 Wave 10 排期；QA 视觉硬门禁（规范 §5）可在 Wave 10 接入前复验。
- **PM 决定**：验收通过（95/100）；**Wave 9.5 纯 .md 双签推档**（只暂存本工单/收件箱/同步 + ArtDirection 规范 .md，不夹带未 QA 的 Wave 9 代码）；16 枚资产留仓外 `SharedAssets/art-2d/FeiTuCart/` 供 Wave 10 Dev 按 `Art2dTheme.js`/`itemIcon()`/`WeaponsCatalog` 消费（`/shared-assets` 零拷贝）；VEH-07 改名后同步卡片/展板（Wave 10）；剩余 P0/P1 与 Wave 8.1 承前单并行排期。
