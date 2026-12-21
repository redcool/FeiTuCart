# 工单：T-CART-20261222-001

## 1. Agent
- **角色 ID**：`Dev_FeiTuCart`（废土狂飙·研发 · DSH）
- **所属项目**：`FeiTuCart`（《废土狂飙 · 死亡飞车》`Wave 5 → Wave 6`）
- **优先级**：`P0`（夜班决策 #113 Wave 2 · 实装 6 件 Houdini 18.5 死亡峡谷商业精模宏大地标 + 接入 44 份防 IDM `.ftaud` AAA 商业 BGM/SFX！）
- **写域**：`code`（严格独占 `FeiTuCart/`；严禁改动 `SharedAssets/`、`FTCommonTools/` 及其他项目；0 商业 PNG/GLB/MP4/音频进 Git；0 盘符；0 晚建聚落词；`main.js <= 850L` 且新增/改模块 `<= 420L`、0 空 `catch`；零自行 Git；**严禁关闭人类 Chrome / 禁 `taskkill /IM chrome.exe`**！）
- **关联权威**：
  - `../SharedAssets/glb/houdini-scene-remaster/manifest.json`（只读！刚验推的 6 件 Cart 宏大精模：`cart_canyon_mesa_arch_01` `42.1×16.2×16.2m` 净空 `26.8×10.89m`、`cart_canyon_rib_tunnel_01` `28×11.1×16m` 净空 `24.4×8.57m`、`cart_ruined_highway_pylon_01` `15.2m`、`cart_scrap_grandstand_01` `17.8×9.6×8.2m`、`cart_oil_derrick_wreck_01` `18.5m`、`cart_boulder_cluster_01` `9.3×5.9×8.5m`，全员 `1 DC / minY=0 / NM=0 / 3 层顶点色`）
  - `../SimpleFileBrain/AssetDev/商业音频库与防IDM接入规范.md`（44 份 `.ftaud` 防 IDM 商业 BGM+SFX，严禁直接请求 `.mp3/.ogg/.wav`！）

## 2. 标题
`[P0·夜班决策#113 Wave 2·FeiTuCart Wave 6] 零拷贝实装 6 件 Houdini 18.5 死亡峡谷商业精模（42m红岩拱门/28m锈铁隧道/铁幕看台/断裂桥墩/抽油井/弯心巨岩）+ 接入 44 份防 IDM .ftaud AAA 商业 BGM 与重武/撞击 SFX`

## 3. 内容
在 `Wave 5`（9 宫格 UI / 残破路 / 撞碎石头残骸 / 1536 槽连续胎痕 / 全车动态驾驶员）全绿基线上，一次性完成《废土狂飙》的 **「视觉宏大地标跃升 + 商业 AAA 声景融合」**（**严格保持 Wave 5 全部回归、`32 车 Δ0/0` 稳态几何、2P/3P/4P 全格可见与四路径 0-404 零退化！**）：

1. **零拷贝实装 6 件 Houdini 18.5 死亡峡谷商业精模（扩展 `HoudiniLandmarks.js` 或拆 `HoudiniRemasterSetpieces.js` `<= 360L`）**：
   - 严禁复制 `.glb` 进仓库，通过 `/shared-assets/glb/houdini-scene-remaster/` 按需加载 6 件精模并严格保留 `vertexColors: true` 3 层 AO/积沙/锈蚀材质，同件多处采用共享几何/`InstancedMesh` 合批并支持按 `trackWidth`（`1× / 2× / 4×` 32 车超宽道）自适应等比缩扩保绝对净空不卡车：
     * **42m 层状红岩峡谷拱门（`cart_canyon_mesa_arch_01`）**：跨越赛道两处标志性高速直道/峡谷口（实测原生净空 `26.8×10.89m`，`4×` 超宽道自动横向扩幅保 32 车畅通无刮擦！）；
     * **28m 巨型锈铁肋骨隧道（`cart_canyon_rib_tunnel_01`）**：架设于赛道中段高速冲刺段（原生净空 `24.4×8.57m`，穿过时顶部光影交错压迫感极强！）；
     * **18m 废土战神杯「铁幕看台」（`cart_scrap_grandstand_01`）**：矗立在发车线外侧打造极具仪式感的死亡赛车场起点；
     * **15m 断裂高架桥墩（`cart_ruined_highway_pylon_01`）× 4~6**、**18.5m 半塌抽油井（`cart_oil_derrick_wreck_01`）× 3~4**、**弯心风化巨岩群（`cart_boulder_cluster_01`）× 8~12**：沿弯道外侧与峡谷天际线错落布置（严禁侵入路面阻碍行车，且绝不浮空！）；
   - **`?shared=off` / 普通静态服务严格 0-404**：无 `/shared-assets` 挂载时跳过加载、优雅保留原有程序化峡谷景物。

2. **融合 44 份防 IDM `.ftaud` AAA 商业 BGM + 战斗撞击 SFX（新增 `engine/src/audio/CartFtaudAudioBank.js` `<= 280L`，无缝挂入 `DeathRaceAudioSynth.js`）**：
   - **保留原有 WebAudio 动态引擎转速轰鸣、漂移尖啸与涡轮爆发**（合成器做连续物理转速声最自然！）；
   - **叠加 `.ftaud` 商业 AAA 音乐与瞬态打击音效（严格只请求 `.json` 与 `.ftaud`，`0` `.mp3/.wav/.ogg` 请求，彻底防 IDM 下载弹窗！）**：
     * 常规竞速循环播放 `bgm_combat_01`（`-16 LUFS`、音量 `0.30` 衬底不压引擎轰鸣）；大逃生铁幕逼近 / 最后 1 圈切 `bgm_boss_01`；主菜单与选车界面放 `bgm_shop_01`；
     * 75mm 重炮 / 导弹 / 爆炸 / 撞碎残骸与敌车对撞 / 拾取废料 / 界面点击叠加真实商业 `.ftaud` SFX（带并发限流防炸耳），一键 **`M` 静音同步控制 BGM + SFX + 引擎合成器**！
     * 无 `/shared-assets` 或 `?shared=off` 时自动零报错回退纯 WebAudio 合成器（0-404）。

3. **全量自检 + 高清实拍 + `<= 12MB` H.264 MP4**：
   - 新增 `tools/check-wave6-houdini-and-ftaud.mjs`：验证 6 件 Houdini 精模全载入可见（含拱门/隧道穿越无穿模无浮空、`4×` 32 车无刮擦）、`.ftaud` 真解码 `loadedBuffers >= 10`、`rawAudioExtRequests === 0`、`AnalyserNode` 非零 RMS、`M` 静音生效、G1 色阶不回归、32 车 60s 稳态几何 **`Δ0/0`**、2P/3P/4P 全格可见、四路径 0-404；
   - 独立复跑既有全部回归套件 PASS，产出 `tmp/wave6-selfcheck/` 高清实拍图（发车铁幕看台、42m 红岩拱门穿越、28m 锈铁肋骨隧道穿越、抽油井与断裂桥墩天际线、4P 与 32 车全景）与 `<= 12MB` H.264 实录 MP4，全部亲眼 `read_file` 复检 PASS 后投递 `R-CART-20261222-001-DEV` 至 `inbox-PM_Ops_FeiTuCart.md`！

## 4. 状态
- 完成时间：（待填）
- 完成度：0%

## 5. 评价（SWOT）
- （完工由执行 `PM_Ops_FeiTuCart` 与 `QA` 复验后填写）
