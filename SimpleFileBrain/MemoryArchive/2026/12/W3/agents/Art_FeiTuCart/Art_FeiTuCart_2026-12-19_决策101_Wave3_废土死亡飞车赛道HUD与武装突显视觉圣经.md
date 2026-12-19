# 工单：T-CART-20261219-005

- **agent**: `Art_FeiTuCart`
- **标题**: `[P0·决策#101 Wave 3·废土死亡飞车视觉圣经] 残阳废土赛道氛围LookDev + 金属赛车HUD视觉定稿 + 6大重武挂装突显设计板（零改码并行）`
- **priority**: P0
- **write_domain**: `art`
- **created**: 2026-12-19 20:18

## 内容

配合人类主理人拍板的 **决策 #101《废土狂飙 · 死亡飞车》Wave 3**（与 `Dev_FeiTuCart T-CART-20261219-004` 写域完全正交并发），按《总宪章 v1.1 §4》视觉硬门禁，为项目立下**彻底去马里奥化的「废土死亡飞车」统一视觉标杆**（严禁改 `engine/` 代码、0 二进制入 Git、0 盘符、0 晚建聚落词、绝禁关闭人类 Chrome、零自行 Git）：

1. 产出入仓规范 `FeiTuCart/SimpleFileBrain/ArtDirection/决策101_废土死亡飞车_赛道LookDev与金属HUD及武装突显视觉规范.md`（`<= 180L` / `0` 盘符）：
   - 废土残阳峡谷赛道色盘（60% 焦土/裂纹柏油 + 30% 锈铁工业路障/废车/集装箱 + 10% 暖橙尾焰/警示灯/枪口火光），明确废除绿草坪与卡通红白砖；
   - 复用中台 `../SharedAssets/ui/synty-apocalypse-hud/`（120 PNG）与 `../SharedAssets/glb/synty-modular-kit/apocalypse/`（38 件 3D）的精确推荐映射表（保持清晰中文文字）；
   - 6 大招牌重武器（重机枪 / 75mm 加农重炮 / 追踪导弹巢 / 液压冲击盾 / 链锯大剑 / 烈焰喷射器）在 `Socket_H1~H4` 拾取后弹出突显的视觉比例、枪口警示色与开火/爆炸 VFX 色彩标尺。
2. 产出仓外 `1920×1080` 高清视觉参考总览板 `../SharedAssets/art-concepts/FeiTuCart/决策101_废土死亡飞车_赛道氛围金属HUD与6大重武突显视觉板.png`（基于真实 Synty HUD PNG 与批次 A 实车渲染排版合成，亲眼 `read_file` 审检 0 错图 0 溢字），作为 `Dev` 调优与 `QA` 视觉硬门禁复审的统一审美准绳！
3. 完工投递回执 **`R-CART-20261219-005-ART`** 至 `inbox-PM_Ops_FeiTuCart.md`。

## 状态
- 状态: `[DISPATCHED]`
- 完成时间: 待完成
- 完成度: 0/100

## 评价（SWOT）
- 待 `PM_Ops_FeiTuCart` 复核。
