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

## 四、状态与交付回执（Designer 填）
- **当前状态**：`[DONE]`（Designer 完工，已投递 `R-CART-20261223-003-DES` [PENDING]，待 `PM_Ops_FeiTuCart` 独立验收；**PM 已验收 score 95/100、`[ACCEPTED]`**，Wave 9.5 双签纯 .md 推档）
- **完成时间**：2026-12-23 13:05
- **完成度**：100%
- **reply**：交付唯一入仓文档 `SimpleFileBrain/GameDesign/决策118_宽泛废土去特定地名人名与2D资源去临时化联审总案.md`（121 行，120~200L 达标）。
  - §1 全仓只读扫描 `content/`、`engine/src/`、`engine/index.html`：`长安` 10 处、`719` 5 处（真实 1 + 数值 `-1.0471976` 误报 4）、`林川`/`奥森`/`七一九` 各 1 处、`马里奥` 1 处、`平川` 3 处、`青岩` 2 处、`白河` 1 处；`沈沅`/`王猛`/`王磊`/`丁兰`/`商洛`/`钢骨村`/`避风谷`/`140年`/`赛博` 0 命中，`engine/index.html` 0 命中。逐处改写对照表 10 项：`长安城市街区 → 锈都废墟街区`（备选 焦土废城街区，`Chang'an City Block → Rust-Capital Ruin Block`）含 data/generated/路牌 3 处代码与 docs 01/02/08；`长安废城 → 旧都废城`（WastelandTheme 路牌）；`content/docs/04` 6 行专名建议整章重写；docs06 `马里奥` 改「经典卡丁车原型」；P1 `VEH-07 平川侦察装甲 → 铁原侦察装甲` 与内部 id/GLB 联动；`engine/index.html` 空 favicon。升级版禁词正则：`(林川|奥森|沈沅|王猛|王磊|丁兰|七一九|商洛|长安|钢骨村|避风谷|140年|赛博|马里奥|(?<!\d)719(?!\d))`，排除本审计案与 SimpleFileBrain 历史；建议增补 `平川|青岩|白河|安康|张远|陈姐|罗拓|冯老伯` 与 `changan|pingchuan` 标识。
  - §2 盘点 `hud.js`、`menu.js`、`SyntyHudTheme.js`、`TrackSelectorPanel.js`、`SplitScreenHudManager.js` 及联动发现 `models.js`/`TrackUnlockSystem.js`/`Wave4EmotionJuice.js`/`track-textures.js`/`engine/index.html`：Synty 12 图标错配（WPN-04/06/07/09/11/12 等不对应）；12 武器回落共用同一圆角盒图形；`?` 缺省；8 车手程序化 Canvas 头像/首字占位；无 4 主战车卡；选关仅 SVG 折线 + 锁形 emoji（U+1F512/U+1F513）；火焰 emoji（U+1F525）；星形 GO 文字贴图；空 favicon；未调用彩虹 `?` 死代码 `models.js:1146-1177`。
  - §2.2 Art 交付清单：**P0 40 枚**（A 重武 12 枚，前 6 枚对齐 6 个商业 GLB 重武 `WeaponAssetLibrary.js:7-14`；B 6 类 15 枚 = 补给箱1 + 废料1 + 装甲升级3 + 武装升级3 + 高熵核心3 + 四机关警示4；C 主战车卡 4 枚 VEH-01/04/07/10；D 车手徽章 8 + 站点徽标 1）+ **P1 23 枚**（赛道缩略图 10 + 结算勋章 6 + 状态徽标 3 + 阵营徽记 4）；统一 60/30/10 暖废土色盘、硬切面 Lowpoly、透明 PNG 128/256、卡片 512×512、VEH-10 琥珀 ≤10%、manifest、仓外 `../SharedAssets/art-2d/FeiTuCart/` 零拷贝、联合验收标准与交付批次。
  - §2.3 Dev 最小改造 DoD：`Art2dTheme.js` 门禁读 manifest、`itemIcon()` 以官方 2D 优先（Synty/Canvas 仅 `?shared=off` 开发态）、`WeaponsCatalog` icon 字段换资产 ID、HUD/分屏/选车/结算接入、去全部 emoji、favicon、删死代码、`?shared=on` P0 40/40 加载 0 404 / 0 Synty / 0 占位，`?shared=off` 0 请求 0 404、既有回归全 PASS、0 商业二进制进 Git。
  - §3 风险：现行引擎 12 武器与决策90 14 类编号 08~12 错位（2D 以现行引擎 id 为准，PM 另单统一）；决策90 文档含青岩/白河/平川/长安四生态名与「白河快信/平川侦察装甲」，04 文档整章仍绑小说专名，均另派文档修订单。
- **验证/机检**：本单仅新增 1 个 `.md`（121 行），`git status` 无 `content/`、`engine/`、`tools/` 变更由本单产生（工作区其它改动为 Wave 9 Dev/Art 并行既有）；0 绝对路径盘符、0 二进制、0 改码、0 改数据、0 自行 Git；本文件 0 emoji 字符（审计引用改用 U+ 码点描述）；§1 行号/词频均为 2026-12-23 对当前工作区的只读机检结果。
- **自评（85 分反通胀基准）**：90/100。S=扫描逐处可执行、2D 清单量化（P0 40/P1 23）且含 Dev 最小 DoD；W=`?shared` 挂载与 manifest 需 Dev 实际接入验证，Art 排期未定；O=一单同时锁死宽泛化禁词与 2D 零临时门禁；T=编号口径错位与旧文档专名残留需 PM 另单，否则后续 2D 出图/复扫会再撞车。

---

## PM 独立验收（`PM_Ops_FeiTuCart`，2026-12-23 13:15）
- **score = 95/100**；**验收通过（ACCEPTED）**。唯一入仓文档 `SimpleFileBrain/GameDesign/决策118_宽泛废土去特定地名人名与2D资源去临时化联审总案.md` **121 行**（120–200L 达标；纯 `.md`；0 改 content/engine/tools、0 二进制、0 盘符、0 自行 Git）。
- **PM 复核**：§1 只读扫描结论准确（`长安` 10 处、`719` 5 处含 4 处数值误报、`林川/奥森/七一九` 各 1、`马里奥` 1、`平川` 3、`青岩` 2、`白河` 1；`沈沅/王猛/王磊/丁兰/商洛/钢骨村/避风谷/140年/赛博` 0；`engine/index.html` 0）；10 项逐处改写对照表可执行（`长安城市街区→锈都废墟街区`、`长安废城→旧都废城`、`VEH-07 平川侦察装甲→铁原侦察装甲` P1、`04-世界观锚定` 整章重写建议、`06` 马里奥词改「经典卡丁车原型」、favicon 换官方徽标）；升级版禁词正则设计合理（排除审计案/历史记忆、`(?<!\d)719(?!\d)` 排除 `-1.0471976` 误报、P1 增补小说专名与代码标识 `changan|pingchuan`）；§2 全量 2D 盘点（12 Synty 图标错配、12 武器回落共用盒、`?`、8 车手 Canvas 头像/首字、无 4 主战车卡、锁/火焰 emoji、星形 GO 字贴、空 favicon、彩虹 `?` 死代码）；§2.2 Art 清单（P0 40 枚 + P1 23 枚、60/30/10 暖废土色盘/硬切面 Lowpoly/透明 PNG 128·256/卡片 512/仓外 `../SharedAssets/art-2d/FeiTuCart/`）与 §2.3 Dev 最小改造 DoD（`Art2dTheme.js` 读 manifest、`itemIcon()` 官方 2D 优先、WeaponsCatalog icon 资产 ID、去 emoji/favicon/死代码、`?shared=on` P0 40/40 加载 0 404/0 Synty/0 占位、`?shared=off` 0 请求 0 404）清晰；§3 风险（现行 12 武器与决策90 14 类编号在 WPN-08~12 错位；决策90 文档四生态名残留）已如实上报。
- **PM 决定**：验收通过（95/100）；**Wave 9.5 纯 .md 双签推档**（仅暂存 Designer 本 .md + ArtDirection 交付规范 .md + 双工单/收件箱/同步，不夹带未 QA 的 Wave 9 代码）；§1.2 改写对照表 → 另派 Wave 10 文案/资产改名单（`锈都废墟街区`/`旧都废城`/`铁原侦察装甲`/`04` 整章重写/`06` 原型词/favicon）；§2.3 Dev 接入 + Art P0 40 枚出图 → Wave 10 排期（先 P0 40 枚，本轮 Art 已交付 16 枚为第一批，风格与 manifest 规范可延续）；WPN-08~12 编号错位 → Wave 10 统一；P1 23 枚与 Wave 8.1 承前单并行排期；凌晨/白班日志与 board 同步。晨间人类复核。
