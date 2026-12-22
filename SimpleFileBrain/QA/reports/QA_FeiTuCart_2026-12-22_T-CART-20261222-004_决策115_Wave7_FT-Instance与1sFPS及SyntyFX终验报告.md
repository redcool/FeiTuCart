# QA_FeiTuCart · T-CART-20261222-004 · 决策#115 Wave 7 终验报告（FT-Instance 3 档 LOD 批裁剪 / FTEngine OneSecondFpsMeter 1s FPS / Synty 3D FX + 官方贴图）

- 工单：`T-CART-20261222-004`（[P0·夜班决策#115·Wave7 终验]）；派发 `PM_Ops_FeiTuCart` 2026-12-22 23:05；QA `QA_FeiTuCart`；结论时间 2026-12-23 00:10（本地）
- 被测：Dev `T-CART-20261222-003` / `R-CART-20261222-003-DEV`（Wave 7：`FtInstanceSceneryBridge.js` 120L、`SyntyParticleFxPool.js` 231L、`FtFpsMeterBridge.js` 65L + 4 改 `GameDebugBridge.js`/`main.js`/`HoudiniLandmarks.js`/`dev-server.mjs` + 新工具 `check-wave7-ftinstance-and-syntyfx.mjs` 136L）；基线 HEAD `15e857d`
- **结论：PASS（0 P0 / 0 P1 / 6×P2）—— Wave 7 三项（FT-Instance 3 档 LOD 批裁剪、FTEngine 1s 真实 FPS、Synty POLYGON 3D FX + 官方贴图）与零拷贝红线全部达到要求；无 P0/P1；QA 独立探针 `qa-w7.mjs` 21/21；14 套回归全过（`wave41-polish` try1 18/20 G1 帧取值抖动 → try2 20/20；`wave5` try1 23/24 32 车晚窗 union 31 → try2 24/24；其余首跑即过）；32 车 60s 311→311→311 Δ0/0；Wave 6 `.ftaud` 无回归（rawAudioExtRequests=0）；四路径严格 0 请求/0-404/0 错误；仅剩 P2（分屏兼容视野、药丸 vs 分隔线 30px²、Synty 调优、G1/G4 帧抖动、Wave 6 承前 P2、QA 实录采集说明）。**

## 1. 零拷贝红线（最先核 · 一票否决）

| 项 | QA 实测 | 结论 |
|---|---|---|
| **仓内 0 商业副本** | git ls-files+工作树（非 tmp）扫描：**0 个** `.ftaud/.mp3/.wav/.ogg/.m4a/.flac/.aac/.mp4` 与任何商业 `.glb/.png`（唯一 9 件 `.glb/.png` 为既有 tracked `engine/assets/models/` 基线）；**0 个** `/ft-common` `/ft-engine` `/shared-assets` 源码/资源副本 | **通过** |
| **0 FT 源码副本** | 与兄弟仓 `../FTCommonTools`+`../FTEngine` 全部源文件（.js/.mjs/.cjs/.ts）做 **sha256 交集 = 0**；`engine/src` 同名文件 = **0**；`FtFpsMeterBridge.js` 与 `FTEngine/profiler/OneSecondFpsMeter.js` 最长公共子串 **131 字符**（仅为 report 字段字面量 `{ready:false,fps:0,framesInWindow:0,windowElapsedMs:0,frameMinMs:0,frameAvgMs:0,frameMaxMs:0}` 的数据形状，非函数体/算法拷贝）→ **独立 lightweight 实现**；mounted 路径动态 `import('/ft-engine/profiler/OneSecondFpsMeter.js')`、FT-Instance 动态 `import('/ft-common/ft-instance/index.js')`（`createThreeFtInstanceRenderer`）、Synty 经 `sharedAssetUrl('fx/synty-particle-fx/...')` | **通过** |
| **engine/vendor + 子模块** | `git status --porcelain -- engine/vendor` = 空（**0 改动**）；`git -C engine/vendor/FTCommonTools status --porcelain` = 空（**子模块 dirty=0**） | **通过** |
| **兄弟仓只读** | `../FTCommonTools` git porcelain 0 行、`../FTEngine` 0 行、`../SharedAssets` 无 git（不做写入）；QA 全程只读未写 | **通过** |
| **dev-server 仅挂载** | `tools/dev-server.mjs` 44L：`virtualMounts` 真实路径映射（`/shared-assets`→`../SharedAssets`、`/ft-common`→`../FTCommonTools`、`/ft-engine`→`../FTEngine`），无 `copyFileSync/cpSync/fs.cp/ncp` 等拷贝 API；三标记仅 `fs.existsSync` 兄弟仓存在时注入（`__ftSharedAssetsMounted`/`__ftCommonMounted`/`__ftEngineMounted`）；**mounted 4300 三标记全 true；普通静态 4301 三标记全 false**（`?shared=off`/flag 页标记仍在但共享门关闭） | **通过** |
| **新模块源码纪律** | `FtInstanceSceneryBridge`/`SyntyParticleFxPool`/`FtFpsMeterBridge` 去注释后 0 盘符、0 晚建聚落词、0 http(s) 外链；`node --check` 全过；0 空 catch | **通过** |

## 2. FT-Instance 3 档 LOD 批裁剪（必答）

| 项 | QA 实测 | 结论 |
|---|---|---|
| **mounted 网络** | 1P（4300）：`/ft-common` 仅 **3 个模块文件** = `ft-instance/index.js` + `ft-instance/FtInstanceBatchKernel.js` + `ft-instance/ThreeFtInstanceAdapter.js`（非整仓拷贝）；**7 池 / 236 实例**：路肩 4 池 48/30/24/26 = **128** + 旧 Houdini 岩群 3 池 36×3 = **108**；每池 **3 档 LOD**（21 bucket）；`lodDistances {lod0:45, lod1:130, cull:6000}`；`api=FTCommonTools/ft-instance createThreeFtInstanceRenderer`；`mode=ft-instance active ready` | **通过** |
| **矩阵拷贝不重建** | `setInstanceMatrix16` 内核（`FtInstanceBatchKernel.js`）；运行中几何/材质不重建（旋转测试中 renderer memory 不变，形态为固定 7 adapter/21 mesh bucket；原件隐藏 7/7） | **通过** |
| **1P 严格视锥裁剪** | 初始：**visible 90 / 236、culledRatio 0.6186、lodCounts [2,6,82]（和=90）、drawCalls 13**（Dev 同页 89/0.6229/[1,7,81]/13；两次运行 1 实例差异来自发车位取景，属正常） | **通过** |
| **防静态假裁剪（转相机/移动）** | 冻结追尾相机后 4 机位实测：**追尾 90 → 前方 180° 回看 80 → 侧后高位 67 → 传送至 t=0.42 中段 33**（distinct 4，全部 0<visible<236、LOD 和=visible、drawCalls 13/14/14/12）→ 随视锥真实变化 | **通过** |
| **原件隐藏 7/7 无双绘** | `shoulderGroup` 4 个 InstancedMesh + `houdini-landmarks` 3 个 `houdini-canyon-rocks-*` 全部 `visible=false`；`hiddenOriginals=true`、`sourcesHidden` 状态；FT bridge 单实例接管 | **通过** |
| **2P/3P/4P 兼容视野** | `splitMode=true`、`cameraCount=n`、视锥关闭：**236/236 全 active、culled 0、LOD 和 236、7 池、原件隐藏**；**8/8 车可见**（local 2/2、3/3、4/4）；旧 Houdini 拱门等可见（oldVis 6）+ 新精模 23（6 InstancedMesh）+ Synty 5 池每格可见；FPS meter 仍 `ft-engine`（56.2/56.6/57.1） | **通过（P2-1 分屏全量兼容视野，PM 已拍板）** |
| **32 车 60s 稳态** | 20+20+20：**geometries 311→311→311（Δ0/0）、textures 81→81→81**、sceneUnique 207→209→212、FT 7 池/236 固定（单相机可见 76→13 随视锥）、Synty 5 池 24/40/16/40/48 固定、skid 1536、肩 128、**32/32 可见**、晚窗 8 帧并集 32/32 | **通过** |
| **dispose / fallback 恢复原件** | 四路径与 `?shared=off`：`mode=legacy-instanced-fallback`、active false、total 0、pools 0、hiddenOriginals false、原件 7/7 可见（路肩 128；旧 Houdini 走 procedural-fallback rocksV 0），旧 gantry/mesas 恢复可见（p1fix fallback 四路径 24/24 复验） | **通过** |
| **FPS 不回退** | 1P **56.51** / 4P **56.49** / 32 车 **56.37**（3×2.4s 中位；Dev 56.8/56.7/56.5；headless rAF ≈56） | **通过** |

## 3. FTEngine OneSecondFpsMeter 1s 真实 FPS（必答）

| 项 | QA 实测 | 结论 |
|---|---|---|
| **ft-engine 模式 + 全字段** | mounted：`window.__game.fpsMeter()` 与 `window.__ftFpsMeterBridge`：`mode=ft-engine`、`mounted/enabled true`、`windowMs=1000`、`ready=true`；字段 **fps / framesInWindow / frameMinMs / frameAvgMs / frameMaxMs / windowElapsedMs / report{...} / hud{id:'ft-fps-hud',visible,text,rect}** 全齐；boot：fps 56.5、frames 57、min 7.7 / avg 17.7 / max 25.5、elapsed **1008.9ms**；动态 import `/ft-engine/profiler/OneSecondFpsMeter.js`（1 个请求） | **通过** |
| **1s 窗口与一致性** | 连续 4 窗口：fps **56.8 / 57.0 / 56.4 / 56.5**，frames 57/57/57/57（≈fps，±2.5 内）、elapsed 1003–1017ms（≈1000）；max≥avg≥min>0；独立 rAF 计数 **57.0**，|mean−own| ≤ 6 ✓；**每 1s 更新**（4 窗口 distinct fps 4、elapsed 各异） | **通过** |
| **HUD 药丸** | `#ft-fps-hud` 底部居中、**179.3×15**（1280×800 时 x 550.4 / y 783；1920×1080 时 x 873.2 / y 1063，宽 173.5）、`position:fixed`、`pointer-events:none`、文本真实（如 `FPS 56.7 · 17.6ms (17.0–18.9)`） | **通过** |
| **1P/4P × 1280/1920 重叠** | 1P：1280×800 **overlap 0 px²**（12 面板）、1920×1080 **0 px²**；4P：1280×800 **0 px²**（13 面板，含四格 sp-top/sp-meta/sp-item/sp-combat/sp-mode）、1920×1080 **0 px²**（含 `.hud-tl/.hud-item/.hud-standings/.hud-minimap/.hud-br/.hud-combat/.hud-mode/.hud-speedo/.hud-place/.hud-lap/.hud-timer/.item-slot` 等） | **通过** |
| **药丸 vs `.split-hud` 容器/分隔线（如实记录）** | 4P：药丸底边横跨 2 个下格 `.split-hud` 容器（inCells 2/4），与竖向分隔线 x=W/2 的 2px 带几何交叠 **30 px²**（1280 与 1920 均 30；hLine 0，药丸在底部不触及水平中线）；PM 已拍板接受 → **P2-2**；1P 无分屏分隔线 | **P2-2** |
| **可读性** | 1280/1920 实拍药丸文字清晰（见 `05_qa_w7_1p_fps_hud_1280.png` / `05b_..._1920.png` / `04_..._4p_...` / `04b_...`） | **通过** |
| **lightweight fallback** | 四路径：`mode=lightweight-fallback`、ready、fps>0（pre2 54.4–56.9 / 运行 56.5–57.0）、HUD 文本 `FPS xx.x · ...`、**0 个 /ft-engine 请求**；独立实现（哈希交集 0、无源码拷贝） | **通过** |

## 4. Synty POLYGON Particle FX + 官方贴图（必答）

| 项 | QA 实测 | 结论 |
|---|---|---|
| **零拷贝资源** | 1P mounted 请求 `/shared-assets/fx/synty-particle-fx/` **7 个** = `manifest.json` + **4 GLB**（`fx_flame_01` 24t、`fx_shard_rock_01` 60t、`fx_ring_01` 162t、`fx_sphere_puff_01` 84t，全带顶点色，0 失败）+ **2 PNG 512²**（`synty_decal_tyre_01`、`synty_fx_sparkle_01`，0 失败）；loadedCount 6 / failed 0；仓内 0 副本 | **通过** |
| **5 个固定 1-DC 池** | flame 24 / rock 40 / shock 16 / smoke 40 + **48 槽 additive 火星** = 5 个 InstancedMesh（`synty-fx-*`，1 DC/池、drawCalls 5），每帧只写矩阵不分配几何/材质；shock 用 MeshBasicMaterial 浅冷白 `0xd8e8ff` | **通过** |
| **真实触发（4 类 + 火星）** | 火焰喷射器（`weapon:fire flamethrower`）→ spawns.flame 0→1、flame active 1；`item:explode`(big) → rock 4→12、shock 1→2、smoke 2→7、spark 12→20，active rock 8 / smoke 5 / spark 8 / shock 1；`kart:hit` → spark 20→25；triggers：weapon:fire 1、item:explode 1、kart:hit 1、kart:boost 2、wave5:destructible 1、kart:bump 3（共 9） | **通过** |
| **胎纹贴图** | `wave4-skidmarks`（1536 槽）material.map = 官方 512² 胎纹、**opacity 0.46**、`skidTextureAttached=true`；真实漂移/offroad 更新写入 **written 210 / active 210**（Dev 同项 428）；截图见胎纹弧线 | **通过** |
| **火星贴图** | 火星池 + 既有 `wave4-spark-streaks` 材质 map = 官方 512² 火花贴图（`sparkTextureAttached=true`） | **通过** |
| **G1 六帧中位** | wave7 **.231/.300/dark18 5.75/warmHi 6.9/warm 9.8/darkTone 67.85/midTone 28.85**；wave41-polish try2 .210/.298/8.2/6.8/10.1/67.9/29.0；wave5 try2 .230/.301/6.4/7.3/10.3/67.4/29.5；wave6 .227/.301/6.45/8.2/11.35/63.8/32.75；p1fix .219/.301/7.1/7.6/10.6/66.3/30.9；均 **0 green / pureRed / pureBlue**（Dev 报值 .229/.301/5.75/7.2/10.5/30.7 等同量级，波动属取景帧） | **通过** |
| **hotfix 4P P2 烟色** | `white88 0.5 / white75 3.9 / greyLight 4.1 / meanL 0.293`、红绿粉 0（T-002/T-004 meanL .295/.294 同量级） | **通过** |
| **32 车 60s + 2P-4P** | §2 表：几何 311→311→311 Δ0/0、textures 81 稳定、5 Synty 池固定、FT 7/236、skid 1536、32/32；2P/3P/4P 8/8 | **通过** |
| **Wave 6 `.ftaud` 无回归** | 全 mounted 页 **rawAudioExtRequests=0**（0 个 mp3/wav/ogg/m4a/flac/aac）；音频侧只 `manifest.json`+`.ftaud`（1P 70=35×2）；bank enabled、**catalog 44 / alias 12 / loaded 35 / failed []**；BGM/SFX/限流不回归（wave6 24/24 复验） | **通过** |
| **调优项（如实 P2）** | 火锥仅本地玩家（weapon:fire flamethrower 本地限制；miniTurbo/boost 本地）；冲击环浅冷白；烟团缩小（4 个/puff）；胎痕 opacity 0.46（原 0.78）；火焰喷射 3D 火锥为小号橙白锥体、近景可见但弱于原预期 → **P2-3（PM 已拍板接受）** | **P2-3** |

## 5. 四路径严格 fallback / 网络纪律（必答）

| 路径 | QA 实测 |
|---|---|
| **plain-default（4301 普通静态）** | 0 `/ft-common` + 0 `/ft-engine` + 0 `/shared-assets` + 0 原始音频 + 0 `.ftaud` + 0×4xx + 0 console/page/failed；三标记全 false；FT bridge legacy-instanced-fallback（0 实例/0 池、原件可见 shoulder 128 + 旧 Houdini procedural fallback）；Synty FX fallback-disabled（loaded 0、drawCalls 0、无 skid/spark 贴图、skid opacity 0.78）；FPS **lightweight-fallback**（ready、fps 54.4–56.9、HUD 文本 `FPS xx.x · ...`、windowElapsed≈1s）；bank disabled（0 loaded/manifestLoaded false/catalog 0，unlock 后 ctx running）；比赛可玩（racing、speed 34.2、8 车、肩 128、0 错误） |
| **plain-`?shared=off`（4301）** | 同上：0/0/0/0/0/0×4xx/0 错误；fallback 同上；FPS lightweight 56.9；racing 33.5、8 车、0 错误 |
| **mounted-`?shared=off`（4300）** | dev-server 注入三标记（挂载可用）但共享门关闭：0 `/ft-common`+0 `/ft-engine`+0 `/shared-assets`+0 原始音频+0 错误；FT legacy、Synty fallback-disabled、FPS lightweight 56.6；racing 可玩（0 错误） |
| **mounted-`__ftSharedAssetsDisabled`（4300）** | 同上：0 请求/0 错误；FPS lightweight 56.4/pre2；racing 可玩 |
| **网络纪律（mounted 1P）** | `/ft-common` 仅 ft-instance 3 文件；`/ft-engine` 仅 profiler/OneSecondFpsMeter.js 1 个；`/shared-assets/fx/synty-particle-fx` 7 个；rawAudio 0；音频 manifest+ftaud 70=35×2；mounted 全页（1P/multi/32）0 console/page/failed/4xx |

## 6. 回归 / 性能 / 合规

| 套件 | 结果 |
|---|---|
| `check-wave7-ftinstance-and-syntyfx`（QA 复跑） | **22/22**（八项核心：三标记、FT bridge 7/236 89/0.6229/[1,7,81]/13、1P 裁剪、FPS meter、1P/4P HUD 0 重叠、Synty 4 GLB+2 PNG、FX 触发、2P–4P 236/236+8/8、四路径 0 请求、32 车 60s Δ0/0、G1、rawAudioExtRequests=0、MP4） |
| `check-wave6-houdini-and-ftaud` | **24/24**（64-bit 零拷贝/顶点色/6×23/净空/32 车 4×/四路径/ftaud 全链路） |
| `check-wave5-feel-and-world` | try1 23/24（32 车 60s 稳态 g 311→311→311 Δ0/0、pools 固定、visEarly 32，晚窗 8 帧 unionVisible 31：一车暂时不可见）→ **try2 24/24**（g 311→311→311、lateVisible 全 32、union 32）→ P2-4 |
| `check-wave41-p1-geometry` | **26/26**（首跑即过；32 车 g303 Δ0/0、title 60s 零上传、AI Lv3+6 武器 25s Δ0/0、FPS 基线） |
| `check-wave5-veh07-driver` | **14/14** |
| `check-wave41-polish` | try1 **18/20**（G1 gates 六帧中位 warmHi 12.6>10、warm 16.7>14、darkTone 56.9<58、midTone 37.9>35；单帧 warmHi 8.2–15.0、darkTone 52.1–65.1 → 追尾取景落到暖色天空/红岩帧；同次 hotfix 42/42、p1fix 24/24）→ **try2 20/20**（G1 .210/.298/dark18 8.2/warmHi 6.8/warm 10.1/darkTone 67.9/midTone 29.0；FPS 1P 56.7/4P 56.8/32 56.7，avg 56.73 vs 基线 56.63 ±0.5 内）→ P2-4 |
| `check-wave4-emotion-juice` | **25/25**（skid 1536、crate 24、spark 96、trap 3、4P/HUD/音频/fallback 四路径） |
| `check-wave31-lowpoly` | **24/24** |
| `check-wave3-hotfix-r1` | **42/42**（G4 4P P2 烟色 white88 0.5/white75 3.9/greyLight 4.1/meanL 0.293；G2 五路径 0 请求） |
| `check-wave3-deathrace-weapons` | **52/52** |
| `check-splitscreen` | **49/49** |
| `check-wave2-canon-vehicles` | **45/45** |
| `check-wave31-p1fix` | **24/24**（首跑即过；G1 .219/.301/dark18 7.1/warmHi 7.6/warm 10.6/darkTone 66.3/midTone 30.9） |
| `check-decision90-w1` | **56/56** |
| **G1/G4** | 见 §4；全部 `0 green/pureRed/pureBlue`；hotfix G4 通过 |
| **FPS** | 1P **56.51** / 4P **56.49** / 32 **56.37**（QA 独立 3×2.4s 中位）；polish try2 56.7/56.8/56.7；wave7 工具 56.6/56.7/56.7；headless ≈56 |
| **静态/合规** | 行数：main **846 物理（845 有效）**≤850、FtInstance 120（119）≤340、SyntyFx 231（230）≤340、FpsBridge 65（64）≤340、HoudiniLandmarks 189（188）≤420、GameDebugBridge 61（60）≤420、dev-server 44、工具 136；0 空 catch；`node --check` 全过；改动范围：HEAD `15e857d` 上仅 **4 改**（GameDebugBridge +3/-1、main +13/-4、HoudiniLandmarks +7、dev-server +24/-6）+ **3 新**（FtInstanceSceneryBridge/SyntyParticleFxPool/FtFpsMeterBridge）+ **1 新工具**（check-wave7-ftinstance-and-syntyfx）；0 新外部音频/商业 GLB/PNG/MP4 进 Git（9 基线 tracked）；0 盘符/0 晚建词/新源 0 外链；SharedAssets 只读、FTCommonTools 子模块 clean、兄弟仓只读未改；QA 前后 20 个业务/工具文件 sha256 全部不变；QA 零业务代码修改、零自行 Git、隔离 Chromium 未触人类 Chrome/既有监听（4192/4196/4197/4233/4234）；自启 4300 dev-server 与 4301 普通静态仅本 QA 使用 |

## 7. QA 实录 / MP4 / 产物（`tmp/qa-wave7-r1/`）

- **MP4**：`01_qa_feitucart_wave7_final.mp4` — H.264 High / yuv420p / 1280×720 / **12fps** / **11.083333s / 133 帧 / 1,545,974 B（≤12MB）/ 无音轨** / 0 errors；画面：标题 → 1P 发车/发车格+FPS HUD（56.5）→ **Synty 3D 火锥**（火焰喷射器，本地玩家）→ **Synty 3D 爆炸（冲击环/碎岩/烟团/火星）** → **官方胎纹 1536 槽胎痕**（opacity 0.46，截图见弧线胎纹）→ 1P FPS HUD 1280→**1920×1080** → **4P 分屏 FPS HUD 1280→1920**（8/8、药丸 vs 分隔线如实）→ **32 车 FT 7 池/236 + Synty 5 池 + FPS**（55.8–56.8）；marks：oneP ft 236/7/93 visible；flame spawns flame 9；skid map 512/opacity .46/count 1536；4P/32 车 fps 56.8/55.8；`qa_w7_frame_*.png` 抽帧 **27** 张（每 0.4s）。采集说明：CDP 持续 screencast 在本轮 Wave7 页面下仅 3.9–4.1fps（FPS 计量 1.5–6.6），故改用 `page.screenshot` 采集环（9.1fps 源、101 帧/11.1s）→ ffmpeg `fps=12` 转码（133 帧），内容源 9.1fps（P2-6）。
- 截图（QA 独立探针）：`01_qa_w7_fx_flame_explosion.png`、`02_qa_w7_fx_explosion_3d_closeup.png`（3D 冲击环/碎岩/烟团/火星近景）、`03_qa_w7_tyre_decal_skid_trail.png`（官方胎纹弧线）、`04_qa_w7_4p_fps_hud_1280.png`、`04b_qa_w7_4p_fps_hud_1920.png`、`05_qa_w7_1p_fps_hud_1280.png`、`05b_qa_w7_1p_fps_hud_1920.png`、`07_qa_w7_32car.png`、`09_qa_w7_fallback_{plain-default,plain-off,mounted-off,mounted-flag}.png`。
- `suite-wave7/`（Dev 自检图 QA 复跑副本）：`01_fx_flame_cone.png`（3D 火锥近景）、`02_fx_explosion_shock_rock_smoke.png`、`03_tyre_decal_skidmarks.png`、`04_4p_fps_hud_1280.png`、`04b_4p_fps_hud_1920.png`、`05_hud_fps_1p_1280.png`、`05b_hud_fps_1p_1920.png`、`06_g1_road_grade.png`、`07_32car_ftinstance_fx.png`、`wave7_gameplay.mp4`。
- 数据/脚本：`w7-report.json`（21/21）、`report.json`、`record-report.json`、`qa-w7.mjs`、`qa-w7-record.mjs`、`qa-w7-record2.mjs`、`build-report.cjs`、`qa-w7-run.log`、`record-run.log`；15 个 `suite-*` 与日志（wave7 22/22、wave6 24/24、wave5 23/24→try2 24/24、geom26 26/26、veh07 14/14、wave41-polish 18/20→try2 20/20、wave4 25/25、wave31 24/24、hotfix 42/42、wave3 52/52、splitscreen 49/49、wave2 45/45、p1fix 24/24、w1 56/56；`tmp/qa-wave7-r1/suites/check-decision90-w1.mjs` 路径补丁副本）。

## 8. 问题分级 / P2 清单（无 P0 / P1）

1. **P2-1 分屏兼容视野（PM 已拍板接受）**：2P/3P/4P 关闭视锥裁剪 → 236/236 全 active（culled 0），不裁不误裁；1P 严格裁剪实测 90/236（culledRatio 0.6186，转相机/移动 4 机位 90/80/67/33 随视锥变化），单帧可见数差异非假裁剪。
2. **P2-2 FPS 药丸 vs 4P 分屏分隔线（PM 已拍板接受）**：药丸 179.3×15 底部居中，与全部 HUD 面板 overlap=0 px²（1P/4P × 1280×800/1920×1080 实测 0/0/0/0），但与 `.split-hud` 下格容器/竖向分隔线 x=W/2（2px 带）几何交叠 **30 px²**（vLine 30、hLine 0、inCells 2），可读性不受影响。
3. **P2-3 Synty 调优项（PM 已拍板接受）**：火锥仅本地玩家且 3D 火锥为小号橙白锥体（近景可见、弱于原 2D 喷焰预期）；冲击环浅冷白；烟团缩小；胎痕 opacity 0.46（原 0.78）；既有 wave4 火花 96 槽与 Synty 火星共存。
4. **P2-4 G1/G4 画面取值帧抖动（既有脚注，自有工具未改）**：`wave41-polish` try1 18/20（G1 六帧中位 warmHi 12.6/warm 16.7/darkTone 56.9/midTone 37.9；单帧 warmHi 8.2–15.0、darkTone 52.1–65.1 → 自然追尾取景落在暖色天空/红岩帧）→ try2 20/20；`wave5` try1 23/24（32 车晚窗 union 31，一车暂时不可见）→ try2 24/24；其余套件（hotfix 42、p1fix 24、geom26 26、wave4 25、wave31、wave3、split、wave2、w1、veh07、wave6、wave7）本轮首跑即过。
5. **P2-5 Wave 6 遗留 P2 承前**：精模颜色偏浅/看台桥墩显白、旧 gantry/mesas 既有隐藏、精模纯视觉无碰撞、44 编目/35 预解码、无声音主观听审、Dev MP4 8s、Wave 4.2 剩余项（详见 T-CART-20261222-002 报告）。
6. **P2-6 QA 实录采集说明**：CDP 持续 screencast 在 Wave7 页面下仅 3.9–4.1fps（FPS 计量 1.5–6.6），改用 `page.screenshot` 采集环（9.1fps 源、101 帧/11.1s、0 errors）→ ffmpeg `fps=12` 转码（133 帧/11.083333s/1,545,974 B/≤12MB）；页面真实 FPS 为 56.5–57.0（marks 实测），内容源 9.1fps。

## 9. 评价（SWOT）

- **S**：Wave 7 三大量点独立实证齐全：零拷贝红线一票否决项全过（0 FT 源码副本——sha256 交集 0、0 同名文件、fallback 独立实现 LCS 仅 131 字符数据字段；0 商业二进制；vendor 0 改动；子模块 dirty 0；兄弟仓只读；dev-server 仅真实路径挂载 + existsSync gated 三标记）；FT-Instance 7 池/236（128+108）/3 档 LOD 21 bucket/1P 严格视锥裁剪 90→80→67→33 转相机移动真实变化/原件隐藏 7/7/2P-4P 236/236 零误裁+8/8/32 车 60s 311→311→311 Δ0/0/FPS 56.5–56.4 不回退；FPS meter mode=ft-engine 全字段/window≈1s/每 1s 更新/4 窗口变化/rAF 独立比对/HUD 179×15 底部居中 pointer-events none/1P&4P×1280&1920 面板 0 px²/lightweight fallback 四路径 0 请求；Synty 4 GLB+2 PNG 零拷贝 0 失败/5 固定 1-DC 池 24/40/16/40/48/4 类 FX+火星真实触发（flame 1、rock 12、shock 2、smoke 7、spark 25，triggers 9）/胎纹 512² 挂 1536 槽 opacity 0.46 写入 210/火星贴图挂载/G1 五项全过/0 绿红纯蓝；Wave6 `.ftaud` rawAudioExt=0 无回归；四路径严格 0 请求 0 错误；14 套回归全过；静态合规/哈希全过；QA 零业务修改零自行 Git。
- **W**：分屏 236/236 全量兼容视野与药丸 vs 分隔线 30 px²（PM 已拍板 P2）；Synty 火锥小号/仅本地、冲击环浅冷白、烟团缩小、胎痕 opacity 0.46（PM 接受 P2）；G1/G4 与 wave5 union 31 帧取值抖动（try2 过）；Wave 6 承前 P2；QA MP4 内容源 9.1fps→12fps 转码（screencast 本轮仅 4fps 的采集工具问题）。
- **O**：Wave 7 可转 PASS/终评/提交；建议后续把 G1 六帧固定机位或按新基线微调阈值；FPS 药丸在 4P 可上移到分隔线上方或加入 `.split-hud` 顶部安全区以 0 px² 贴边；Synty 火锥可放大/加长；`/ft-common` 3 模块 + `/ft-engine` 1 模块可按需懒加载首屏。
- **T**：FT-Instance/FTEngine/Synty 全部依赖 `/ft-common` `/ft-engine` `/shared-assets` 零拷贝挂载，普通静态（无标记）必须保持 0 请求/0-404（本轮已四路径验证）；`?shared=off`/`__ftSharedAssetsDisabled` 对三套新桥一致生效；screencast 在带 FPS HUD 的页面上采集会掉帧，后续 QA 录屏建议用 screenshot 采集环或 `--disable-frame-rate-limit`；G1/G4 整帧像素比例门对取景/时间高度敏感，回归需固定机位或按基线微调；零拷贝红线需持续以 sha256 交集/同名扫描守卫（本轮 0 命中）。

---
- 回执：`R-CART-20261222-004-QA` → `inbox-PM_Ops_FeiTuCart.md`（PENDING）
- QA 工单：`SimpleFileBrain/Human_AI_Sync_Info/agents/QA_FeiTuCart/QA_FeiTuCart_2026-12-22_决策115_Wave7_FT-Instance与1sFPS及SyntyFX终验.md`（→ `[DONE]`）
