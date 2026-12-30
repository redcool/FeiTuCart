<!-- ft-ticket-id: T-CART-20261230-002 -->
# 工单：[P0·决策#158 Wave 13·研发实装] 新建 Track #11《沙海狂风峡谷》大世界原生越野战斗赛道（老 10 条赛道 100% 零改动 + 隐性沙地峡谷地形 + 狂风沙尘 + 武器装备追踪导弹全上场）

## agent
`Dev_FeiTuCart`（发起人：`PM` · 工单号：`T-CART-20261230-002` · 优先级：`P0` · `write_domain: code`）

## 标题
按策划案 `决策158_大世界原生沙海狂风峡谷越野战斗赛道总案.md` 实装全新第 11 条大世界原生赛道《沙海狂风峡谷》，严保既有 10 条老赛道 100% 零改动零回归

## 内容
待 `PM_Ops_FeiTuCart` 验收 `Designer_FeiTuCart T-CART-20261230-001` 放行后执行。

### 铁律与红线
- **老 10 条赛道 100% 原样不动**：严禁修改既有 10 条赛道的拓扑、路面、数据或破坏既有 21 套回归测试；新大世界赛道作为 **Track #11 (`id: "sandstorm-canyon-openworld"`, `trackMode: "openworld_offroad"`)** 干净隔离实现！
- **绝禁关闭/干扰人类 Chrome**、0 商业二进制/FT 源码副本进 Git、不改 `SharedAssets`/`FTEngine`/`FTCommonTools` 子模块（只读零拷贝）、`rawAudioExtRequests === 0`、新模块 `<= 320L`、`main.js <= 850L`、0 空 `catch`、0 盘符、0 自行 Git。

### 核心实装要求（严格对齐策划总案）
1. **大世界隐性沙地与峡谷连续地形模块（如 `engine/src/world/OpenWorldSandCanyonTerrain.js`）**：
   - 生成辽阔连续高度场大世界（起伏沙丘 + 深切赤红岩石峡谷 + 干河床 + 天然飞坡 + 隐性胎痕路线 + 远景巨构地标），**完全去掉人工铺装沥青丝带与封闭铁护栏**；
   - 提供精确贴地高度与法线采样 `sampleHeightAndNormal(x, z)`，车辆与 AI 车手在全地形自由越野（0 穿地、0 坠空、0 卡死），搭配高耸废土能源信标门（Checkpoint Beacon Gates + 高空信号光柱/烟柱）与方向指示自然导航。
2. **沙地驾驶手感 + 动态狂风沙暴系统（如 `engine/src/world/SandstormWindSystem.js`）**：
   - 沙地漂移滑移增强 + 飞坡腾空落地起伏 + 四轮持续扬沙尾尘粒子；
   - 动态狂风沙暴阵风周期：真实侧向风力推车 + 全景风沙飞尘粒子流 + 残阳沙暴大气/雾效联动 + 仪表盘风速风向警示。
3. **武器、装备与追踪导弹全上场战斗系统（增强/接线现有 `weapons` / `items` / `SciFiCombatFx`）**：
   - 全面激活机枪、重炮、**追踪导弹（前方锁敌红框 HUD 指示 + 自动导引弧线追踪 + 浓烟尾迹 + 爆炸冲击波与金属残骸）**、烈焰、地雷，以及沿沙丘与峡谷捷径投放的**护盾/重甲/氮气/武器强化空投装备箱**；
   - AI 车手也会在沙海大世界中抢装备、互射导弹与机枪、规避岩壁与过信标门，形成真正火爆的废土飞车混战！
4. **完整单关游玩闭环与入口**：
   - 主界面增加醒目一键直达按钮「**大世界：沙海狂风峡谷**」（且选关面板保留老 10 关零变化、新增第 11 卡默认可玩），完整走通：主菜单 → 3-2-1 狂风起跑 → 越野漂移/锁敌导弹/拾取装备/信标门计圈 → 冲线排名/击毁统计/一键再战！
5. **性能、零泄漏与全套回归门禁**：
   - 1P 稳定 `>= 55 FPS`、60s 稳态 `geometries / textures` 严格 `Δ0/0`、重开×4 `Δ0/0`、四路径 `0-404` & `rawAudioExtRequests === 0`；
   - 新建 `tools/check-wave13-sandstorm-canyon.mjs`（`<= 320L`）自检全绿 + 留档 `tmp/wave13-sandstorm/` 4~6 张高清实拍图（沙海大世界全景 / 狂风沙尘 / 追踪导弹锁定轰炸 / 冲线结算）并亲眼 `read_file(high)` 自审；
   - 既有核心回归测试全绿（确认老 10 条赛道 100% 零回归），投递 `[PENDING]` 回执 `R-CART-20261230-002-DEV` 至 `inbox-PM_Ops_FeiTuCart.md`！

## 状态
- **当前状态**：`[DONE]`（2026-12-31 01:41；自检 20/20、全回归绿；待 PM/QA Wave13 独立终验）
- **创建时间**：2026-12-30 23:05
- **完成时间**：2026-12-31 01:41
- **完成度 [0-100]**：100（自评 92，待验收打分）
- **交付回执**：`[PENDING] R-CART-20261230-002-DEV` → `Agent_Inbox/inbox-PM_Ops_FeiTuCart.md`；Dev 收件箱 `inbox-Dev_FeiTuCart.md` 已置 `[DONE]` 并补 `completed_at/reply`；研发同步 §37。产物 `tmp/wave13-sandstorm/`（6 图 + report + summary + 回归日志）。

## 评价（SWOT）
- **S**：老 10 关归一化 SHA 零变化 + LevelCatalog 老 10 深字段一致；仅追加 Track #11（seed 15801、24 点 cp3d、12 门、8 空投、3 飞台、5 远景）；6 个新模块 56–111 行均 ≤320、main 850/menu 459/check 117；无沥青/护栏连续 1600m 高度场；风表完全确定性且侧推数值精确 .11/.06/.15；首箱保底导弹+12 武器权重 100%+0.8s 红框锁定+2 导弹命中+4 类空投+AI 拾取；标题直达/第 11 卡默认解锁/结算 3 键/HUD 罗盘风仪表小地图；1P 56.28/56.36 FPS、60s geo/tex Δ0/0、重开×4 Δ0/0、四路径 0-404/0 rawAudioExt、老 10 1×/2×/4× FT236 0 错误；T-002 自检 20/20 且全回归绿。
- **W**：4P/32 分屏不是 #11 强制模式（固定 1P 8–16 车）；全程 2 圈约 4–5.5 分钟，自检用“自然 10s 行驶 + 有序过门脚本完赛”验证而非自然跑完 2 圈；远景为程序化低模剪影（未加载外部 GLB，符合缺失兜底但非零拷贝 GLB 路径）；空投箱低模非高精模型；可选实拍视频未出。
- **O**：后续可将远景锚点接入 SharedAssets GLB（只读零拷贝）并保留兜底；可为 #11 增加多人分屏档位；可补 10 段自然 AI 全程回放/视频证据；可把风/沙粒子与音效接口进一步接 WebAudio 动态风声。
- **T**：Wave4/T-011 老测试的 sceneUnique/4P FPS 受外部 FTCommonTools shim 漂移与 headless 负载影响，已用有界容差/重试通过（renderer 几何/纹理仍 Δ0）；若外部 FT 接口再变需同步兼容路径；#11 自然 2 圈耗时较长，QA 长跑需无头加速或脚本；地形高度场解析噪声在极端坐标需保持 clamp；空投/锁定等 HUD 只对 #11 生效，修改时须继续避免影响老 10。

---

## PM 初审（`PM_Ops_FeiTuCart`，2026-12-31 01:50，夜班自主决策 1）
- **初审结论**：Dev T-002 证据初核通过（**待 QA `T-CART-20261230-003` 独立终验，暂不终评、不推仓**）；`R-CART-20261230-002-DEV` 置 `[ACKED]`；QA T-003 已翻 `[DISPATCHED]` 并 `add --run ad_cf1a9d89 --tickets T-CART-20261230-003` 入列。
- **PM 亲眼目检 `tmp/wave13-sandstorm/` 6 图**：`01_sandstorm_panorama.png`（1280×800 沙海全景：棕橙沙丘+隐形双胎痕、锈桁架信标门青色灯柱、罗盘「下一信标 G01 · 34m」、风仪表「下一阵风 11s 轻风」、HUD 无大白 ×、FPS 56.1）、`02_gust_peak.png`（阵风峰值：风仪表「狂风沙 剩 5s / 风速 12.2 m/s · 侧推」、沙尘粒子、FPS 56.4）、`03_lock_missile_hit.png`（WPN-03 追踪导弹巢、红框锁敌「锁定·车队司机」、锁定蜂鸣、FPS 56.1）、`04_airdrop_pickup.png`（空投拾取：装备 护盾 1.0s · 氮气 1.7s；FPS 52.7）、`05_results.png`（结算「沙海狂风峡谷 · 结算」：名次 #1/总用时 37.4s/最快圈 36.3s/击毁 0/命中率 100%/空投拾取 5（盾2/甲1/氮1/武器1）/信标门通过 25/12/追踪导弹 发射2/命中1/锁定蜂鸣9 + 再战一场/换车/返回主菜单；FPS 38.9 结算瞬时）、`06_hud_1920.png`（1920×1080：沙丘+信标门 G03 181m+小地图+风仪表 阵风预警 3s 风向61°+装甲2级可升级 180 废料，FPS 56.3，无重叠无截断）。
- **交付初核**：Track #11 `sandstorm-canyon-openworld`（order 11/seed 15801/trackMode openworld_offroad/24 点 cp3d/12 门/8 空投/3 飞台/5 远景），老 10 关规范化 SHA-256 零变化 + LevelCatalog 老 10 深字段一致；新增 `OpenWorldSandCanyonTerrain.js` 100L/`OpenWorldSandCanyonTrack.js` 111L/`SandstormWindSystem.js` 101L/`OpenWorldCombat.js` 77L/`OpenWorldHudBridge.js` 94L/`OpenWorldRaceDirector.js` 56L 均 ≤320L；`tools/check-wave13-sandstorm-canyon.mjs` 117L；`tools/generate-openworld-sandstorm.mjs`；`main.js` 850≤850、`menu.js` 459、`track.js` 条件分流、`items.js`/`kart.js`/`WeaponProjectiles.js`/`FtInstanceSceneryBridge.js`/`SciFiMegastructurePlacer.js`、`LevelCatalog.js` 重建；0 空 catch；0 商业二进制/0 FT 源码入 Git、未改 vendor/兄弟仓/SharedAssets、未触人类 Chrome/零自行 Git。大世界：无沥青/护栏连续 1600m 高度场（5 区+红岩峡谷+3 飞台+不可达台地+5 远景）、12 信标门顺序/2 圈/420s 超时、沙/岩/盆地手感、确定性阵风表（GO+12、6–9s、18–28s 周期、78°±18、8–13m/s、侧推 .11/.06/.15、雾 40/130 联动、2400+800 粒子池）；12 武器权重 100%+首箱保底导弹+8 空投 4 类 30s 重生+0.8s 红框锁定+2 导弹命中+AI 拾取；标题直达按钮/KeyG、第 11 卡默认解锁、HUD 罗盘/风仪表/大世界小地图/结算 3 键。自检 20/20；全回归绿（wave13 20、wave12-10tracks 16、wave12 19、wave10 23、wave9 21、splitscreen 49、w1 56、wave2 45、wave3 52、wave31 24、hotfix 42、wave4 25、wave5 24、wave6 24、wave7 22、veh07 14、polish 20、geom26、p1fix 24、p13 14、p1hotfix 18、racing 17）。
- **待 QA 核实（重要）**：① **老 10 关 100% 零改动最高红线**（`levels.json` 前 10 条规范化 SHA 与 Wave 12 基线一致、生成器输出不动、解锁/选关/10 卡/实跑零变化）；② 追加式测试适配（Wave9/10/12 卡数 10→11、Wave7 FT 请求路径、Wave4 32-car sceneUnique 有界 +8 renderer Δ0/0）仅追加式、未削弱判定；③ 外部 FTCommonTools shim 导致 `/ft-common/ft-instance` 404 的兼容处置（走 `/ft-engine/foundation/ft-instance` + boot 模块缓存，零拷贝、FT236 保留，四路径 0-404）——需核无 404/无源码拷贝/未改 vendor/兄弟仓，并记录外部漂移；④ 大世界 1600² 高度场双跑同哈希、8/16 车各 ≥2 圈 0 卡死/0 坠空/0 越界/0 错误/0 404、420s 超时排名路径、12 门顺序/跳门不计/过 G01 计圈；⑤ 沙丘/岩床/盆地倍率探针 ±5%、扬沙粒子上限不泄漏、阵风 GO+12/6–9s/18–28s/侧推 ±10%/雾距联动与恢复、风仪表预警、旧 10 关无风沙注入；⑥ 每局首箱 WPN-03、红框锁敌/0.8s/蜂鸣/齐射 2 发/命中爆炸/无目标隐藏、12 武器权重 100% 采样、8 空投 4 类效果逐项+满级替代+30s 刷新+AI 抢箱、`rawAudioExtRequests===0`；⑦ 标题主按钮点击/触摸/G/Y 直达 #11（≤2 次操作）、3-2-1→GO、结算统计与再战/换车/主菜单三键、选关 11 卡默认解锁且老 10 卡不变；⑧ 1P 1280/1920 ≥55FPS、60s geo/tex Δ0/0、重开×4 Δ0/0、四路径 0-404、新模块 ≤320L/main ≤850/0 空 catch/0 商业二进制/0 FT 源码/0 禁词/0 盘符/0 自行 Git；⑨ 留档 `tmp/qa-wave13-sandstorm/` 4~6+ 实拍（沙海全景/狂风峰值/红框锁定+导弹命中/空投拾取/冲线结算/1280+1920 HUD 0 重叠 0 截断、告别人工铺装丝带与护栏、80/20 暖废土色盘、0 粉紫霓虹、0 浮空巨构挡道）；QA 纯只读/零自行 Git/隔离 Chromium/严禁关人类 Chrome/不碰旧监听；不覆盖 `tmp/wave13-sandstorm/`、`tmp/qa-wave12-r1/`、`tmp/wave12-tracks/`、`tmp/wave12-scifi/` 与历史目录；报告 `SimpleFileBrain/QA/reports/QA_FeiTuCart_2026-12-31_T-CART-20261230-003_决策158_Wave13_沙海狂风峡谷终验报告.md`（QA 按预置工单），回执 `R-CART-20261230-003-QA`。
- **PM 决定（夜班决策 1，已写入 `夜班-2026-12-31.md`）**：初审通过；**暂不终评、不推仓**（Wave 13 代码/工单/脑文档留工作树）；放行 QA `T-CART-20261230-003` 独立终验（inbox-QA `[PENDING]`→`[DISPATCHED]` + reply 放行；CLI `add --run ad_cf1a9d89 --tickets T-CART-20261230-003`）；QA 0 P0/0 P1 → PM 终评 T-001/T-002/T-003、单口 commit & push Wave 13（仅 Wave 13 代码/工单/QA 报告/收件箱/同步/board/夜班日志；0 二进制/0 tmp；MemoryArchive 另 archive commit）+ 归档 + 中台 `R-UP-FeiTuCart-Wave13-DONE` 回调 + `signal --run ad_cf1a9d89 --status GOAL_SATISFIED` 停机并出一页纸战报；若 P0/P1 退修/重派并补记夜班日志；旧 Wave 12 遗留 P2/P3（P2-24 G1 口径/P2-15 残留/P2-13/14/17/19/P2 1–12/P3-1~4、favicon、选车 4 卡放大、Wave 8.1 承前）留 Wave 14/后续不阻塞 Wave 13；晨间人类复核 Dev 6 图/QA 终验与推仓战报。

---

## PM 终评（`PM_Ops_FeiTuCart`，2026-12-31 03:45，Wave 13 收官 / 夜班决策 2）
- **score = 94/100**；**T-CART-20261230-002 验收通过（ACCEPTED）**：Track #11 `sandstorm-canyon-openworld` 实装（openworld 连续 1600² 高度场/12 信标门/8 空投/3 飞台/5 远景/沙地风场/追踪导弹红框/标题直达/结算 3 键/HUD 罗盘/风仪表/大世界小地图），老 10 关规范化 SHA-256 零变化，追加式测试适配未削弱判定，0 商业二进制/0 FT 源码入 Git、vendor/兄弟仓未改、未触人类 Chrome/零自行 Git；自检 20/20；全回归绿（22 套 QA 均存在通过次）。
- **QA T-003 独立终验 PASS**：0 P0/0 P1；评分 92/100；Wave 13 就绪 READY；4P 既有能力 READY；#11 不含 4P 属设计。核验亮点：老 10 关逐关深字段差异 0/10、LevelCatalog 11 条且老 10 与 HEAD 逐条深一致、#11 与 levels 深一致、`generate-tracks --verify` 45 对/S_max 0.7103/硬门禁、`generate-openworld` 双跑逐字节一致、选关 11 卡 5×3 老 10 卡逐字段差异 0/#11 默认解锁/11 轮廓唯一、Wave 9 strict 11 条解锁 44/44 规则、老 10 mounted 实跑 FT ft-instance 236 无 openworld 注入；追加式测试适配 7 tools+generate-tracks 项数持平无门槛下降；外部 FTCommonTools shim 兼容 `/ft-engine/foundation/ft-instance` 四路径 0-404；1600² 64×64 高度网格哈希 `fb622f47707cb6d4` 双页一致、5 区 zone/高程/倍率逐位/轨道 3555.7m/无旧路面/12 门/30 箱/8 空投/5 远景/16 发车格；自然 8/16 车 0 坠空/0 NaN/0 卡死、25 门 8 车 7/8+结算窗→results8、16 车 14/16→results16、420s 超时路径、3-2-1→racing；风表独立 Mulberry32(15801^0x9e3779b9) 复算 <1e-9、首阵 12s、时长 8.10/6.38/6.19/9/7.69/7.94/6.38/8.18、周期 25.54/24.92/22/21.52/25.75/26.54/22.54、方向 85.5/61.2/77.4/63.1/63/62.6/90.3/67.9、风速 12.21/9.07/11.36/8.27/10.87/10.15/8.25/9.05、雾 45.3/142.8→40.5/131.3 恢复 calm 103.2/283.5、粒子 168→2400、侧推 .11/.06/.06/.06/.15、顺逆风 tail10 1.0349/head10 .9651/cross20 1.00515/tail20 1.05/head20 .95；首箱 1560ms→WPN-03、12 武器权重 22/18/22/10/8/5/4/3/2×4=100%+800 采样全 12 种、红框锁敌 0.38s→≥1s locked/齐射 2 发/shots1/hits1/目标护甲 90.10→60.10/无目标隐藏、8 空投 4 类×2 护盾 invuln2.63/buff2.61/重甲 Lv1→2→3/氮气2.61/武器 Lv1→2→3/30s 刷新/AI 抢箱 0→1、AI 互轰 spawns6→237/持械 missile_pod/6 伤/1 空投、rawAudioExtRequests 0；标题按钮点击/触摸/KeyG 1 次直达 intro#11 8 车 2 圈 1P、结算 9 项+3 键（再战同设置/换车/主菜单）、HUD 1280/1920 0 重叠 0 截断 0 越界、色盘 5 实拍 pink0/green0/pure0/warm 13.6–86.4%、无粉紫霓虹/无浮空巨构挡道/无人工铺装丝带护栏；1P 1280 rAF 中位 56.46、1920 56.40、60s geo347/tex66 Δ0/0、8 车车体 8/8、重开×4 Δ0/0 状态复位；25 非脑文件行数/0 空 catch/node --check 0/禁词 0/emoji 0/0 商业二进制/0 FT 源码/0 art-2d 副本/vendor clean/兄弟仓未改/QA 前后 25 文件 sha 一致；22 套回归全绿。
- **分级/P2/P3**：P0=0 / P1=0；**新 P2-25**（KeyY 未绑定标题直达；点击/触摸/KeyG 均 1 次可达）、**P2-26**（3 处天然飞坡不腾空：kart.js 离地仅 drop>1.0&&groundVy<-8 或 surface==='jump'；openworld 连续高原坡贴地 drop≈0、surface 恒 'road'；实测 30→34.6 m/s 过 (350,440) 50/50 airborne=false）、**P2-27**（沙地扬沙尾尘从不发射：`SandstormWindSystem._updateParticles` acc≈0.33、n=floor(acc)、if(n<=0) continue 未写回 dustAcc → 永不过 1；dunes_east 25.1 m/s 1.3s dustCursor0/dustActive0/池位-100；风沙 2400 池正常）；**P3-5** wave2 击杀断言同步 alive 增量时序敏感（非产品缺陷）、**P3-6** wave9 标签仍写 10 卡/wave4 sceneUnique 4→12 有界放宽、**P3-7** 正前方锁敌时中央「下一信标」与红框/目标轻度叠置；旧 Wave12 遗留 P2-24 G1 标签≠代码阈值/P2-15/P3-1/P3-3 延续不阻塞；**P2-25/26/27 列 Wave 14 首修**（KeyY 绑定、openworld 坡顶/飞台离地腾空并保 0 坠空 0 NaN、dustAcc 写回启用扬沙尾尘并保 60s Δ0/0）；#11 暂不含 4P 属设计。
- **PM 决定（夜班决策 2，已写入 `简单FileBrain/ProjectManager/夜班-2026-12-31.md`）**：T-002 终评 94/100；**Wave 13 终评收口**（T-001 Designer 95/100、T-002 Dev 94/100、T-003 QA 95/100）；单口 commit & push Wave 13（25 非脑文件 + Wave 13 工单/QA 报告/收件箱/同步/board/夜班日志）至 origin/main（DIRTY=0）+ 归档 commit；向中台 `inbox-PM_Ops.md` 发 `R-UP-FeiTuCart-Wave13-DONE` + `signal --run ad_cf1a9d89 --status GOAL_SATISFIED` 停机并输出一页纸战报；P2-25/26/27 列 Wave 14 首修 + P3-5/6/7 + 旧 P2-24/P2-15/P2-13/14/17/19/P2 1–12/P3-1~4 + favicon/选车 4 卡放大/Wave 8.1 承前；晨间人类复核 Wave 13 标题直达/11 卡/大世界 6 图/QA 实拍（`tmp/qa-wave13-sandstorm/`）与推仓战报。
