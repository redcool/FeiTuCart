# 工单：T-CART-20261223-003（决策 #118 Wave 9.5 · 宽泛废土去特定地名人名与全量 2D 资源联合审查策划案）

- **工单编号**：`T-CART-20261223-003`
- **发起方**：顶层 `PM`（代表人类主理人 `gamebox1` 决策 #118）
- **承接方**：`Designer_FeiTuCart`（废土狂飙·策划）
- **优先级**：`P0` · **写域**：`design`（与 `Art_FeiTuCart T-CART-20261223-004` 正交并行，**纯 `.md` 零改代码！**）
- **上游参考**：`SimpleFileBrain/工作室AI自主游戏制作总宪章.md`（v1.7）、`FeiTuCart/content/data/levels.json`、`FeiTuCart/engine/src/world/WastelandTheme.js`、`FeiTuCart/engine/src/{hud,menu}.js`、`FeiTuCart/engine/src/ui/{SyntyHudTheme,TrackSelectorPanel}.js`

---

## 一、任务背景（人类主理人直批原文摘要）
1. **宽泛废土世界观（去小说特定角色/聚落/城市绑定）**：《废土狂飙》与《废土小队》同属宽泛废土世界，**不绑定林川时代、719、钢骨村、避风谷、商洛、长安或小说特定人物名**。现存已检出 `content/data/levels.json` 中 **`长安城市街区`** 与 `WastelandTheme.js` 路牌 **`长安废城`**，须全仓排查全部赛道名、车手/战车文案、路牌、HUD 与帮助文案，彻底宽泛化！
2. **所有 2D 资源严禁使用临时资源 + 策划/艺术联审**：全面盘点《废土狂飙》选车、选关、局内武器槽、道具拾取提示、结算勋章等全部 2D 图标与缩略图，凡属临时 emoji/简陋占位/错配图标的，一律列明清单交由 `Art_FeiTuCart` 精制 Stylized Lowpoly 2D 成品并联合审定！

---

## 二、核心交付（唯一入仓文档：`FeiTuCart/SimpleFileBrain/GameDesign/决策118_宽泛废土去特定地名人名与2D资源去临时化联审总案.md`，`120~200L`）
1. **§1 全仓文案宽泛化审查与改写对照表**：
   - 全量只读扫描 `content/`、`engine/src/`、`index.html`，列出每一处小说特定地名/人名/时代词（至少覆盖 `长安城市街区 → 锈都废墟街区 / 焦土废城街区`、`长安废城 → 旧都废城`，并核查其余 9 条赛道、12 车/4 阵营、6 武器、路牌与结算提示确保 `0` 特定人物/时代束缚）；
   - 给出升级版禁词正则清单（新增 `林川|奥森|沈沅|王猛|王磊|丁兰|719|七一九|长安|商洛` 并继承原有 `钢骨村|避风谷|140年|赛博|马里奥`）。
2. **§2 《废土狂飙》全量 2D 资源去临时化盘点与联审清单**：
   - 盘点 `hud.js`、`menu.js`、`SyntyHudTheme.js`、`TrackSelectorPanel.js`、`SplitScreenHudManager.js` 中所有 2D 图标/缩略图/emoji/临时占位现状；
   - 定稿交给 `Art_FeiTuCart` 的正式 2D 图标与卡片清单（至少覆盖 **6 大死亡飞车车载重武图标** + **6 类赛道补给/升级/道具拾取图标** + **4 辆主战车 Lowpoly 头像卡片**，确保商业模式下 `0` 临时 emoji/占位符）；
   - 给出策划+艺术联合验收标准与下波 `Dev` 零拷贝挂载 `/shared-assets/art-2d/FeiTuCart/` 的最小改造 DoD。

---

## 三、红线与回执
- **纯 `.md` 零改代码**；**0 二进制进 Git**；**0 盘符**；**绝禁关闭人类 Chrome**；**零自行 Git**。
- 完工后同步 `Agent同步状态-策划.md`，向 `inbox-PM_Ops_FeiTuCart.md` 投递 `[PENDING] R-CART-20261223-003-DES`。
