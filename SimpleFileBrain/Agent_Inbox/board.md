# 项目看板 — 「废土狂飙」（`FeiTuCart`）

> 维护者：`PM_Ops_FeiTuCart` · 更新日期：2026-12-20 02:15 · 对应代码仓：`../../`（上一基线 `8bc1493` + 决策 #106 Wave 3.1 本轮单口提交已推送）  
> 当前战役：**夜班 · 决策 #106 Wave 3.1「精美 Lowpoly 终极合龙」双线验收闭环 ✅（`ad_f213b468`）：QA `T-CART-20261220-001` **95/100**（PASS 129/129）→ PM 升格 P1 色彩小修 Dev `T-CART-20261220-002` → QA `T-CART-20261220-003` **96/100**（PASS 137/137、0 P0/0 P1/9 P2）；Dev Wave 3.1 `T-CART-20261219-008` **93/100**、P1 小修 **94/100**；9 条 P2 登记 Wave 3.2；已 `GOAL_SATISFIED` 回调中台 `PM_Ops` 唤醒顶层 `PM` 呈人类亲测**

## 1. 5 席小队状态表

| 角色 ID | 名称 | 当前状态 | 当前任务/记忆 | 收件箱 |
| --- | --- | --- | --- | --- |
| `PM_Ops_FeiTuCart` | 废土狂飙·执行PM | ✅ Wave 3.1 验收闭环 | QA T-001 95、QA T-003 96；Dev T-002 94、Dev T-008 93；P1 色彩 1 轮关闭；单口推仓并 `GOAL_SATISFIED`；9 P2 登记 Wave 3.2（夜班日志决策 01/02/03） | `inbox-PM_Ops_FeiTuCart.md` |
| `Designer_FeiTuCart` | 废土狂飙·策划 | ✅ 待命 | `T-003` DONE（91/100） | `inbox-Designer_FeiTuCart.md` |
| `Art_FeiTuCart` | 废土狂飙·艺术 | ✅ 已验收待命 | `T-20261219-005` DONE（93/100）；Art 101 §1「0 高饱和原色」/§4 五门禁在 Wave 3.1 验证通过；12 车原画全谱待人类终审 | `inbox-Art_FeiTuCart.md` |
| `Dev_FeiTuCart` | 废土狂飙·研发 | ✅ 已验收待命 | `T-CART-20261219-008` **DONE（93/100）**：6 大重武 12 双档 GLB 零拷贝（1P LOD0 / 4P·32 车 LOD1）+ Houdini 10 双档 GLB（3 拱门 34.23m：1× 19m / 2× 33.7m / 4× 64m；3 断桥 18.5m；3 刀削岩×36=108 InstancedMesh）+ 四路径 0-404 + 单 GLB 故障注入回退；`T-CART-20261220-002` **DONE（94/100）**：P1 色彩小修（坡道/轮胎/路缘/加速带/侧边 → 暗铁+赭黄+暗锈红+米白/军绿，只调色不改逻辑）；`main.js` 835/836 ≤850、新模块 82/181≤420、0 空 catch | `inbox-Dev_FeiTuCart.md` |
| `QA_FeiTuCart` | 废土狂飙·测试 | ✅ 已验收待命 | `T-CART-20261220-001` **DONE（95/100，PASS 129/129，0 P0/0 P1/8 P2）**；`T-CART-20261220-003` **DONE（96/100，PASS 137/137，0 P0/0 P1/9 P2）**：高饱和清除（02g 16.8/10.6/3.6→0.1/0/0%；02f 0.9/0.4/0.8→0/0/0%；加速带/32 车≈0）、G1 不回归（0.221/0.274/7.3%/0/7.1/68.5-27.6-10.0）、七套 24/24/42/52/56/45/49（Wave2 首跑 44/45 时序偶发复现并复跑 45/45）；QA 新版 MP4 13.083333s/1,921,788 B | `inbox-QA_FeiTuCart.md` |

## 2. 工单追踪表（决策 #106 Wave 3.1）

| 工单号 | 状态 | 发起 → 接收 | 优先级 | 摘要 |
| --- | --- | --- | --- | --- |
| `T-CART-20261219-008`（Dev Wave 3.1） | `[DONE]` · **PM 终评 93/100** | `PM` → `Dev_FeiTuCart` | P0 | 6 重武 12 双档 GLB 零拷贝 + Houdini 3 拱门/3 断桥/3 刀削岩×36=108；QA T-001 129/129 + 单 GLB 故障注入回退（11/12、9/10 仍载）+ 32 车 4× maxLat 29.01<32/0 撞墩 + 32 车几何 +2/10s、FPS 56.9/56.4/56.7；`main.js` 835/836≤850；Dev 产物 `tmp/wave31-selfcheck/`（MP4 8.416667s/2,087,196 B） |
| `T-CART-20261220-001`（QA 首轮） | `[DONE]` · **PM 95/100**，PASS（0 P0/0 P1/8 P2） | `PM_Ops_FeiTuCart` → `QA_FeiTuCart` | P0 | Art §4 五门禁全 PASS；12 重武 GLB+10 Houdini GLB 全 200+SHA 一致；四路径 0-404；QA 版 MP4 14.791667s/2,975,307 B；报告 `SimpleFileBrain/QA/reports/QA_FeiTuCart_2026-12-20_T-CART-20261220-001_决策106_Wave3_1重武GLB与Houdini地标复测报告.md` |
| `T-CART-20261220-002`（Dev P1 色彩小修） | `[DONE]` · **PM 终评 94/100** | `PM_Ops_FeiTuCart` → `Dev_FeiTuCart` | P0 | 只调色：坡道暗铁底 `#2A2622`+赭黄斜纹 `#8C764E/#6E5D3F`+米白箭头 `#B89F6E/#E6D8B8`+暗锈红框 `#6B3428`；路缘暗锈红+米白；加速带 `#7E6B48/#9B8458`+米白箭头+暗铁描边（scalar 1.02、滚动保留）；轮胎堆 `[#6B3428,#D8CBA8,#4C564A,#D8CBA8]`、侧边 `#7C6748`；改动仅 `track-textures.js` 257L + `track.js` 3 处颜色；产物 `tmp/wave31-p1fix/` |
| `T-CART-20261220-003`（QA 色彩复测） | `[DONE]` · **PM 96/100**，PASS（0 P0/0 P1/9 P2） | `PM_Ops_FeiTuCart` → `QA_FeiTuCart` | P0 | 旧 P2-4 关闭；02g 16.8/10.6/3.6→**0.1/0/0%**、02f 0.9/0.4/0.8→**0/0/0%**、加速带 0/0/0 satHigh 5.0% + 滚动保留、32 车 4× 0.1/0/0.1/0/0%；G1 不回归（0.221/0.274/7.3%/0/7.1/68.5-27.6-10.0）；七套 24/24/42/52/56/45/49（Wave2 首跑 44/45 复现并复跑 45/45）；四路径 0-404；QA 新版 MP4 `tmp/qa-wave31-color-r1/01_qa_feitucart_wave31_houdini_and_3d_weapons_colorfix.mp4`（H.264 High/yuv420p/1280×720/24fps/314 帧/13.083333s/1,921,788 B）；报告 `SimpleFileBrain/QA/reports/QA_FeiTuCart_2026-12-20_T-CART-20261220-003_决策106_Wave3_1_P1色彩小修聚焦复测报告.md` |

> 历史（Wave 3 已闭环，基线 `8bc1493`）：`T-20261219-005` 93；`T-20261219-004` 91；`T-20261219-007` 92；`T-20261219-006`（QA 首轮）94 / FAIL(P1)；`T-20261219-008`（QA 复测）96 / PASS 109/109；Wave 3 QA 版 MP4 18.5s/3,833,631 B。
> 夜班自主决策记录：`SimpleFileBrain/ProjectManager/夜班-2026-12-20.md`（决策 01：编号冲突 → QA 新单改用 T-CART-20261220-001；决策 02：P2-4 升 P1 本夜小修 + P2-5 留 Wave 3.2；决策 03：QA 色彩复测 PASS 后 9 条 P2 全部留 Wave 3.2，不再追加修复，Wave 3.1 收口）。

## 3. 终验证据（QA T-003 / T-001 与 PM 复核）

- **零拷贝资产**：12 重武 GLB + 10 Houdini GLB + 8 正典 GLB + 38 Synty kit + HUD manifest/PNG 全 200 且与 `../SharedAssets` SHA-256 逐字节一致；挂载页面唯一 `/shared-assets` 请求全 200；仓内 0 商业 GLB/PNG/MP4；0 盘符；0 晚建聚落词。
- **重武/地标**：1P 6 项 `model:'glb', lod:0`；4P 4 本地与 1P 32 车 `weaponLod()=1`→`lod1`；3 拱门（t=0/0.34/0.67，1× scale 1.0/净宽 19m/34.23m 宽×12.0m 高；4× scale 3.368/净宽 64m/115.38m 宽×40.4m 高）、3 断桥（18.5m）、3 刀削岩×36=108 InstancedMesh；32 车 4× maxLat 29.01<32、0 撞墩；旧 gantry/mesas 挂载隐藏、回退恢复；单 GLB 故障注入回退（11/12、9/10 仍载、重炮 procedural、旧 gantry 恢复）。
- **P1 色彩小修**：02g 坡道 `blue/blueHi/yellow 16.8/10.6/3.6→0.1/0/0%`；02f 轮胎 `0.9/0.4/0.8→0/0/0%`；加速带 `0/0/0%`（satHigh 5.0%、`map.offset.y` 320ms 滚动保留、scalar 1.02）；32 车 4× `0.1/0/0.1/0/0%`；四元色/粉紫/青全 0；red 5.6% 为暗锈红框（redHi 0）；改动边界仅 `track-textures.js` + `track.js` 3 处颜色。
- **G1 不回归（1P 追尾 6 帧中位）**：p10 **0.221** / p50 **0.274** / dark18 **7.3%** / dark05 **0%** / warmHi **7.1%** / warm 10.0% / darkTone/midTone **68.5/27.6**（≈60/30/10）；Art §4 五门禁 G1/G2/G3/G4/G5 全 PASS。
- **回归/性能**：七套 24/24/42/52/56/45/49 全过（Wave2 首跑 44/45 weapon-kill burst 时序偶发已复现并复跑 45/45，destroyed/deaths 正常 → 测试加固登记 Wave 3.2）；四路径 0-404；32 车几何 223→225（+2）、压力 +0、textures 77 稳定；FPS 1P 56.9 / 4P 56.4 / 32 车 56.7（RTX 5090）；QA 前后 63 业务文件 changed=[]。
- **QA 产物**：`tmp/qa-wave31-r1/`（report 129/0、QA MP4 14.79s/2.98MB、29+ 截图、18 抽帧）；`tmp/qa-wave31-color-r1/`（report 137/0、QA 新版 MP4 13.08s/1.92MB、10–13 新色截图、21 抽帧、七套 suite）；Dev `tmp/wave31-selfcheck/` 与 `tmp/wave31-p1fix/`。
- **合规**：0 商业 PNG/GLB/MP4 进 Git；`../SharedAssets` 只读零拷贝；`engine/src` 0 盘符；0 晚建聚落词；0 自行 Git；全程隔离 Chromium 未触人类 Chrome；`engine/vendor/FTCommonTools` 子模块未改（使用项目自含 `tools/local-static-dev-server.mjs`）。

## 4. P2 登记（9 条，Wave 3.2 / 后续，夜班决策 03 不再追加修复）

优先序：
1. **残阳暖感弱/沙尘米黄 + satHigh 9.4%**（来自未改橙岩/残阳；02a 单帧 warmHi 18.9% 上轮记录；02f 特写 satHigh 23.7% 含岩/日）→ 天空/地平线回补暖琥珀、崖壁更暖褐、略抬暗部中间调。
2. **02g 暗铁坡道特写偏暗**（裁切 p10 0.106/p50 0.240/dark18 16.9%，可辨、非 P1）→ 随残阳统一调色微调赭黄/内线，不回饱和。
3. **无挂载降级程序化车偏亮白**（white75 22.1%/meanL 0.488，仅降级路径）→ 降 albedo/emissive。
4. **菜单小字 <14px@1080p**（opt-lbl 12/opt-val 13/st 10/pv-kart 12/help 13；1P/4P HUD 已 ≥14）。
5. **32 车 4× 拱门 40.4m 高/115.4m 宽体量** → Wave 3.2 非等比限高（宽等比/高限 24–28m）。
6. **星形命中火花偏卡通**（Art §3 禁卡通星形）→ 金属火星/菱形/条状粒子。
7. **6 大重武 GLB 单 mesh 无转管/链齿组件动画**（整体后坐/枪口光/双喷火锥/弹出高亮保留）→ 组件动画/精模升级。
8. **Wave2 `check-wave2-canon-vehicles` 首跑 44/45 时序偶发**（weapon-kill armor-breach burst 计数 0、destroyed/deaths 正常；复跑 45/45）→ 用例等 destroyed 后 1–2 帧再断言加固。
9. 其余：真机手柄/30 分钟长稳/低端 GPU/移动端；Synty 38 件全量装景；武器 G2 目录图标（延续自 Wave 3 P2）。

## 5. 下一步

- **人类主理人亲测 Wave 3.1**：推荐 QA 新版 MP4 `tmp/qa-wave31-color-r1/01_qa_feitucart_wave31_houdini_and_3d_weapons_colorfix.mp4`（13.08s / 1.92MB，H.264 1280×720 24fps）或本地 `node tools/dev-server.mjs`（加载仓外商业 GLB；无挂载环境自动降级 0-404）。重点看：34m 拱门/18.5m 断桥/108 刀削岩、6 大重武 GLB 车顶/车头/车尾挂装+开火、4P/32 车 4× 穿拱门、暗铁+赭黄坡道/暗锈红轮胎/米白加速带。
- **Wave 3.2**：9 条 P2（残阳暖感/satHigh 与 02g 暗铁坡道统一调色、降级泛白、菜单小字、32 车 4× 拱门限高、星形火花、武器组件动画、Wave2 自检加固、真机/长稳/低端/移动端、Synty 38 件全量装景）。
- 12 车原画全谱仍待人类终审；批次 B 8 车 3D 建模待人类终审后放行；`FTEngine v0.6.4.0` 与 32 人联机原型排期。
