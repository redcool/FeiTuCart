# QA_FeiTuCart · 决策#116 · 《废土狂飙》2P / 3P / 4P 四人切屏全流程真机深度体检报告

- 工单：`T-CART-20261222-005`（[P0·决策#116·多人切屏专项体检]）；派发 2026-12-22 23:42；QA `QA_FeiTuCart`；体检完成 2026-12-23 00:30（本地）
- 基线：Wave 7 推仓后 `HEAD 99314f7`（`git status engine/tools/content` 空 = 0 改动）；纯独立 QA 体检：**零业务代码修改、零自行 Git、隔离 Chromium 临时 profile、未触人类 Chrome、未触碰 4192/4196/4197/4233/4234、未覆盖任何历史 `tmp/` 目录**
- 环境：QA 自启 dev-server `http://127.0.0.1:4300/`（`PORT=4300 node tools/dev-server.mjs`，挂载 `/ft-common` `/ft-engine` `/shared-assets`）+ 自启普通静态 `4301`（仅备用，本轮全部路径用 4300 mounted）；Chromium headless（`--use-angle=d3d11 --enable-gpu --ignore-gpu-blocklist --autoplay-policy=no-user-gesture-required --mute-audio`）；双分辨率 **1280×800** / **1920×1080**；手柄用 `navigator.getGamepads` 假设备（Web Gamepad 标准 16 键/2 轴，`MultiPlayerInputRouter` 与 `menu.update` 真实读取）；音频以 `audioSynth.unlock()` 解锁 AudioContext（autoplay-policy=no-user-gesture-required，已注明）
- 方法：`qa-4p-audit.mjs`（真实键盘/手柄菜单旅程 + 2P/3P/4P 真实菜单启动 + 4P 四源输入 + 互轰 + 1920 + 暂停/冲线/结算/重开 + 4P 16/32 车稳态 + 网络/错误/哈希）；`qa-4p-focus.mjs`（重开循环资源曲线、4P+32 车 60s+ 曲线、升级按键）；`qa-4p-pad.mjs`（手柄菜单旅程逐步）；`_upgrade/geom/results` 小探针；`qa-4p-record.mjs` 实录 MP4。全部实测数据见 `tmp/qa-4p-audit/*.json`。

---

## 0. 结论速览

| 维度 | 实测结果 | 判定 |
|---|---|---|
| 选人/选车/模式进入（键盘 + 手柄） | 真实键盘 Enter→选人页；11 项（难度/模式/车数/圈数/赛道/玩家/**P1–P4 战车** 4 行/开始比赛）；玩家→4人·分屏；改 P1 战车只动 vehicles[0]；有 2P 键位说明 ctl-note；无溢出/截断（1280 & 1920）；手柄 A→选人、十字键导航、改玩家 1→2、A 开赛全通 | 通过（键位图例冲突 → P2-1/2） |
| 2P 实跑 | 真实菜单启动；2 格 **左右竖屏 639×800（aspect 0.799，fovScale 1.15）**；相机 aspect 匹配、drawCalls>0；8/8 车可见；键盘 W/↑ 分控 + Space/Enter 各自开火；FT split 2cam **236/236 零误裁**；FPS 56.1–56.7 | 通过（竖向布局 P2-3；**顶部模式条遮 P2 身份栏 → P1-1**） |
| 3P 实跑 | 真实菜单启动；2×2 含信息格（小地图已绘制 mapData 11337、排名 8 行、P1–P3 黄色标签）；3 格 HUD；8/8 车可见；手柄 1 支→P3；FT split 3cam **236/236 零误裁**；FPS 56.6 | 通过 |
| 4P 实跑 1280×800 | 真实菜单启动；2×2 四格 639×399（aspect 1.602），相机 aspect 匹配、每格 drawCalls 288–301、tris≈49.5 万；4/4 本地车+驾驶员可见；8/8 车可见；FT split 4cam **236/236 零误裁**、原件隐藏 7/7、DC 19；新精模 23+Synty 5 池固定 | 通过 |
| 4P 实跑 1920×1080 | 布局自适应 959×539（aspect 1.779），相机 aspect 同步、drawCalls 166–207；四格无出格/无字形碰撞 | 通过 |
| 4P 四源真控 | 键盘 W/↑ + 2 假手柄 A → 4/4 input=1、speed 24/35/32/30，无串键；P1 Q 升级装甲 1→2（废料 9999→9819）、P3 十字键↑ 装甲 1→2（pad）真实生效 | 通过 |
| 4P 互轰 + FX + 音频 | P1 Space(flamethrower)/P2 Enter(cannon)/P3 pad LB(cruise_missile)/P4 pad LB(machinegun) 4/4 消耗并触发；Synty spawns rock 20→48、shock 6→9、smoke 13→25、spark 47→94、flame 2；triggers weapon:fire 5 / item:explode 3 / kart:hit 4 / wave5:destructible 3 / wave4:crate 1；ctx running、bank loaded 35 / catalog 44 / failed []、BGM bgm_boss_01、RMS 0.073–0.082；**M 静音：muted/master 0/bankMuted/RMS 0 → 再按恢复 master 0.62 / RMS 0.1958**；全页 **rawAudioExtRequests = 0** | 通过 |
| FT-Instance 分屏裁剪（4 格视角） | 2P/3P/4P/4P+16/4P+32：`mode=ft-instance splitMode=true cameraCount=n 236/236 全 active culled 0 lodSum 236 pools 7 hidden true`；新精模 23、Synty 5 池、skid 1536 固定；实拍无边缘漏画/误裁剪/原件双绘 | 通过 |
| 4P HUD（1280 & 1920） | 每格：sp-top（P#+名字 12.4px）/sp-meta（名次 32px+圈 10.8px）/sp-speed（38.4px+公里/时）/sp-drift/sp-combat（废料/装甲/武装 12px+装甲条+提示）/sp-item（无道具时隐藏）；1920 为 16/40/51.8/14px；FPS 药丸全局单枚 179×15 底部居中、**面板 overlap 0 px²**（1280 & 1920）；2× 裁切目检字形无碰撞、无截断 | 通过（盒模型重叠 P2-7；药丸/中央条 P2-8；**2P 遮挡 P1-1**） |
| 暂停 | Escape → paused / menu=pause / 面板 3 按钮（继续比赛/重新开始/返回主菜单）；**raceTime 冻结 Δ0**；Escape 恢复 racing 并继续计时；手柄 START 开暂停 ✓ | 通过（帮助仅单人键位 P2-2；START 不能恢复 P2-9） |
| 冲线 / 结算 | P1→P2→P3 依次完赛后仍 racing（未提前结束）；P4（最后本地）完赛 → finished；3.8s endTimer → race:end → `.res-panel`（标题“冠军”、8 行、4 名本地全列且 4 个“你”标记、AI 显示 `~` 预估、再战一场/返回主菜单）；分屏 HUD 隐藏；1920 结算无截断 | 通过（无 P 槽位徽章/标题按 P1 → P2-4；横幅竞态残留 → P2-5；行动画 ~1s → P2-11） |
| 再来一局 / 重开 | 真实点击“再战一场” → 4P/8 车/1 圈、raceTime 0.5、无 finished/无道具残留、结算隐藏、4 格 HUD 重建、FT 4cam 236/236、8/8 车；暂停菜单“重新开始”同样重建 | **P1-2：每次重开 geometries +9 / textures +2（4 连 277→286→295→304 / 77→79→81→83；场景 unique 207/191 恒定）→ GPU 资源未释放线性增长** |
| 4P+16 车 30s 稳态 | geometries **366→366 Δ0**、textures 94→94、FT 4cam 236/236、16/16 车、每格 DC 260–310、rem 23、Synty 5 池、skid 1536 | 通过 |
| 4P+32 车 60s 稳态 | FT 4cam 236/236、32/32 可见、晚窗并集 32/32、textures 68 稳定、Synty 5 池、skid 1536；**geometries 257→273（+16，41s 后平台化）未达 Δ0/0；FPS 显著下降：rAF 中位 38.69（30.82/38.69/41.46），meter 40.4–53.4（审计末段 27.03，实录 23.5）** | **P1-3** |
| 网络 / 错误 / 合规 | 全部页面 **0 console error / 0 page error / 0 failed / 0 HTTP≥400**；rawAudioExtRequests=0；无越权/盘符/晚建词；QA 前后 16 个业务文件 sha256 不变；未改业务代码 | 通过 |
| **4P 本地切屏就绪度** | **76 / 100**（详见 §7） | — |

---

## 1. 选人/选车/模式进入（真实键盘 + 手柄）

- **真实键盘旅程**（`01_select_1280.png` / `01b_select_1920.png`）：Title `Enter` → 选人页；`→` 进入选项区；`↓` 到 玩家；`→` 切到 **4人 · 分屏**；`↓` 到 开始比赛；`Enter` 开局（2P/3P/4P 各以真实菜单启动一次，intro 卡片显示“废土战神杯 · 100cc · 3 圈 · N人分屏”）。
- **选项/标签**：难度=100cc · 老兵 / 模式=废土战神杯 / 车数=8 车 / 圈数=3 圈 / 赛道=1. 残阳峡谷·南段 / 玩家=4人 · 分屏 / **P1 战车=VEH-01 铁骡 / P2 战车=VEH-04 铁棘 / P3 战车=VEH-07 侦察 / P4 战车=VEH-10 试作犬** / 开始比赛（11 项）；无溢出/截断（1280 & 1920；`clip=[]`）。
- **P1–P4 战车独立**：改 P1 战车（→）→ `vehicles [0,1,2,3]→[1,1,2,3]`，仅 P1 变（P2–P4 不动）✓。
- **角色身份**：选人页只有一个角色卡选择（机械师=P1），P2/P3/P4 在开局时自动顺延（驯犬者/新兵/铁壁重装）→ **选人页未提示 P2–P4 将得到的角色**（P2-4）；4 名本地玩家在比赛中名字/车辆各不相同、可辨（P1 机械师/VEH-01、P2 驯犬者/VEH-04、P3 新兵/VEH-07、P4 铁壁重装/VEH-10）。
- **键位提示（重要观察）**：选人页底部**同时显示两套互相矛盾的图例**：
  - 通用 `CONTROLS_HTML`：`↑ W 加速 · ↓ S 刹车/倒车 · ←→ A D 转向 · 空格 跳跃/漂移 · E X 左Shift 开火 · C 后视 · ESC P 暂停 · M 静音`
  - 分屏 `ctl-note`：`2P 分屏 · P1：WASD + 左Shift 漂移 + 空格/E 开火 · P2：方向键 + 右Shift 漂移 + Enter/Ctrl 开火 · 3P/4P：手柄 · 升级：P1 Q/R · P2 ,/. · 手柄十字键上/下`
  - 即 2P+ 下“空格=漂移/左Shift=开火”与“空格/E=开火/左Shift=漂移”**同屏冲突**；单人图例未隐藏或改写 → **P2-1**。
- **手柄映射（实测）**：`A` 标题→选人；十字键 RIGHT 入选项区、DOWN 到 玩家、RIGHT 1→2、DOWN 到 开始比赛、`A` 开赛（真实 2P）；**2P 1 支手柄 → P1**（P1 加速 speed 22，P2 需键盘/手柄）；**3P 1 支手柄 → P3**；**4P 2 支手柄 → P3=pad0、P4=pad1**（键盘 P1/P2 始终可用）；手柄 LB 用道具、START 暂停、十字键上/下升级（P3 pad↑ 实测装甲 1→2）。手柄布局与代码注释一致（不足时先给无键盘的 P3/P4，再给 P1/P2）→ 说明：ctl-note 未写“2P 1 手柄→P1”（P2-9）。
- **名称小不一致**：预览面板显示 `VEH-01 国道铁骡`，选项显示 `P1 战车=VEH-01 铁骡`（P2-12）。

## 2. 切屏相机与画面可读性

- **2P**（`02_2p_race_1280.png`）：**左右竖屏两格 639×800（aspect 0.799，fovScale 1.15）**；相机 aspect 与格一致、各格 drawCalls>0；两车+驾驶员清晰；**顶部居中模式/时间条（`.sp-mode` 271×39 @ x505..775, y16..55）压住 P2 格左上 P2 身份栏（`.sp-top` x667..774, y33..69），几何交叠 2354 px²** → 实拍可见 P2 名字徽章被遮（仅名次/圈数 sp-meta 可见）→ **P1-1**。与 4P 横格 1.602 的布局/视野差异大 → P2-3。
- **3P**（`03_3p_race_1280.png`）：2×2 布局 + 右下**信息格**（`实时地图 · 排名`：小地图已实际绘制 mapData 11337 非空像素、8 行排名含 P1/P2/P3 黄色标签、其余 5 名 AI）；3 个玩家格相机 aspect 匹配、drawCalls>0；8/8 车可见。
- **4P 1280×800**（`04_4p_race_1280.png` + 四格 2× 裁切 `04b_4p_cell_P1..P4_1280_2x.png`）：2×2 四格 639×399（aspect 1.602），相机 aspect 匹配（fovScale 1.602）、每格 drawCalls **288–301**、tris≈49.5 万；四格均能看到本车+对手车+驾驶员（LOD1），无车顶/UI 挡视野；4 名本地车（机械师/驯犬者/新兵/铁壁重装）与对应车辆可辨。
- **4P 1920×1080**（`05_4p_race_1920.png`）：四格 959×539（aspect 1.779），相机 aspect 同步、每格 drawCalls 166–207；画面清晰、四格独立视角正确；HUD 文字放大（16/40/51.8px），无截断/无出格。
- **FT-Instance 分屏裁剪（无漏画/无误裁）**：2P/3P/4P 与 4P+16/4P+32 全程 `ftInstance.describe()`：`mode=ft-instance active splitMode=true cameraCount=n totalInstances=236 visibleInstances=236 culledRatio=0 pools=7 hiddenOriginals=true lodSum=236`；原件 7/7 隐藏无双绘；新精模 23 实例（6 InstancedMesh）+ Synty 5 池 + skid 1536 固定；四格画面实拍逐格检查无边缘闪缺、无路面/地标被误裁；每格 `render.drawCalls > 0`。**分屏下 236/236 全部 active（关闭视锥裁剪）→ 0 误裁零风险**；`?shared=off`/普通静态 fallback 由 Wave 7 已证（本轮无回归）。

## 3. 4P HUD 零遮挡与信息可读性（1280×800 & 1920×1080）

- **每格 9 宫格内容实测**（1280 / 1920 字号）：`sp-top` P#+名字 12.4/16；`sp-meta` 名次 32/40 + 圈 10.8/14；`sp-item`（道具图+数量+名 11.2–11.6/14–15，无道具 display:none）；`sp-speed` 值 38.4/51.84 + “公里/时”；`sp-drift` 进度条（宽 16）；`sp-combat` “废料 N · 装甲 Lv · 武装 Lv” 12/14 + 装甲条 + **升级提示 `Q/1 装甲就绪`/`R/2 武装就绪`**（12/14）；FPS 药丸（全局 `#ft-fps-hud`）179×15 底部居中；`.sp-mode` 中央条（全局，9.2px@1280）；`.sp-banner` 横幅（全局，出发 80px/击杀 30px 级）。
- **盒模型重叠（P2-7，非字形碰撞）**：1280 每格 `sp-top×sp-meta` 531–677 px²（约 5px 竖向盒交叠，文字实际 y 31–47 vs 60–93 不相交）、`sp-speed×sp-combat` 691 px²（combat 盒含空 prompt 行 padding 与 speed 盒顶约 13px 交叠；目检 2× 裁切：速度数字在 combat 盒下方 8px，**无字形碰撞**）；1920 每格仅 `sp-speed×sp-combat` 1097 px²（同因）。`sp-place/sp-speed/sp-speed-val/sp-armor` 的 scrollHeight>clientHeight 为 `line-height:1` 度量假阳性，目检完整无裁切。四格无元素出格（`outsideCell=[]`）。
- **FPS 药丸**：全局单枚（不是每格一枚）、底部居中 179×15、`pointer-events:none`；与全部 HUD 面板 **overlap 0 px²**（1P/2P/3P/4P/1280/1920 全部 0）；与 `.split-hud` 竖向分隔线 x=W/2 交叠 **30 px²**（vLine 2px×15，Wave 7 已知 P2）；可读性：1280 下字号约 9px 偏小但可辨（MP4/截图可见 `FPS 56.5 · 17.7ms (16.9–18.6)`），1920 清晰。
- **2P 遮挡（P1-1）**：`.sp-mode` 顶部居中（x505..775,y16..55）压住 P2 格 `.sp-top`（x667..774,y33..69）**2354 px²** → 实拍 P2 徽章/名字被遮；3P/4P 时 `.sp-mode` 在中央（x533..747,y385..416），与各格 HUD 无交叠（`modeVsCells hits={}`），但 9.2px 字小、骑在分隔线上；3P 截图中其下半被底排格框轻微遮压（观感 P2-8）。
- **信息对齐**：4P 中 P1–P4 身份（P# 徽章+名字+名次+圈+速度+装甲+废弃料）清晰；击杀/废料横幅是**全局单条居中**（如 `+15 废料 · 极限擦车`、`+10 废料 · 撞碎乱石`、`出发`、`4名 · P4`），**无 P1–P4 归属**并横跨上排两格中线 → 无法判断是哪位玩家得分 → P2-5（4P 关键体验缺口）。
- **升级提示**：`sp-prompt` 恒显示 `Q/1 装甲就绪` / `R/2 武装就绪`（实拍 4P 四格均为 Q/1，含 P3/P4）；实际 P3/P4 用十字键上/下（pad 实测有效），P1 Q/R、P1/P2 1/2（或 ,/.）键盘有效（P1 Q 实测装甲 1→2、P3 pad↑ 实测 1→2）→ 提示文案对 P3/P4 不准确 → P2-6。

## 4. 4P 真互动与极限压测

- **四源真控**：`KeyW`+`ArrowUp`+pad0 `A`+pad1 `A` → 4/4 本地车 `input.throttle=1`、speed 24/35/32/30（无串键）；2P 键盘分控（W 只驱动 P1、↑ 只驱动 P2；Space 用 P1 道具、Enter 用 P2 道具）✓。
- **互轰（真实输入触发）**：`Space`(P1 flamethrower) / `Enter`(P2 cannon) / pad LB(P3 cruise_missile) / pad LB(P4 machinegun) → 4/4 道具消耗、实体出现（`cruise_missile:新兵` 等）；实拍 `04c_4p_combat_1280.png` 可见 P1 火锥+“烈焰喷射”道具图标、P2 红车导弹、P3 大爆炸（冲击环/碎岩/烟团）、P4 加速火焰，四格同时战斗无卡死；Synty spawns：flame 2 / rock 20→48 / shock 6→9 / smoke 13→25 / spark 47→94；triggers：weapon:fire 5、item:explode 3、kart:hit 4、kart:bump 10、kart:boost 3、wave5:destructible 3、wave4:crate 1；FPS 56.4–56.6。
- **音频**：ctx running、`ftAud` bank loaded 35/catalog 44/failed []、BGM 进入 boss（laps=1 末圈）`bgm_boss_01`、RMS 0.073–0.082；`m` 静音：muted=true、master 0、bankMuted、RMS 0；再按：master 0.62、RMS 0.1958；**全部页面 rawAudioExtRequests=0**（0 mp3/wav/ogg/m4a/flac/aac）、无外链、无 `<audio>`/`new Audio`（Wave 7 审计延续）。
- **4P+16 车 30s**：几何 **366→366 Δ0**、textures 94→94、FT 236/236、16/16 可见、每格 DC 260–310、rem 23、Synty 5 池 24/40/16/40/48、skid 1536；FPS 正常量级（未见下降告警）。
- **4P+32 车 60s（20+20+20 观测 + 60s 曲线 `09/10` 实拍）**：FT 236/236、32/32 可见（晚窗 8 帧并集 32/32）、textures 68 稳定、Synty 5 池固定、skid 1536、rem 23；**但**：
  - **FPS**：rAF 3×2.4s **30.82 / 38.69 / 41.46（中位 38.69）**；FPS meter 40.4–53.4；审计末段采样 27.03；实录（screenshot 采集叠加）23.5；**远低于 1P 32 车 ~56 与 4P+8 的 56.7**（4 格各 ~52–54 万三角形、单格 DC 至 626–684、合计 ~210 万三角形/帧）。
  - **几何**：5.2s 257 → 11–17s 257 → 29s 269 → 35s 271 → **41s 273 → 47/53/59s 273（平台化）**；`renderer.info.memory.geometries` 60s 内 **+16 未达 Δ0/0**（unique geometry 207–223 波动，meshes 4314–4355 波动；textures 68 恒定）→ 判定为有界懒上传+每帧变化，但未达 1P 基线 Δ0/0 → **P1-3**。

## 5. 暂停 / 冲线排名结算 / 再来一局

- **暂停**（`06_4p_pause_1280.png`）：Escape → `state=paused`、`menu.screen=pause`、面板“暂停 / 继续比赛 / 重新开始 / 返回主菜单”可见；**raceTime 冻结**（11.2719→11.2719 Δ0）；Escape 恢复 racing（11.7186 继续计时）。手柄 START → paused ✓；**再按 START 不恢复**（仍 paused；须 A 选“继续比赛”或键盘 ESC）→ P2-9；暂停面板帮助文本为单人 `CONTROLS_HTML`（空格 跳跃/漂移 / E X 左Shift 开火），无分屏键位提示 → **P2-2**。
- **冲线**：P1 完赛 → state 仍 racing（P1 交由 AI 巡航）；P2、P3 完赛仍 racing；P4（最后本地）完赛 → finished；3.8s endTimer → `race:end` → 分屏 HUD 隐藏 → `.res-panel` 出现（`07_4p_results_1280.png` / `07b_4p_results_1920.png`，1920 clip=[] 无截断）。
- **结算内容**：标题“冠军”（按 `results.find(isPlayer)` 即首个本地=P1 名次计算）；副标题“1 圈死亡飞车 · 最终排名”；8 行（4 本地：机械师/驯犬者/新兵/铁壁重装，**每行带“你”徽章与橙色高亮**；4 AI 带 `~` 预估时间）；按钮“再战一场 / 返回主菜单”；行入场动画 0.25s+i×0.07s（约 1s 才满行；0.5s 截图只到 5 行，1.8s 后 8 行全显 → P2-11 提示项）。
  - 不足：4 名本地全标“你”但**无 P1–P4 槽位标识**，标题“冠军”仅反映 P1（若 P2 夺冠面板仍写“冠军”且不标是谁）；无各本地玩家自己的名次摘要 → **P2-4**。
  - **横幅竞态残留**：结果面板出现瞬间仍可能闪现/残留 `.sp-banner`（实测重拍图 `07_4p_results_1280.png` 中央见 `+20 废料 · 碾碎残骸` 叠在结果表上；另一轮探针 200ms 内已 opacity 0 → 属 race:end 后事件触发的竞态）→ **P2-5**。
- **再来一局 / 重新开始（零状态残留）**：
  - 点击“再战一场” → 新局 4P/8 车/1 圈、raceTime 0.5、finished 全 false、items 全 null、结算面板隐藏、4 格 HUD 重建、FT split 4cam 236/236、8/8 车可见、FPS 56.7 ✓（逻辑状态无残留）。
  - 点击暂停“重新开始” → 同样 4P/4 格/FT 236/236 ✓。
  - **资源增长（P1-2）**：4P 8 车连续 4 次“暂停→重新开始”，每局 racing 后 3.2s 采样：`geometries 277 → 286 → 295 → 304（+9/次）`、`textures 77 → 79 → 81 → 83（+2/次）`；同时场景 `uniqueG=207、uniqueM=191` 恒定、FT 236/236、4 格、FPS 56.5–56.8 → **旧世界的 GPU 几何/贴图未被释放（线性泄漏）**；结算页点“再战一场”同样 `337→346 / 75→77`。结论：**“零内存增长”未达成**（见 `focus-report.json` restartCycle）。
  - 重开后 `audioSynth.ftaud` 为 null（新世界 synth 待下一次键盘/点击手势解锁；真人有输入即恢复；自动流程无手势则 bank 未建）→ 记录 P2-10。

## 6. 网络 / 错误 / 合规

- 全部页面（选人/2P/3P/4P/1920/互轰/暂停/结算/重开/4P+16/4P+32/手柄页）：**0 console error / 0 page error / 0 failed request / 0 HTTP≥400**；`rawAudioExtRequests=0`。
- 资源请求：`/ft-common/ft-instance/*` 3 模块 + `/ft-engine/profiler/OneSecondFpsMeter.js` + `/shared-assets/fx/synty-particle-fx/*` 7 文件 + 既有基线（vehicles/weapons/UI/houdini-* /commercial-audio），无新增副本；零拷贝红线延续 Wave 7 结论（本轮只读，未扫描到新增商业二进制/FT 源码副本）。
- 合规：HEAD `99314f7` 工作树 0 改动；QA 前后 16 个业务文件 sha256 全部一致（changed 0）；零业务代码修改、零自行 Git、隔离 Chromium 未触人类 Chrome；自启 4300/4301 已关闭（见收尾）。

## 7. 问题分级清单（P0 / P1 / P2）与可复现证据

### P0（阻断）：无

### P1（需本轮/下波优先修）

1. **P1-1｜2P 顶部模式/时间条遮挡 P2 身份栏（可视 HUD 叠压 2354 px²）**
   - 证据：`hud-geom-report.json` → `p2.modeVsCells[{slot:1, hits:{sp-top:2354}}]`；`.sp-mode` rect x505..775/y16..55（271×39）；P2 格 `.sp-top` x667..774/y33..69；实拍 `02_2p_race_1280.png` 顶部中央条盖住右格 P2 徽章与名字上半（名次/圈数 sp-meta 未受影响）。3P/4P 无此遮挡（`hits={}`）。
   - 复现：任意 2P 对局（键盘/手柄/`startRace({players:2})`）→ 顶部中央模式条压住右上格 P2 头标。建议：2P 时 `.sp-mode` 移至底部居中或右上角，并给 2P/3P/4P 加“全局条 vs 格 HUD 零交叠”门禁。
2. **P1-2｜“再战一场/重新开始”每次重开 GPU 资源线性增长 +9 geometries / +2 textures**
   - 证据：`focus-report.json` → `restartCycle`：`[0] g277/t77 → [1] 286/79 → [2] 295/81 → [3] 304/83`（uniqueG 207、uniqueM 191 恒定，FPS 56.5–56.8、cells 4、ftV 236）；`audit-report.json` → `restarted` g337/t75 vs `preRestart` g328/t73，`restarted2` g346/t77。4 次重开累计 +27 几何/+6 贴图，呈线性 → 旧 world 的 GPU 资源未 dispose（`disposeWorld` 漏项或 world 级缓存/材质未清）。
   - 复现：4P 对局 → Escape → 点“重新开始”（或结算页“再战一场”）重复 4 次，每次进入 racing 3.2s 后读 `window.__game.renderer.info.memory`。建议：逐项核对 world 内 geometry/material/texture dispose 并加 restart Δ0/0 门禁。
3. **P1-3｜4P+32 车极限混战：帧率 27–46（rAF 中位 38.69）且 60s 几何 +16 未达 Δ0/0**
   - 证据：`focus-report.json` → `fourP32Curve`：`t 5.2s g257 → 29s 269 → 35s 271 → 41s 273 → 59.4s 273`（textures 68 恒定；uniqueG 207–223；meshes 4314–4355；FT 236/236、32/32）；`fpsRaf {samples:[30.82,38.69,41.46], median:38.69}`；FPS meter 40.4–53.4；`audit-report.json` → `fps4_32 27.03`、4P+32 单格 dc 393–684 / tris 52–54 万；对比 1P 32 车 311→311→311 Δ0/0 与 56 FPS（Wave 7 工具）。4P+16 达标（366→366）。
   - 复现：`startRace({players:4, racers:32})` autopilot 60s 采样；或菜单 玩家=4人+车数 32 开局。建议：4P 下 32 车减特效/阴影、按格 LOD 再降级、Synty/粒子节流、把单格 dc 从 260–684 降下来；目标 4P+32 ≥50fps & 60s 几何 Δ0/0。

### P2（明确列出，供排期）

1. **P2-1 选人页键位图例自相矛盾**：通用图例（空格 跳跃/漂移；E X 左Shift 开火）与 ctl-note（P1 空格/E 开火、左Shift 漂移）同屏并存；2P+ 应隐藏/改写单人图例。
2. **P2-2 暂停面板仅显示单人键位帮助**（无 P1/P2/手柄/升级 Q/R 说明）→ 4P 暂停时误导（`06_4p_pause_1280.png`）。
3. **P2-3 2P 布局为左右竖屏两格（639×800，aspect 0.799，fovScale 1.15）**，与 4P 横格 1.602 不一致，2P 横向视野偏窄；建议上下两格或统一宽格。
4. **P2-4 4P 身份与结算**：选人页只选一个角色（P2–P4 自动顺延，未提示）；结算 4 行都标“你”但无 P1–P4 槽位徽章、标题“冠军”只按 P1 名次；无各本地玩家名次摘要。
5. **P2-5 全局事件横幅（`.sp-banner`）无 P1–P4 归属**（`+15 废料 · 极限擦车` 等跨两格中线，无法知道是谁）；且 race:end 后事件仍在派发 → 结算面板出现瞬间可能闪现残留横幅（07 实拍）；建议带 `P#` 标签/分格显示并在 race:end 清空。
6. **P2-6 升级提示文案对 P3/P4 不准确**：`sp-prompt` 在四格均显示 `Q/1 装甲就绪`/`R/2 武装就绪`，P3/P4 实际按十字键上/下（P1 Q 与 P3 pad↑ 实测有效）。
7. **P2-7 分屏 HUD 盒模型交叠（非字形碰撞）**：`sp-top×sp-meta` 531–677 px²、`sp-speed×sp-combat` 691/1097 px²（含空 prompt 行 padding）；2× 裁切目检文字无碰撞/无截断（`sp-place/sp-speed` 的 scrollH>clientH 为 line-height:1 度量假阳性）；建议整理盒模型/去空 prompt 行防换字库溢出。
8. **P2-8 中央 `.sp-mode` 字小（9.2px@1280）骑分隔线**；3P 截图下半被底排格框轻微遮压；FPS 药丸全局单枚（非每格）179×15 与竖分隔线 30 px² 交叠（Wave 7 已知）。
9. **P2-9 手柄暂停后 START 不能恢复**（START 只开暂停；须 A 选“继续比赛”或键盘 ESC）；ctl-note 未写“2P 1 手柄→P1”映射表（实际：2P 1 pad→P1、3P 1 pad→P3、4P 2 pad→P3/P4）。
10. **P2-10 重开/自动流程后 `audioSynth.ftaud` 为 null**（新世界 synth 待下一次手势解锁；真人有输入即恢复）。
11. **P2-11 结算行入场动画**（0.25s+i×0.07s，约 1s 满行）：0.5s 截图只见 5 行（非缺陷，录屏/截图与瞬时观感提示）。
12. **P2-12 命名小不一致**：预览面板 `VEH-01 国道铁骡` vs 选项 `VEH-01 铁骡`。
13. **承前**：Wave 7 已知 P2（药丸 vs 分隔线 30px²、Synty 调优、G1/G4 帧抖动等）与 Wave 6 遗留 P2 不重复展开。

## 8. 4P 本地切屏就绪度评分：**76 / 100**

- 计分：基础 100 −（P1-1 遮挡 −6）−（P1-2 重开资源泄漏 −7）−（P1-3 4P+32 帧率/稳态 −6）−（P2 汇总 −5：图例/提示/横幅/结算/布局/手柄文案等） = **76**。
- 强者：2P/3P/4P 真实键盘+手柄菜单旅程完整；4P 四源输入无串键、互轰/3D FX/官方贴图音频全真触发；FT-Instance 在 2P–4P 及 4P+16/32 均 236/236 零误裁；相机 aspect 逐格对齐；4P 1280/1920 HUD 信息齐全（0 面板重叠、无截断）；冲线→结算→再战/暂停重开逻辑状态干净；网络/错误 0。
- 短板：2P 顶部遮挡（P1-1）；重开 GPU 资源线性泄漏（P1-2）；4P+32 极限性能 ~39fps & 60s 几何 +16（P1-3）；分屏图例/横幅/结算/身份等 P2 体验项较多；P3/P4 无键盘（必须 2 手柄，已文档化）。
- **联机准备度旁注**：本作当前为纯本地分屏；输入路由（MultiPlayerInputRouter）与每本地玩家隔离（道具/升级/名次/结算）结构清晰，是后续联机的良好基础；但无会话/同步/网络层代码，本审计不构成联机评估；建议先把 3 个 P1 与 P2-4/5 处理后再评估联机。

## 9. 建议下波 Dev 优先修的 Top 5 清单

1. **修 2P `.sp-mode` 遮挡 P2 身份栏（P1-1）**：2P 模式条改底部/右上避让；加“全局条 vs 格 HUD 零交叠”自动化门禁。
2. **修重开资源泄漏（P1-2）**：`disposeWorld` 补全 GPU geometry/material/texture 释放；加“连续重开 ×4 → geometries/textures Δ0/0 & sceneUnique 稳定”回归门禁；顺带确保重开后音频手势解锁/自动解锁。
3. **4P+32 性能与稳态（P1-3）**：4P 32 车 LOD/特效/粒子/阴影分层与节流，目标 ≥50fps、60s 几何 Δ0/0、单格 DC 显著下降；并保留 1P 32 车 56fps 不回退。
4. **分屏提示与横幅一致化（P2-1/2/5/6/9）**：2P+ 选人/暂停图例切换为分屏键位（含 P1/P2/手柄/升级）；`sp-prompt` 按槽位显示键位（P1 Q/1、P2 ,/.、P3/P4 十字键上/下）；`sp-banner` 带 `P#` 归属、race:end 清空；手柄 START 在暂停菜单恢复。
5. **4P 身份/结算/2P 布局体验（P2-3/4/7/8/11）**：结算行加 P1–P4 徽章与“各玩家名次”头；选人页提示 P2–P4 角色；2P 改上下两格或统一宽格；整理 HUD 盒模型；中央条字号/避让；结算行动画加速。

## 10. 评价（SWOT）

- **S**：真实键盘+手柄完整走通选人→2P/3P/4P→比赛→互轰→暂停→冲线→结算→再战/重开；4P 四源输入无串键、四格视角/驾驶员清晰；FT-Instance 分屏 236/236 全 active 零误裁（含 4P+32）；Synty 3D FX + .ftaud 音频在 4P 互轰中真触发、rawAudioExtRequests=0、M 静音同步；HUD 面板 0 重叠、无截断、1920 自适应；结算 8 行/4 本地全列且 1920 无截断；全程 0 错误 0 4xx；零业务修改零自行 Git。
- **W**：2P 顶部模式条遮 P2 身份栏 2354px²（P1-1）；重开每局 geometries +9 / textures +2 线性泄漏（P1-2）；4P+32 帧率 27–46（rAF 中位 38.69）且 60s 几何 +16（P1-3）；分屏键位图例冲突/暂停仅单人帮助/横幅无归属/结算无 P 槽位/升级提示对 P3/P4 错位/2P 竖屏布局/盒模型重叠等 P2 若干；P3/P4 必须手柄。
- **O**：修完 3 个 P1 即可把本地 4P 就绪度拉到 85+；随后做 P2-4/5/6 提升 4P 公平感与可读性；可把“2P/3P/4P 真实旅程 + 四源输入 + 重开资源曲线 + 4P+32 稳态”固化为回归脚本（本轮 `qa-4p-audit.mjs`/`qa-4p-focus.mjs` 可复用）；输入路由/每本地玩家隔离结构利于后续联机改造。
- **T**：多本地玩家放大 GPU 负载与状态数量：4P+32 是性能悬崖；world 级资源释放易漏导致重开泄漏；分屏 HUD 存在多处全局元素（sp-mode/sp-banner/药丸）与格 HUD 的空间冲突风险；键位/手柄映射文档与 UI 提示容易漂移；后续联机需另行设计网络层与会话，不能直接以本地分屏代替。

## 11. 产物与证据（`tmp/qa-4p-audit/`）

- **截图（≥6 高清 PNG，全部目检）**：`00_title_1280.png`、`01_select_1280.png`（选人页 4人·分屏+双图例）、`01b_select_1920.png`、`02_2p_race_1280.png`（2P 竖屏+**P1-1 遮挡**）、`03_3p_race_1280.png`（3P+信息格）、`04_4p_race_1280.png`、`04b_4p_cell_P1..P4_1280.png` + `_2x.png`（四格 2× 可读性裁切）、`04c_4p_combat_1280.png`（四格互轰 3D FX）、`05_4p_race_1920.png`、`06_4p_pause_1280.png`（暂停+单人帮助）、`07_4p_results_1280.png` / `07b_4p_results_1920.png`（结算 8 行；07 重拍图含横幅竞态残留 `+20 废料 · 碾碎残骸`）、`08_4p_restart_1280.png`、`09_4p_16car_1280.png`、`10_4p_32car_1280.png`。
- **MP4**：`01_qa_feitucart_4p_splitscreen_audit.mp4` — H.264 High / yuv420p / 1280×720 / **12fps** / **11.333333s / 136 帧 / 2,154,112 B（≤12MB）/ 无音轨** / 0 errors / 28 抽帧（`audit_frame_*.png`）；画面：标题 → 选人 4人·分屏 → 2P 实跑（竖屏）→ 3P 实跑（信息格）→ 4P 1280（四源真控）→ 4P 互轰 FX → 4P 1920 → 暂停 → 结算 → 再战一局 → 4P+32 车。采集说明：screenshot 采集环（8.45fps 源、96 帧/11.37s）→ ffmpeg `fps=12` 转码（136 帧），页面真实 FPS 56.1–56.6（marks 实测）。
- **数据**：`audit-report.json`（19 gates / 12 PASS、22 产物、全量 probes）、`focus-report.json`（restartCycle / fourP32Curve / upgrade）、`pad-report.json`、`upgrade-report.json`、`hud-geom-report.json`、`results-report.json`、`record-report.json`；脚本 `qa-4p-audit.mjs`、`qa-4p-focus.mjs`、`qa-4p-pad.mjs`、`qa-4p-record.mjs`；日志 `run.log`、`focus-run.log`、`record-run.log`。
- 说明：`audit-report.json` 中 3P/HUD/重开/4P+32 的 gates 标 FAIL 是因为初版脚本把“盒模型交叠/严格 Δ0/union”设为门禁（3P/HUD 为盒交叠假阳性，重开/4P+32 为真实缺陷），结论以本报告 §7 判级为准；`qa-4p-focus.mjs` 的 pad 段因脚本假设 2P 单手柄→P2 而中断（实际→P1），已由 `qa-4p-pad.mjs` 重测。

---
- 回执：`R-CART-20261222-005-QA` → `inbox-PM_Ops_FeiTuCart.md`（PENDING）
- QA 工单：`SimpleFileBrain/Human_AI_Sync_Info/agents/QA_FeiTuCart/QA_FeiTuCart_2026-12-22_决策116_四人切屏多人体验专项深度体检.md`（→ `[DONE]`）
