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
