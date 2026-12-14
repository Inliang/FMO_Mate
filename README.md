# fmo-secondary

> FMO 副屏伴侣 — 单 HTML 零依赖、开箱即用的 Web 监控面板

![HTML5](https://img.shields.io/badge/HTML5-E34F26?style=flat-square&logo=html5&logoColor=white)
![JavaScript](https://img.shields.io/badge/JavaScript-F7DF1E?style=flat-square&logo=javascript&logoColor=black)
![CSS3](https://img.shields.io/badge/CSS3-1572B6?style=flat-square&logo=css3&logoColor=white)
![Zero Dependencies](https://img.shields.io/badge/dependencies-0-brightgreen?style=flat-square)

一个给 FMO 设备当副屏用的网页面板：接上就能看谁在呼叫、通联记录、服务器状态，还能听对讲音频、查网格位置。不用安装、不用联网、双击就能打开。

基于 [fmo-show](https://github.com/EthanYan6/fmo-show) 和 [FmoDeck](https://github.com/wh0am1i/FmoDeck) 二次开发。

---

## 快速开始

1. 让电脑和 FMO 设备连在同一个局域网
2. 双击 `index.html` 打开页面（不用装任何东西）
3. 填入设备的 IP 和端口（默认 `80`），点「连接」
4. 连上后设备信息、服务器列表、通联记录会自动加载

> 想在手机或平板上用？把整个文件夹放到设备能访问的地方，用浏览器打开 `index.html`，布局会自动适配竖屏。

---

## 它都能做什么

### 看通联状态

- 顶部一眼看到：当前呼号、设备信息、在线状态、设备 IP 和你的网格位置
- 中间显示**正在发言的人**：呼号、方位、距离、网格、通联计时，右上角按钮可直接查 QRZ 资料
- 下方三个面板：**最近发言**、**完整通联记录**、**TOP 排行**（呼号榜 / 老友 / 网格 / 中继）
- 通联记录支持按呼号或网格搜索、点开看详情、点中继名直接切过去

### 设置坐标和网格

- 点顶部「坐标 / GRID」卡片：填经纬度就能实时看到对应的梅登海德网格，确认后写入设备
- 也可以直接输入地址（比如「上海市黄浦区南京东路」）一键定位，自动填好经纬度
- 网格对应的地名（QTH）会自动反查显示出来

### 听对讲音频

- 页面能实时播放设备的对讲声音，音量条跟着声音大小跳动
- 静音键、音量加减（滚轮也能调），音量范围 0%–300%，超过 100% 是放大
- 默认开启自动增益：声音小了自动放大、大了自动压低，不用反复手动调
- 音量设置会自动记住，点一下数值就能恢复到 100%
- 右上角按钮可切换三种音色：清晰 / 柔和 / 原声

### 设备和数据

- 在「设备」里改设备名、天线、频率、APRS 参数、过滤半径、寄语公告等，也能远程重启 APRS 服务
- 顶部天气条可看未来几天的天气
- 通联记录一键下载成完整日志备份，换电脑或清缓存都不丢
- 记录同时缓存在浏览器本地，打开先显示缓存再更新；在设置里能查看缓存条数、更新时间，或一键清空

### 主题和界面

- 三种主题一键切换：**暗**（夜间值守）、**亮**（日常/强光）、**墨**（墨水屏）
- 支持横屏 / 竖屏切换，窄屏自动适配

---

## 常见问题

**打不开页面 / 连不上设备？**
确认电脑和设备在同一局域网，IP 和端口填对了（端口默认 `80`）。双击打开的是本地 `index.html`，不需要联网。

**页面看起来没更新？**
按 `Ctrl + F5` 强制刷新即可。

**找不到某个功能？**
功能入口都在顶部工具栏和 KPI 卡片上；鼠标悬停在按钮上会显示说明。

**想看技术实现 / 二次开发？**
项目结构和实现细节见 [ARCHITECTURE.md](ARCHITECTURE.md)，协议映射见 [PROTOCOL.md](PROTOCOL.md)，参考项目见 [REFERENCES.md](REFERENCES.md)。

---

## 参考与致谢

本项目站在 FMO 生态众多开源项目的肩膀上，完整清单见 [REFERENCES.md](REFERENCES.md)。

**直接上游**

| 项目 | 作者 | 说明 |
|------|------|------|
| [fmo-show](https://github.com/EthanYan6/fmo-show) | EthanYan6 | 墨水屏风格网页端，协议逆向来源 |
| [FmoDeck](https://github.com/wh0am1i/FmoDeck) | wh0am1i（BH6SCA） | 战术 HUD + SpeakingBar + SSTV 解码 |

**同生态参考项目**

| 项目 | 作者 | 说明 |
|------|------|------|
| [FMO-Dashboard](https://github.com/54dashayu/FMO-Dashboard) | 54dashayu（BH1JSS） | Vue3 + Tauri，功能最全 |
| [FmoLogs](https://github.com/dingle1122/FmoLogs) | dingle1122（BH5HSJ） | 日志管理 + APRS 远控 |
| [fmo-mobile-controller](https://github.com/niufox/fmo-mobile-controller) | niufox | 官方 API v2 最完整文档 |
| [FMO 魔方](https://fmo.feel101.com/) | BI2RHY | 多终端网页控制端 |
| [FMOC](http://fmo.bg5eit.cn/) | BG5EIT | 网页控制端 |
| [FMO Console](https://map.fmoconsole.cn/) | — | 台站与通联状态面板 + iOS App |
| [FMO 设备信息统计](https://fmo.panyong.top/fmo-statistics) | BI1THT | 全网设备统计，按 CA 分组 |

**设计参考**：[UI UX Pro Max](https://ui-ux-pro-max-skill.nextlevelbuilder.io/) · [awesome-design-md](https://github.com/VoltAgent/awesome-design-md) · [Dribbble](https://dribbble.com/) · [React Bits](https://reactbits.dev/)

**协议参考**：[FW 接口文档](https://bg5esn.com/categories/docs/)

本项目基于 fmo-show（[@EthanYan6](https://github.com/EthanYan6)）和 FmoDeck（[@wh0am1i](https://github.com/wh0am1i)）二次开发，底层能力均来自这两个项目，特此鸣谢。

---

每次更新都会同步 bump 版本号来刷新缓存，变更历史见 [CHANGELOG.md](CHANGELOG.md)。
