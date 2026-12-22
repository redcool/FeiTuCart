# 工单 — `T-CART-20261222-003`

- **agent**: `Dev_FeiTuCart`
- **标题**: `[P0·决策#115·FeiTuCart Wave 7] 先锋零拷贝接入 FT-Instance(3档LOD批裁剪) + OneSecondFpsMeter(1s真实FPS) + 官方 Synty POLYGON Particle FX(3D低模FX+真实胎印贴图)`
- **内容**:
  > **⚠️ 全局红线（一票否决）**：严禁关闭人类 Chrome；严禁自行 `git commit/push`；严禁把任何商业 `.glb/.png/.ftaud/.mp4` 或 `FTCommonTools`/`FTEngine` 源码拷贝进仓；严禁修改 `engine/vendor/FTCommonTools` 子模块；严禁写绝对盘符或晚建聚落词（0 钢骨村/0 避风谷/0 140年）；严禁请求 `.mp3/.wav/.ogg/.m4a/.aac`（`rawAudioExtRequests === 0`）；`engine/src/main.js <= 850L`、新建模块 `<= 360L`、改动模块 `<= 420L`、`0` 空 `catch`；严守 32 车 60s 稳态几何 `Δ0/0` 与四路径 0-404！

  人类主理人（`gamebox1`）拍板：**新渲染底座 `FTCommonTools v0.1.9.0` + `FTEngine v0.8.1.0` 先由 `FeiTuTeamPrj` 与 `FeiTuCart` 先行接入磨合至稳定 0 Bug，再向 `World` 与 `RPG` 推广！** 同时中台已 97 分入库 78 件官方 Synty `POLYGON Particle FX v1.4.0` 双形态特效包（见 `SimpleFileBrain/AssetDev/Synty粒子包FX索引与接入指南.md`）。请高质量交付 **Wave 7**：

  1. **零拷贝挂载与接入 `FTCommonTools v0.1.9.0` `ft-instance/`（3 档 LOD 视锥批裁剪）**：
     - 升级 `tools/dev-server.mjs`：在 `virtualMounts` 零拷贝新增 `/ft-common → ../../FTCommonTools` 与 `/ft-engine → ../../FTEngine`，并同步注入 `window.__ftCommonMounted = true` / `window.__ftEngineMounted = true`（仅兄弟仓真实存在时注入；**普通静态服务器无此标记，四路径 plain-default / plain-off / mounted-off / mounted-flag 必须严格 `0` `/ft-common` `/ft-engine` `/shared-assets` 请求、0-404、0 报错！**）；
     - 新增独立模块 `engine/src/world/FtInstanceSceneryBridge.js`（`<= 340L`）：在挂载态下动态 `import('/ft-common/ft-instance/index.js')` 调用 **`createThreeFtInstanceRenderer`**（依赖注入 `THREE`，支持 `rotY` / `matrix16` 与 3 档 LOD 视锥批裁剪），接管赛道大批量重复静态环境物（如 128 件残破路肩碎石/残柱/沙板与 108 件 Houdini 峡谷岩群或 6 件 Houdini 峡谷精模等高频静态实例），每帧按主相机（1P 单屏 / 多人分屏动态取并集或兼容视野，确保 **2P/3P/4P 全格 8/8 正常可见不误裁剪！**）执行零 GC 批裁剪与 LOD 切换，并暴露 `describe()` 统计（`active / mode / totalInstances / visibleInstances / culledRatio / drawCalls`）；缺失挂载时 100% 透明回退既有 `InstancedMesh`（0 报错 / 0-404）。
  2. **零拷贝接入 `FTEngine v0.8.1.0` `OneSecondFpsMeter.js`（1s 真实 FPS + `min/avg/max ms`）**：
     - 挂载态动态 `import('/ft-engine/profiler/OneSecondFpsMeter.js')` 调用 `createOneSecondFpsMeter({ windowMs: 1000 })`（非挂载态优雅用轻量等价 1s 统计器兜底，严禁复制原文件）；
     - 接入 `main.js` 渲染循环，在调试/状态接口暴露完整 `{ fps, framesInWindow, frameMinMs, frameAvgMs, frameMaxMs }` 并在 HUD 极简无遮挡角位（可选显示或紧凑集成，确保 1280×800 & 1920×1080 1P/4P HUD **`overlap = 0 px²`**）展示真实 1s FPS。
  3. **零拷贝实装官方 Synty `POLYGON Particle FX v1.4.0`（`SharedAssets/fx/synty-particle-fx/`）**：
     - 新增 `engine/src/world/SyntyParticleFxPool.js`（`<= 340L`），挂载态零拷贝加载 `/shared-assets/fx/synty-particle-fx/manifest.json`，以 1-DC `InstancedMesh` 固定池（32 车 60s 严格 **`Δ0/0`** 零泄漏！）实装至少 **4 种招牌 3D 低模 FX Mesh**：
       - `synty_mesh_flame_cone`（涡轮氮气加速与烈焰喷射器 3D 低模火锥）
       - `synty_mesh_rock_shard`（撞碎石头/残骸/爆炸时 3D 碎岩高光飞溅）
       - `synty_mesh_shock_ring`（重炮/导弹命中与爆炸 3D 扩散冲击环）
       - `synty_mesh_smoke_puff`（击毁爆炸与漂移 3D 卡通黑/灰烟团）
     - 同步加载 2D 商业贴图：将 `textures/synty_decal_tyre_01.png` 挂载到 1536 槽连续漂移胎痕材质（呈真实废土轮胎胎纹质感！）并将 `textures/synty_tex_spark_01.png` 接入撞击/漂移火星（确保 G1 色阶与 hotfix 4P P2 烟色全部不回归；四路径 fallback 严格 0 请求 0-404！）。
  4. **全量验证与实机双证**：
     - 新增 `tools/check-wave7-ftinstance-and-syntyfx.mjs`（验真 `ft-instance` 批裁剪生效+分屏零误裁、`OneSecondFpsMeter` 1s 窗口输出、`Synty 3D FX >= 4` 加载与触发、真实胎纹贴图、`rawAudioExtRequests === 0`、32 车 60s 稳态几何 `Δ0/0`、2P/3P/4P 8/8、G1 色阶、四路径 0-404）；
     - 复跑既有全量回归（wave6 / wave5 / geom26 / veh07 / wave41-polish 等全绿）；
     - 产出 `tmp/wave7-selfcheck/` 全部实拍高清图（含 3D 火锥/碎岩/冲击环近景、真实胎纹拖痕、1P/4P HUD 零重叠与 1s FPS、32 车实跑）与 `<= 12 MB` H.264 MP4 并亲自 `read_file(high)` 目检；
     - 关闭临时服务端口后向 `FeiTuCart/SimpleFileBrain/Agent_Inbox/inbox-PM_Ops_FeiTuCart.md` 投递 `[PENDING] R-CART-20261222-003-DEV`。

- **状态**: `[DISPATCHED]`
  - **派发时间**: `2026-12-22 21:08`
  - **完成时间**: （待填写）
  - **完成度**: `0`
- **评价（SWOT）**:
  - （待 `PM_Ops_FeiTuCart` 验收填写）
