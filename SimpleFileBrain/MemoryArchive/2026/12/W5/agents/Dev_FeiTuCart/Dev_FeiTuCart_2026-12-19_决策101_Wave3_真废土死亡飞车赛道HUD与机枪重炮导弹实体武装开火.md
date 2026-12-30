# 工单：T-CART-20261219-004

- **agent**: `Dev_FeiTuCart`
- **标题**: `[P0·决策#101 Wave 3·彻底去马里奥化·真废土死亡飞车] 换掉全部模板信息 + 残阳废土峡谷赛道与Synty金属HUD + 拾取武器车体3D实体突显 + 机枪/重炮/导弹/冲击盾/大剑/喷射器真实开火打击（含MP4）`
- **priority**: P0
- **write_domain**: `code`
- **created**: 2026-12-19 20:18

## 内容

人类主理人（`gamebox1`）明确批示《废土狂飙》立即开工全面转向真正的 **「废土死亡飞车」**（严守《总宪章 v1.1 §4》视觉硬门禁：**精美 Lowpoly 模型 + 精美游戏 UI + 配套废土场景氛围**）：
> *「cart项目，需要把模板的信息都换掉，保持文字；做出废土死亡赛车的风格；武器需要加入，碰到道具后，武器需要突显出来；炮、机枪、导弹，都开搞，我们不是马里奥赛车。」*

**硬红线**：严禁复制商业 `.glb`/`.png` 进 Git 仓（统一经本地 `dev-server.mjs` `/shared-assets` 零拷贝挂载，缺资产时静默回退程序化废土资产且严保 `0-404 / 0 console error`！）、绝禁关闭人类 Chrome（仅用隔离 Chromium）、0 盘符、0 晚建聚落词、0 自行 Git、`main.js <= 850L`、全部新增/改动模块 `<= 450L` 且 `0` 空 `catch`！

### 支柱 1（P0）：彻底清理模板痕迹，全面中文化《废土狂飙 · 死亡飞车》与商业金属废土 HUD
1. **清除全部旧模板信息**：全面清查 `engine/index.html`、主菜单、选车页、局内 HUD、结算页、提示文案中的一切 `Turbo Kart Rally` / 马里奥赛车风格英文模板标题、卡通配色按钮与壳/菇/蕉道具称呼，**统一保留清晰、克制、热血的中文文字**（如《废土狂飙 · 死亡飞车》、车名、模式名、当前武装名、护甲/武器等级与速度表）；
2. **商业废土游戏 UI 重塑**：经 `/shared-assets/ui/synty-apocalypse-hud/` 零拷贝消费 Synty 商业铆钉金属边框、液管/锈铁血条、废土按钮与武器图标（无挂载时走柔和哑光做旧金属 CSS 降级，**彻底告别高对比网页风与亮绿卡通条**）；顺清 Wave 2 遗留的 4P 顶中横幅微碰与 `ARMOR Lv3` 间距瑕疵。

### 支柱 2（P0）：赛道与场景彻底告别马里奥绿草地，重塑「残阳废土死亡峡谷」氛围
1. **柔和废土电影感光照与天空**：废除亮绿草坪、卡通雪山与红白马里奥看台！改为**残阳焦土/赤褐铁锈峡谷地形 + 裂缝干裂黑柏油与砂石赛道 + 暖琥珀夕阳天空与柔和远景尘雾**（ACESFilmicToneMapping、暗部 `>= 18%` 不发死黑、柔和哑光材质绝不刺眼荧光）；
2. **赛场边废土工业装景**：经 `/shared-assets/glb/synty-modular-kit/apocalypse/` 零拷贝实例化挂载废土路障、生锈废车残骸、集装箱、警戒路牌、废旧路灯/探照灯、铁丝网护栏与废油桶（`InstancedMesh` 控 DrawCall，无挂载时程序化低模锈铁废土障碍优雅回退 `0-404`）。

### 支柱 3（P0）：真正死亡飞车武装系统——拾取后 3D 武器实体车顶/车头/车侧突显 + 6 大核心重武真实开火！
1. **拾取补给箱 → 3D 实体武器立刻上车突显**：
   - 将原“道具箱”重塑为**发光废土军火补给箱（带清晰浮空图标/金属弹药箱外观）**；
   - 玩家（及 AI 敌车）撞过补给箱获得武装后，**必须立刻在车体对应 `Socket_H1~H4` 挂点上弹出并高亮突显对应的 3D 实体重武器模型**（带 0.25s 弹出展开缩放动画 + 清晰武器轮廓 + 枪口/能量微光 + HUD 大号武器槽图标与中文名提示），让玩家在第三人称追尾视角下**一眼看清车顶架起了机枪、重炮还是导弹巢**！用完/耗尽弹药后自动收起；
2. **全部 6 大招牌死亡飞车重武器真实开火与手感落地（+ 其余 6 类废土战术武装满 12 类语义，彻底淘汰龟壳/香蕉/蘑菇）**：
   - **`WPN-01` 车顶重机枪（双联转管机枪）**：连发高速金橙曳光弹幕（支持连射多发）+ 枪口火光 + 炮管抖动 + 命中敌车迸射金属火花与持续破甲掉血；
   - **`WPN-02` 车载重炮（75mm 废土加农炮）**：车顶架设粗管重炮，开火炮管明显后坐 + 发射高速燃烧炮弹 + 命中炸出明显爆炸火球/冲击波环，强力震飞周围敌车；
   - **`WPN-03` 追踪导弹 / 多联火箭巢**：车顶/侧翼展开多管导弹巢，发射带浓烈尾焰与烟尘轨迹的自动追踪导弹（附前方目标锁定框），命中剧烈爆炸掀翻目标；
   - **`WPN-04` 液压冲击盾（车头重型撞盾）**：车头展开巨型带刺铆钉钢盾 + 冲锋光弧，期间正面免疫伤害并加速猛撞将挡路敌车狠狠撞飞；
   - **`WPN-05` 链锯大剑 / 双侧巨刃**：车身左右伸出高速挥斩/旋转的废土巨型链锯大剑，超车贴身直接劈砍侧方敌车触发强顿帧与火花；
   - **`WPN-06` 烈焰推进喷射器**：车尾展开双管火焰喷射器，喷出拉长炽烈火焰猛烈加速，同时灼烧击退紧贴车尾的追兵；
   - 同步补齐其余 6 类废土战术武装（电磁脉冲发生器、延时反坦克地雷、焦油腐蚀桶、车载霰弹炮、钩爪牵引、全车应急焊甲）使全库达到 **12 类死亡飞车武装**，且全部享受既有武器 `Lv1→Lv3` 射程/破甲/威力加成与 4P 分屏互轰！
3. **顺清 Wave 2 P2 预探测防 404**：在加载 `/shared-assets/...` 前加轻量化可用性探测或显式开关，确保无挂载环境严格 `0-404 / 0 console error`；核查 32 车循环中弹体/特效严格对象池复用防止几何体泄漏。

### 验真与 MP4 要求
- 新增自动化验收脚本 `tools/check-wave3-deathrace-weapons.mjs`（覆全 6 大重武拾取突显 + 真实开火命中爆炸 + 去马里奥模板文本检查 + 废土赛道与 Synty HUD 实装 + 1P/4P 分屏 + 既有 Wave1/Wave2 回归）；
- 用隔离 Chromium + `ffmpeg` 录制 **`<= 12 MB` H.264 实机验真 MP4**（`tmp/wave3-selfcheck/01_feitucart_wave3_deathrace_weapons.mp4`）与 4 张高清截图（主菜单、废土赛道追尾视角、拾取重炮/导弹/机枪车顶突显+真实开火爆炸瞬间、4P 分屏混战），**必须亲眼 `read_file` 审片确认 0 马里奥绿草地、0 网页风、武器清晰突显开火爽快！**
- 零自行 Git，完工投递回执 **`R-CART-20261219-004-DEV`** 至 `inbox-PM_Ops_FeiTuCart.md`。

## 状态
- 状态: `[DONE]`
- 完成时间: 2026-12-19 21:31
- 完成度: 100/100
- Dev 自评: 90/100
- PM_Ops 终评: **91/100（PASS · DONE；经 QA T-006 FAIL(P1) → T-007 热修 → QA T-008 PASS 109/109 复测闭环）**

## 完工回执（Dev 自检 PASS）
- **支柱 1 去模板化 + 中文 + Synty HUD**：`index.html`、主菜单/选车、HUD、分屏 HUD、暂停/结算、开场卡、加载与提示全部中文化；清除 `Turbo Kart Rally`/`CHOOSE YOUR RACER`/`RACE!`/`LAP`/`SCRAP`/`ARMOR Lv`/`WEAPON Lv`/`FINAL LAP`/`WRONG WAY` 等旧模板可见文案；8 位车手改为废土身份 + 新绘制防毒面具/护目镜头像（不再使用旧卡通头像）；背景 attract 世界沿用正典 4 车。Synty Apocalypse HUD 经 `tools/dev-server.mjs` `/shared-assets` 零拷贝接入（`SyntyHudTheme.js` 先探 manifest + 关键图；成功才给 `html.synty-ui` 上金属帧/槽/按钮/图标；`?shared=off` 或 `window.__ftSharedAssetsDisabled` 显式关闭时 0 请求、0-404，走暗铁哑光 CSS 降级）。4P 顶中模式条移至屏幕中心并缩字号，与 HUD 内元素 0 重叠；`装甲 1级/武装 1级` 中文间距与单/分屏一致。
- **支柱 2 残阳废土峡谷**：新增 `WastelandTheme.js`（ACESFilmic 1.18、暖橙雾、暗部抬升、地形 vertex-color 重染为焦土赤锈、天空 shader 换成琥珀残阳、旧大片 Lambert 看台/观众/彩旗/雪山/旧景物隐藏、路面/路肩/挡墙/起点线重贴裂纹黑柏油/锈铁警示纹、起点龙门改中文「死亡飞车·残阳峡谷」+ 暗金柱、118 个程序化峡谷台地/岩柱）。`CanyonDecor.js` 零拷贝加载 Synty Apocalypse 10 个 GLB（废车/面包车/SUV/油桶堆/破路障/警戒牌/废路灯/铁丝网/集装箱/探照灯），10 个 `InstancedMesh` 共 78 件；`?shared=off` 时程序化 74 件锈铁低模回退（0 请求 / 0-404 / 0 console error）。
- **支柱 3 12 类废土武装 + Socket_H1~H4 3D 实体突显**：新增 `WeaponsCatalog.js`（WPN-01~WPN-12：重机枪/75mm 重炮/追踪导弹巢/液压冲击盾/链锯大剑/烈焰推进喷射器/电磁脉冲发生器/反坦克地雷/焦油腐蚀桶/车载霰弹炮/钩爪牵引/全车应急焊甲；旧 8 个内部 item id 保留为兼容别名，不再进入抽取池）。补给箱重做为带浮空弹药图标的发光军用弹药箱；拾取→轮盘→武装入车后，`DeathRaceWeaponSystem` 在对应 `Socket_H1/H2/H3/H4` 同时挂载双 LOD 的 3D 实体武器（链锯为两侧共 4 个视觉实例），0.25s `easeOutBack` 弹出缩放 + 枪口/能量微光 + HUD 大号武器槽图标与中文名；`deathWeaponHold` 在射击后保留后坐/旋转/喷射表现再自动收起。`WeaponMountVisuals.js` 12 套缓存几何/材质的低模实体（双联转管机枪、粗管重炮、六管火箭巢、带刺钢盾+冲锋弧、双侧链锯、双罐双喷嘴火焰喷射器、线圈 EMP、地雷架、焦油桶、双管霰弹炮、绞盘钩爪、焊甲板）。`WeaponProjectiles.js` 全对象池（64 曳光弹/10 炮弹/12 导弹/8 焦油桶/10 焦油池/4 钩爪束/4 锁定环）无逐发几何泄漏。
- **真实开火**：WPN-01 4 发金橙曳光连射+枪管旋转+命中火花（Lv1 实测 220→200 甲）；WPN-02 高速燃烧炮弹+爆炸火球/冲击波环+炮管后坐（220→178）；WPN-03 多管导弹巢+3D 锁定框/HUD「锁定 · 车手名」+双发追踪导弹尾焰烟尘+爆炸（220→190）；WPN-04 液压盾 3s 正面免伤（`shield_front`）、背后仍可受伤、boost 冲锋、ram ×1.8 与近距掀翻（220→164）；WPN-05 双侧链锯实测侧斩 24 伤+强顿帧（freeze 0.019~0.09）；WPN-06 双喷火焰推进 boost + 后方灼烧/减速（220→193）；其余 EMP/地雷/焦油/霰弹/钩爪/焊甲均有真实弹体/区域/状态变化。全部伤害走 `weaponDamage`，射程/破甲走 `weaponRangeFactor`/`weaponArmorPenFactor`（Lv1→Lv3 重炮实测 42→102.06，Lv3 系数 1.25/1.35/1.8）；4P 本地 P1 重机枪与 P2 重炮已实测互轰掉血。
- **验证**：`tools/check-wave3-deathrace-weapons.mjs` **52/52 PASS**（`tmp/wave3-selfcheck/report.json`）；`tools/check-decision90-w1.mjs` **56/56 PASS**；`tools/check-wave2-canon-vehicles.mjs` **45/45 PASS**；`tools/check-splitscreen.mjs` **49/49 PASS**（本次 `tmp/wave3-selfcheck/splitscreen-regression/report.json`）；四套均 0 console/page/failed/HTTP≥400。静态：`main.js` 832 物理行 ≤850、0 空 catch；9 个新模块 30~298L 全部 ≤450、0 空 catch；`ScrapUpgradeSystem` 340≤350、`RaceModeController` 419≤420；Wave 3 未复制任何商业 `.glb`/`.png` 进仓（工作区已跟踪/未忽略文件扫描 0；仅走 `/shared-assets`）。既有回归脚本仅同步去马里奥后的中文菜单/HUD 断言与 Wave3 850 行门禁，不放宽功能校验。
- **产物**（`tmp/wave3-selfcheck/`）：01 张主菜单 `01_main_menu_wasteland.png`；02 追尾 `02_wasteland_chase.png`；03 六格实机 `03_weapons_montage.png`（WPN-01/02/03/04/05/06 车顶突显+开火/爆炸；单张 03a~03f 与导弹锁定图保留）；04 分屏 `04_4p_split_deathrace.png`；另 00_title、05_fallback_shared_off；`01_feitucart_wave3_deathrace_weapons.mp4`（H.264 High / yuv420p / 1280×720 / 24fps / 417 帧 / 17.38s / **3,143,337 B ≤12MB**，源帧 960@55.19fps）+ preview-01..10 抽帧。已用 `read_file` 亲眼复检主菜单、追尾、六格重武、4P 分屏与视频抽帧：0 绿草坪、0 红白砖、0 网页风；武器轮廓/中文名/爆炸清晰。
- **限制/后续**：武器 3D 实体为程序化缓存几何+材质（本轮无新商业武器 GLB）；H1 武器为避免遮挡追尾中景略偏车顶一侧；锁定目标环在极近距追尾下偶被自车/枪体遮挡，HUD 锁定条常显；`/shared-assets` 显式关闭开关保证无挂载严格 0-404，普通静态服务未挂载且无开关时探测会失败回退（由 QA 记录）；未做真机手柄/长稳与 32 车重武压力长跑。未执行任何 git add/commit/push，改动留工作区待 PM 单口提交；未触碰人类 Chrome 与他仓。

## 评价（SWOT）
- **S**：12 类语义齐+6 大重武真实开火；3D 实体武器精准挂 H1~H4 双 LOD 且可 0.25s 弹显；去马里奥/中文化与 Synty HUD/装景/残阳峡谷形成完整视觉闭环；1P/4P 互轰与无资源回退均有自动验真。
- **W**：武器低模为代码资产（非商业 GLB 精模），锁定环/追尾遮挡仍有微瑕；装景仅用 10 类 Synty 资产，变化度还可提升；未做真机与长稳。
- **O**：后续可接武器 GLB/炮口动画、Synty HUD 武器专属图标与更细的峡谷地形；把锁定环改为屏幕投影框。
- **T**：无挂载环境必须走 `?shared=off` 显式开关才能严格零请求；商业资产仍须保持零拷贝不入 Git。
- Dev 自评 90/100；正式验收以 `PM_Ops_FeiTuCart` 与 `QA_FeiTuCart` 独立终验为准。

---

## PM 初审（`PM_Ops_FeiTuCart`，2026-12-19 21:42）
- **初审结论**：功能交付与工程门禁初核达标，**审美硬门禁移交 `QA_FeiTuCart` `T-CART-20261219-006` 独立终验**（依据 Art T-20261219-005 规范 §4 五条 + 仓外视觉板）；终评（DONE/score/SWOT）待 QA 回执。
- **PM 独立复核**：
  - 行数（PM 自算物理）：`main.js` **832**（≤850 ✅）；`ScrapUpgradeSystem 340`（≤350）、`RaceModeController 419`（≤420）；新模块 `SyntyHudTheme 73 / DeathRaceWeaponSystem 241 / WeaponMountVisuals 274 / WeaponProjectiles 298 / WeaponsCatalog 50 / CanyonDecor 180 / WastelandTheme 286 / SharedAssetGate 30 / Wave3Probes 56` 全部 ≤450、`0` 空 catch；16 个改动/新增 JS 语法全过。
  - 报告：wave3 `52/52`、Wave1 `56/56`、Wave2 `45/45`、分屏 `49/49`、errors 全空；Dev MP4 ffprobe = H.264 High / yuv420p / 1280×720 / 24fps / 417 帧 / 17.375s / 3,143,337 B ≤12MB。
  - PM 亲眼目检 Dev 4 图（主菜单/追尾/六格重武/4P）与 `preview-05/08`、`03c_missile_mounted_lock`：去马里奥化方向明显——全中文界面 + Synty 金属 HUD 框、8 车手废土防毒面具头像、橙褐峡谷 + 黑柏油无绿草坪/红白看台、WPN-01~06 车顶/车头/车侧实体与开火/爆炸/锁定、4P 四车独立武器槽；12 类武装、4P 互轰与 HUD 武器突显在视觉上已成立。
  - **PM 初审审美观察（不预设结论，QA 必须量化并判级）**：① 追尾/4P 画面整体偏暗，路面/地面接近死黑，疑违规范 §1.2「暗部 ≥18% 不发死黑」；② 峡谷岩壁大面积高饱和橙红，疑超「10% 暖橙功能高光」且 60/30/10 目测可能不成立；③ 1P 左上金属框内「废土战神杯 / 站点 / 积分」小字对比低、疑挤框；④ 4P 分屏似未使用 Synty 金属框，需确认可接受；⑤ 炮口/爆炸火光在暗景很亮，需核查单帧高亮面积、遮挡驾驶视线与纯红/纯黄过曝；以上须在 QA 报告逐条回答（附可复现亮度/色占比测量与截图/抽帧）。
  - 静态合规：`git ls-files --others` 无 GLB/PNG/MP4；仓外 Synty HUD/Apocalypse Kit/批次 A GLB 仅经 `/shared-assets` 零拷贝；`engine/src` 0 盘符；源码/文档 0 晚建聚落词（PM 抽查 `钢骨村/避风谷/140年` 0 命中；旧模板英文残留仅在代码注释/内部标识，QA 需确认可见 UI 清零）。
- **移交 QA 实测分级的关键点**：
  1. **无挂载普通静态服务默认（不带 `?shared=off` 开关）**：`SharedAssetGate.js` 仅支持显式开关/全局标记，没有自动可用性探测；预计普通静态服务会先请求 `/shared-assets/...` 得到 404/console error 再降级。总令/Art §4 要求「无挂载走向哑光 CSS 且 0-404 / 0 console error」，Dev 回执自述「需 `?shared=off` 才严格 0-404」→ QA 必须实测两条路径（`?shared=off` 必须 0 请求/0-404/0 console error；默认无开关路径记录 404/console error/failed 数并判级，P1 或 P2 由 PM 裁定）；`window.__ftSharedAssetsDisabled` 同步验证。
  2. Wave 2 的 32 车几何增长是否被 `WeaponProjectiles` 对象池修复：QA 实测 32 车 10s geometries 增长并与 Wave 2 基线（112→313）对比（Dev 回执只称武器弹体/特效池化，未给出 32 车几何对比数据）。
  3. 6 大重武的数值/状态与 4P 互轰、12 类齐全、旧 8 id 仅别名不进抽取池、AI 敌车同规则等全部实测（详见 QA 工单 D 段）。
  4. 审美硬门禁五条（Art §4）逐条 PASS/FAIL + 量化证据；审美不通过按 P1 处理，由 PM 决定 1 轮热修。
  5. 四套回归 52/56/45/49 在 QA 目录独立复跑，不覆盖 Dev 证据。
- **下一步**：QA 独立终验（`tmp/qa-wave3-r1/`，QA 版 ≤12MB MP4 + ≥8 帧目检 + Art §4 五条）→ 若有 P0/P1 由 Dev 最多 1 轮热修 → PM 终评并单口推仓。

### PM 阶段验收（`PM_Ops_FeiTuCart`，2026-12-19 22:14）
- **QA `T-CART-20261219-006` 结论：FAIL（P1）** —— 功能面 **102/102 PASS**、四套回归 **52/56/45/49 PASS**、QA 版 MP4 16.166667s / 3,325,314 B 达标、0 P0；但 **Art §4 五门禁 G1 赛道 FAIL / G2 HUD FAIL / G3 六大重武 PASS / G4 开火 VFX FAIL / G5 合规 PASS**，**4 P1 + 3 P2**。
- **PM 采纳 QA 4 项 P1**（证据见 QA 报告 §8/§9，与 PM 初审 5 个观察一致）：
  1. **P1-1（G1）**：场景 `p05/p10/p25/p50=0.009/0.022/0.056/0.158`、`L<0.18 58.1% / L<0.05 19.3%`（暗部死黑）；`warmHi 30.7%`（目标 ≤10%）；`darkTone/midTone/warm=63.2/11.3/30.7`（目标 60/30/10）。
  2. **P1-2（G2）**：无挂载普通静态服务默认路径 **19 请求 → 19×404 + 19 console error**（8 正典 GLB + 10 Synty kit GLB + HUD manifest）；`SharedAssetGate.js` 无自动可用性判定；`?shared=off`/flag 为 0/0/0。
  3. **P1-3（G2）**：Synty `Bar_MetalRusty01`/`Bar_Metal01` 护甲条与 `LoadingRing` 装填环 PNG 未真实渲染（仅预载/CSS 近似）；4P 四格 HUD 无统一 Synty 金属框与暗铁底衬。
  4. **P1-4（G4）**：烟尘浅灰/白（非 §3 暗烟）：4P 15.4s P2 格 `greyLight 21.6% / white75 12.7%`、`meanL 0.337`（场景 0.19）；03f 烈焰烟区 `greyLight 13.6% / white88 5.2%`；爆炸火球遮中上 35–45%；禁色 0、高亮 ≤3.9%/5.2% 未过曝。
  - **3 P2**：HUD 次级字 <14px@1080p；32 车几何缓增（253→270/10s）；8 车手头像同质化（可同轮顺手修，不阻断）。
- **PM 裁定**：T-004 **暂不终评/不推仓**；派 **Dev 1 轮热修 `T-CART-20261219-007`**（只修 4 P1，P2 可同轮），热修完成由 QA `T-CART-20261219-008` 按同一 Art §4 与 QA 自产量化脚本聚焦复测 G1/G2/G4 + P2；复测全过后 PM 终评 91 分档（按结果）并单口推仓。QA 报告 `SimpleFileBrain/QA/reports/QA_FeiTuCart_2026-12-19_T-CART-20261219-006_决策101_Wave3审美硬门禁复测报告.md`；QA 产物 `tmp/qa-wave3-r1/`。

### PM 终评（`PM_Ops_FeiTuCart`，2026-12-19 23:45）
- **终评结论**：**PASS → [DONE]** · **score = 91 / 100**（Dev 自评 90；1 轮热修 `T-007` 后由 QA `T-008` 聚焦复测 PASS，0 P0/0 P1/6 P2）
- **依据**：
  - QA `T-006`：功能面 QA 自产 **102/102 PASS**、四套回归 **52/56/45/49 PASS**、QA 版 MP4 16.166667s/3,325,314 B 达标、0 P0；但 Art §4 五门禁 G1/G2/G4 FAIL → 4 P1（赛道暗部死黑/暖橙过面积/60-30-10 不达；无挂载默认 19×404+19 console error；护甲条/装填环 Synty PNG 未真实渲染、4P 无金属框；烟尘浅灰/火球遮挡）。PM 采纳并派 Dev `T-007`。
  - Dev `T-007` 1 轮热修：G1 重调（exposure 1.12、环境光/半球/定向抬暗部、路面/焦土 albedo、低饱和暖褐崖壁、压暗天空/收窄暖地平线、canvas saturate 0.74）；G2 `dev-server` 注入 `__ftSharedAssetsMounted` + `SharedAssetGate` 无标记默认跳过全部 `/shared-assets` 请求；Synty 护甲条 `Bar_MetalRusty01+Metal01`、装填环 `LoadingRing` 绑定 `kart.itemCooldown`、4P 四格 Rusty01 9-slice 金属框 + 暗铁底衬 + 分项 PNG；G4 暗烟颜色/alpha/寿命/尺寸、4P 限烟、火球缩小、喷射器火芯改橙；P2-1 部分（1P/4P 次级字 13–15px/1080p ≥14）、P2-3 8 头像差异化已做；P2-2 32 车几何缓增未清零（Dev 明示留后续）。
  - QA `T-008` 聚焦复测：**PASS 109/109 + 四套主回归 52/56/45/49，0 P0/0 P1/6 P2，Art §4 五门禁全 PASS**；G1 数值达标（1P 6 帧中位 p05/p10/p25/p50 0.141/0.225/0.248/0.287，L<0.18 6.8%、L<0.05 0%、warmHi 7.8%、60-30-10≈62/33/11、禁色 0；4P 四格 p50 0.224~0.263）；G2 无挂载默认 0 请求/0-404/0 console/0 page/0 failed（挂载 33 请求全 200、`?shared=off` 与 flag 0/0/0）；护甲条/装填环/4P 金属框 DOM+计算样式+截图确认；G4 暗烟/遮挡达标（03b 灰烟 2.1→1.3、03f 13.6→1.7、4P P2 格 21.6→3.2、white75 12.7→3.5、meanL 0.337→0.28、高亮 ≤2.9%、禁色 0）；QA 版 MP4 18.5s/3,833,631 B（PM 自跑 ffprobe 复核 + 目检 5 图通过）；63 业务文件 changed=0；0 商业 PNG/GLB 进 Git；0 盘符；0 晚建聚落词。
- **review_swot（PM）**：
  - **S**：功能面 12 类武装/6 重武真实开火与数值（重炮 42→102.06）/3D 实体挂 Socket_H1~H4 双 LOD/4P 互轰/中文去模板/Synty 金属 HUD/残阳峡谷一次成型；QA 唯一 P1 集中在审美与无挂载细节，Dev 1 轮热修 4 项 P1 全部量化关闭；模块化清晰（WastelandTheme/CanyonDecor/SyntyHudTheme/WeaponsCatalog/DeathRaceWeaponSystem/WeaponProjectiles/SharedAssetGate），行数与空 catch 门禁保持。
  - **W**：6 条 P2 遗留——残阳暖感偏弱/最暗镜头 p10 0.123–0.145；无挂载降级程序化车偏亮白；菜单小字 <14px@1080p；32 车几何缓增（+46~+74/10s，Wave2 +201）未清零；星形命中火花偏卡通（Art §3 禁）；热修自检在 QA 环境 41/42 贴线（测试稳健性）。未做真机手柄/30 分钟长稳/低端 GPU/移动端；Synty 38 件装景用 10 类；武器为程序化低模非商业精模。
  - **O**：G1 像素门禁、四路径 0-404 计数与 G4 暗烟测量可作 CI 模板（`qa-wave3.mjs`/`qa-hotfix.mjs`）；`__ftSharedAssetsMounted` 注入标记方案可推广到批次 B 车辆/后续装景；12 武/6 重武 Socket 体系可直接承接武器 GLB 精模替换。
  - **T**：无挂载严格 0-404 依赖本项目 `tools/dev-server.mjs` 注入；第三方服务器若自行挂 `/shared-assets` 但未注入标记会静默降级；降级画面泛白在 Studio/正式环境会显眼；32 车几何缓增与 P2 观感若带入正式版需在 Wave 3.1 排期；真机/长稳风险未排除。
- **P2 移交**：6 条登记 **Wave 3.1 / 后续**；优先序：**残阳暖琥珀回补与最暗镜头抬升 > 降级程序化车去泛白 > 菜单小字 ≥14px@1080p > 32 车非武器特效池化与 30 分钟长稳 > 星形火花改金属火星 > Dev 自检稳健化**。
- **推仓**：本单与 Wave 3 全部改动由 PM 单口 commit & push；Wave 3 双线验收闭环。
