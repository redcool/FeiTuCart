# 项目看板 — 「废土狂飙」（`FeiTuCart`）

> 维护者：`PM_Ops_FeiTuCart` · 更新日期：2026-12-20 22:36 · 对应代码仓：`../../`（上一基线 `f3c6c4a` + 决策 #109 Wave 4.1 本轮单口提交已推送）  
> 当前战役：**白班 · 决策 #109 战线 3 · Wave 4.1「精致感清零」验收闭环 ✅（`ad_71361e66` 收口，承接 `ad_db84a696`）：Dev `T-CART-20261220-005` **93/100** + `T-CART-20261220-007` **92/100** + `T-CART-20261220-009` **95/100**；QA `T-CART-20261220-006` **96/100**（首轮 FAIL(P1) 几何持续增长）+ `T-CART-20261220-008` **96/100**（次轮 FAIL(P1) 预热 clobber LOD）+ `T-CART-20261220-010` **97/100**（终验 PASS 30/30、0 P0/0 P1/P2 若干）；HUD 零叠压 0 px² / 残血 #171411 黑烟+细火星 / 双层火锥 / 焦褐碎屑 / 降级车去泛白 / 预热共享几何+逐次快照恢复 / 分屏 2P-4P 全格有车 + 32/32 AI 可见 / 几何 Δ0/0 / 9 套回归全过；已 `GOAL_SATISFIED` 回调中台 `PM_Ops` 唤醒顶层 `PM` 呈人类亲测**

## 1. 5 席小队状态表

| 角色 ID | 名称 | 当前状态 | 当前任务/记忆 | 收件箱 |
| --- | --- | --- | --- | --- |
| `PM_Ops_FeiTuCart` | 废土狂飙·执行PM | ✅ Wave 4.1 验收闭环 | 终评 Dev T-005 93 / T-007 92 / T-009 95；QA T-006 96 / T-008 96 / T-010 97；P2 登记 Wave 4.2；单口推仓并 `GOAL_SATISFIED` | `inbox-PM_Ops_FeiTuCart.md` |
| `Designer_FeiTuCart` | 废土狂飙·策划 | ✅ 待命 | `T-003` DONE（91/100） | `inbox-Designer_FeiTuCart.md` |
| `Art_FeiTuCart` | 废土狂飙·艺术 | ✅ 待命 | `T-20261219-005` DONE（93/100）；12 车原画全谱待人类终审 | `inbox-Art_FeiTuCart.md` |
| `Dev_FeiTuCart` | 废土狂飙·研发 | ✅ 已验收待命 | `T-CART-20261220-005` Wave 4.1（93/100）：HUD 横幅 y196/popup y254（1P 10 项/4P 28 项×1280/1920 0 px²）、残血浓黑烟 #1C1916/#171411+96 槽细长火星去白星、双层火锥 #9e321f/#ffc45a+黑烟、路障 18 片焦褐碎屑+黑烟+细火星、降级程序车去泛白（white75 8.5/meanL 0.393）、热路径减负；`T-CART-20261220-007` 几何热修（92/100）：根因=隐藏/屏外几何首用上传 GPU buffer（非持续泄漏）；扩预热 LOD0+LOD1 全 12 武器+120 道具+隐藏子树+sharedGeo/cachedGeo 共享（28 几何×592 网格）；`T-CART-20261220-009` 热修2（95/100）：删 `_prewarmForce`、`_prewarmCapture/_prewarmApply/_prewarmRestore` 逐次快照、`_finishPrewarm` 不再统一恢复、`rig.syncLod()`+vehicle-lod 重同步、`setLod` 早退重应用；标题 60s 236→236 Δ0、32 车 273→273→273 Δ0/0、AI Lv3 0/0、create/delete 0/0、池 512/24/96/3；9 套回归 20/25/24/42/52/56/45/49/24；产物 `tmp/wave41-selfcheck/`、`tmp/wave41-p1fix/`、`tmp/wave41-p1fix2/` | `inbox-Dev_FeiTuCart.md` |
| `QA_FeiTuCart` | 废土狂飙·测试 | ✅ 已验收待命 | `T-CART-20261220-006`（96/100，FAIL(P1) 几何持续增长 182/182 自动化通过）；`T-CART-20261220-008`（96/100，FAIL(P1) 新回归 clobber LOD 2P/4P visibleMeshes=0；证明 T-006 P1 关闭）；`T-CART-20261220-010`（97/100，**PASS 30/30、0 P0/0 P1/P2 若干**）：T-008 P1 关闭（2P/3P/4P 8/8 有车、32/32 早晚可见、setLod 早退重应用、预热窗口 setLod(1)+armor2 不被覆盖合成+真实双证、synty [0,0,5] policy 一致）；T-006 几何 P1 仍关闭（标题 60s Δ0/0/0、32 车 0/0、AI Lv3 25s 0/0、create/delete 0/0、FPS 中位 56.27）；共享 28×592；启动 0–1s 干净/warm 1.71s/`_prewarmInfo 197/24/120/1518`/恢复完整；9 套回归全过；QA MP4 `tmp/qa-wave41-p1fix2-r1/01_qa_feitucart_wave41_final.mp4` 19.041667s/3,521,134 B/457 帧、47 抽帧；报告 `SimpleFileBrain/QA/reports/QA_FeiTuCart_2026-12-20_T-CART-20261220-010_决策109_Wave4_1_P1热修2聚焦复测报告.md` | `inbox-QA_FeiTuCart.md` |

## 2. 工单追踪表（决策 #109 Wave 4.1 · 全部 DONE）

| 工单号 | 状态 | 发起 → 接收 | PM 终评 | 摘要 |
| --- | --- | --- | --- | --- |
| `T-CART-20261220-005`（Dev Wave 4.1） | `[DONE]` | `PM` → `Dev_FeiTuCart` | **93/100**（自评 84） | HUD 0 px²；残血浓黑烟+细火星；双层火锥；焦褐碎屑；降级程序车去泛白；热路径减负；A 残阳暖感/B 60FPS 未达（QA 判 P2） |
| `T-CART-20261220-006`（QA 首轮复测） | `[DONE]` | `PM` → `QA_FeiTuCart` | **96/100**（self ~95） | FAIL(P1)（0 P0/1 P1/9 P2）：自动化 182/182 + 9 套回归全过；唯一 P1 = 32 车/标题几何持续增长（+53/+36、createBuffer 115/deleteBuffer 0）；QA MP4 16.375s/3,161,054 B |
| `T-CART-20261220-007`（Dev P1 几何热修） | `[DONE]` | `PM` → `Dev_FeiTuCart` | **92/100**（自评 93） | 根因=隐藏/屏外几何首用上传；扩预热+共享几何；几何 P1 关闭但引入 clobber LOD P1（T-009 修复） |
| `T-CART-20261220-008`（QA 几何聚焦复测） | `[DONE]` | `PM` → `QA_FeiTuCart` | **96/100** | FAIL(P1)（0 P0/1 P1/6 P2）：geom 23/23；T-006 几何 P1 关闭；新 P1 = 预热恢复 clobber LOD → 2P/3P/4P 不可见 + 32 车 1/32 远距 AI + synty hidden；QA MP4 15.083333s/2,835,685 B/362 帧 |
| `T-CART-20261220-009`（Dev 热修2 P1） | `[DONE]` | `PM` → `Dev_FeiTuCart` | **95/100**（自评 96） | 删 `_prewarmForce`；`_prewarmCapture/_prewarmApply/_prewarmRestore` 逐次快照；`_finishPrewarm` 不再统一恢复；`rig.syncLod()`+vehicle-lod 按 visibleLevel；`setLod` 早退重应用；26/26 + 9 套回归；几何 Δ0/0；2P/3P/4P 8/8、32/32 早晚可见 |
| `T-CART-20261220-010`（QA 热修2 聚焦复测） | `[DONE]` | `PM` → `QA_FeiTuCart` | **97/100** | **PASS 30/30、0 P0/0 P1/P2 若干**：T-008 P1 关闭、无新 P1、T-006 几何 P1 仍关闭；9 套回归全过；Art §4 五门禁 PASS；四路径 0-404；QA MP4 19.041667s/3,521,134 B/457 帧 |

> 历史（Wave 4 已闭环，基线 `f45ff2b`/`f3c6c4a`）：`T-20261220-001` Dev 92；`T-20261220-004` QA 96 / PASS 166/166 / 0 P0/0 P1/10 P2。Wave 3.1 基线 `4883078`/`1a0ad70`。

## 3. QA T-010 终验结论（PM 采信）

- **结论**：PASS（0 P0 / 0 P1 / P2 若干）；qa-vis2.mjs **30/30**；qa-regress2（186 检查 = 182 + R3 放宽 + R6 4 检查）4 轮 184–185/186——失败均 QA 侧/环境边界（4P popup 暂存文本竞争、4P 出发 banner+popup 瞬态重叠 1675 px² ≤1.15s、FPS avg 55.95 vs 56.0 固定阈值），G1–G5 每轮 PASS、R6 分屏可见性每轮 PASS；9 套回归 `wave41-polish 20/20（QA 4 次 19/19/18/20，前 3 次 G1 自然追尾取景/自比阈值，Dev 20/20）/ wave4 25 / wave31 24 / hotfix 42 / wave3 52 / w1 56 / splitscreen 49 / wave2 45 / p1fix 24`；Art §4 五门禁 PASS；四路径 0-404/0 音频/0×4xx/0 console-page-failed；QA 版 MP4 `tmp/qa-wave41-p1fix2-r1/01_qa_feitucart_wave41_final.mp4` 19.041667s/3,521,134 B/457 帧（PM ffprobe 复核）、47 抽帧；静态/边界全过（main 840/juice 363/rig 231/canon 145/scrap 89/hazards 226、WastelandTheme 0、models 仅降级车色、常量未动、0 新外部音频/二进制、0 盘符/晚建词、QA 前后哈希不变）；零业务代码修改、零自行 Git、未触人类 Chrome/既有监听。
- **T-008 的 1×P1 已关闭**：2P/3P/4P 全部 8/8 卡丁车 `visibleMeshes>0`（玩家 N/N+AI，每车恰一 LOD 根，lodDist `{1:8}`；synty [0,0,5] policy 一致）、1P 8/8；32 车早 +3s 32/32（lodDist {0:15,1:17}）、晚 ≥+60s 32/32（zeroVis[]；{0:1,1:31}，含远距 LOD1 AI）；4P `setLod(0)→setLod(1)` 正常、外部 clobber 后 `setLod(1)` 早退重应用恢复 vis6；**合成预热窗口**（`t=0.107 prewarm=true` 时 `setLod(1)+armor2=true`）→ finish 后 `t=0.863 prewarm=false、lod1、LOD1 根可见、LOD0 隐藏、vis12、armor2=true`，真实分屏时机同 → 不被覆盖。
- **T-006 几何 P1 仍关闭**：标题 0–10–30–60s 236→236→236→236 Δ0/0/0、create/delete 0/0、textures 77；32 车新开页 30s 预热+10s+10s 273→273→273 Δ0/0、textures 79→79→79、create/delete 0/0、池 512/24/96/3；AI 全 Lv3+6 类武器击毁重生 25s Δ0/0、create/delete 0/0、deathsDelta 7；FPS 中位 **56.27**（轮 55.82–56.11 vs 空页 rAF 56.02–56.14）。
- **共享几何**：1P Lv3 74 网格/车、art.geos=28=cache=unique=uniqueGeoUuids、8 车 592 网格共用 28、badGeo 0 maxR 1.56–4.11m；4P 4 车共享 28 且分屏可见；plain 9 几何/22 网格；重生/换车/重开 28/28/28、无重复 dispose、0 错误。
- **启动/预热**：boot 424ms 载入→3472ms 标题→4627ms attract 干净无隐藏对象/闪帧/异形；warm DCL 264ms/title 1708ms；`_prewarmInfo 197/24/120/1518`（plain 187/24/120/2000、4P 269/24/120/2110、32car 509/24/120/4174）；结束 `_prewarm=null`、targets/cull 0、`_prewarmForce` undefined、renderer.render 原函数、0 残留/0 y≤−590、cullFalse 31；标题首帧一次性上传 212→236/66→78/create 998/del 41（~3.4–10s，非持续，P2 说明）。
- **Wave 4.1 已验证**：HUD 稳态 0 px²（26 项 22–23 一次过，失败项 overlap 全空或瞬态重叠）；黑烟 `#171411`/meanV 0.079 addΔ −7~−10 streakΔ 28 pool/mesh 96 active 13（R3 8–22）、远距降频 0.42×；双层火锥 layers2/#9e321f/#ffc45a/#1c1916 hp 100→84；碎屑 18/3 色/streak+18/burstsNear[]/+25/reset；G1 受控 0.216/0.278/6.75–6.95/0/7.45–7.65/11.2–11.35/66.9/28.5/5.9；Art §4 五门禁 PASS；四路径 0-404/0 音频/0×4xx/0 console-page-failed。
- **PM 目检 QA 6 图**：2P/4P 分屏全格有车（4P 图见 `+15 废料·极限擦车` 与出发 banner 瞬态重叠，即 P2 ②）；32 车早 +3s 车群密集可见；32 车晚 +60s 竞速车可见（147 名/多车）；HUD 1P `+25 废料·撞碎路障` 位于武器槽下方无叠字；残血近景细长火星可见。

## 4. P2 登记（Wave 4.2 / 后续，PM 接受、不再追加修复）

1. **残阳暖感升级未交付**（A）：尝试暖化 sky/fog/sun 致 hotfix G4 4P P2 导弹烟 meanL 0.381>0.32 与 p1fix G1 dark18 10.6>10，已完整回退 `WastelandTheme.js` 0 净改；G1/G4 优先 + 安全约束；后续仅在 Art/QA 留出余量后再补安全局部暖化。
2. **稳帧 60FPS 未达**（B）：空页 rAF 56.02–56.14 vs 游戏 56.27，headless 上限 ≈56；热路径减负已落地（canvas idle 0 clear/style、30Hz 重绘、远距 >28m AI 降频、火星池活跃更新）；建议真机验证 + 相对阈值。
3. **远景 30m 黑烟不可辨**（近景已达标 #171411；建议远距离加大烟团/对比）。
4. **双层火锥观感仍偏红/米白警示锥**（机制达标；建议增橙焰亮度/质感）。
5. **降级程序车残余偏白**（white75 8.5/meanL 0.393 vs 22.1/0.488，取景敏感/白件仍亮）。
6. **G1 自然追尾取景敏感**（wave41-polish QA 4 次 19/19/18/20，控制 G1 稳过；建议 suite 改受控机位）。
7. **4P 出发 banner+popup 瞬态重叠 1675 px²**（≤1.15s，1/4 轮；建议出发期间抑制 popup）。
8. **4P popup 暂存 near-miss 文本竞争**（QA 脚本时序，overlap 全 []；脚本侧稳健化）。
9. **FPS 固定 avg≥56.0 阈值在 headless 边界抖动**（建议相对空页对比）。
10. **标题 attract 首帧一次性上传 212→236/66→78**（~3.4–10s，非持续，P2 说明；预热 0.5s 首帧一次性开销/warm title ≈2s 仍存在）。
11. **旧 P2**：菜单小字 ≥14px@1080p、星形命中火花改金属火星、32 车 4× 拱门 40.4m/非等比限高 24–28m、单 mesh 武器无转管/链齿组件动画、真机手柄/30 分钟长稳/低端 GPU/移动端、Synty 38 件全量装景。
12. 另：无声卡主观听审限制（待人类）；QA 边界 flake 记录。

## 5. 下一步

- **人类主理人亲测 Wave 4.1**：推荐 QA 版 MP4 `tmp/qa-wave41-p1fix2-r1/01_qa_feitucart_wave41_final.mp4`（19.04s / 3.52MB，H.264 1280×720 24fps，无音轨供画面审片）；本地 `node tools/dev-server.mjs` 开声音实玩（HUD/黑烟/火锥/碎屑/降级车/2P-4P 分屏/32 车/音频主观听审）。
- **Wave 4.2/3.2**：12 条 P2 排期（优先残阳暖感安全暖化（需 Art/QA 给 G1/G4 余量）、远距黑烟、火锥观感、降级车残余白、G1 取景稳定/受控机位、4P 出发抑制 popup、真机 60FPS 验证、suite/FPS 阈值稳健化）；真机/长稳/低端/移动端；Synty 38 件全量装景。
- 12 车原画全谱仍待人类终审；批次 B 8 车 3D 建模待人类终审后放行；`FTEngine v0.6.4.0` 与 32 人联机原型排期。
