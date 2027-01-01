<p align="center">
  <img src="public/logo.svg" width="96" height="96" alt="Event Builder For Splunk">
</p>

<h1 align="center">Event Builder For Splunk</h1>

<p align="center">
  <b>给 Splunk® 测试环境灌入逼真的安全日志。</b><br>
  桌面程序模拟 42 种 sourcetype，通过 HEC 发送到 Splunk；<br>
  配套的 Splunk App 提供对应的索引、字段提取、仪表盘和检测规则。
</p>

<p align="center">
  <a href="https://github.com/Reallysec/splunk-event-builder/releases/latest"><img src="https://img.shields.io/github/v/release/Reallysec/splunk-event-builder?label=release&color=43A047" alt="最新版本"></a>
  <a href="LICENSE"><img src="https://img.shields.io/badge/license-Apache--2.0-1BA9F5" alt="许可证：Apache-2.0"></a>
  <img src="https://img.shields.io/badge/Splunk-9.x_%7C_10.x-343741" alt="Splunk 9.x 和 10.x">
  <img src="https://img.shields.io/badge/platform-Windows_%7C_macOS_%7C_Linux-2496ED" alt="Windows、macOS 和 Linux">
  <a href="https://splunkbase.splunk.com/app/8561"><img src="https://img.shields.io/badge/Splunkbase-app_8561-F58220" alt="Splunkbase App 8561"></a>
</p>

<p align="center">
  <a href="README.md">English</a> · <b>简体中文</b> · <a href="https://github.com/Reallysec/splunk-event-builder/releases/latest">下载</a> · <a href="https://splunkbase.splunk.com/app/8561">Splunkbase</a> · <a href="https://github.com/Reallysec/splunk-event-builder/issues">报告问题</a>
</p>

<p align="center">
  <img src=".github/assets/splunk-overview.png" alt="Splunk 里的总览仪表盘，数据全部为模拟事件" width="92%">
</p>

## 为什么选 Event Builder For Splunk

- **不需要生产数据。** 测试仪表盘、调试检测规则、培训分析师或做演示，都不用拷贝真实日志。
- **两端都配好。** 桌面程序负责发送事件；Splunk App 带来与之匹配的 21 个索引、字段提取、8 个仪表盘和 10 条检测规则。
- **Splunk 服务器上只装一个 App。** 事件通过 HTTP Event Collector（HEC）送达，不需要采集端或转发器。
- **只和你的 Splunk 通信。** 不需要账号，没有遥测，不依赖云服务。

## 快速开始

需要一套 Splunk **测试环境**（9.0 或更高版本），并且你有权安装 App 和创建 HEC Token。

> [!WARNING]
> 不要用在生产环境。这些索引用的是 `web`、`network`、`windows` 这类常见名称。如果你的 Splunk 已经在同名索引里存了真实数据，模拟事件会和它们混在一起。App 的字段提取也会作用于所有同名 sourcetype 的数据。

1. **安装 Splunk App**：从 Splunkbase 安装 [Event Builder For Splunk](https://splunkbase.splunk.com/app/8561)，然后重启 Splunk。
2. **创建 HEC Token**：在 Splunk 中依次打开**设置**、**数据输入**、**HTTP 事件收集器**。允许该 App 的全部 21 个索引，并在**全局设置**里确认 Token 已启用。
3. **安装桌面程序**，从 [Releases](https://github.com/Reallysec/splunk-event-builder/releases/latest) 下载：

   | 系统 | 文件 |
   |---|---|
   | Windows（x64） | `.exe` 或 `.msi` |
   | macOS（Intel 与 Apple 芯片） | `.dmg` |
   | Linux（x64） | `.deb`、`.rpm` 或 `.AppImage` |

   安装包目前没有代码签名，Windows 和 macOS 首次打开时会提示风险。
4. **连接**：在**连接配置**页填写 HEC 地址（`https://你的-splunk-主机:8088`）和 Token，点击**测试连接**，成功后点击**建立连接**。REST API 两项可以不填。
5. **发送事件**：在**日志类型**页选择 sourcetype，然后在**实时监控**页点击**启动**。
6. **查看结果**：在 Splunk 里打开该 App 的 **Live Monitor** 仪表盘。

如果 Splunk 使用自签名证书，请把它的 CA 加入本机的信任列表。只有在可信的测试网络里，才关闭**验证 SSL 证书**。

## 功能

**桌面程序**

- **42 种 sourcetype**，按原产品的日志格式生成，发往 21 个索引。
- **速率可调**，每秒 10 到 1,000 条；窗口隐藏后仍继续发送。
- **数字真实**：速率、总数和各索引的事件数只统计 Splunk 已接收的事件。
- **日志预览**：每批事件抽样显示，可查看原始内容。
- 中文和英文界面，浅色和深色主题。

**Splunk App**

- **字段提取**：覆盖所模拟的格式，只在搜索时生效。
- **仪表盘**：Overview、Live Monitor、Identity & Access、Network & Infrastructure、Endpoint & Cloud、Threat Detections，另有首页和配置指南。
- **宏**，可用在你自己的搜索里：`` `eb_normalize` `` 让每种 sourcetype 都有相同的 `user`、`src_ip`、`dest_ip` 字段；`` `eb_auth_failures` `` 跨产品查找登录失败。

<table>
  <tr>
    <td><img src=".github/assets/app-event-log.png" alt="桌面程序的日志预览页，展开了一条事件"></td>
    <td><img src=".github/assets/app-log-types.png" alt="在桌面程序中选择 sourcetype"></td>
  </tr>
  <tr>
    <td><img src=".github/assets/splunk-identity-access.png" alt="Identity & Access 仪表盘"></td>
    <td><img src=".github/assets/splunk-endpoint-cloud.png" alt="Endpoint & Cloud 仪表盘"></td>
  </tr>
</table>

## 支持模拟的 sourcetype

| 领域 | Sourcetype |
|---|---|
| **终端** | `WinEventLog:Security`, `WinEventLog:System`, `WinEventLog:Application`, `syslog`, `linux_secure`, `linux:audit` |
| **网络** | `cisco:asa`, `pan:traffic`, `fgt_traffic`, `cp_log`, `cisco:meraki`, `f5:bigip:ltm:access` |
| **Web** | `access_combined`, `nginx:plus:kv`, `apache:error` |
| **身份与 VPN** | `OktaIM2:log`, `azure:aad:signin`, `cisco:asa:vpn`, `pan:globalprotect` |
| **云与 SaaS** | `aws:cloudtrail`, `google:gcp:audit`, `o365:management:activity`, `salesforce:eventlogfile` |
| **EDR** | `crowdstrike:falcon:json`, `ms:defender:atp`, `sentinelone:activity` |
| **特权访问** | `cyberark:epv:audit`, `hashicorp:vault:audit` |
| **基础设施** | `vmware:esxi:syslog`, `kube:apiserver:audit`, `docker:events`, `elasticsearch:log` |
| **DNS 与代理** | `named`, `microsoft:dns`, `squid`, `zscalernss-web` |
| **数据库** | `mysql:generalquery`, `postgresql` |
| **其他** | `suricata`, `postfix:syslog`, `snow:incident`, `zabbix:alerts` |

## 检测规则

安装后 10 条规则默认全部关闭。在 Splunk 的**设置**、**搜索、报表和告警**里逐条启用。

| 规则 | 用桌面程序能否触发 |
|---|---|
| Brute Force Login Detected（暴力破解） | 能 |
| Impossible Travel Detected（异地登录） | 能 |
| AWS IAM Privilege Escalation（AWS 提权） | 能 |
| C2 Beaconing Pattern Detected（C2 回连） | 能 |
| Credential Dumping Tool Detected（凭据窃取） | 能 |
| Lateral Movement Pass-the-Hash（哈希传递横向移动） | 能，需要较多 Windows 事件 |
| Data Exfiltration via Proxy（经代理外传数据） | 能，需要单个用户在一个完整整点小时内超过 200 MB |
| PAM Secret Accessed Outside Hours（非工作时间访问特权凭据） | 仅在 22:00 至 06:00 或周末，以 Splunk 服务器时间为准 |
| MFA Bypass or Factor Deactivation（MFA 被停用） | 能，每 5 分钟模拟一次攻击（2.1.0 及以上） |
| Privileged Container Created in K8s（创建特权容器） | 能，每 5 分钟模拟一次攻击（2.1.0 及以上） |

## 架构与数据边界

```mermaid
flowchart LR
  subgraph PC["你的电脑"]
    G["事件生成器"] --> S["HEC 发送端"]
  end
  subgraph SP["你的 Splunk 测试环境"]
    H["HTTP Event Collector<br>端口 8088"] --> I["21 个索引"]
    I --> D["仪表盘"]
    I --> R["检测规则"]
  end
  S -- "HTTPS" --> H
```

- 程序只连接你填写的 HEC 地址；如果填了 REST API 两项，测试连接时也会访问该地址。除此之外不连接任何地址。
- 所有事件都由随机值和固定的示例列表拼成。
- 设置（包括 Token）以未加密的形式保存在本机的程序数据里。请使用专为测试环境创建的 Token。

## 支持的版本

| 组件 | 支持情况 |
|---|---|
| Splunk Enterprise | 9.0 及以上；在 9.1、9.4 和 10.2 上测试过 |
| Splunk Cloud | Splunkbase 标记为兼容，我们没有实测 |
| 桌面程序 | Windows x64、macOS（Intel 与 Apple 芯片）、Linux x64 |

## 从源码构建

需要 [Node.js](https://nodejs.org/) 20+ 和 [Rust](https://www.rust-lang.org/tools/install)（stable）。Linux 还需安装 `libwebkit2gtk-4.1-dev libappindicator3-dev librsvg2-dev patchelf`。

```bash
git clone https://github.com/Reallysec/splunk-event-builder.git
cd splunk-event-builder
npm install
npm run tauri dev     # 运行
npm run tauri build   # 安装包位于 src-tauri/target/release/bundle/
```

Splunk App 的源码在 [`splunk-app/event_builder_for_splunk`](splunk-app/event_builder_for_splunk)。打包命令：

```bash
tar -czf event_builder_for_splunk.tar.gz -C splunk-app event_builder_for_splunk
```

| 路径 | 内容 |
|---|---|
| `src/` | 界面和事件生成器（React、TypeScript） |
| `src-tauri/` | 桌面外壳和 HEC 客户端（Rust、Tauri v2） |
| `splunk-app/` | 在 Splunkbase 发布的 App（编号 8561） |

桌面程序和 Splunk App 各有自己的版本号，两者的改动都记在[更新日志](CHANGELOG.md)里。

## 支持

- **新版本通知**：在本仓库点 Watch › Custom，勾选 Releases。
- **使用问题和缺陷**：提交 [issue](https://github.com/Reallysec/splunk-event-builder/issues)。
- **安全漏洞**：请不要公开提 issue，发邮件到 [support@reallysec.com](mailto:support@reallysec.com)。

## 许可证

以 [Apache License 2.0](LICENSE) 授权。

Splunk 是 Splunk LLC 在美国及其他国家/地区的商标或注册商标。Event Builder For Splunk 是独立项目，与 Splunk LLC 及 Cisco 不存在隶属、认可或赞助关系；提及该名称仅用于说明本项目所适配的平台。其他产品名称和商标归各自所有者所有。

Copyright 2025-2026 [安徽斯普朗克信息技术有限公司](https://reallysec.com)
