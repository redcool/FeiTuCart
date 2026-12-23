# 工单 — `T-CART-20261223-001`

- **agent**: `Dev_FeiTuCart`
- **标题**: `[P0·决策#117·FeiTuCart Wave 9] 全面暴露全部 10 条赛道供玩家直观选玩 + 落地完整数据驱动赛道条件解锁系统（默认试玩全开放，可一键切正式条件解锁）`
- **内容**:
  > **⚠️ 全局红线（一票否决）**：严禁关闭人类 Chrome；严禁自行 `git commit/push`；严禁把任何商业二进制或 `FTCommonTools`/`FTEngine` 源码拷贝进仓；严禁修改 `engine/vendor/FTCommonTools` 子模块；严禁写绝对盘符或晚建聚落词（0 钢骨村/0 避风谷/0 140年）；`rawAudioExtRequests === 0`（防 IDM）；`engine/src/main.js <= 850L`、新建模块 `<= 320L`、改动模块 `<= 460L`、`0` 空 `catch`；严守四路径 0-404、G1 色阶、32 车 60s `Δ0/0` 与 Wave 8 4P 切屏零退化！

  人类主理人（`gamebox1`）明确指令：**「cart 项目，把所有赛道先都暴露出来，玩家都可以选择，正常情况应该根据条件来解锁。」**
  目前 `content/data/levels.json` 已内置全部 **10 条各具特色的赛道**，但在 `menu.js` 中仅藏在一个小箭头里且缺少解锁条件体系。请高质量交付 **Wave 9**：

  1. **数据驱动的 10 赛道条件解锁表（`content/data/levels.json` → `node tools/build-data.mjs` → `engine/src/generated/LevelCatalog.js`）**：
     - 保持全部 10 条既有赛道 ID/顺序/控制点/路宽/地形零破坏，为全部 10 条赛道补充权威结构化 `unlock` 字段（`type` / `target` / `descZh`），严禁出现晚建聚落词：
       - `01 southern-wasteland`（南方荒原）：`{ type: "always", target: 0, descZh: "初始开放" }`
       - `02 grassland-ranch`（草原牧场）：`{ type: "racesCompleted", target: 1, descZh: "完成任意 1 场比赛" }`
       - `03 deep-forest`（森林 / 废土荒林）：`{ type: "top3Count", target: 1, descZh: "任意赛场获得 1 次前 3 名" }`
       - `04 subway-east`（地下铁东区）：`{ type: "kills", target: 5, descZh: "累计击毁 5 辆敌车" }`
       - `05 north-abandoned-highway`（北方废弃国道）：`{ type: "racesCompleted", target: 3, descZh: "累计完成 3 场比赛" }`
       - `06 changan-city-block`（长安城市街区）：`{ type: "wins", target: 1, descZh: "赢得 1 场冠军" }`
       - `07 east-old-arsenal`（东旧兵工厂）：`{ type: "top3Count", target: 3, descZh: "累计获得 3 次前 3 名" }`
       - `08 cell-research-institute`（细胞研究所）：`{ type: "kills", target: 15, descZh: "累计击毁 15 辆敌车" }`
       - `09 pharma-corporation`（制药公司）：`{ type: "wins", target: 3, descZh: "累计赢得 3 场冠军" }`
       - `10 desert-park`（沙漠公园）：`{ type: "escapeSurvived", target: 1, descZh: "大逃生模式存活完赛 1 次（或累计完赛 6 场）" }`
     - 运行 `node tools/build-data.mjs` 重新生成 `engine/src/generated/LevelCatalog.js`。
  2. **独立赛道解锁与生涯进度模块（新建 `engine/src/gameplay/TrackUnlockSystem.js <= 240L`）**：
     - 持久化追踪玩家 `localStorage` 生涯进度（`racesCompleted / wins / top3Count / kills / escapeSurvived`，存储不可用时安全内存降级，0 空 catch）；
     - 内置清晰模式开关：**`DEFAULT_UNLOCK_ALL_PREVIEW = true`**（**当前默认全部 10 条赛道直接开放选择试玩**！），同时支持：① 界面显式一键切换「🔓 试玩全开放」↔「🔒 正式条件解锁」；② URL 参数 `?unlock=strict` / `?unlock=all`；③ `window.__game.trackUnlocks()` 诊断探针；
     - 完赛结算时真实累计战绩并返回本局新满足条件的赛道列表 `newlyUnlocked[]`，正式模式下在结算页给出极简「🔓 新赛道解锁：XXX」徽标提示；试玩全开放模式下也能清晰看到每条赛道的「正式解锁条件与当前进度（如 `0/3`）」。
  3. **直观暴露全部 10 条赛道的可视化选关面板（新建 `engine/src/ui/TrackSelectorPanel.js <= 300L` + 轻量接入 `menu.js` & `styles.css`）**：
     - 在选人/开赛页（`select` 屏）提供清晰醒目的 **「全部 10 条赛道」可视化选关区/弹窗面板**（保留既有 `赛道` 选项并加「展开全部 10 条赛道」直达按钮，或直接在选关页清爽铺展 10 格赛道网格，**确保既有 `check-splitscreen` / `check-decision90-w1` 等全部回归键位与 DOM 选择器 100% 零破坏！**）；
     - 每张赛道卡必须直观呈现：**编号 `01~10` + 废土正名 + 根据该赛道真实 `controlPoints` 生成的 SVG 迷你赛道轮廓线 + 路宽/圈数/地形微标签 + 解锁态（试玩全开显示 `🔓 试玩开放 · 正式条件: ...`；切正式模式未达标显示 `🔒 未解锁` 且点击给出简洁条件提示不能强开）**；
     - 支持鼠标点击、键盘方向键与手柄导航，在 `1280×800` 与 `1920×1080` 下严守 **`0px` 横向溢出、9 宫格风格统一、文字精简清晰不拥挤**！
  4. **全 10 条赛道实机可玩验真与全回归**：
     - 新增 `tools/check-wave9-all-tracks-and-unlocks.mjs`：
       - 验证 UI 完整暴露全部 **10/10 条赛道**（含 SVG 轮廓线、正名、解锁条件描述）、默认试玩全开放模式下 **逐条加载实跑全部 10/10 条赛道（均 0 consoleError / 0 pageError / 0 HTTP>=400 / 赛道网格与 8 车正常可见可驶动）**；
       - 验证切至 `正式条件解锁（strict）` 模式时：Track 1 解锁、Track 2~10 锁定不可误启；模拟完赛后进度推进并真实解锁 Track 2（返回 `newlyUnlocked`）；切回 `试玩全开放` 立刻恢复 10/10 可选；
       - 验证 `1280×800` & `1920×1080` 选关面板零溢出零遮挡、四路径 `0-404`、`.ftaud` `rawAudioExtRequests === 0`、G1 色阶不回归、Wave 8 4P 切屏与既有全回归全绿；
     - 产物落盘 `tmp/wave9-selfcheck/`（含全部 10 赛道选关全景图 `1280×800` & `1920×1080`、正式解锁锁定态对比图、至少 4 条不同风格赛道实跑对比图如地下铁东区/长安街区/兵工厂/沙漠公园 + `<= 12MB` H.264 MP4），亲自 `read_file(high)` 目检过关后向 `FeiTuCart/SimpleFileBrain/Agent_Inbox/inbox-PM_Ops_FeiTuCart.md` 投递 `[PENDING] R-CART-20261223-001-DEV`。

- **状态**: `[DISPATCHED]`
  - **派发时间**: `2026-12-23 09:42`
  - **完成时间**: （待填写）
  - **完成度**: `0`
- **评价（SWOT）**:
  - （待 `PM_Ops_FeiTuCart` 验收填写）
