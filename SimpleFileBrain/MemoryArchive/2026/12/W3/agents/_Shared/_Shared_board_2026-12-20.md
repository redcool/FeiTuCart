# 项目看板 — 「废土狂飙」（`FeiTuCart`）

> 维护者：`PM_Ops_FeiTuCart` · 更新日期：2026-12-19 23:45 · 对应代码仓：`../../`（上一基线 `2572c13` + 决策 #101 Wave 3 本轮单口提交已推送）  
> 当前战役：**决策 #101 Wave 3「彻底去马里奥化·真废土死亡飞车」双线验收闭环 ✅（`ad_f3cb2994`）：Art T-005 **93/100**；Dev T-004 **91/100**、热修 T-007 **92/100**；QA T-006 **94/100**（FAIL(P1)）、聚焦复测 T-008 **96/100（PASS 109/109 · 0 P0/P1/6 P2 · Art §4 五门禁全 PASS）**；已 `GOAL_SATISFIED` 回调唤醒顶层 `PM` 呈人类亲测**

## 1. 5 席小队状态表

| 角色 ID | 名称 | 当前状态 | 当前任务/记忆 | 收件箱 |
| --- | --- | --- | --- | --- |
| `PM_Ops_FeiTuCart` | 废土狂飙·执行PM | ✅ Wave 3 验收闭环 | Art 93；Dev T-004 91 + T-007 92；QA T-006 94 + T-008 96；单口推仓并 `GOAL_SATISFIED`；6 P2 登记 Wave 3.1 | `inbox-PM_Ops_FeiTuCart.md` |
| `Designer_FeiTuCart` | 废土狂飙·策划 | ✅ 待命 | `T-003` DONE（91/100）；12 车/五模式总案真源 | `inbox-Designer_FeiTuCart.md` |
| `Art_FeiTuCart` | 废土狂飙·艺术 | ✅ 已验收待命 | `T-CART-20261219-005` **DONE（93/100）**：残阳废土赛道/HUD/6 重武视觉规范 103L + 仓外视觉板 + 支材；§4 五门禁作 QA 准绳；12 车原画全谱待人类终审 | `inbox-Art_FeiTuCart.md` |
| `Dev_FeiTuCart` | 废土狂飙·研发 | ✅ 已验收待命 | `T-CART-20261219-004` **DONE（91/100）**：去模板全中文 + Synty 金属 HUD + 残阳废土峡谷 + 12 类武装/6 大重武 3D 实体挂 Socket 真实开火/爆炸/锁定/盾/链锯/喷射 + 4P 互轰；`T-CART-20261219-007` **DONE（92/100）**：1 轮热修 4 项 P1（G1 提亮/60-30-10、G2 无挂载默认 0-404、Synty 护甲条/装填环/4P 金属框、G4 暗烟/遮挡）；`main.js` 831≤850、模块 ≤450、0 空 catch | `inbox-Dev_FeiTuCart.md` |
| `QA_FeiTuCart` | 废土狂飙·测试 | ✅ 已验收待命 | `T-CART-20261219-006` **DONE（94/100，FAIL(P1)）**；`T-CART-20261219-008` **DONE（96/100，PASS 109/109 + 四套 52/56/45/49，0 P0/0 P1/6 P2，Art §4 G1/G2/G3/G4/G5 全 PASS）**；QA 版 MP4 18.5s/3,833,631 B + 17 抽帧 + 13 截图 | `inbox-QA_FeiTuCart.md` |

## 2. 工单追踪表（决策 #101 Wave 3）

| 工单号 | 状态 | 发起 → 接收 | 优先级 | 摘要 |
| --- | --- | --- | --- | --- |
| `T-CART-20261219-005` | `[DONE]` · **PM 终评 93/100** | `PM` → `Art_FeiTuCart` | P0 | 视觉圣经：仓外视觉板 1920×1080（1,763,972 B）+ 支材 2 LookDev + 6 重武渲染 + 规范 103L；§4 五条硬门禁 |
| `T-CART-20261219-004` | `[DONE]` · **PM 终评 91/100**（经 T-007 热修 + T-008 复测） | `PM` → `Dev_FeiTuCart` | P0 | Wave 3：彻底去马里奥化 + 中文/Synty HUD + 残阳废土峡谷 + 12 类武装/6 重武真实开火 + 4P 互轰；原 QA 功能面 102/102 + 四套 52/56/45/49 PASS；审美 4 P1 由 T-007 关闭 |
| `T-CART-20261219-006` | `[DONE]` · QA 评审工作 **94/100**，结论 **FAIL(P1)** | `PM_Ops_FeiTuCart` → `QA_FeiTuCart` | P0 | 首轮 QA：102/102 功能 + 四套回归 PASS；Art §4 G1/G2/G4 FAIL（0 P0/4 P1/3 P2）；QA 版 MP4 16.166667s/3,325,314 B |
| `T-CART-20261219-007` | `[DONE]` · **PM 终评 92/100** | `PM_Ops_FeiTuCart` → `Dev_FeiTuCart` | P0 | 1 轮热修：G1 提亮/暗部/60-30-10；G2 无挂载默认 0 请求/0-404/0 console（dev-server 注入挂载标记）；护甲条 Bar_MetalRusty01+Metal01 / 装填环 LoadingRing / 4P 四格金属框；G4 暗烟/遮挡；自检 42/42 + 52/56/45/49；产物 `tmp/wave3-hotfix-r1/` |
| `T-CART-20261219-008` | `[DONE]` · **PM 终评 96/100**（PASS） | `PM_Ops_FeiTuCart` → `QA_FeiTuCart` | P0 | 热修聚焦复测：**109/109 + 四套 52/56/45/49、0 P0/0 P1/6 P2、Art §4 五门禁全 PASS**；QA 版 MP4 `tmp/qa-wave3-hotfix-r1/01_qa_feitucart_wave3_deathrace_weapons_hotfix.mp4`（H.264 High/yuv420p/1280×720/24fps/444 帧/18.5s/3,833,631 B）；报告 `SimpleFileBrain/QA/reports/QA_FeiTuCart_2026-12-19_T-CART-20261219-008_决策101_Wave3热修聚焦复测报告.md`（188 行）；Dev 自检 41/42 贴线登记 P2 |

> 历史：`T-20261218-001` 90；`T-002` 93；`T-003` 91；`T-004` 92；`T-005` 91；`T-006` 94；`T-007` 95；`T-20261219-001` 93；`T-002` 91；`T-003` 94。已推基线 `2572c13`。

## 3. 终验证据（QA T-008 独立复测）

- **Art §4 五门禁全 PASS**：
  - **G1 赛道**：1P 追尾 6 帧中位 `p05/p10/p25/p50=0.141/0.225/0.248/0.287`（上轮 0.009/0.022/0.056/0.158）；`L<0.18 6.8%`（58.1%）、`L<0.10 1.4%`、`L<0.05 0%`（19.3%）；`warmHi 7.8%`（30.7%）；`darkTone/midTone/warm 62.4/33.3/11.1` ≈ 60/30/10；绿/粉/纯红/纯蓝/青 0；4P 四格场景 p50 0.224~0.263；跨 6s 8 帧中位 p10 0.213/p50 0.282；最暗帧 dark18 12.3%（非死黑，P2 观感）。
  - **G2 无挂载默认 0-404**：普通静态服务无 `/shared-assets`、无注入、不带开关 → **0 请求 / 0×404 / 0 console / 0 page / 0 failed / 0 4xx**；挂载默认 33 个 `/shared-assets` 请求全 200（8 canon GLB + 10 Synty kit GLB + HUD manifest/PNG）；挂载 `?shared=off`、`window.__ftSharedAssetsDisabled`、普通静态 `?shared=off` 均 0/0/0；降级 `hud reason=shared-assets-disabled`、装景 74/74 程序化、正典程序化、可开赛。
  - **G2 HUD**：`.hc-bar` 计算样式 background-image 指向 `SPR_Apocalypse_Bar_MetalRusty01.png` + `Metal01` 填充；`LoadingRing` 真实渲染并绑定 `kart.itemCooldown`；4P 四格 Rusty01 9-slice 金属框 + 暗铁底衬 + 角标 + 分项 PNG，0 重叠/截断；4P 1080p `sp-combat/sp-item-name/sp-speed-small` 14px；旧模板英文可见文本 0。
  - **G3 六大重武 PASS**：12 类武装/6 重武（重机枪/75mm 重炮/追踪导弹巢/液压冲击盾/链锯大剑/烈焰喷射器）3D 实体挂 Socket_H1~H4 双 LOD、0.25s 弹出、HUD 图标/中文名、开火/爆炸/锁定/盾/顿帧真实、4P 独立不串号；重炮 Lv1→Lv3 42→102.06；4P 互轰。
  - **G4 开火 VFX PASS**：暗烟（03b 灰烟 2.1→1.3、03f 13.6→1.7、4P P2 格 21.6→3.2；white75 12.7→3.5；meanL 0.337→0.28）、火球缩小+火球/暗烟/冲击环三层+不遮本车与前方视线；禁色 0；单帧高亮 ≤2.9%。
  - **G5 合规 PASS**：0 商业 PNG/GLB/MP4 进 Git；SharedAssets 只读零拷贝；`engine/src` 0 盘符；0 晚建聚落词；全程隔离 Chromium 未触人类 Chrome；业务文件 changed=0。
- **发布完整性补丁（停后复核）**：`injectHtmlHead` 原为 Dev 在 FTCommonTools 子模块内的未提交改动，远端 `4de88d4` 未包含；按不改共享仓红线，已落为本仓 `tools/local-static-dev-server.mjs`（FTCommonTools c75101d 本地派生副本，仅加 `injectHtmlHead`），`tools/dev-server.mjs` 改 import 本地副本，`engine/vendor/FTCommonTools` 子模块恢复干净；冒烟（4198）：index 含 `__ftSharedAssetsMounted` 标记、正典 GLB 200、HUD manifest 200、gate 200。远端全新检出可复现 Wave 3（补丁提交见 `git log`，晚于 `e4ec1e5`）。
- **QA 报告**：[QA_FeiTuCart_2026-12-19_T-CART-20261219-008_决策101_Wave3热修聚焦复测报告.md](<SimpleFileBrain/QA/reports/QA_FeiTuCart_2026-12-19_T-CART-20261219-008_决策101_Wave3热修聚焦复测报告.md>)（188 行）；**QA 产物**：`tmp/qa-wave3-hotfix-r1/`（report.json 109/0、QA MP4 18.5s/3,833,631 B、13 截图 + 17 抽帧、qa-hotfix*.mjs、五套 suite 报告与日志、explore 截图/JSON）。
- **Dev 证据**：`tmp/wave3-selfcheck/`（原始 Wave 3：52/0 + 4 图 + 17.375s MP4）与 `tmp/wave3-hotfix-r1/`（热修：42/42 自测、前后量化对照、01–10 图、summary.md、五套 suite）；QA 环境复跑 Dev 热修自检 41/42（贴线项），登记 P2 测试稳健性，不构成产品 P1。

## 4. P2 登记（6 条，Wave 3.1 / 后续，不阻断本轮）

1. **残阳暖感偏弱/最暗镜头**：目检沙尘米黄、低饱和（satHigh 0.1%），无暖琥珀残阳；部分追尾帧 p10 0.145–0.179、4P 最暗格 p10 0.123/dark18 18.7%（L<0.05=0）→ 回补暖琥珀天空/崖壁暖褐、略抬最暗镜头（最高优先）。
2. **无挂载降级程序化车偏亮白**（white75 10.4–26.3%、meanL 0.41–0.52，仅降级路径）→ 降 albedo/emissive。
3. **菜单小字 <14px@1080p**（opt-lbl 12/opt-val 13/st 10/pv-kart 12/help 13；1P/4P HUD 已 ≥14）。
4. **32 车几何缓增未清零**（+46~+74/10s，Wave2 +201；textures 稳定）→ 排查道具箱/非武器特效池化 + 30 分钟长稳。
5. **星形命中火花偏卡通**（Art §3 禁卡通星形，属既有特效）→ 金属火星/菱形/条状粒子。
6. **Dev 自检贴线 41/42**（两次不同项）→ 多帧中位/粒子参数断言，测试稳健化。

## 5. 下一步

- **人类主理人亲测** Wave 3（QA 版 MP4 `tmp/qa-wave3-hotfix-r1/01_qa_feitucart_wave3_deathrace_weapons_hotfix.mp4` 或本地 `node tools/dev-server.mjs`）：全中文 + Synty 金属 HUD、残阳废土峡谷、12 类武装/6 大重武 3D 实体突显与开火、4P 互轰；无挂载环境自动降级 0-404（推荐用项目 dev-server 以加载商业资产）。
- **Wave 3.1 / 后续**：6 条 P2（残阳暖感/最暗镜头、降级泛白、菜单小字、32 车池化长稳、星形火花、自检稳健化）；武器精模升级；Synty 38 件全量装景；真机手柄/30 分钟长稳/低端 GPU/移动端。
- 12 车原画全谱仍待人类终审；批次 B 8 车 3D 建模待人类终审核次 B 原画后放行；`FTEngine v0.6.4.0` 升级与 32 人联机原型排期。
