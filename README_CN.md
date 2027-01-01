# Event Builder For Splunk

[English](README.md)

安全数据模拟平台，可生成覆盖 **42 种数据源类型**和 **21 个安全数据域**的仿真日志事件，通过 HTTP Event Collector (HEC) 直接投递至 Splunk。

基于 [Tauri v2](https://tauri.app/) + React + TypeScript 构建。

## 下载

| 平台 | 下载链接 |
|------|----------|
| Windows (x64) | [`.msi`](https://github.com/reallysec/splunk-event-builder/releases/latest) / [`.exe`](https://github.com/reallysec/splunk-event-builder/releases/latest) |
| macOS (Universal) | [`.dmg`](https://github.com/reallysec/splunk-event-builder/releases/latest) |
| Linux (x64) | [`.deb`](https://github.com/reallysec/splunk-event-builder/releases/latest) / [`.AppImage`](https://github.com/reallysec/splunk-event-builder/releases/latest) / [`.rpm`](https://github.com/reallysec/splunk-event-builder/releases/latest) |

## Splunk 配套应用

从 Splunkbase 安装 **[Event Builder For Splunk](https://splunkbase.splunk.com/app/8561)** 配套应用，即可获得：

- 21 个预配置安全索引
- 所有 42 种数据源类型的字段提取
- 8 个仪表盘（概览、实时监控、身份与访问、网络与基础设施、终端与云、威胁检测、配置向导）
- 10 条关联检测规则

## 快速开始

1. 在 Splunk 实例上安装配套应用
2. 创建 HEC Token：**设置 > 数据输入 > HTTP Event Collector > 新建 Token**
3. 打开 Event Builder For Splunk 桌面应用
4. 进入 **设置 > 连接**，输入 HEC 地址和 Token
5. 保持 **验证 SSL 证书** 开启。如果 Splunk 使用自签名证书，请将其 CA 加入系统信任；仅在可信的实验网络中才关闭该选项
6. 点击 **测试连接** 验证
7. 选择数据源类型并点击 **开始**

## 支持的数据源类型（42 种）

| 安全域 | 数据源类型 |
|--------|------------|
| **终端** | `WinEventLog:Security`, `WinEventLog:System`, `WinEventLog:Application`, `syslog`, `linux_secure`, `linux:audit` |
| **网络** | `cisco:asa`, `pan:traffic`, `fgt_traffic`, `cp_log`, `cisco:meraki`, `f5:bigip:ltm:access` |
| **Web** | `access_combined`, `nginx:plus:kv`, `apache:error` |
| **身份认证** | `OktaIM2:log`, `azure:aad:signin`, `cisco:asa:vpn`, `pan:globalprotect` |
| **云** | `aws:cloudtrail`, `google:gcp:audit`, `o365:management:activity`, `salesforce:eventlogfile` |
| **EDR** | `crowdstrike:falcon:json`, `ms:defender:atp`, `sentinelone:activity` |
| **特权访问** | `cyberark:epv:audit`, `hashicorp:vault:audit` |
| **基础设施** | `vmware:esxi:syslog`, `kube:apiserver:audit`, `docker:events`, `elasticsearch:log` |
| **DNS** | `named`, `microsoft:dns` |
| **代理** | `squid`, `zscalernss-web` |
| **数据库** | `mysql:generalquery`, `postgresql` |
| **其他** | `suricata`, `postfix:syslog`, `snow:incident`, `zabbix:alerts` |

## 开发指南

### 环境要求

- [Node.js](https://nodejs.org/) 20+
- [Rust](https://www.rust-lang.org/tools/install)（stable）
- 平台依赖：
  - **Linux**: `libwebkit2gtk-4.1-dev libappindicator3-dev librsvg2-dev patchelf`

### 本地开发

```bash
git clone https://github.com/reallysec/splunk-event-builder.git
cd splunk-event-builder
npm install
npm run tauri dev
```

### 构建

```bash
npm run tauri build
```

构建产物位于 `src-tauri/target/release/bundle/`。

## 技术栈

- **前端**：React, TypeScript, Tailwind CSS, Zustand
- **后端**：Rust (Tauri v2)
- **事件投递**：HTTP Event Collector (HEC)

## 许可证

本项目基于 [Apache License 2.0](LICENSE) 开源。

Copyright 2025-2026 [安徽斯普兰科信息科技有限公司](https://reallysec.com)

## 商标声明

本项目为独立项目，与 Splunk LLC 及 Cisco 无隶属关系，也未获其认可或赞助。Splunk 是 Splunk LLC 在美国及其他国家的商标或注册商标。其他产品名称和商标归各自所有者所有。

## 开发者

由 [安徽斯普兰科信息科技有限公司](https://reallysec.com) 开发和维护。
