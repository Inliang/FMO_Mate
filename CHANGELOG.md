# FMO 副屏伴侣 — 更新日志

### README 保留参考引用（v1014z1，纯文档）

- 优化：把上游项目、同生态参考、设计与协议链接集中到 README 末尾「参考与致谢」，使用说明主体保持清爽。

### README 重写为纯使用说明（v1014z，纯文档）

- 优化：README 改为面向使用者的「怎么用」，聚焦快速开始、功能介绍与常见问题；技术细节移交架构/协议文档。

### 精简 README 使用说明（v1014y，纯文档）

- 优化：使用说明去掉内部实现细节（接口名、协议名、存储键名等），只保留用户能感知的操作与效果。

### 地址查网格接入 District 双源轮换（v1014x）
- 新增：地址查网格在高德与 gmya District 间按调用次数交替、失败互切，Nominatim 仍作最终兜底。

## 2026-11-22

### 新增音色切换按钮（v1014w）

- 音频链新增三档 EQ（清晰 / 柔和 / 原声），状态栏按钮按「清晰→柔和→原声」循环切换，并用 `fmo-tone` 记住选择；清晰为默认，原声为 EQ 旁通。
- 三档滤波器常驻音频图，切换走 20ms 平滑过渡避免爆音；墨屏靠字重与实描边区分档位。

### 修复 GitHub Pages 部署失败（v1014u）

- 修复：升级 Pages 部署工作流至 checkout@v5 / configure-pages@v5 / upload-pages-artifact@v4 / deploy-pages@v5，解决 Node 24 强制升级后 deploy-pages@v4 查询 artifact 返回 0 个的部署失败。

### 协议文档收尾（v1014t，纯文档）

- 更新：PROTOCOL.md 对齐实际实现——移除固件不支持的 4 个统计/版本接口，speaking_stop 改为立即清空，音频链改为逐帧 BufferSource，补 qso/beacon 事件与本地统计口径。

### 架构 / UI 设计文档重写（v1014s，纯文档）

- 更新：ARCHITECTURE 与 UI_DESIGN 两文全量重写，对齐当前代码（重连无限封顶 30s、超时 5s、轮询 30s、逐帧 BufferSource 音频链、core.js、三主题真实色值、真实断点、天气跑马灯），清除未落地的 AudioWorklet / 四象限布局等过时描述。

### README 文档补齐（v1014r，纯文档）

- 更新：当前版本标注 1014m → 1014q；文件清单补 `core.js` / `test.js`
- 新增：「调试开关」章节（`?debug` / `fmo-debug=1` 两种开启方式）

### 顶部状态栏新增「3 天天气预告跑马灯」（v1014p → v1014q）

- **需求**：状态栏中间 UTC 时钟 / 「本机」标签旁的伸缩空白区常显 3 天天气，值守时一眼扫到，不额外开页面。
- **实现（依简意白正式视觉规范）**：`index.html` 在 `.status-bar-center` 的 `#utc-clock` 与 `#net-type` 之间插入 BEM 结构 `#wx-ticker > .wx-ticker__track > 3×span.wx-ticker__seg`，三段内容完全相同、全部 `aria-hidden`，容器常驻 DOM 靠状态 class 切换避免抖动；`style.css`（独立文件，非内联）用现有设计令牌，轨道 22s linear 循环 `translateX(0 → -33.333%)`，hover/:focus-within 暂停 + title 看全文，≤980px 保留（字号降 --fs-2xs）、≤480px 隐藏。**静态降级**：项目已有 `[data-theme="e-ink"] * {animation:none!important}` 与全局 reduced-motion 会把轨道停在首/末帧露半截文本，故在这两种环境下隐藏段 2/3 与分隔符、只留「今天」一条 + `text-overflow:ellipsis`。`app.js` 扩展 `_reverseGeocodeInfo` 返回 `city`（直辖市取 `ac.province`），新增天气模块：城市优先级「设备坐标反查 → 缓存 → 北京」，5s AbortController 超时、`fmo-weather-cache` 缓存、60 分钟刷新、坐标变化重取、出错静态占位不弹错且下周期自动重试；`aria-label` 每次刷新只更新一次，不用 aria-live。`?v=1014o` → `?v=1014q` 强制刷新缓存（三处资源）。
- **文案格式**：`城市 · MM-DD 天气 · 低~高℃ · 风向风力`，如 `上海 · 11-23 多云 · 11~20℃ · 南风3级`；每条都带城市，昼夜不同写「阴转小雨」。

## 2026-11-15

### 抽取共享核心 core.js + 调试日志加开关（v=1014k → v=1014m，本次一号改动）

- **P1-4 调试日志加开关**：原 30+ 处 `[FMO-DEBUG-*]` / `[FMO-PROBE*]` 日志默认常开（热路径每条 WS 消息都打），值守屏 console 易被刷爆。新增总开关：URL 带 `?debug` 或 localStorage `fmo-debug=1` 才开启，默认关闭；统一走 `FMOCore.dbg`（core.js）。
- **P1-5 抽取纯函数 + 零依赖单测**：把反复出 bug 的「响应匹配」(`matchResponse`) 与「梅登海德网格换算」(`latLonToGrid` / `gridToLatLon`) 抽到 `core.js`（UMD 经典脚本，兼容 file:// 双击打开，也可 `require` 供 Node 测试）；新增 `test.js`（`node test.js`，零依赖、零构建），回归覆盖匹配别名、V2 `event:ok` 兜底、网格往返等，当前 18 项全绿。

### 修复网格换算潜在 bug（随 P1-5 抽出而暴露）

- `gridToLatLon`（逆运算）子网格字母表原只列 a–p（16 个），标准 Maidenhead 应为 a–x（24 个）；q–x 子网格会被错误反算。已修正，并由 `test.js` 往返用例锁定。

### 值守韧性增强 P0（v=1014k → v=1014m，本次二号改动）

- **断线重连不再静默放弃**：原 `maxReconnectAttempts=10` 指数退避到 512s 后停止重连，值守屏会黑屏。改为封顶 30s 退避后**无限重试**，状态栏持续显示「重连中」。
- **看门狗防假死**：新增 60s 定时器，若 WS 已连但 180s 内无任何数据（主 WS 轮询每 30s 保活，不会误触发），判定连接假死并强制重连。
- **全局错误兜底**：`window.error` / `unhandledrejection` 捕获未处理异常，弹错误条并**限频自动重载**（最多 1 次 / 90s，避免渲染异常导致刷新循环），状态均可从设备重拉。

### QTH 定位精度修复（v=1014m → v=1014n）

- **现象**：台站 QTH（位置名）"定位不准"——同一 4 位网格（≈100×220km）内相距上百公里的台站都显示同一个城市；例如 `PM01rf`（上海嘉定一带）显示"苏州市太仓市"。
- **根因**：`_resolveGridLocation()` 把 `grid.lzyike.cn`（仅按**前 4 位**网格查，精度市/区级、±50~100km）作为 **Tier 0 主用并直接采用**；而用完整 6 位网格反算出的精确经纬度做的高德 / OSM 反向地理编码（精度 ±几 km）虽已写好，却只作兜底——只有当 grid.lzyike.cn 失败时才走。换算本身（`latLonToGrid` / `gridToLatLon` / `_gridToLatLon` / `_computeGridDistance`）经 7 城市 + 20 万随机点 + 跨版本一致性 + 距离公式验证，全部正确，不是数学问题。
- **修复**：重排优先级为 **高德精确反查（主用）→ Nominatim 精确反查（国际兜底）→ grid.lzyike.cn 4 位免费兜底（最后兜底）**。输入统一为 6 位网格中心经纬度，QTH 精确到区/街道；结果仍按网格缓存，不重复烧高德配额。`?v=1014m` → `?v=1014n` 强制刷新缓存。

### 设备坐标弹窗新增「地址/邮编」反查（v=1014n → v=1014o）

- **需求**：坐标弹窗"网格"行下方展示由经纬度反查的**地址**与**大体邮编**，方便核对设备坐标是否填对。
- **实现**：新增 `_reverseGeocodeInfo(lat, lon)`——高德 regeo 取省/市/区地址，Nominatim 反查取 `postcode` 邮编（国际/高德失败兜底）；`_doUpdateCoordGeo` 防抖 600ms 写入 `#coord-geo`；在 `openCoordDialog`、纬度/经度 `input`、地址查网格成功后触发。新增 `index.html` `#coord-geo` 行 + `style.css` 样式。`?v=1014n` → `?v=1014o` 强制刷新缓存。

### 文档一致性修复（v1014p，纯文档）

- **QTH 反查顺序**：README / FEATURES_GAP / REFERENCES 三处的旧"grid.lzyike.cn 主用"改为现行"高德主用 → Nominatim → grid.lzyike.cn 兜底"。
- **不存在的频谱**：README / UI_DESIGN / FEATURES_GAP / ARCHITECTURE 删除"24 柱/16 段 FFT 频谱"等描述（代码从未实现，音频仅 VU 电平提亮）。
- **虚构版本 1014l**：CHANGELOG 两条改为同一次发版（1014k → 1014m 的两个子项）；git 历史证实从未存在 1014l。
- 说明：本次纯文档，未改代码，`?v` 仍为 1014o，无需强制刷新缓存。

## 2026-10-17

### 修复「上个通联」与「通联记录」不实时同步设备信息（v=1014j → v=1014k）

- **现象**：页面挂久了，通联记录最新一条还停在几天前，上个通联卡的时间与呼号也不更新——而实际上设备上一直在通联
- **根因**：`fetchQsoListAll()` 只在「建立连接」和「切换服务器」两个时机调用，之后**再也没有任何刷新**；「上个通联」卡直接取 `qsoList[0]`，源头数据停摆，连带「X天X小时前」相对时间也不刷新。设备端的 `new_qso` 事件实测并不会推送
- **修复（三层同步机制）**：
  1. **30s 轻量轮询**：搭现有 30s 定时器便车，只拉 `qso.getList` 第 0 页，发现新 `logId` 即增量合并（走 `_mergeQso`，不覆盖缓存历史）→ 补全留言/中继 → 全套重渲染
  2. **通话结束联动**：`speaking_stop` 后 5s 主动拉一次（设备写日志有几秒延迟）
  3. **回到页面标签**：`window focus` 时立即同步一次（10s 节流防刷屏）
- 无新记录时也顺手重渲染上个通联卡，**「X天X小时前」每 30s 保活**
- 轻量轮询只统计带 `logId` 的新记录并防并发重入（`_qsoPollBusy`），不会因无 ID 条目重复堆积

## 2026-10-17

### 设备坐标弹窗新增「地址查网格」（v=1014i → v=1014j）

- **背景**：设备坐标弹窗只能手填经纬度，普通用户很难知道自己位置的精确坐标
- **新增**：弹窗顶部加「地址」输入框 + 「地址查网格」按钮，输入具体地址（如"上海市黄浦区南京东路"）一键定位
  - 正查链路：**高德地理编码优先**（中文地址准确，复用已有 Key），失败自动落 **Nominatim**（OpenStreetMap，国际地址兜底）
  - 定位成功自动回填经纬度、刷新网格预览（6 位，如 `PM01rf`），状态栏显示匹配到行政区划
  - 地址框支持回车直接查询；打开弹窗时自动清空上次输入
- 实测：「上海市黄浦区南京东路」→ 31.234663 / 121.477072 → 网格 `PM01rf`
- 项目已迁移至 `E:\GitHub\fmo-secondary`，本次为迁移后首个提交

## 2026-10-15

### 修复音量调到 300% 也几乎没变化 + 新增 AGC 自动增益（v=1014h → v=1014i）

- **症状**：上一版加了音量加减，但即使拉到 300% 声音变化也不大
- **根因**：上一版同时加的限幅器**阈值设得太低（−6 dBFS）**，信号稍大就被压回去。离线渲染实测（输入 RMS −10 dBFS）：

  | 增益 | 无限幅器 | 限幅 −6dB（原） | 限幅 −1dB（现） |
  |------|---------|----------------|----------------|
  | 80%  | −12.2 dB | −10.3 dB | −12.3 dB |
  | 300% | **−0.7 dB** | **−6.4 dB** | −4.2 dB |

  原本应该有 11.5 dB 的提升，被限幅器吃掉了 7.6 dB，只剩 3.9 dB
- **修复**：限幅阈值 −6dB → **−1dB**、拐点 6 → 3、压缩比 12 → **20:1**，只在真正要削波时才介入
- **新增 AGC 自动增益**（默认开启，音量控件右侧 `AGC` 按钮可切换）
  - 按每帧 RMS 平滑逼近目标响度 **−18 dBFS**，最多补偿 **+18 dB**，响的信号最多压 **−6 dB**
  - **噪声门**：RMS 低于 −50 dBFS 视为静音/底噪，冻结增益——不会在没信号时把噪声拉满
  - 约 400ms 时间常数（每帧趋近系数 0.06），不会忽大忽小
  - 实测：输入 −29 dBFS → 自动 ×3.47；输入 −11 dBFS → 自动 ×0.57
  - 状态存 `localStorage['fmo-agc']`；按钮 title 实时显示当前倍数
  - 最终增益 = `音量% × AGC 倍数`，两者叠加
- 关闭 AGC 即为纯手动增益（100% = 原始电平）

## 2026-10-15

### 新增音量加减功能（v=1014g → v=1014h）

- **背景**：设备过来的声音偏小，而页面上其实**根本没有音量控件**——`volume` 写死 80，滑块在早前某次 UI 重构中丢失（README 里"音量调节滑块"的描述也是错的，一并更正）
- **新增控件**（Speaking Bar 静音按钮左侧）：`−` / 数值 / `+`
  - 步进 10%，范围 **0% – 300%**（>100% 即增益放大，解决"声音小"的核心诉求）
  - 鼠标**滚轮**悬停在控件上也能调
  - 点击数值一键恢复 100%
  - 音量写入 `localStorage['fmo-volume']`，刷新后保持
  - `>100%` 时数值变琥珀色（warn）提示已开增益；到 0 / 300 时对应按钮自动禁用
- **抗爆音**：音频链路改为 `source → gainNode → DynamicsCompressor → destination`，限幅参数阈值 −6dB / 压缩比 12 / 启动 3ms，大增益下压制峰值不刺耳
- **顺带修一个隐性 bug**：静音和音量按钮的点击都调了 `stopPropagation()`，事件无法冒泡到 document 上那个"首次手势后创建 AudioContext"的监听器——**如果用户的第一个操作就是点静音或音量，音频根本不会初始化**（要等点了别处才出声）。新增 `_ensureAudio()`，让这两个按钮自己触发音频初始化
- 实测（Playwright + Edge）：首次点音量即创建 `AudioContext`（running）、gain 随音量同步、静音/取消静音 gain 正确归零与恢复

## 2026-10-15

### 新增 REFERENCES.md 参考项目总清单

- 此前参考项目散落在 README 的 4 行表格和 `FEATURES_GAP.md` 的对照说明里，不成体系
- 新建 `REFERENCES.md`，按 **8 个分类**汇总全部参考来源：
  1. 直接上游（fmo-show / FmoDeck）
  2. 同生态网页端（FMO-Dashboard / FmoLogs / fmo-mobile-controller / FMO 魔方 / FMOC / FMO Console / FMO 设备信息统计）
  3. 官方开源工具集（BG5ESN：APRS 远控 / GPS 定位 / 日志签名验证 / sqlite→ADIF / 黑名单库）
  4. 地图查询与数据服务（APRS 实时地图 / FMO Tracker / maidenmap / grid.lzyike.cn / qrz.com / 台网点名 / V4 公告接收站）
  5. 集群与服务器管理（西南集群 / 洛凯探针 / 彩云之南 ×2）
  6. 硬件与结构件（开源背板 V2.00 / 三合一背板 / 伴侣与网关 / M5CORE / 竖版伴侣 / PAB 背板 / 军旅外壳）
  7. 文档与教程（官方文档站 / 使用说明书 / 产品指南 / 教程合集）
  8. 设计参考（UI UX Pro Max / awesome-design-md / Dribbble / React Bits）
- 资料来源：社区维护的 [FMO 工具导航](https://fmo.net.cn/) 与各项目 GitHub 仓库
- README 参考项目章节同步扩写并指向总清单；文件结构补 `REFERENCES.md`

## 2026-10-14

### 收敛入口 + 修复 QRZ 弹窗拦截（v=1014d → v=1014g）

三轮改动都是"去掉重复入口 / 修静默失败"，界面更干净，功能更好用。

- **移除 ADIF 导出，保留设备备份**（1014d → 1014e）
  - 通联记录面板上「导出 ADIF」与「备份」职能重叠；保留备份，它走设备原生 `POST/GET http://<host>/api/qso/backup`，拿到的是**设备上的完整原始日志**，比前端拼装的 ADIF 覆盖面更全（本机清过缓存、换过浏览器也不丢）
  - `index.html` 删除 `#panel-export-btn`；`app.js` 删除 `_parseTimestamp()` / `_freqToBand()` / `_buildAdifString()` / `exportQso()` 及其事件绑定（约 120 行）
  - 后续若需要 ADIF，走 H6 路线：备份的 `.db` 用官方 `FMO-sqlite-2-adif` 离线转换，比前端拼装准确

- **移除迷你 QRZ 图标按钮，统一为点击呼号查询**（1014e → 1014f）
  - 「最近发言」和「TOP20」里呼号旁的迷你地球图标，与"点击呼号 → QRZ"是同一个功能
  - 删除 `renderRecent` / `renderRank` 中拼接的 `<button class="qrz-mini">`、只为图标服务的 `_QRZ_SVG` 常量及其 CSS
  - `_qrzUrl` / `_openQrz` / `_bindQrz` 保留，呼号链接仍靠它们工作

- **修复 QRZ 弹窗被拦截时静默失效**（1014f → 1014g）
  - 现象：当前呼叫卡的 QRZ 地球按钮点了没反应
  - 排查：真实浏览器实测（Playwright + Edge），`window.open` 正常调用、新标签页正常打开——**代码逻辑没坏，坏在打开方式**：`window.open(url, '_blank', 'noopener')` 带 features 参数会被浏览器当作"脚本弹窗"，在弹窗拦截器 / iframe 沙箱环境下被**静默拦截**，且 `'noopener'` 使返回值恒为 `null`，连"被拦了"都感知不到
  - 修复：新增通用 `_openExternal(url)` 降级链
    1. `window.open(url, '_blank')` 不带 features，返回 `null` / 抛异常即判定被拦截
    2. 被拦截时降级为**临时 `<a target="_blank" rel="noopener noreferrer">` 导航**（与备份下载同款机制，更抗拦截）
    3. 仍失败则 toast 提示手动访问链接
  - QSO 列表"点网格 → 跳 `map.fmo.net.cn`"同步切到 `_openExternal`

## 2026-10-14

### 新增 C2 IndexedDB 持久化 + E2 多维排行榜（v=1014d）

- **C2 本地持久化（IndexedDB）**
  - 新建库 `fmo-mate` v1：对象仓库 `qso`（keyPath `logId`）+ `meta`（服务器列表、本机呼号、保存时间）
  - **启动时先渲染缓存**：`loadCache()` 在 `init()` 里载入本地 QSO / 服务器列表并立即渲染，界面不再空白等待
  - **增量合并**：`fetchQsoListAll()` 不再整体覆盖 `qsoList`，改用 `_mergeQso()` 按 `logId` 合并（新数据覆盖旧数据），缓存中更早的历史记录不会被丢掉
  - **翻页提前停止**：逐页统计新 `logId` 数，某页**全部命中缓存**即停止翻页——日志越多省得越多（此前每次切换服务器都要从头翻完全部页）
  - **防抖写盘**：`_scheduleCacheSave()` 1.5s 防抖，`_IDB_MAX = 5000` 上限，超过 1.5 倍时裁剪最旧记录
  - **可管理**：设置弹窗新增「本地缓存」行显示已缓存条数与更新时间，以及「清空缓存」按钮
  - 不支持 IndexedDB 的环境（隐私模式等）会静默降级，不影响主流程

- **E2 排行榜多维度**
  - TOP 面板 tab 由 2 个扩到 **4 个**：`TOP20`（呼号）/ `老友` / `网格` / `中继`
  - 新增通用 `_buildRank(kind)` + `renderRank(kind)`，`renderTopCallers()` 降级为 `'callsign'` 维度的兼容别名
  - **网格维度**：取网格前 4 位（方块级，如 `PM01`），右侧显示该方块的 QTH 地名
  - **中继维度**：按中继名聚合，**点击名字直接切换服务器**（复用 A4 的 `_switchToRelay`）
  - `.panel-tab` 内边距 9→7px，容纳 4 个 tab

## 2026-10-14

### 网格→QTH 改用免 Key 服务 + 修正过滤半径语义（v=1014c）

参考 [fmo.feel101.com](https://fmo.feel101.com/product.html)「FMO 魔方」与官方文档站后做的两项修正：

- **H1：网格 → 行政区划改用 `grid.lzyike.cn`（Tier 0）**
  - `GET https://grid.lzyike.cn/api/grid2addr/<GRID4>` → `{retcode, data:{country, province, city, district, township}}`
  - **免费、无需 Key**。此前 Tier 1 用的高德 Key 有每日配额，超限会返回 `CUQPS_HAS_EXCEEDED_THE_LIMIT` 导致 QTH 全部退化成网格码
  - **只取前 4 位网格查询**：实测 6 位精度（如 `PM01xc`）该服务只返回国家，4 位（`PM01`）才返回省市县
  - 高德降为 Tier 1、Nominatim 仍为 Tier 2，三级兜底不变
- **B7 语义修正**：官方使用说明书明确「过滤器是以网格为中心、以过滤器为**半径**画的一个圆，圆内服务器保留、圆外过滤掉」
  - UI 标签 `服务器过滤器` → `过滤半径`，下拉项改为 `0 · 不过滤 / 1 级 … 8 级`，并补 title 说明

### 新增 C1 日志备份 + E1 老朋友页（v=1014b）

- **C1 FMO 日志全量备份下载**
  - 通联记录面板头部新增「备份」按钮 → 弹出备份对话框，显示实际请求地址 `http(s)://<host>/api/qso/backup`
  - 协议跟随当前页面（`https` 页面用 `https`，避免混合内容被拦）
  - 「开始导出并下载」：隐藏 iframe 提交 POST 触发设备导出（**不受 CORS 限制、不跳走当前页**）→ 倒计时 4 秒 → 新标签页 GET 下载（跨域导航不受 CORS 限制，由浏览器按 `Content-Disposition` 落盘）
  - 「直接下载」：跳过 POST，只做 GET 下载（设备导出未完成时再点一次即可）
  - 页面以 `https` 打开时（如 GitHub Pages）自动跳过 iframe POST 步骤并给出说明
  - 依据：FmoLogs `fmoBackupService.ts`（`BACKUP_PATH = '/api/qso/backup'`，其 web 平台同样走「POST 触发 + GET 下载」，失败即回退纯 GET）

- **E1「老朋友」页**
  - TOP 面板头部改为「TOP20 / 老朋友」双 tab（`.panel-tabs`），两个视图共用同一块面板空间，不破坏单屏布局
  - 老朋友按呼号聚合（`_buildFriendsList()`）：通联次数、最近通联（相对时间）、首次通联日期、网格/QTH
  - 今日已联的友台左侧 accent 高亮 + ★ 徽标；自己的呼号打「您」标签
  - 点击任一友台 → 弹出与该友台的全部通联历史（时间 / 网格 / 留言 / 中继），每行可再点开 A7 详情弹窗
  - 「在记录中筛选」一键把该呼号填入 A6 搜索框
  - 数据刷新统一走 `_refreshTopPanel()` 按当前 tab 分派渲染

## 2026-10-14（B 级收尾）

### B 级收尾：实现 B1 / B3 / B6 / B7 / B8，主动放弃 setUrl · setPort（v=1014a）

- **B1 服务器名称**：`config.setServerName`（≤31 字符），弹窗打开时 `getServerName` 预填
- **B3 黑名单**：`config.setBlacklist`，前端校验 `/^[A-Z0-9, ]*$/` 且 ≤511 字符；长字段改用标签上置的堆叠布局
- **B6 QSO 祝福语 / 登录公告**：`setQsoBestWish`（TextEncoder 实测 ≤64 字节）/ `setServerLoginAnnouncement`（≤127 字节）
- **B7 服务器过滤器**：`setServerFilter`，0-8 整数下拉（含「不修改」）
- **B8 广播服务器 / 广播用户**：`setBroadcastMode(kind)` 两个即时按钮。这两个接口无参数、也无对应 getter，无法回显当前模式，弹窗内以说明文字标注
- **读取端扩展**：`openDeviceConfig()` 的并发 getter 从 7 个扩到 12 个（+ `getServerName` / `getServerFilter` / `getQsoBestWish` / `getServerLoginAnnouncement` / `getBlacklist`）
- **新增诊断 `probeConfigApi()`**：逐个探测 13 个 `config` getter 并打印 ✅/✗ 清单。用法：URL 加 `?probe=config`，或控制台 `FMO.probeConfigApi()`。固件未实现的方法据此可从界面移除
- **主动放弃**：`config.setUrl` / `config.setPort` —— 修改设备上游地址，改错即掉线，设备就在手边，网页端收益低风险高，不做 UI
- 版本串 `?v=0911b` → `?v=1014a`

## 2026-10-11

### 新增 A1 / A2 / A3 / A4 / A7 / B2 / B5 / B9 八项功能（v=0911b）

- **A1 上一台 / 下一台切换**（`switchServerStep(dir)` / `_syncCurrentServer()`）
  - 服务器卡片顶部新增 ‹ › 两个导航按钮，调用官方 `station.prev` / `station.next`
  - 切换成功后自动 `station.getCurrent` 同步名称/UID → 刷新列表高亮 → 重载 QSO 列表
  - 未连接或列表为空时按钮自动禁用
- **A2 显示当前服务器 UID**（`_updateCurrentServerBar()`）
  - 服务器卡片顶部新增「当前中继条」：`‹  名称  #uid  ›`
  - **顺带修复**：`#server-name-display` 元素此前在 HTML 中根本不存在，`_showServerInfo()` 一直空转；现已补上并统一由 `_updateCurrentServerBar()` 管理
- **A3 最近活跃服务器**（`_pushRecentServer` / `renderRecentServerChips` / `_loadRecentServers`）
  - `localStorage['fmo-recent-servers']` 保存最近 6 个使用过的中继（uid + name + ts）
  - 卡片顶部横向 chip 条，点击一键回切；当前项高亮；已下线/不在列表中的项自动隐藏
- **A4 点击中继名直接切换**（`_switchToRelay(name)`）
  - 通联记录的中继列、最近发言的中继标签均可点击（虚下划线 + 悬停变色）
  - 先按名称精确匹配；命中多个同名中继时提示各 uid 让用户在列表中按 ID 选；未命中给出提示
- **A7 QSO 详情弹窗**（`openQsoDetail` / `closeQsoDetail`）
  - 点击通联记录整行弹出（内部可点元素如呼号/网格/留言/中继除外）
  - 字段：呼号 / 本机 / 网格 / QTH / 频率 / 距离 / 方位 / 中继 / 通联次数 / 时间 / 留言
  - 缺失字段用 `qso.getDetail(logId)` 按需补齐并写回缓存；底部「筛选该呼号」直接填入 A6 搜索框
- **B9 + B5 + B2 设备配置弹窗**（工具栏新增「设备」按钮）
  - 打开时并发读取 7 个 getter 预填：`getUserPhyDeviceName` / `getUserPhyAnt` / `getUserPhyAntHeight` / `getUserPhyFreq` / `getAprsRemark` / `getAprsType` / `getPasscode`
  - 写入时只提交有变动的项：B9 `setUserPhyDeviceName`、B5 `setUserPhyAnt` / `setUserPhyAntHeight` / `setUserPhyFreq`、B2 `setAprsRemark` / `setAprsType` / `setPasscode`
  - 前端校验：天线高度 0-100000m、频率 0-1000MHz、APRS 备注 ≤63 字节（TextEncoder 实测）、Passcode `/^(-1|\d{5})$/`
  - 额外「重启 APRS」按钮（`config.restartAprsService`）；写入成功后自动 `fetchDeviceInfo()` 刷新 KPI
- 版本串 `?v=0911a` → `?v=0911b`

### 新增 A5 / A6 / A8 / B4 / E5 五项功能（v=0911a）

- **A5 呼号跳转 QRZ**（`_qrzUrl` / `_openQrz` / `_bindQrz`）
  - 通联记录、最近发言、TOP20 三处的呼号变成可点链接，点击新标签打开 `https://www.qrz.com/db/<CALL>`（自动去除 SSID）
  - 当前呼叫卡片新增 QRZ 图标按钮 `#ac-qrz-btn`，无呼号时自动禁用
  - 最近发言 / TOP20 悬停时浮现迷你 QRZ 图标；点击 QRZ 不再触发"复制呼号"
- **A6 QSO 搜索**（`qsoSearch` / `_filteredQsoList()`）
  - 通联记录面板头部新增搜索框 `#qso-search`，实时匹配呼号 / 网格 / QTH 地名 / 中继名 / 留言
  - 聚焦时宽度 118→150px 展开，`×` 清除按钮，Esc 清空
  - 面板计数在搜索态改为「命中数/总数」，无命中显示提示文案
- **A8 今日已联 ★ 标记**（`_todayContactedSet()` / `_todayBadge()`）
  - 按本地日期比对 QSO 时间戳，今日已通联的呼号在通联记录 / 最近发言 / TOP20 均显示高亮 ★ 徽标
- **B4 设备坐标独立显示 + 写入**
  - KPI 行新增独立「坐标 / GRID」卡片 `#coord-card`，显示 `31.2304°N 121.4737°E` 形式，悬停显示梅登海德网格
  - 点击弹出坐标弹窗 `#coord-overlay`，输入经纬度实时预览网格，回车或「写入设备」调用 `config.setCordinate`
  - 写入成功后更新 `_myLat/_myLon/myGrid` 并重算方位 / 距离（SpeakingBar + 上个通联卡）
- **E5 UTC / 本地双时钟**
  - 状态栏 `#live-clock`（本地）旁新增 `#utc-clock`，带 `UTC` 前缀（`::before`），点击复制 UTC 时间
  - `_startClock()` 同一 tick 内同时刷新两个时钟
- 版本串 `?v=0909p` → `?v=0911a`

### 移除收藏功能 + 输出功能缺口清单

- **移除本地收藏**：`index.html` 删掉收藏筛选按钮组；`style.css` 删掉 `.fav-star` / `.fav-filter-*` 样式；`app.js` 删掉 `favServers` / `_favOnly` 状态与 `loadFavServers` / `saveFavServers` / `isFavServer` / `toggleFavServer` / `setFavFilter` 五个方法
  - 原因：已核实 **FMO 设备协议无收藏接口**（`station` 域仅 `getListRange / getCurrent / setCurrent / next / prev`，列表项只有 `uid` 与 `name`），本地收藏无法与设备同步，多端会不一致
  - `probeFavoriteApi()` 诊断函数保留，仍可通过 `?probe=fav` 或控制台 `FMO.probeFavoriteApi()` 调用
- **新增 `FEATURES_GAP.md`**：对照 FMO-Dashboard / FmoLogs / FmoDeck / fmo-show 与官方 API v2 文档，梳理出 A~G 七级共 30 项缺失功能，并给出建议实施顺序

### 服务器列表：滚轮全量浏览 + 显示服务器 ID（v=0909o / app.js v=0909j）

- **移除折叠/展开按钮**：`renderServerSidebar()` 不再把列表裁成 5 条，改为全量渲染所有中继（当前服务器始终置顶）
- **滚轮直接浏览**：列表容器 `.server-list-sidebar` 自带 `overflow-y: auto`，鼠标滚轮即可查看全部，无需点击「展开全部」
- **删除 `_serverExpanded` 状态**与 `#server-toggle-btn` 点击逻辑；`#server-list-footer` 置空
- **右侧标签改显服务器 ID**：`U-- 在线` → `#<uid>`（`s.uid ?? s._id ?? s.id`）；在线数不再丢失，移入悬停 `title` 提示（格式：`服务器名 · ID #xxx · U在线数`）
- CSS 新增 `.server-list-footer:empty { display: none }`，避免空 footer 残留分隔线

### UI 全站重构：Design Token 体系 + 霓虹绿 HUD（v=0909a ~ v=0909n）

**Design Token 体系**

- `style.css` 整体重写为 Token → Primitives → Components → Responsive 四层架构（2741 行 → ~1950 行）
- `index.html` 删除头部约 170 行 `!important` 防御式覆盖块（493 行 → 313 行）
- 补齐缺失 id：`#settings-heading` / `#last-refresh` / `#sb-audio-icon` / `#server-list-footer`
- Token 覆盖：三主题（light/dark/e-ink）、8 级字号、8 级间距、6 档圆角、3 档阴影 + 焦点环 + 动效曲线；所有数字字段启用 `tabular-nums`

**霓虹绿 HUD 主色（v=0909d 起）**

- 深色主题 `--accent: #00E676`，浅色 `--accent: #10B981`，替代原暖琥珀
- `--accent-glow` / `--live` / `--sh-focus` / `--glow`（径向光晕）全部跟随主色
- Speaking 卡当前发言时叠加霓虹绿径向光晕，营造 control-room 观感

**一屏显示（不再需要下拉页面）**

- `.app-wrapper` 改 CSS Grid：`grid-template-rows: auto minmax(220px,1.55fr) minmax(120px,0.78fr) auto`
- `body { overflow: hidden }`，各面板内部独立滚动
- 垂直行间距 `row-gap: 18px`（水平保持 `--gutter: 14px`）
- ≤980px / ≤660px 高度自动回退为普通滚动，避免内容压扁

**Speaking 卡（当前呼号）精简与强化**

- 删除底部三张详情卡（中继/服务器、频率/高度、QTH/网格）——这些信息在 QSO 列表、上个通联、服务器列表中均已存在
- 巨型呼号独占视觉中心：`clamp(56px, 8.6vw, 104px)` + `text-shadow: 0 0 40px var(--accent-glow)`
- 计时器 + 刷新按钮 + 音频电平合并为单行低调胶囊 `.ac-subline`
- 隐藏 `.contact-tags`（"已通联"行）；count-badge / grid-pill 缩至 18px/10px 让位给呼号
- 罗盘移至 hero 右上角绝对定位并放大：圆 `44→64px`、箭头 `15×20→22×28`、方位文字 `13→20px`、距离 `11→13px`

**新增交互**

- **静音/放音按钮**：原音频电平图标改为可点击按钮，`toggleMute()` 切换 `isMuted` 并同步 `gainNode.gain.value`；图标在「扬声器 ↔ 带斜杠」间切换，静音态呈琥珀色（`--warn`），悬停提示「已静音，点击放音」
- **刷新按钮**：`#ac-refresh-btn` 绑定 `window.location.reload()`，图标不变

**信息展示优化**

- **QTH 地名**：`#sb-grid` 网格标签优先显示梅登海德网格反查后的地名（如「甘肃省兰州市安宁区」），解析完成前回退显示网格码，悬停 `title` 保留原始网格；标签移至呼号右下角并放大字号（10→12px）
- **顶部状态条**：删除「呼号 正在守听」描述（`#command-desc` 及其赋值逻辑与样式），时间胶囊 `live-clock` 左移至状态文本与访问方式标签之间
- **TOP20 进度条**：颜色由硬编码 hex 改为绑定 `var(--accent)` / `var(--accent-soft)` / `var(--accent-line)`，跟随主题

## 2026-07-25

### 整站 UI 重构：三主题体系 + 新布局 + 细节打磨（v=0725a ~ v=0725g）

**CyberGuard 赛博青暗色主题（v=0725a）**
- 全新暗色主题，以赛博青（Cyber Cyan）为主色调
- CSS 变量体系：`--accent: #00e5ff` 贯穿全局
- Status Bar / 卡片 / 按钮 / Speaking Bar 全面适配

**布局重构：三段式信息流（v=0725d）**

三段式纵向布局替代旧网格布局：

| 区域 | 类名 | 内容 |
|------|------|------|
| 顶部 | `.status-bar` | KPI 卡片行（CALL / UID / 天线 / 固件）融入 Status Bar |
| 中段 | `.middle-split` | 左：Speaking Bar（当前发言者）+ 右纵列（上个通联 + 服务器卡片） |
| 底部 | `.bottom-panels` | 最近发言 \| QSO 通联记录等宽分栏 |

- 旧类名 `dashboard-grid` / `dashboard-side` / `bottom-split` / `bottom-row` 全部移除
- `.kpi-row` 改为 `.status-bar .kpi-row` 紧凑样式

**三主题体系更新**
- **Steel**：工业风浅色主题（默认），金属灰 + 雾蓝色点缀
- **CyberGuard**：赛博青暗色主题
- **E-ink**：高对比度黑白主题，适配墨水屏
- 三套主题同步覆盖新布局所有断点（≤1200 / ≤900 / ≤480 及横屏）

**细节打磨**

- **Speaking Bar 布局**（v=0725f）：`.ac-hero` 呼号区 `flex:1` 垂直居中，`.detail-card` padding 收窄贴底
- **页脚单行布局**（v=0725e）：51la 统计左对齐 + GitHub / Envo 链接右对齐，`flex space-between`
- **服务器列表铺满卡片**（v=0725g）：`.server-list-sidebar` 改为 `flex: 1; min-height: 0`，自动占满剩余空间
- **最近发言与 QSO 行高统一**：`.recent-item` 由双行改为单行布局，字号与 padding 对齐 `.qso-row`
- **51la 访客统计**：页脚集成 51la 统计代码

### 最近发言卡片 memo/relay 全链路修复 — 追溯式补全（v=0721c → v=0722a）

**根因**：发言记录创建时（`speaking_start` / `qso.callsign` with `isSpeaking`）未携带 memo/relay 字段，后续的 QSO 查找补全因两个原因失败：① QSO 列表在发言事件到达时可能尚未加载；② `_enrichQsoDetails` 仅补全前 15 条 QSO，命中未补全条目时 `renderRecentSpeakers` 的兜底查询仅做本地字段提取，没有异步 fetch。

**修复**：不再追加新的兜底逻辑，而是将发言记录补全嫁接到 QSO 数据的同一加载生命周期：
- 新增 **`_enrichSpeakingRecords()`**：在 `fetchQsoListAll` 中 `_enrichQsoDetails()` 完成后立即调用


- 逻辑：遍历 `_speakingHistory` → QSO 匹配 → 本地字段提取（已补全的直接命中）→ 未补全的按 `logId` 并发拉取 `qso.getDetail`
- 补全完成后调用 `renderRecentSpeakers()` 刷新 UI

### 最近发言卡片 memo/relay 数据路径对齐 QSO 卡片（v=0721b → v=0721c）

- **`_getQsoMemoRelay(item)`**：统一 memo/relay 字段提取链，与 `renderQsoList` 完全一致
  - memo: `toComment → memo → message → msg → text → content`
  - relay: `relayName → serverName → stationName → relay → gateway`
- **`_fetchQsoMemoRelayByLogId(logId)`**：按 logId 获取 QSO 详情（带缓存），用于未补全的 QSO 记录
- **`_addSpeakingRecord` 改为 async**：先走本地字段提取，QSO 未补全时通过 `qso.getDetail` 拉取 memo/relay
- **`renderRecentSpeakers`**：两个 QSO 兜底查询全部改用 `_getQsoMemoRelay`，字段链与 QSO 卡片一致

### APRS BEACON 频率/高度解析 + 最近发言卡片字段补全（v=0704e → v=0721a）

- **频率/高度卡片**：新增 APRS-IS APFMO4 BEACON 消息解析。`_processEvent` 监听 `event: beacon` 事件，`_parseBeaconPayload` 从逗号分隔载荷中提取 `FREQ:`（4位小数 MHz）和 `HEIGHT:`（整数米），同时更新频率卡片和设备信息条。`_extractFreqFromEvent` 新增 Tier 1 优先级：先尝试 APRS BEACON 载荷格式匹配，命中后直接返回，未命中再回退到 JSON 字段提取
- **最近发言卡片**：重构为与通联记录卡片一致的六列布局——呼号、网格（可点击地图）、QTH 地理位置、留言、中继/服务器、相对时间 + 通联次数徽章。`_addSpeakingRecord` 自动从 QSO 历史中查找匹配呼号补全 memo 和 relay 字段
- **CSS**：新增 `.recent-accent` / `.recent-callsign` / `.recent-grid-cell` / `.recent-qth-cell` / `.recent-memo-cell` / `.recent-relay-cell` / `.recent-time` / `.recent-cell-empty` 样式类，与 QSO 行风格统一；移除旧的 `.recent-index-bg` / `.recent-main` / `.recent-callsign-line`

## 2026-07-04

### 移动端 / 平板端响应式优化 + 横竖屏切换（v=0704a → v=0704b）

- 四层响应式断点：≤1200px（小桌面）/ ≤900px（平板）/ ≤480px（手机竖屏）/ 横屏≤500px
- 移动端新增横竖屏切换按钮（⇅），`mobile-landscape` class 强制两栏布局，localStorage 持久化
- 左栏活跃联系人卡：bearing-panel 改为内联布局，ac-hero 改为水平排列，详情卡弹性换行
- 所有断点统一紧凑字号/间距/圆角，设备信息条 tablet 以下自动折行

### 三主题切换 + ADIF 中继信息导出（v=0628g → v=0704a）

- 右上角"视图"按钮替换为暗/亮/墨三主题切换按钮，CSS 变量覆盖实现浅色和水墨屏主题
- `_applyTheme()` 切换 `data-theme` 属性 + 按钮 active 态，localStorage 持久化
- ADIF 导出 COMMENT 字段加入中继信息（Relay:xxx）
- 删除底部 ICP 备案信息，README.md 排版美化

## 2026-06-28

### QSO 留言/中继 getDetail 响应路径修正（v=0628f → v=0628g）

- 上轮修复 `_enrichQsoDetails` 取 `r.value.data` 合并到 QSO 列表项 — 但 `send()` 返回完整消息体 `{ type, subType, data: { log: {...} }, code }`，`data.log` 才是真实 QSO 记录
- 修正为 `r.value.data.log`，加 `code === 0` 校验和异常日志
- 参照 FMO-Dashboard 的 `detailResponse.log` 数据路径确认此修复

### QSO 留言/中继通过 getDetail 逐条补全（v=0628e → v=0628f）

- 根本原因：V2 API `qso.getList` 只返回 `{logId, timestamp, toCallsign, grid}` 四个基础字段，完全不包含 `toComment`/`relayName`，之前追加字段名提取链是无效修复
- 方案：新增 `_enrichQsoDetails()` — 对列表前 15 条 QSO 逐条调用 `qso.getDetail` 获取完整记录，以 `_qsoDetailCache` 缓存避免重复请求，并发度 5
- `RESPONSE_ALIASES.qso` 追加 `getDetail: 'getDetailResponse'`
- 版本号 bump 至 v=0628f

### QSO 留言/中继字段名修复 + 版本号 Bump（v=0628d → v=0628e）

- QSO `renderQsoList()` 中留言字段提取链遗漏 `toComment`，中继字段提取链遗漏 `relayName`，导致 FMO V2 API 返回的留言和中继数据始终显示为空 → 在提取链前端追加 `toComment` 和 `relayName`
- 证据来源：FmoLogs 开源项目 `ColumnNames: { toComment: '留言', relayName: '中继' }`
- 版本号 bump 至 v=0628e 强制刷新缓存

### 版本号 Bump（v=0628c → v=0628d）

- 搜索弹窗 `$` 修复已部署但浏览器缓存旧版本（v=0628c），错误持续复现 → bump 版本号强制刷新缓存

### 服务器搜索弹窗修复（第二轮：$ 未定义）

- `_renderSearchPopup()` 中使用了 `$('...')` 简写，但 `$` 仅在 `bindEvents()` 内局部定义，导致 `ReferenceError: $ is not defined`，搜索弹窗完全无法渲染 → 替换为 `document.getElementById()`
- 根因与第一轮 `<button>` 非法嵌套修复叠加，两者共同导致搜索功能失效

### 服务器搜索弹窗修复（第一轮） + AMap Key 加密

- 服务器搜索弹窗 `server-search-popup` 原本嵌套在 `<button>` 内，违反 HTML 规范导致浏览器自动修正 DOM 结构，弹窗脱离定位上下文无法正常工作 → 将 `<button>` 改为 `<div>`，弹窗恢复正常
- 高德 API Key 明文硬编码于 `app.js` → 采用 XOR+Base64 混淆方案（seed=`FMOSECURE2026`），新增 `_getAmapKey()` 解码方法，`_AMAP_KEY` 常量替换为 Base64 混淆值，所有 API 调用改用 `_getAmapKey()` 获取真实 Key
- 提交 1615bf5

### 上个通联卡片呼号裁切修复

- `.dashboard-side` 宽度 260px → 280px，为三列网格提供更多空间
- `.prev-info-item` 水平 padding 10px → 6px，节省 8px 左右空间
- `.prev-info-value` 字号 15px → 14px，添加 `overflow:hidden` + `text-overflow:ellipsis` 兜底
- `.prev-info-item` 新增 `min-width:0` 防止网格项撑破容器
- 内容区从 ~55px 增至 ~70px（+27%），彻底解决 6 位呼号被截断问题

### 仪表盘布局优化：呼号卡片右边框左移 + prev-card 空间扩展

- `.active-contact-card` 新增 `max-width: calc(100% - 288px)`，右侧留出 20px 呼吸空间，避免呼号卡片贴边到 sidebar
- `.dashboard-side` 宽度从 250px 增至 260px，为右侧卡片内容提供更多展示空间
- `.previous-card` `max-height` 从 130px 增至 210px，3 列网格信息（呼号/网格/时间）不再被截断
- 移动端 `.active-contact-card` 添加 `max-width: 100%` 覆盖桌面约束
- 提交 b9acf68

### 修复地理编码重复请求导致 API 耗尽 & QTH 全量回退

- 分析设备日志发现 `_resolveGridLocation` 被 `renderQsoList` 和 `fetchQsoListAll.all.forEach` 双重调用，同一网格码在缓存写入前（异步间隙）通过两次 cache check，导致 2x Amap + 2x Nominatim = 4 个请求/网格码，15 条 QSO = 60+ 并发地理编码请求
- 新增 `_gridLocationPending` Set 追踪进行中的异步调用，彻底消除重复请求
- 当 Amap 和 Nominatim 均失败时，将网格码本身缓存为 fallback（避免无限重试并保证 QTH 列至少显示网格码而非 `--`）
- 异常路径 finally 块确保 `_gridLocationPending` 清理，防止死锁
- 提交 (待提交)

- `_AMAP_KEY` 属性从未定义（提交 `2aa9f31` 删除后未恢复），导致 29 次 `INVALID_USER_KEY` 错误，所有逆地理编码回退到 Nominatim 超时
- AudioContext 在页面加载时创建（无用户手势），触发浏览器 60+ 次安全警告。改为延迟到首次交互时初始化
- HTTPS 页面连接 `ws://` 触发 Mixed Content 警告。新增自动检测 `location.protocol === 'https:'` 升级到 `wss://`
- 提交 9bcee4e

### 回滚 ws→wss 自动升级（关键回退）

- commit 9bcee4e 的 Mixed Content 修复导致所有 WebSocket 连接全线断开（ERR_CONNECTION_RESET）
- 根因：FMO 设备（192.168.1.13）仅支持纯 ws://，不支持 wss://
- 三个端点（/ws, /events, /audio）同时失效，整个 App 不可用
- 回滚为直接使用 `this.protocol`，Mixed Content 警告不影响功能
- 提交 055a83f

### 逆地理编码双层 Fallback 重构

- BigDataCloud API 已彻底不可用（400），且 fetch() 非抛异常导致 fallback 永不触发
- **移除** BigDataCloud 分支和 `_amapJsonp` JSONP 注入方法
- **Tier 1**：高德 REST API，`fetch()` 直连（CORS `*` 支持，无 JSONP 脚本注入）
- **Tier 2**：Nominatim 国际环境兜底
- 全部错误路径加 `throw` 确保 fallback 可靠触发
- 提交 f0d7348

### 缓存版本号修复

- app.js 缓存版本号落后于 CSS，统一升级至 v=0628c
- 提交 576afd8

## 2026-06-27

### 服务器列表改为浮动搜索弹窗

- 服务器列表右侧"列表"标签改为"搜索"，点击弹出浮动搜索框
- 支持中文名、拼音首字母、UID 多维匹配
- 点击搜索结果后弹窗关闭并跳转到对应服务器
- click-outside 关闭弹窗

### 服务器列表在线数添加 APRS V4 U 前缀

- 服务器列表每行右侧在线数前添加 APRS V4 `U` 前缀，格式如 `U5 在线`
- U 字段表示 APRS 协议中的 `<online>` 用户数

### APRS UID 参数显示

- device-strip 中 CALL 后方新增 UID 参数标签
- 数据来源 `user.getInfo` 响应的 `uid` 字段

### 日志模块重构

- 更新日志内容从 app.js 抽离到 CHANGELOG.md，还原 app.js 纯净运行日志
- FMO-DEBUG 调试日志抽离到独立 `logger.js` 模块

---

## 2026-06-28

### UI 均衡调整
- 主呼号字体 `clamp(96px,12vw,140px)` → `clamp(60px,7vw,84px)`
- 罗盘 80px→60px，箭头 18×28→15×24，方位数值字体缩小
- 主卡片 hero 底部 padding 24px→14px
- 底部面板 max-height 300px→380px，右侧边栏 320px→272px
- 缓存版本 v=0628b

### 卡片高度固定（flex overflow 修复）

- `.live-table-wrap` 和 `.server-list-sidebar` 添加 `min-height: 0`
- 修复 flex 子元素默认 `min-height: auto` 导致内容撑破父容器 `max-height` 的问题
- 最近发言、通联记录、服务器列表卡片高度固定，内容溢出时内部滚动

### 设置面板暗色扁平风格

- 设置面板 overlay-box 改为纯暗色扁平风格（`#0c1117`）
- 边框透明度提升至 0.12，叠加深度阴影
- btn-muted / btn-accent 统一 `box-shadow: none` + `outline: none` + `border: none`
- 输入框回车键触发保存

### UTF-8 编码修复

- `index.html` / `app.js` 从 UTF-16 LE 转为 UTF-8
- 内嵌 overlay CSS 确保 file:// 协议下样式生效
- 修复编码问题导致设置按钮无响应的 bug

### 上个通联卡片微调

- 参数值水平居中
- 参数垂直居中 + 方位值不换行

### 逆地理编码三层 fallback 链路

- 梅登海德网格 → QTH 地址解析重构
- 修复 `_resolveGridLocation` 调用链与查错能力
- 修复 display_name 解析缺少市级的 bug（从区与省之间提取市级）
- Nominatim 中国大陆被墙 → 高德 JSONP（key 类型不匹配）→ BigDataCloud（无需 key）
- 最终形成 BigDataCloud → 高德 JSONP → Nominatim 三层 fallback 链路

---

## 2026-06-21

### v0.4.9

**Bugfix：修复部分固件版本服务器列表无法获取**

- `fetchServerListAll()` 移除对 `resp.code === undefined` 的强制跳过，兼容不返回 `code` 字段的固件版本
- 响应解析扩展 `payload.stations` / `payload.items` 格式支持

### v0.4.12

**Bugfix：RESPONSE_ALIASES 修正 + 响应匹配兼容 V2 协议 event 字段**

- RESPONSE_ALIASES 从 `getListRangeResponse` 修正为 `getListResponse`（对齐 FmoLogs 参考实现，设备实际返回 subType 为 getListResponse）
- handleWsMessage 外 guard 从 `!msg.event` 改为 `!msg.event || msg.subType !== undefined || msg.code !== undefined`：V2 协议响应可能带 `event: "ok"`（遵循 AT 协议规范），需通过 subType/code 辅助识別响应消息
- 回退匹配移除冗余 `!msg.event` 条件（外 guard 已拦截纯事件）
- fetchServerListAll 移除 `resp.event` continue 跳過邏輯（現已冗餘，且會誤跳 V2 合法響應）

### v0.4.11

**Bugfix：RESPONSE_ALIASES 回退 + 恢复 type 回退匹配**

- RESPONSE_ALIASES 从 `getListResponse` 回退为 `getListRangeResponse`（部分固件实际返回格式）
- 恢复 `!matched && msg.type === r.type && !msg.event` 回退匹配（v0.3.39 时期已存在）
- 两层匹配：先严格 type+subType，失败后 type 回退兜底（排除事件消息污染）

### v0.4.10

**Bugfix：移除 handleWsMessage 贪婪回退匹配，修复服务器列表获取失败**

- `handleWsMessage` 中删除 `!matched && msg.type === r.type && !msg.event` 回退匹配
- 该回退在串行队列模式下过于贪婪：当 station/getListRange 在飞行中时，任何 type=station 的非事件消息都会被错误消费为响应，导致真实 getListResponse 被丢弃
- 对齐 fmo-show / FMO-Dashboard / FmoDeck 三个参考项目的严格 type+subType 匹配策略

### v0.4.15

**Tide 风格全面 UI 优化** — 30 项精细化调整，参考 Dribbble 金融仪表盘设计

- 新增 warning 色系 + border 精细化变量
- Active Contact Card / Device Strip / Detail Card / Bearing Panel 去玻璃化改纯色
- 全局卡片圆角统一 10px/16px，边框统一 --border-subtle
- 底部面板 header 增加分割线，行间距优化
- Status Bar 玻璃保留但精炼，Stat Pill 样式收窄
- 全局 typography 微调（标签字重/尺寸、数值加粗）

### v0.4.14

**右侧边栏去除毛玻璃效果** — `.previous-card` / `.server-card` / `.prev-info-item` 改为纯色不透明背景

### v0.4.13

**右侧边栏 UI 统一为毛玻璃卡片风格**

- `.prev-info-item` 升级为玻璃卡片，匹配主面板 `.detail-card` 视觉语言
- `.server-card-header` padding 对齐 `.section-label` 节奏
- `.side-loading` 加载状态对齐主面板占位风格
- `.server-list-trigger` 增加 mono 字体和字重，匹配交互元素

### v0.4.8

**底部面板去毛玻璃化 + 最近发言/通联记录左右分栏**

- live-panel 和 qso-panel 移除毛玻璃效果，改为纯色背景
- index.html 新增 `.bottom-split` 包裹 div，桌面端横向 50/50 分栏，移动端纵向堆叠

### v0.4.7

**Bugfix：修复频率、服务器列表、QSO 日志三项数据获取为空**

- **服务器列表**：`RESPONSE_ALIASES` 修正为 `{ station: { getListRange: 'getListResponse' } }`，与协议文档和 fmo-show 源码一致
- **QSO 日志**：`fetchQsoListAll()` 改为 `getListRange` + `{ start, count }` 分页参数
- **频率显示**：新增 `fetchRadioInfo()` 方法，兼容不同固件版本的频率端点，支持 polling 刷新

### v0.4.6

**bearing-panel 右上角重定位** — 罗盘方位组件从卡片中部移到右上角

- `.bearing-panel` 移入 `.ac-hero` 内部作为 flex 右侧伴生元素，新增 `.hero-main` 包裹层
- 罗盘尺寸 72→48px，箭头 22×32→16×24px，方位文字字号同步缩小

---

> 更早的版本记录可通过 `git log` 查看。
*（内容由AI生成，仅供参考）*
