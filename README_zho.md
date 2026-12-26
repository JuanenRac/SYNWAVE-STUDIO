<!-- =============================================================================
SYNWAVE-STUDIO
Copyright (C) JuanenRac (Electro Hobby 3D) <electrohobby3d@gmail.com>
GPL-3.0-or-later - see LICENSE
============================================================================= -->

<p align="center">
  <img src="images/SYNWAVE_BANNER.svg" alt="SYNWAVE-STUDIO banner" width="100%">
</p>

# SYNWAVE-STUDIO

<p align="center">
  <a href="README.md">English</a> |
  <a href="README_spa.md">Español</a> |
  <a href="README_deu.md">Deutsch</a> |
  <a href="README_fra.md">Français</a> |
  <a href="README_ita.md">Italiano</a> |
  <a href="README_jpn.md">日本語</a> |
  <b>简体中文</b> |
  <a href="README_por.md">Português</a>
</p>

**用于在电脑上配置和操作 SYNWAVE 的 Web 应用。**

<p align="center">
  <img src="https://img.shields.io/badge/License-GPL%203.0--or--later-D90429.svg" alt="GPL-3.0-or-later">
  <img src="https://img.shields.io/badge/Language-React-5E656E.svg" alt="Language: React">
  <img src="https://img.shields.io/badge/Version-0.1.6-D90429.svg" alt="Version: 0.1.6">
  <img src="https://img.shields.io/badge/Maturity-functional-0B0B0D.svg" alt="Maturity: functional">
</p>

---

**真实状态:** 本仓库处于初期阶段。在测试台上，它与 SYNWAVE-SERVER 一起运行于 Raspberry Pi Compute Module 5。无线部分为模拟：没有 FPGA、射频级或发射机，不会发射任何信号。

---

## 📋 概览

| | |
|---|---|
| 版本 | `0.1.6` |
| 成熟度 | 可用 |
| 技术栈 | React 19, TypeScript, Vite |
| 目标环境 | 网页浏览器 |
| 许可证 | GPL-3.0-or-later |
| 测试 | 509 (`vitest`) |

## 📡 项目简介

用于在电脑上配置和操作 SYNWAVE 的 Web 应用。

SYNWAVE 是一个数字 FM（87-108 MHz）与 DAB（174-230 MHz）发射机/激励器项目，提供用于外部功放的低电平射频输出。以上为设计目标，并非实测数据。

## 🧩 架构

<p align="center">
  <img src="images/architecture.svg" alt="架构" width="100%">
</p>

它只与 SYNWAVE-SERVER 通信。它无法自行启用射频：许可由服务器端决定，最终由硬件决定。

### 校验下载

发布版本的软件包使用 Ed25519 签名。公钥为 [`synwave-update-key.pem`](https://github.com/JuanenRac/SYNWAVE-STUDIO/blob/main/docs/synwave-update-key.pem)，校验下载的步骤见 [VERIFYING_DOWNLOADS.md](https://github.com/JuanenRac/SYNWAVE-STUDIO/blob/main/docs/VERIFYING_DOWNLOADS.md)（英文）。

## 🔧 当前内容

基于 SYNWAVE-SERVER 草案 API 的首个 Studio，已在其模拟子系统上试用：令牌或用户名加密码登录（可选一次性验证码）、用户与角色、审计记录和服务器备份，以及（只提供用户角色可以执行的操作）、带遥测质量与时效的仪表板、确认告警与清除锁存故障、请求射频静音、事件，以及带防护条件的配置事务，支持八种语言。页眉始终可见，其中有发射机状态面板（状态、射频条件、在读数过旧时发出警告的遥测摘要以及活动告警），请求射频静音的操作始终触手可及。契约测试会检查客户端用到的每条路由、请求体和错误码是否都在 SYNWAVE-CORE 的契约和 SYNWAVE-SDK 的 TypeScript 客户端中。提供二十种主题（浅色、深色和高对比度，主主题采用徽标的白、银、红、黑），也可跟随系统设置；主题只改变颜色。状态面板显示静音是已请求、已由读数确认还是未确认。管理员可在维护区从 GitHub 或带签名的软件包更新程序，该功能在服务器上默认关闭。节目区域显示时间表、当前生效内容、即将发生的变更和手动覆盖。状态面板还显示时间基准和“仅本地”锁定；更新需两次确认并可定时；管理员可查看服务器信息、日志和诊断；另有帮助区域。分析仪页面显示射频分析仪接收到的内容（电平为相对值，未经校准），告警页面显示服务器的通知渠道。菜单的部分内容仍为空白。RF 区域可请求模拟发射机待发和启动，任何区域都能停止。指令只发给模拟的监控器，除非服务器启用否则关闭，并需要确认；不会发射任何信号。运行方法见 docs/USAGE.md。广播区域可编辑 DAB 复用并计算容量，保存为文件，服务器设置好后可在确认后应用到模拟的 DAB 链服务，并可退回上一个；功放和电源区域显示实时读数（目前为模拟值），带仪表、曲线和服务器的历史记录。FM 和 DAB 页面按服务器报告显示每个通道（电平、MPX 频谱、导频和 RDS；复用组、业务、容量、ETI 和 EDI），设置页面可更改服务器目录中的所有设置，支持搜索、确认和撤销；目前数值均为模拟并已标明。分析仪区域还提供实时频谱和瀑布图，支持缩放、两个标记、暂停、最大保持、平均、频段名称以及 PNG 和 CSV 导出，并列出发现的信号；分析仪提供时还显示 DAB 星座图和冲激响应。仅用合成数据试过。

RDS 设置按每位用户所选的四个级别显示（基础、中级、高级、完整），包含保存的预设、每周时间表和数据源；PA 区域按时间设定输出电平，同样分四个级别。广播区域编辑网络电台的复用（业务、子信道、输出和功能，每项都有开关）。以上均未用接收机或发射机试验过。Studio 还可应用 DAB 链路和网络电台的网络设置，电台的音频可来自外部编码器。分析仪区域将频谱与其模板对照绘制，列出识别出的发射机，并设置触发告警的限值。“全部输出”页面显示 8 路 FM 和 4 路 DAB 输出并可逐一开关（服务器为模拟）。

## 📸 屏幕截图

截取自连接到带模拟子系统的 SYNWAVE-SERVER 的运行中 Studio：所示数值均为模拟值，并非硬件测量结果。可用 `tools/screenshots.mjs`（工作流 `Screenshots`）重新截取。

<p align="center">
  <img src="docs/screenshots/sign-in.png" alt="使用令牌登录" width="80%">
  <br>
  <sub>使用令牌登录</sub>
</p>

<p align="center">
  <img src="docs/screenshots/dashboard.png" alt="仪表板：发射机状态与遥测（模拟）" width="90%">
  <br>
  <sub>仪表板：发射机状态与遥测（模拟）</sub>
</p>

<p align="center">
  <img src="docs/screenshots/audio-processor.png" alt="音频处理器：输入和输出电平表、监听和所有处理级（模拟信号）" width="90%">
  <br>
  <sub>音频处理器：输入和输出电平表、监听和所有处理级（模拟信号）</sub>
</p>

<p align="center">
  <img src="docs/screenshots/grid.png" alt="节目时间表：一周的虚构节目" width="90%">
  <br>
  <sub>节目时间表：一周的虚构节目</sub>
</p>

<p align="center">
  <img src="docs/screenshots/analyzer-live.png" alt="射频分析仪的实时频谱和瀑布图（模拟信号，电平未校准）" width="90%">
  <br>
  <sub>射频分析仪的实时频谱和瀑布图（模拟信号，电平未校准）</sub>
</p>

<p align="center">
  <img src="docs/screenshots/dashboard-alarms.png" alt="带模拟故障的仪表板：报警与因故障静音的射频" width="90%">
  <br>
  <sub>带模拟故障的仪表板：报警与因故障静音的射频</sub>
</p>

<p align="center">
  <img src="docs/screenshots/alarms.png" alt="报警与事件（模拟）" width="90%">
  <br>
  <sub>报警与事件（模拟）</sub>
</p>

<p align="center">
  <img src="docs/screenshots/mute-request.png" alt="射频静音请求及确认" width="90%">
  <br>
  <sub>射频静音请求及确认</sub>
</p>

<p align="center">
  <img src="docs/screenshots/stations.png" alt="DAB+ 复用的网络电台：容量、电平表以及每张卡片上的编码器（测试音，纯软件）" width="90%">
  <br>
  <sub>DAB+ 复用的网络电台：容量、电平表以及每张卡片上的编码器（测试音，纯软件）</sub>
</p>

<p align="center">
  <img src="docs/screenshots/station-encoder.png" alt="编辑电台：选择编码器及其支持的选项" width="70%">
  <br>
  <sub>编辑电台：选择编码器及其支持的选项</sub>
</p>

<p align="center">
  <img src="docs/screenshots/stations-phone.png" alt="窄屏上的电台" width="40%">
  <br>
  <sub>窄屏上的电台</sub>
</p>

<p align="center">
  <img src="docs/screenshots/configuration-transaction.png" alt="提交前的配置事务" width="90%">
  <br>
  <sub>提交前的配置事务</sub>
</p>

<p align="center">
  <img src="docs/screenshots/configuration-complete.png" alt="已完成的配置事务" width="90%">
  <br>
  <sub>已完成的配置事务</sub>
</p>

<p align="center">
  <img src="docs/screenshots/multiplex.png" alt="DAB 复用编辑器：子信道、业务和容量" width="90%">
  <br>
  <sub>DAB 复用编辑器：子信道、业务和容量</sub>
</p>

<p align="center">
  <img src="docs/screenshots/panel-fm.png" alt="FM 页面：电平、MPX 频谱、导频和 RDS（模拟）" width="90%">
  <br>
  <sub>FM 页面：电平、MPX 频谱、导频和 RDS（模拟）</sub>
</p>

<p align="center">
  <img src="docs/screenshots/panel-dab.png" alt="DAB 页面：复用组、业务、容量、ETI 和 EDI（模拟）" width="90%">
  <br>
  <sub>DAB 页面：复用组、业务、容量、ETI 和 EDI（模拟）</sub>
</p>

<p align="center">
  <img src="docs/screenshots/settings.png" alt="由服务器目录生成的设置页面，支持搜索" width="90%">
  <br>
  <sub>由服务器目录生成的设置页面，支持搜索</sub>
</p>

<p align="center">
  <img src="docs/screenshots/server-settings.png" alt="配置的“服务器”选项卡（管理员）：服务器提供的设置，包括会话时长" width="90%">
  <br>
  <sub>配置的“服务器”选项卡（管理员）：服务器提供的设置，包括会话时长</sub>
</p>

<p align="center">
  <img src="docs/screenshots/validation.png" alt="验证：服务器的预检结果，逐项显示（模拟）" width="90%">
  <br>
  <sub>验证：服务器的预检结果，逐项显示（模拟）</sub>
</p>

<p align="center">
  <img src="docs/screenshots/sync.png" alt="同步：时间基准以及失去基准后的剩余时间（模拟）" width="90%">
  <br>
  <sub>同步：时间基准以及失去基准后的剩余时间（模拟）</sub>
</p>

<p align="center">
  <img src="docs/screenshots/network.png" alt="网络：手机发现与配对、电台服务、EDI 目的地" width="90%">
  <br>
  <sub>网络：手机发现与配对、电台服务、EDI 目的地</sub>
</p>

<p align="center">
  <img src="docs/screenshots/about.png" alt="关于：版本、服务和链接" width="90%">
  <br>
  <sub>关于：版本、服务和链接</sub>
</p>

<p align="center">
  <img src="docs/screenshots/panel-pa.png" alt="功率放大器面板：功率、驻波比、温度和风扇（模拟）" width="90%">
  <br>
  <sub>功率放大器面板：功率、驻波比、温度和风扇（模拟）</sub>
</p>

<p align="center">
  <img src="docs/screenshots/panel-power.png" alt="电源面板：电压、电流和功耗（模拟）" width="90%">
  <br>
  <sub>电源面板：电压、电流和功耗（模拟）</sub>
</p>

<p align="center">
  <img src="docs/screenshots/dashboard-narrow.png" alt="窄屏仪表板（模拟）" width="40%">
  <br>
  <sub>窄屏仪表板（模拟）</sub>
</p>

<p align="center">
  <img src="docs/screenshots/sign-in-password.png" alt="使用用户名和密码登录" width="80%">
  <br>
  <sub>使用用户名和密码登录</sub>
</p>

<p align="center">
  <img src="docs/screenshots/security-users.png" alt="安全：本人账户、带角色的用户以及审计记录（时间已遮盖）" width="90%">
  <br>
  <sub>安全：本人账户、带角色的用户以及审计记录（时间已遮盖）</sub>
</p>

<p align="center">
  <img src="docs/screenshots/two-factor-setup.png" alt="启用两步验证（二维码和密钥已遮盖）" width="90%">
  <br>
  <sub>启用两步验证（二维码和密钥已遮盖）</sub>
</p>

<p align="center">
  <img src="docs/screenshots/two-factor-recovery-codes.png" alt="仅显示一次的恢复代码（此处已遮盖）" width="90%">
  <br>
  <sub>仅显示一次的恢复代码（此处已遮盖）</sub>
</p>

<p align="center">
  <img src="docs/screenshots/maintenance.png" alt="维护：已校验、等待安装的签名包（模拟更新，软件包为截图而制作）以及备份" width="90%">
  <br>
  <sub>维护：已校验、等待安装的签名包（模拟更新，软件包为截图而制作）以及备份</sub>
</p>

<p align="center">
  <img src="docs/screenshots/theme-synwave-light.png" alt="品牌浅色主题下的仪表板（模拟）" width="90%">
  <br>
  <sub>品牌浅色主题下的仪表板（模拟）</sub>
</p>

<p align="center">
  <img src="docs/screenshots/theme-midnight.png" alt="Midnight 主题下的仪表板（模拟）" width="90%">
  <br>
  <sub>Midnight 主题下的仪表板（模拟）</sub>
</p>

<p align="center">
  <img src="docs/screenshots/theme-contrast-dark.png" alt="深色高对比度主题下的仪表板（模拟）" width="90%">
  <br>
  <sub>深色高对比度主题下的仪表板（模拟）</sub>
</p>

## 📊 项目状态

| 项目 | 状态 |
|---|---|
| 结构、测试与 CI | 🟡 |
| 功能 | 🟡 |
| 实体硬件验证 | 🟡 |

🟡 已开始，💡 计划中，🔴 未进行。

## 📂 仓库结构

```text
SYNWAVE-STUDIO/
├── .github/
│       # 工作流与模板
├── docs/
│       # 文档与插图来源
├── images/
│       # 横幅、图标和插图
├── public/
│       # 静态文件
├── src/
│       # 源代码
├── tools/
│       # 仓库工具与校验器
├── README.md, README_deu.md, README_fra.md, README_ita.md
│   README_jpn.md, README_por.md, README_spa.md, README_zho.md
│       # 本文档的八种语言版本
├── CODE_OF_CONDUCT.md, CONTRIBUTING.md, SECURITY.md
│   SUPPORT.md
│       # 贡献、行为准则、安全与支持
├── .gitattributes, .gitignore
│       # Git 设置
├── package-lock.json, package.json, tsconfig.json
│   vite.config.ts
│       # 构建配置
├── build-test.bat, build-test.sh, build.bat, build.sh
│   run.bat, run.sh, test.bat, test.sh
│       # 构建、测试和运行脚本
├── CHANGELOG.md
│       # 变更记录
├── index.html
│       # 入口页面
├── LICENSE
│       # 许可证全文
└── synwave.project.json
        # 项目清单
```

<p align="center">
  <img src="images/repository-structure.svg" alt="仓库结构" width="100%">
</p>

## 🚀 快速开始

先校验仓库，再构建和测试。构建也会在 GitHub Actions 中运行。

```bash
python tools/synwave_ci_validate.py
npm ci
npm run typecheck
npm run build
npm test
```

## 🛡️ 安全

默认不发射任何信号。解除保险与配置相互独立，独立的硬件射频禁止具有最终决定权；过期或缺失的数据视为未知，绝不视为正常。在大多数国家，发射需要许可证。

## 🔗 相关仓库

**SYNWAVE** 由相互独立的仓库组成。每个仓库有自己的版本、测试和 README，完整列表如下：

* **[SYNWAVE-CORE](https://github.com/JuanenRac/SYNWAVE-CORE)** - SYNWAVE 的共享模型：其他仓库所依赖的契约和定义。
* **[SYNWAVE-DOCS](https://github.com/JuanenRac/SYNWAVE-DOCS)** - SYNWAVE 的公开文档，以及绘制品牌图形并生成所有仓库 README 的工具。
* **[SYNWAVE-SERVER](https://github.com/JuanenRac/SYNWAVE-SERVER)** - SYNWAVE 的服务器：客户端获取 API、状态和编排功能的唯一入口。
* **SYNWAVE-STUDIO** (本仓库) - 用于在电脑上配置和操作 SYNWAVE 的 Web 应用。
* **[SYNWAVE-HMI](https://github.com/JuanenRac/SYNWAVE-HMI)** - 设备的本地控制台，运行在 ESP32-P4 触摸屏上。
* **[SYNWAVE-HMI-NETWORK](https://github.com/JuanenRac/SYNWAVE-HMI-NETWORK)** - 用于工作台或墙面的独立面板：10.1 英寸 ESP32-P4 触摸屏，可单独运行，通过以太网或 Wi-Fi 连接服务器。
* **[SYNWAVE-ANDROID](https://github.com/JuanenRac/SYNWAVE-ANDROID)** - 用手机或平板监控和控制 SYNWAVE 的 Android 应用。
* **[SYNWAVE-IOS](https://github.com/JuanenRac/SYNWAVE-IOS)** - 用于监控和控制 SYNWAVE 的 iPhone 应用，移植自 Android 版。
* **[SYNWAVE-WATCH-ANDROID](https://github.com/JuanenRac/SYNWAVE-WATCH-ANDROID)** - 在手腕上查看警报和简要状态的 Wear OS 应用。
* **[SYNWAVE-MEDIA](https://github.com/JuanenRac/SYNWAVE-MEDIA)** - 媒体接入：编码之前的信号源、缓冲、重采样和元数据。
* **[SYNWAVE-ENCODER](https://github.com/JuanenRac/SYNWAVE-ENCODER)** - SYNWAVE 项目自主开发的编码引擎。
* **[SYNWAVE-MUX](https://github.com/JuanenRac/SYNWAVE-MUX)** - 按广播标准进行复用，面向 FM 和 DAB。
* **[SYNWAVE-BROADCAST](https://github.com/JuanenRac/SYNWAVE-BROADCAST)** - 播出业务的排期与协调：配置档、连续性和故障切换。
* **[SYNWAVE-CONTROL](https://github.com/JuanenRac/SYNWAVE-CONTROL)** - 服务与硬件之间的边界：抽象层、驱动和监督。
* **[SYNWAVE-FPGA](https://github.com/JuanenRac/SYNWAVE-FPGA)** - FPGA 设计：信号通路的实时部分及其硬件保护。
* **[SYNWAVE-RF](https://github.com/JuanenRac/SYNWAVE-RF)** - 射频控制：配置档、发射许可、校准数据和遥测。
* **[SYNWAVE-RF-ANALYZER](https://github.com/JuanenRac/SYNWAVE-RF-ANALYZER)** - 对从输出信号耦合出的采样进行采集和测量。
* **[SYNWAVE-HARDWARE](https://github.com/JuanenRac/SYNWAVE-HARDWARE)** - 载板设计文件：转换器、时钟、低电平射频和联锁。
* **[SYNWAVE-PA](https://github.com/JuanenRac/SYNWAVE-PA)** - FM 与 DAB 独立功放级及其滤波和散热的设计。
* **[SYNWAVE-POWER](https://github.com/JuanenRac/SYNWAVE-POWER)** - 电源、直流配电、保护和上电时序的设计。
* **[SYNWAVE-FIRMWARE](https://github.com/JuanenRac/SYNWAVE-FIRMWARE)** - 模块内控制器的固件：功放模块、电源和辅助监督器。
* **[SYNWAVE-OS](https://github.com/JuanenRac/SYNWAVE-OS)** - 计算模块的 Linux 镜像，包含服务、更新和恢复功能。
* **[SYNWAVE-INFRA](https://github.com/JuanenRac/SYNWAVE-INFRA)** - 交付：打包、签名、组件清单、部署和回滚。
* **[SYNWAVE-TOOLS](https://github.com/JuanenRac/SYNWAVE-TOOLS)** - 开发工具：校验器、诊断、日志分析和实验室辅助工具。
* **[SYNWAVE-TEST](https://github.com/JuanenRac/SYNWAVE-TEST)** - 面向整个生态系统的模拟器、一致性向量和测试台。
* **[SYNWAVE-SDK](https://github.com/JuanenRac/SYNWAVE-SDK)** - 供调用 SYNWAVE 公共 API 的程序使用的客户端库。
* **[SYNWAVE-UPDATER](https://github.com/JuanenRac/SYNWAVE-UPDATER)** - 在计算机上逐个查找、安装和更新 SYNWAVE 仓库，可使用命令行或支持八种语言的窗口。

## 👤 作者

**JuanenRac (Electro Hobby 3D)** · electrohobby3d@gmail.com

## 📄 许可证

参见 [LICENSE](LICENSE) (GPL-3.0-or-later).
