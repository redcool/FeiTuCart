# 项目看板 — 「废土狂飙」（`FeiTuCart`）

> 维护者：`PM_Ops_FeiTuCart` · 更新日期：2026-12-20 16:52 · 对应代码仓：`../../`（上一基线 `1a0ad70` + 决策 #108 Wave 4 本轮单口提交已推送）  
> 当前战役：**白班 · 决策 #108 Wave 4「情感发生器四维大打磨」验收闭环 ✅（`ad_5dd912b5`）：Dev `T-CART-20261220-001` **92/100**（自评 86）；QA `T-CART-20261220-004` **96/100**（PASS 166/166、0 P0/0 P1/10 P2、Art §4 全 PASS）；纯 WebAudio（Analyser RMS 非零/未交互不解锁/M 静音/0 音频请求）、512 胎印/速度线/FOV、残血黑烟 #24211d、连杀横幅/1.5s 氮气（仅重武）、近身 +15、路障/喷火油管全部实证；8 套回归首跑全过；QA 版 MP4 17.29s/4.01MB；已 `GOAL_SATISFIED` 回调中台 `PM_Ops` 唤醒顶层 `PM` 呈人类亲测（含主观听审）**

## 1. 5 席小队状态表

| 角色 ID | 名称 | 当前状态 | 当前任务/记忆 | 收件箱 |
| --- | --- | --- | --- | --- |
| `PM_Ops_FeiTuCart` | 废土狂飙·执行PM | ✅ Wave 4 验收闭环 | Dev Wave 4 终评 92/100；QA T-004 96/100；10 P2 登记 Wave 4.1/后续；单口推仓并 `GOAL_SATISFIED`；PM 三项观察（黑烟/HUD/32 车）均由 QA 客观澄清 | `inbox-PM_Ops_FeiTuCart.md` |
| `Designer_FeiTuCart` | 废土狂飙·策划 | ✅ 待命 | `T-003` DONE（91/100） | `inbox-Designer_FeiTuCart.md` |
| `Art_FeiTuCart` | 废土狂飙·艺术 | ✅ 待命 | `T-20261219-005` DONE（93/100）；12 车原画全谱待人类终审 | `inbox-Art_FeiTuCart.md` |
| `Dev_FeiTuCart` | 废土狂飙·研发 | ✅ 已验收待命 | `T-CART-20261220-001` **DONE（92/100）**：纯 WebAudio 声景（`DeathRaceAudioSynth` 218L）+ 速度线/FOV/512 胎印池（`Wave4EmotionJuice` 258L）+ 残血黑烟/连杀横幅/1.5s 重武氮气/近身 +15 + 8×3 路障/3 喷火油管（`DeathRaceHazards` 210L）；`main.js` 840≤850；自检 25/25 + 既有七套全过；`tmp/wave4-selfcheck/` | `inbox-Dev_FeiTuCart.md` |
| `QA_FeiTuCart` | 废土狂飙·测试 | ✅ 已验收待命 | `T-CART-20261220-004` **DONE（96/100）**：四维终验 PASS 166/166、0 P0/0 P1/10 P2、Art §4 五门禁全 PASS；QA 版 MP4 `tmp/qa-wave4-r1/01_qa_feitucart_wave4_deathrace_juice.mp4`（H.264 High/yuv420p/1280×720/24fps/415 帧/17.291667s/4,014,640 B）；26 抽帧、8 套回归首跑全过；报告 `SimpleFileBrain/QA/reports/QA_FeiTuCart_2026-12-20_T-CART-20261220-004_决策108_Wave4情感发生器四维终验报告.md` | `inbox-QA_FeiTuCart.md` |

## 2. 工单追踪表（决策 #108 Wave 4）

| 工单号 | 状态 | 发起 → 接收 | 优先级 | 摘要 |
| --- | --- | --- | --- | --- |
| `T-CART-20261220-001`（Dev Wave 4） | `[DONE]` · **PM 终评 92/100** | `PM` → `Dev_FeiTuCart` | P0 | 纯 WebAudio 声景（零外部音频；六重武专属开火/爆炸/金属解体、首次交互解锁、M 静音）+ 速度线/FOV/512 胎印池 + 残血黑烟/橙火星 + 连杀横幅/1.5s 重武氮气/近身 +15 + 8×3 路障/3 喷火油管；4 文件 + 3 图/1 MP4；自检 25/25 + 既有七套 24/42/52/56/45/49/24；注：与 Wave 3.1 QA T-001 同号，不改历史 |
| `T-CART-20261220-004`（QA 四维终验） | `[DONE]` · **PM 96/100**，PASS（0 P0/0 P1/10 P2） | `PM_Ops_FeiTuCart` → `QA_FeiTuCart` | P0 | 性能/操作/画面/玩法四维：音频客观 RMS 非零、未交互不解锁、M 静音、0 音频请求；512 胎印/速度线/FOV；残血黑烟 #24211d；连杀氮气仅重武（轻道具不触发）；路障/油管玩法；32 车扩展稳态 +2/+3 无持续泄漏、FPS 56.4–57.0；8 套回归首跑全过；四路径 0-404/0 音频/0 错误；QA 版 MP4 17.29s/4.01MB 实看 12 帧 |

> 历史（Wave 3.1 已闭环，基线 `1a0ad70`）：`T-20261219-005` Art 93；`T-20261219-008` Dev 93；`T-20261220-002` Dev 94；`T-20261220-001` QA 95 / PASS 129/129；`T-20261220-003` QA 96 / PASS 137/137；9 P2 留 Wave 3.2。`4883078` Wave 3.1 发布、`1a0ad70` 归档。

## 3. 四维终验证据（QA T-004）

- **性能**：32 车 3.5s 预热 + 10s + 10s → renderer 几何 **+2/+3**、textures 0、scene 唯一几何 −41、Wave4 池固定 512 胎印/24 路障/3 油管、压力 +0 → Dev 10s +92 属既有套件首次惰性上传、**无持续泄漏**（P2 记录）；FPS 56.4–57.0（未锁 60 → P2）；1P/4P/32 车 0 console/page/failed。
- **操作/音频**：未交互 `{ready:false, unlocked:false, ctxState:none}` → ArrowUp 后 `{ready:true, unlocked:true, ctxState:running, nodes:{engineOsc:3, driftNoise:1, turboOsc:1}}`；M 静音 true→false；六重武各 1 + explosion 1 + turbo 1（events 8）；**AnalyserNode RMS 非零**：idle 0、mg 0.0169、cannon 0.09827、missile 0.00236、ram 0.0548、chainsaw 0.01148、flame 0.01649、explosion 0.09783、turbo 0.04654；0 音频请求/0 外部音频文件；动态引擎 199.3–202.6km/h→rpm 193.5–195.4/drift 0.075/turbo 0.045；512 胎印池 written 8–16、InstancedMesh 512；速度线 threshold 135/active/fovExtra 8.44–8.48；低速关闭。
- **画面**：残血黑烟成立（PointPool aColor 均值 sRGB **#24211d**，meanV 0.128；近景 darkSmoke 2.2→2.4、lightSmoke 0.1→0、white88 0.4→0.4；4P 80–172/32–68；满血 0）；PM 02a 偏浅灰来源=远距半透明暗烟叠亮路/沙尘 + 每 0.17s 白星 glow（非 P1）。G1 不回归（p10 0.217/p50 0.271/dark18 7.6%/dark05 0%/warmHi 6.4%/60-30-10≈69.8-27.0/8.1）；Art §4 五门禁全 PASS。
- **玩法**：击杀 #1 `轰碎【兵工厂技工】 +80 废料！` debris 18 boost 1.34；#2 `轰碎【机械师】 +100 废料 · 2 连杀！` maxStreak 2 killNitro 2 debris 36 boost 1.25；轻道具霰弹击杀 kills 3/banner +120·3 连杀 但 killNitro 不变、boostTimer 0（不污染 Wave2 mini-turbo）；近身 2.45m/28m/s +15 + `极限擦车` + 2.5s 冷却；路障 8×3 撞碎 +25/爆炸/reset；喷火油管 3 处 3s 预警/2.5s 火焰/5.5s 周期/扣甲 16/slow/hits/warning 安全窗；4P 正常；四路径 0-404/0 音频/0 错误；**8 套回归首跑全过 25/24/24/42/52/56/45/49**；63 业务文件 changed=[]。
- **静态/合规**：`main.js` 840≤850；`DeathRaceAudioSynth 218`/`Wave4EmotionJuice 258`/`DeathRaceHazards 210`（≤400）；0 空 catch；0 外部 mp3/wav/ogg/m4a/flac/aac 文件（合成器无 `<audio>`/`new Audio`/URL）；0 新商业 GLB/PNG/MP4 进 Git；0 盘符；0 晚建聚落词；`../SharedAssets` 只读；0 自行 Git；未触人类 Chrome/FTCommonTools。
- **QA 产物**：`tmp/qa-wave4-r1/` — report.json 166/0、QA 版 MP4 17.291667s/4,014,640 B、20–27 关键截图 + 26 抽帧、8 套 suite 报告与日志、`qa-wave4.mjs`/`qa-wave4-record.mjs`；Dev 产物 `tmp/wave4-selfcheck/`（report 25/0、4 类图、MP4 8.458333s/2,292,583 B）。
- **QA 报告**：[QA_FeiTuCart_2026-12-20_T-CART-20261220-004_决策108_Wave4情感发生器四维终验报告.md](<SimpleFileBrain/QA/reports/QA_FeiTuCart_2026-12-20_T-CART-20261220-004_决策108_Wave4情感发生器四维终验报告.md>)。

## 4. P2 登记（10 条，Wave 4.1 / Wave 3.2 后续，PM 接受、不再追加修复）

优先序（QA 建议）：
1. **击杀横幅/popup 下移（含 4P 自适应）**：1P 横幅 3s 覆盖图标 33.6%/环 36.9%（WPN 名 0）；popup 1.2s 覆盖 E 开火 91%；4P@1080 覆盖 P2 名次/圈 58–100%（@1280 仅 2.7px 条），模式条 0 → 短暂叠加按 PM 规则 P2；建议 banner top≥176 / 4P 下移、popup top≥186。
2. **低血烟加浓/减少白星 glow 干扰**（远观偏浅灰；近景已证 #24211d 黑烟）。
3. **路障尘烟偏亮/木屑大块**；**火锥偏淡橙**（增橙焰亮度/质感）。
4. **32 车 FPS 56.4–57.0 未锁 60**（仅 +2/+3 一次性上传、无持续泄漏 → 可加载预热/共享模板）。
5. 旧 P2：残阳暖感弱/沙尘米黄、降级程序化车泛白、星形命中火花改金属火星、32 车 4× 拱门 40.4m 体量（非等比限高 24–28m）、单 mesh 武器无转管/链齿组件动画。
6. 另：无声卡主观听审限制（待人类）；Wave2 43/45 未复现且轻道具不触发氮气已验。

## 5. 下一步

- **人类主理人亲测 Wave 4**：推荐 QA 版 MP4 `tmp/qa-wave4-r1/01_qa_feitucart_wave4_deathrace_juice.mp4`（17.29s / 4.01MB，H.264 1280×720 24fps，无音频轨供画面审片），以及本地 `node tools/dev-server.mjs` **开声音实玩**（纯 WebAudio 引擎/六重武声景、速度线/胎印、残血黑烟、连杀横幅/氮气、路障/喷火油管；无挂载自动降级 0-404）。
- **Wave 4.1/3.2**：10 条 P2（优先 HUD 下移、低血烟加浓/减白星、路障尘烟/木屑/火锥、FPS 60 目标；残阳暖感/satHigh、降级泛白、星形火花、40m 拱门限高、武器组件动画、Wave2 自检加固、真机/长稳/低端/移动端）；Synty 38 件全量装景。
- 12 车原画全谱仍待人类终审；批次 B 8 车 3D 建模待人类终审后放行；`FTEngine v0.6.4.0` 与 32 人联机原型排期。
