# Event Builder For Splunk

[中文文档](README_CN.md)

A security data simulation platform that generates realistic synthetic log events across **42 sourcetypes** and **21 security data domains**, delivered directly to Splunk via HTTP Event Collector (HEC).

Built with [Tauri v2](https://tauri.app/) + React + TypeScript.

## Downloads

| Platform | Download |
|----------|----------|
| Windows (x64) | [`.msi`](https://github.com/reallysec/splunk-event-builder/releases/latest) / [`.exe`](https://github.com/reallysec/splunk-event-builder/releases/latest) |
| macOS (Universal) | [`.dmg`](https://github.com/reallysec/splunk-event-builder/releases/latest) |
| Linux (x64) | [`.deb`](https://github.com/reallysec/splunk-event-builder/releases/latest) / [`.AppImage`](https://github.com/reallysec/splunk-event-builder/releases/latest) / [`.rpm`](https://github.com/reallysec/splunk-event-builder/releases/latest) |

## Splunk Companion App

Install the **[Event Builder For Splunk](https://splunkbase.splunk.com/app/8561)** companion app from Splunkbase to get:

- 21 pre-configured security indexes
- Field extractions for all 42 sourcetypes
- 8 dashboards (Overview, Live Monitor, Identity & Access, Network & Infrastructure, Endpoint & Cloud, Threat Detections, Setup Guide)
- 10 correlation detection rules

## Quick Start

1. Install the companion app on your Splunk instance
2. Create an HEC token: **Settings > Data Inputs > HTTP Event Collector > New Token**
3. Open Event Builder For Splunk desktop app
4. Go to **Settings > Connection**, enter your HEC URL and Token
5. Keep **Verify SSL certificate** on. If Splunk uses a self-signed certificate, add its CA to your system trust store, or turn the option off on a trusted lab network only
6. Click **Test Connection** to verify
7. Select sourcetypes and click **Start**

## Supported Sourcetypes (42)

| Domain | Sourcetypes |
|--------|-------------|
| **Endpoint** | `WinEventLog:Security`, `WinEventLog:System`, `WinEventLog:Application`, `syslog`, `linux_secure`, `linux:audit` |
| **Network** | `cisco:asa`, `pan:traffic`, `fgt_traffic`, `cp_log`, `cisco:meraki`, `f5:bigip:ltm:access` |
| **Web** | `access_combined`, `nginx:plus:kv`, `apache:error` |
| **Identity** | `OktaIM2:log`, `azure:aad:signin`, `cisco:asa:vpn`, `pan:globalprotect` |
| **Cloud** | `aws:cloudtrail`, `google:gcp:audit`, `o365:management:activity`, `salesforce:eventlogfile` |
| **EDR** | `crowdstrike:falcon:json`, `ms:defender:atp`, `sentinelone:activity` |
| **PAM** | `cyberark:epv:audit`, `hashicorp:vault:audit` |
| **Infrastructure** | `vmware:esxi:syslog`, `kube:apiserver:audit`, `docker:events`, `elasticsearch:log` |
| **DNS** | `named`, `microsoft:dns` |
| **Proxy** | `squid`, `zscalernss-web` |
| **Database** | `mysql:generalquery`, `postgresql` |
| **Other** | `suricata`, `postfix:syslog`, `snow:incident`, `zabbix:alerts` |

## Development

### Prerequisites

- [Node.js](https://nodejs.org/) 20+
- [Rust](https://www.rust-lang.org/tools/install) (stable)
- Platform-specific dependencies:
  - **Linux**: `libwebkit2gtk-4.1-dev libappindicator3-dev librsvg2-dev patchelf`

### Setup

```bash
git clone https://github.com/reallysec/splunk-event-builder.git
cd splunk-event-builder
npm install
npm run tauri dev
```

### Build

```bash
npm run tauri build
```

Output binaries will be in `src-tauri/target/release/bundle/`.

## Tech Stack

- **Frontend**: React, TypeScript, Tailwind CSS, Zustand
- **Backend**: Rust (Tauri v2)
- **Event Delivery**: HTTP Event Collector (HEC)

## License

Licensed under the [Apache License 2.0](LICENSE).

Copyright 2025-2026 [Anhui Splunk Information Technology Co., Ltd.](https://reallysec.com)

## Trademarks

This is an independent project. It is not affiliated with, endorsed by, or sponsored by Splunk LLC or Cisco. Splunk is a trademark or registered trademark of Splunk LLC in the United States and other countries. All other product names and trademarks belong to their respective owners.

## Developer

Built and maintained by [Anhui Splunk Information Technology Co., Ltd.](https://reallysec.com)
