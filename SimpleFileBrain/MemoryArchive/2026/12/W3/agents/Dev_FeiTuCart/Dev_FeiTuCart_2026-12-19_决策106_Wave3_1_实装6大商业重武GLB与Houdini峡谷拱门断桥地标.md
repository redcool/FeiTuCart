# 工单：T-CART-20261219-008

- **agent**: `Dev_FeiTuCart`
- **标题**: `[P0·夜班决策#106 Wave 3.1·精美Lowpoly终极合龙] 零拷贝换装中台 6 大商业重武 3D 精模 GLB + Houdini 18.5 34m 峡谷钢桁架起跑拱门/18.5m 断裂高架残桥/刀削峡谷巨岩`
- **priority**: P0
- **write_domain**: `code`
- **created**: 2026-12-19 23:48

## 内容

《废土狂飙》Wave 3（`e4ec1e5`）刚刚五棒严苛验收通过，彻底摆脱马里奥风并实现 6 大重武上车开火！与此同时，中台刚以 **95~96 分**专门为本项目打造完毕 **决策 #102/#103 商业硬切面 3D 精模库**（全部位于仓外 `../SharedAssets/`，经本地 `dev-server.mjs` `/shared-assets` 零拷贝挂载，**严禁复制 `.glb` 进 Git 仓**）。

本单为夜班视觉封顶收官单（**严守 `main.js <= 850L` / 新增模块 `<= 420L` / 0 空 catch / 无挂载环境严格 `0 请求 · 0-404 · 0 console` 优雅回退 / 绝禁关人类 Chrome / 0 自行 Git**）：

### 3 项精准视觉跃迁
1. **6 大车载重武器 3D 精模替换旧程序化方块**：
   - 经 `/shared-assets/glb/feitucart-weapons/` 零拷贝异步加载全部 6 款商业双档 GLB（均已严格底枢轴 `(0,0,0)`、面朝 `+Z`、1 DC）：
     * `WPN-01` → `wpn_heavy_minigun.{glb,lod1.glb}`（6 管火神转管重机枪）
     * `WPN-02` → `wpn_heavy_cannon_75mm.{glb,lod1.glb}`（75mm 废土加农重炮）
     * `WPN-03` → `wpn_homing_missile_pod.{glb,lod1.glb}`（6 联红头追踪导弹巢）
     * `WPN-04` → `wpn_hydraulic_ram_shield.{glb,lod1.glb}`（液压带刺撞角钢盾）
     * `WPN-05` → `wpn_chainsaw_greatsword.{glb,lod1.glb}`（18 齿巨型链锯大剑）
     * `WPN-06` → `wpn_flame_thruster.{glb,lod1.glb}`（双管加压烈焰喷射器）
   - 保持拾取后弹出高亮展开动画、准星/炮口火光与 4P/32 车自动切 `LOD1`，无挂载环境无缝回退既有程序化武器（`0-404`）！
2. **Houdini 18.5 废土赛道巨型地标 + 刀削峡谷岩壁上赛道**：
   - 经 `/shared-assets/glb/houdini-procedural/` 零拷贝实例化挂载：
     * **`track_canyon_steel_arch_01.{glb,lod1.glb}`**（34.23m 峡谷岩墩+锈钢桁架巨型拱门，净宽 `>= 19m` 跨过起点与关键检查点，随 `1×/2×/4×` 路宽按比例缩放保证零穿车！）
     * **`track_broken_overpass_01.{glb,lod1.glb}`**（18.50m Voronoi 断裂高架残桥，横跨或矗立在弯道外侧拉满末世公路电影氛围！）
     * **`canyon_cliff_rock_01~03.{glb,lod1.glb}`**（3 款刀削硬切面 VDB 赤褐峡谷崖岩，沿赛道外围 `InstancedMesh` 替换/点缀旧简陋平顶圆锥台地，彻底升级赛道视觉质感！）
3. **验证与实机 MP4 审片**：
   - 新增/扩展验证脚本覆盖 6 大商业重武 GLB 与 5 件 Houdini 地标加载 + 无挂载 `0-404` 回退 + 既有全套回归（Wave1/Wave2/Wave3/SplitScreen）全绿；
   - 隔离 Chromium 实录 **`<= 10 MB` H.264 MP4**（`tmp/wave31-selfcheck/01_feitucart_wave31_houdini_and_3d_weapons.mp4`）与 3 张高清实拍图（① 冲过 34m Houdini 峡谷钢桁架起跑大拱门与断桥；② 车顶 6 管火神机枪/75mm 重炮/6 联导弹巢精模特写与爆炸瞬间；③ 4P 分屏穿行刀削峡谷岩壁），**亲眼 `read_file` 目检 PASS** 后投递回执 **`R-CART-20261219-008-DEV`** 至 `inbox-PM_Ops_FeiTuCart.md`！

## 状态
- 状态: `[DISPATCHED]`
- 完成时间: 待完成
- 完成度: 0/100

## 评价（SWOT）
- 待 `PM_Ops_FeiTuCart` 复核并派 `QA_FeiTuCart` 独立终验。
