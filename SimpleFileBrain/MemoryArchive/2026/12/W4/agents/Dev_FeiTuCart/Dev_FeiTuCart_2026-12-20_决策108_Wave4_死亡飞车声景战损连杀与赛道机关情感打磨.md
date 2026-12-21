# 工单：T-CART-20261220-001

- **agent**: `Dev_FeiTuCart`
- **标题**: `[P0·决策#108 Wave 4·死亡飞车情感发生器大打磨] 纯WebAudio引擎轰鸣与6重武专属声景 + 残血冒烟/连杀播报/以战养速氮气 + 漂移胎印速度线 + 赛道喷火陷阱与可撞碎废料路障`
- **priority**: P0
- **write_domain**: `code`
- **created**: 2026-12-20 15:12

## 内容

《废土狂飙 · 死亡飞车》Wave 3.1（`1a0ad70`）已经凭 6 款商业 3D 重武精模 + 34m Houdini 峡谷钢拱门/断桥/108 块刀削崖岩彻底摆脱马里奥风！今天按人类主理人提出的 **「游戏 = 情感发生器（性能 · 操作 · 画面 · 系统玩法）」** 四维标尺，启动 **Wave 4 终极爽感与肾上腺素打磨**，让明天人类一脚油门下去就感受到 **“轰鸣引擎、贴地狂飙、轰爆对手反超”** 的顶级死亡飞车快感！

**硬红线**：稳守 Wave 3.1 全部 3D 战车/6 重武 GLB/Houdini 拱门断桥崖岩/全中文金属 HUD/4P 分屏零退化；`main.js <= 850L`、新增模块 `<= 400L`、`0` 空 `catch`、**严禁新增外部 `.mp3` 文件（全部音效用纯 WebAudio 实时程序化合成，0-404 且绝不触发 IDM 弹窗！）**、0 商业二进制进 Git、无挂载 `0-404`、稳锁 60 FPS（32 车零几何体泄漏）、绝禁关闭人类 Chrome、零自行 Git！

### 支柱 1（听觉沉浸与速度感）：纯 WebAudio 死亡飞车声景引擎 + 速度线与漂移焦黑胎印
新建零依赖模块 `engine/src/audio/DeathRaceAudioSynth.js`（`<= 360L`，支持静音键 `M` 与首次交互自动解锁）：
1. **连续动态引擎轰鸣 + 漂移轮胎尖啸 + 涡轮啸叫**：引擎基频随当前车速与涡轮状态连续平滑变化，漂移时叠加沙砾摩擦/轮胎啸叫声，松键三段涡轮触发爆燃音爆；
2. **6 大重武专属开火与爆炸音效**：转管火神机枪高频哒哒哒连射、75mm 加农重炮厚重低频炮鸣+爆炸冲击、追踪导弹锁敌滴滴提示+点火呼啸、液压冲击盾沉重金属撞击、链锯大剑电锯轰鸣、烈焰喷射器火焰呼啸，以及敌车被轰爆的震撼金属解体巨响！
3. **视觉速度感增强**：
   - 车速 `> 135 km/h` 或触发涡轮/喷射时，屏幕四周浮现克制的**废土暖橙动态速度线** + 相机 FOV 顺滑拉伸；
   - 漂移与急刹时在裂纹柏油路面留下**对象池复用的焦黑轮胎胎印（Skidmarks）** + 卷起暖褐色废土尘烟，冲过加速坡道飞跃落地时触发**尘浪微震**！

### 支柱 2（死亡飞车核心情绪高潮：战损冒烟 + 击杀连杀 + 以战养速！）
1. **车体战损实时可视化**：任意战车护甲血量降至 `< 35%` 时，车头引擎盖立刻持续冒出**黑烟与间歇橘红火星**——一眼锁定残血猎物，极大激发追杀欲望！
2. **轰爆敌车极致宣泄反馈 + 「以战养速」核心循环**：
   - 击毁敌车瞬间触发：敌车**金属碎片/火花四散爆裂** + 顶中弹出霸气紧凑中文击杀播报（如 **`🔥 轰碎【机械师】 +80 废料 · 2 连杀！`**，3s 内连续击杀触发连杀阶梯加成）+ **攻击者瞬间获得 1.5s 强力氮气提速（「以战养速」：用重炮/机枪/大剑轰爆前面的人，借势直接超车！）**；
   - **近身极限擦车奖励**：高速擦过敌车 `< 2.8m` 未碰撞或在冲击盾/大剑状态下近身猛撞，给予 `+15 废料` 短促跳字激励，鼓励死亡飞车近身肉搏！

### 支柱 3（赛道节奏记忆点与互动机关）
在残阳峡谷赛道中段增加 **2 类轻量可玩废土机关**（全部对象池/InstancedMesh，零额外 DrawCall 负担）：
1. **可撞碎废料木箱/油桶路障堆（每圈自动重置）**：摆放在弯道外侧高风险捷径处，直接撞碎或炮轰炸碎爆出木屑火星 + `+25 废料`（给落后玩家弯道翻盘攒升级的经济捷径！）；
2. **周期喷火废油管陷阱（带 3s 地面暖红预警圈）**：位于赛道宽阔直道侧翼，预警 3s 后喷出 2.5s 烈焰火柱，撞上扣护甲并短暂打滑减速，但绕过或开冲击盾硬冲过去极具惊险感！

### 支柱 4（顺清 Wave 3.1 P2 稳态性能）
- 确保 32 车同场运行 10 秒几何体增长趋近于 0（胎印/火焰/爆炸碎片 100% 预分配复用对象池），实测稳帧流畅；
- 新增自动化脚本 `tools/check-wave4-emotion-juice.mjs`（验真 WebAudio 声景合成器状态、漂移胎印池、战损 `<35%` 冒烟、击杀播报与「以战养速」提速、可撞碎废料路障、喷火油管陷阱预警与触发、全既有 7 套回归全绿、无挂载 `0-404`）；
- 隔离 Chromium 录制 **`<= 12 MB` H.264 实机验真 MP4**（`tmp/wave4-selfcheck/01_feitucart_wave4_deathrace_juice.mp4`）与 4 张高清截图（① 漂移焦黑胎印 + 速度线狂飙；② 残血敌车冒黑烟火星 + 重炮轰爆击杀连杀横幅；③ 撞碎废料路障堆与绕过喷火废油管陷阱；④ 4P 分屏混战），**亲眼 `read_file` 审片 PASS** 后投递回执 **`R-CART-20261220-001-DEV`** 至 `inbox-PM_Ops_FeiTuCart.md`！

## 状态
- 状态: `[DONE]`（PM 终评通过：**score 92/100**；QA `T-CART-20261220-004` 四维终验 PASS 166/166、0 P0/0 P1/10 P2、Art §4 全 PASS）
- 完成时间: 2026-12-20 16:12
- 完成度: 100/100
- 自评 [0-100]: 86（纯 WebAudio 声景 + 六重武声景/爆炸 + 速度线/FOV/胎印池 + 残血黑烟火花 + 连杀横幅/+1.5s 氮气/碎片 + 近身擦车 +15 + 可撞碎路障 + 3s/2.5s 喷火油管全部落地；新自检 25/25 + 既有 7 套 24/42/52/56/45/49/24 全绿 + MP4 与 4 类图已亲检。扣分点：headless 无扬声器未做主观听审；32 车 10s renderer 已上传几何仍 +92（scene 唯一几何稳定、无每帧新建，较上轮 +201 下降但未到接近 0）；MP4 8.46s 偏短）
- 交付回执：`[PENDING] R-CART-20261220-001-DEV` 已投递 `Agent_Inbox/inbox-PM_Ops_FeiTuCart.md`；产物 `tmp/wave4-selfcheck/`

## 评价（SWOT）
- Dev 自评：S 新建 `audio/DeathRaceAudioSynth.js`（217L，纯 WebAudio，动态引擎/漂移/涡轮 + 六重武专属开火/爆炸/金属解体，首次交互解锁、M 静音、零音频文件）、`gameplay/Wave4EmotionJuice.js`（257L，速度线 canvas/FOV 拉伸/512 槽 InstancedMesh 胎印/残血黑烟火花/连杀横幅与连杀阶梯/以战养速 1.5s 氮气/近身擦车 +15/池预热）、`world/DeathRaceHazards.js`（209L，8 簇×3 件路障 2 DC + 3 处喷火油管 3 DC，3s 预警/2.5s 火焰/5.5s 周期，全部 InstancedMesh）；main 839≤850；新模块均≤400；0 空 catch；四路径 0-404/0 console；既有 7 套全绿；MP4 8.46s/2.29MB。W 32 车 10s renderer 几何 +92（scene 唯一几何 2508→2508 稳定、无每帧新建；剩余为既有 weapon/item/effect 套件首次渲染惰性上传）；headless 无声卡，声景仅状态/事件验真需人工听审；MP4 8.46s 偏短；连杀氮气限定六重武/冲撞击杀以免污染 Wave2 mini-turbo。O 可把 Wave4 探针与池预热接入后续 CI；若需 renderer 几何真正归零，可在 loading 阶段把既有 items/weapon/effects 模板全量预热/共享。T 既有 P2（残阳暖感/降级泛白/菜单小字/星形火花/40m 拱门）留 Wave 3.2；商业资产与共享红线不变。

## 7. Dev 交付回执（2026-12-20 16:12）
- **新增/改动**：新增 `engine/src/audio/DeathRaceAudioSynth.js`（217L，纯 WebAudio 合成，零外部音频；`weapon:fire`/`item:explode`/`combat:destroyed`/`kart:miniTurbo`/`kart:boost` 事件驱动，首次交互 unlock、M mute）；新增 `engine/src/gameplay/Wave4EmotionJuice.js`（257L，桥接 audio + hazards，速度线/FOV、512 槽胎印池、残血黑烟/火花、连杀横幅/阶梯/1.5s 氮气/金属碎片、近身 +15 擦车、武器/道具池预热）；新增 `engine/src/world/DeathRaceHazards.js`（209L，8 簇×3 件废料路障 + 3 处喷火油管，InstancedMesh 池）；改 `engine/src/main.js`（835→839≤850：加载/实例化/更新/相机/销毁 wave4）；改 `engine/src/audio.js`（synth 存在时让出旧引擎/漂移声）；改 `engine/src/weapons/DeathRaceWeaponSystem.js`（`weapon:fire` 事件）；改 `engine/src/debug/Wave3Probes.js`（`wave4State`）；新增 `tools/check-wave4-emotion-juice.mjs`（25 项自检 + 实拍 + MP4）。
- **支柱 1**：实测 `DeathRaceAudioSynth` unlock → ready/unlocked/ctxState running；六重武 weaponFire 各 1、explosions 1、turbo 1；M 静音 true/false；页面 0 mp3/wav/ogg 请求。动态引擎 197 km/h→rpm 192.4、drift gain 0.075、turbo gain 0.045；真实键盘漂移 520ms 写入胎印 6 条、`wave4-skidmarks` count 512、速度线 active/intensity 1/frames 25、FOV +8.39°。落地 dust/shake 沿用既有 kart:land 链路。
- **支柱 2**：残血敌 25/120 护甲，1.1s 内 smokePuffs 15/sparkBursts 6；双杀实测 k1 banner `🔥 轰碎【…】 +80 废料！`、k2 `🔥 轰碎【…】 +100 废料 · 2 连杀！`，debris 18→36，boostTimer 1.29/1.25（1.5s 氮气）；近身 2.45m 擦车 +15 raw 跳字 `+15 废料 · 极限擦车`。重武击杀氮气仅六重武+ram 触发（Wave2 的 piercing_round 击杀不触发，避免 mini-turbo 回归污染）。
- **支柱 3**：路障 8 簇/24 件（crate/barrel 2 DC）；撞碎 active8→7、+25 raw、跳字 `+25 废料 · 撞碎路障`，爆炸再碎、reset 回 8；喷火油管 3 处（3 DC），warning→flame 状态切换、命中扣甲 100→84、slowTimer 1.04、跳字 `废油管烈焰 · 装甲受损`、hits 1；周期 5.5s（3s 预警+2.5s 火焰）。
- **支柱 4**：`tools/check-wave4-emotion-juice.mjs` **25/25 PASS**（`tmp/wave4-selfcheck/report.json`）；既有 7 套在 `tmp/wave4-selfcheck/suite-*` 复跑 **24/24、42/42、52/52、56/56、45/45、49/49、24/24**（Wave2 首次 43/45：burst 时序偶发 + 击杀氮气污染 mini-turbo，已把击杀氮气限定重武并复跑 45/45）；全 0 console/page/failed/HTTP≥400。32 车先 3.5s 预热再测 10s：scene 唯一几何 2508→2508、textures 73→75、renderer 几何 278→370（+92，既有套件首次渲染惰性上传；Wave4 池 512 胎印/24 路障件固定无每帧新建）。四路径（普通静态默认/`?shared=off`/挂载 `?shared=off`/挂载 flag）均 0 shared 请求、0 音频请求、0×4xx、0 console/page/failed，wave4 机关/DOM 正常、synth 不自动解锁、可开赛。静态 main 839≤850；新模块 217/256/209≤400；0 空 catch；`node --check` 全过；无外部音频/新商业 .glb；零自行 Git；未触碰人类 Chrome/SharedAssets/FTCommonTools/他仓。
- **产物** `tmp/wave4-selfcheck/`（未覆盖历史目录）：`01_feitucart_wave4_deathrace_juice.mp4`（H.264 1280×720 24fps / 8.46s / 2,292,583B ≤12MB；preview-01..08 已目检）、`01_drift_skidmarks_speedlines.png`、`02a_lowhp_smoke_sparks.png`、`02_kill_streak_banner.png`、`03a_crate_smash.png`、`03b_flame_trap.png`、`03_crate_smash_and_flame_trap.png`、`04_4p_mixed_battle.png`、`summary.md`、`report.json`、七套 `suite-*` 与日志；4 类图均已 `read_image` 亲检。
- **限制**：无扬声器环境无法主观听审（仅状态/图节点/事件/静音/0 文件请求验真）；32 车 10s renderer 已上传几何 +92（scene 唯一几何稳定、Wave4 池零每帧新建；要绝对接近 0 需后续把既有 items/weapon/effects 模板在 loading 全量预热/共享几何，避免本单扩大改动面）；MP4 8.46s 偏短；商业资产/SharedAssets 未改；未做移动端额外适配。等待 `PM_Ops_FeiTuCart` 复核并派 QA 按四维情感发生器检查表复验。

---

## PM 初审（`PM_Ops_FeiTuCart`，2026-12-20 16:10）
- **初审结论**：工程与四维功能初核达标，**移交 `QA_FeiTuCart` `T-CART-20261220-004` 独立终验**（性能/操作/画面/玩法四维 + 音频客观验真 + 烟色/HUD 碰撞/32 车稳态/8 套回归 + QA 版 ≤12MB MP4）；终评待 QA 回执。
- **编号冲突**：本 Dev 工单复用 `T-CART-20261220-001`（与 Wave 3.1 QA 首轮同号）；不改历史工单/报告，QA 新单改用 `T-CART-20261220-004`（回执 `R-CART-20261220-004-QA`）。
- **PM 复核**：
  - 行数：`main.js` **840**（≤850）；`DeathRaceAudioSynth 218`、`Wave4EmotionJuice 258`、`DeathRaceHazards 210`（≤400）；0 空 catch；`node --check` 全过（Dev 声明，QA 复跑）。
  - Dev report `tmp/wave4-selfcheck/report.json` = 25/25、errors 0；Dev 声明既有七套 24/42/52/56/45/49/24（Wave2 首次 43/45 时序偶发 + 击杀氮气污染 mini-turbo，已限定六重武/ram 击杀并复跑 45/45）。
  - Dev MP4 ffprobe（PM 自跑）：H.264 High / yuv420p / 1280×720 / 24fps / **203 帧 / 8.458333s / 2,292,583 B ≤12MB**（时长偏短，QA 版需 ≥15s）。
  - 仓内无新增外部音频/商业 GLB（`git status` 仅 Wave 4 代码与文档；待 QA 独立复核）；`../SharedAssets` 只读；0 自行 Git；未触人类 Chrome/FTCommonTools。
  - PM 亲眼目检 `tmp/wave4-selfcheck/` 5 图：`01_drift_skidmarks_speedlines.png`（203km/h 漂移焦黑胎印大片 + 暖橙/白放射速度线 + 尘烟，观感强烈）、`02a_lowhp_smoke_sparks.png`（远处残血敌车冒烟/火花，**烟色偏浅灰/白**）、`02_kill_streak_banner.png`（`🔥 轰碎【新兵】 +100 废料 · 2 连杀！` + 爆炸/金属碎片 + 氮气尾焰，**横幅与顶中武器槽重叠**）、`03_crate_smash_and_flame_trap.png`（`+25 废料 · 撞碎路障`+木屑；`废油管烈焰 · 装甲受损`+橙色火锥+预警圈，**popup 与 WPN-02 75mm 重炮 文字重叠**）、`04_4p_mixed_battle.png`（4P 四格 + `+15 废料 · 极限擦车` 正常）。
- **移交 QA 重点（PM 观察，不预设结论）**：
  1. **残血黑烟**：近景 <35% 护甲（敌/己，1P/4P）像素/目检烟色是否暗烟（Art 101 `#2A2622/#3A322A` 系）；如明显浅灰/白 → P1/P2 判级并给证据。
  2. **HUD 碰撞量化**：击杀横幅（`top:86px`）、+25/+15/油管 popup 与顶中武器槽/WPN 名/E 开火/4P HUD/模式条在 1280×800 与 1920×1080 的矩形交集/遮挡/截字；长时间遮关键信息 → P1，短暂/轻微 → P2。
  3. **32 车稳态**：Dev 10s renderer 几何 278→370（+92，scene 2508→2508 稳定）；工单要求「10s 几何体增长趋近 0（池 100% 预分配）」与「稳锁 60FPS」。QA 测 1P/4P/32 车 FPS + 3.5s 预热后 10s + 再 10s/20s（或两轮），判断一次性既有套件惰性上传还是持续增长；持续增长 → P1，一次性后稳定 → P2；对照 Wave3.1 +2/10s；Wave4 池（512 胎印/24 路障/3 油管）不得每帧新建。
  4. **音频客观验真**：未交互不解锁 / 手势后 `running` / 节点 / 六重武+爆炸+turbo 事件 / M 静音 / 0 音频请求；尽力用 `AnalyserNode`/`MediaStreamDestination`/`OfflineAudioContext` 测非零 RMS，否则如实注明；主观听审另行呈报。
  5. **Wave2 43/45 偶发与氮气污染**：复现定位，确认「以战养速」仅六重武/ram 击杀触发，轻道具击杀仍按既有规则；8 套回归（wave4 25 + 既有 7 套）在 QA 目录独立复跑。
  6. **玩法四维**：路障 8 簇×3=24（2DC）撞碎 +25/爆炸/每圈 reset；喷火油管 3 处（3DC）3s 预警/2.5s 火焰/5.5s 周期/扣甲 16/slow/hits/不隐形不公平；近身 <2.8m +15 cooldown；4P 正常；胎印 512 池复用；速度线/FOV 克制不遮 HUD/路面；G1 与 Art §4 不回归；四路径 0-404/0 音频请求。
- **下一步**：QA `T-CART-20261220-004` 四维终验（`tmp/qa-wave4-r1/`，QA 版 ≤12MB MP4 ≥15s + ≥10 抽帧）→ 若有 P0/P1 由 Dev 最多 1 轮热修 → PM 终评并单口推仓。

### PM 终评（`PM_Ops_FeiTuCart`，2026-12-20 16:52）
- **终评结论**：**PASS → [DONE]** · **score = 92 / 100**（Dev 自评 86）
- **依据（QA `T-CART-20261220-004` 四维终验：166/166、0 P0/0 P1/10 P2、Art §4 五门禁全 PASS）**：
  - **性能**：32 车 3.5s 预热 + 10s + 10s → renderer 几何 **+2/+3**、textures 0、scene 唯一几何 −41、Wave4 池固定 512 胎印/24 路障/3 油管、压力 +0 → Dev 10s +92 属既有套件首次惰性上传，无持续泄漏；FPS 56.4–57.0（未锁 60 → P2）；1P/4P/32 车 0 报错。
  - **操作/音频**：未交互 `{ready:false, unlocked:false, ctxState:none}` → ArrowUp 后 `{ready:true, unlocked:true, ctxState:running, nodes: engineOsc 3/driftNoise 1/turboOsc 1}`；M 静音 true→false；六重武各 1 + explosion 1 + turbo 1（events 8）；**AnalyserNode RMS 非零**（idle 0、mg 0.0169、cannon 0.09827、missile 0.00236、ram 0.0548、chainsaw 0.01148、flame 0.01649、explosion 0.09783、turbo 0.04654）；0 音频请求/0 外部音频文件；动态引擎 199.3–202.6km/h→rpm 193.5–195.4/drift 0.075/turbo 0.045；512 胎印池 written 8–16、InstancedMesh 512；速度线 threshold 135/active/fovExtra 8.44–8.48；低速关闭。
  - **画面**：残血黑烟成立（PointPool aColor 均值 sRGB **#24211d**，meanV 0.128；近景 darkSmoke 2.2→2.4、lightSmoke 0.1→0、white88 0.4→0.4；4P 80–172/32–68；满血 0）；PM 02a 偏浅灰来源=远距半透明暗烟叠亮路/沙尘 + 每 0.17s 白星 glow（非 P1）。G1 不回归（p10 0.217/p50 0.271/dark18 7.6%/dark05 0%/warmHi 6.4%/60-30-10≈69.8-27.0/8.1）；Art §4 五门禁全 PASS。
  - **玩法**：击杀 #1 `轰碎【兵工厂技工】 +80 废料！` debris 18 boost 1.34；#2 `轰碎【机械师】 +100 废料 · 2 连杀！` maxStreak 2 killNitro 2 debris 36 boost 1.25；轻道具霰弹击杀 kills 3/banner +120·3 连杀 但 killNitro 不变、boostTimer 0（不污染 Wave2 mini-turbo）；近身 2.45m/28m/s +15 + `极限擦车` + 2.5s 冷却；路障 8×3 撞碎 +25/爆炸/reset；油管 3 处 3s 预警/2.5s 火焰/5.5s 周期/扣甲 16/slow/hits/warning 安全窗；4P 正常；四路径 0-404/0 音频/0 错误；**8 套回归首跑全过 25/24/24/42/52/56/45/49**；63 业务文件 changed=[]。
  - **工程/合规**：`main.js` 840≤850；DeathRaceAudioSynth 218/Wave4EmotionJuice 258/DeathRaceHazards 210≤400；0 空 catch；0 外部 mp3/wav/ogg/m4a/flac/aac 文件；合成器无 `<audio>`/`new Audio`/URL；0 新商业 GLB/PNG/MP4 进 Git；0 盘符；`../SharedAssets` 只读；0 自行 Git；未触人类 Chrome/FTCommonTools。
  - **PM 亲眼目检 QA 6 图**（20 胎印+速度线、21 残血暗烟、22 连杀横幅、25 火锥、27 4P 横幅、22c 1080 HUD）：203km/h 漂移焦黑胎印+暖橙/白速度线+尘烟；残血暗烟+橙火星近景；`🔥 轰碎【铁壁重装】 +100 废料 · 2 连杀！` + 火球/金属碎片/冲击环/氮气；喷火油管橙色火锥+预警圈；4P 四格混战；1080p HUD 实拍。
- **10 条 P2（PM 接受，登记 Wave 4.1/后续，不再追加修复）**：① 击杀横幅/popup 下移（1P 横幅 3s 覆盖图标 33.6%/环 36.9% 但 WPN 名 0；popup 1.2s 覆盖 E 开火 91%；4P@1080 覆盖 P2 名次/圈 58–100%，@1280 仅 2.7px；模式条 0 → 短暂 P2；建议 banner top≥176/4P 自适应、popup top≥186）；② 低血烟加浓/减白星 glow 干扰；③ 路障尘烟偏亮/木屑大块；④ 火锥偏淡橙；⑤ 32 车 FPS 56.4–57.0 未锁 60；⑥ 残阳暖感弱/沙尘米黄（旧）；⑦ 降级程序化车泛白（旧）；⑧ 星形命中火花偏卡通（旧）；⑨ 32 车 4× 拱门 40.4m 体量（旧）；⑩ 单 mesh 武器无转管/链齿组件动画（旧）；另：无声卡主观听审限制、Wave2 43/45 未复现（轻道具不触发氮气已验）。
- **review_swot（PM）**：S=纯 WebAudio 客观 RMS 与六重武专属声景、(速度线/FOV/512 胎印池)、残血黑烟 #24211d/连杀横幅/重武限定 1.5s 氮气/近身 +15、路障/喷火油管三支柱与 8 套回归首跑全过；32 车扩展稳态 +2/+3 无持续泄漏；四维证据链完整，QA 自产 166 检查 + 17.29s MP4；W=10 条 P2（HUD 叠压短暂、火锥偏淡橙、路障尘烟/木屑、星形火花、残阳暖感、FPS 未锁 60、旧 P2）、无声卡主观听审、Wave2 43/45 未复现；O=`qa-wave4.mjs` 166 检查 + 音频 RMS/Analyser/32 车稳态脚本可入 CI，Wave4 池/预热量化为后续性能基线；T=P2 观感若久拖影响「精致感」上限、FPS 60 目标与主观听审仍需人类、商业/共享红线不变。
- **推仓**：本单由 PM 单口 commit & push；Wave 4 收口、`GOAL_SATISFIED` 唤醒顶层 `PM` 呈人类亲测（含主观听审）。
