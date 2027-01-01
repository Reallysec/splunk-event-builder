<p align="center">
  <img src="public/logo.png" width="96" height="96" alt="Event Builder For Splunk">
</p>

<h1 align="center">Event Builder For Splunk</h1>

<p align="center">
  <b>Fill a Splunk® test system with realistic security logs.</b><br>
  A desktop application that simulates 42 sourcetypes and sends them to Splunk over HEC,<br>
  plus a Splunk app with the indexes, field extractions, dashboards and detection rules to go with them.
</p>

<p align="center">
  <a href="https://github.com/Reallysec/splunk-event-builder/releases/latest"><img src="https://img.shields.io/github/v/release/Reallysec/splunk-event-builder?label=release&color=43A047" alt="Latest release"></a>
  <a href="LICENSE"><img src="https://img.shields.io/badge/license-Apache--2.0-1BA9F5" alt="License: Apache-2.0"></a>
  <img src="https://img.shields.io/badge/Splunk-9.x_%7C_10.x-343741" alt="Splunk 9.x and 10.x">
  <img src="https://img.shields.io/badge/platform-Windows_%7C_macOS_%7C_Linux-2496ED" alt="Windows, macOS and Linux">
  <a href="https://splunkbase.splunk.com/app/8561"><img src="https://img.shields.io/badge/Splunkbase-app_8561-F58220" alt="Splunkbase app 8561"></a>
</p>

<p align="center">
  <b>English</b> · <a href="README_CN.md">简体中文</a> · <a href="https://github.com/Reallysec/splunk-event-builder/releases/latest">Download</a> · <a href="https://splunkbase.splunk.com/app/8561">Splunkbase</a> · <a href="https://github.com/Reallysec/splunk-event-builder/issues">Report an issue</a>
</p>

<p align="center">
  <img src=".github/assets/splunk-overview.png" alt="Overview dashboard in Splunk, filled with simulated events" width="92%">
</p>

## Why Event Builder For Splunk

- **No production data needed.** Test dashboards, try out detection rules, train analysts or run a demo without copying real logs.
- **Both ends included.** The desktop application sends the events; the Splunk app brings 21 indexes, field extractions, 8 dashboards and 10 detection rules that match them.
- **Nothing to install on the Splunk server but the app.** Events arrive over the HTTP Event Collector (HEC). No agents, no forwarder.
- **Talks only to your Splunk.** No account, no telemetry, no cloud service.

## Quick start

You need a Splunk **test system** (9.0 or later) where you may install an app and create an HEC token.

> [!WARNING]
> Do not use a production system. The indexes have common names such as `web`, `network` and `windows`. If your Splunk already stores real data in them, the simulated events are mixed in with it. The app also applies its field extractions to all data with the same sourcetype names.

1. **Install the Splunk app** [Event Builder For Splunk](https://splunkbase.splunk.com/app/8561) from Splunkbase and restart Splunk.
2. **Create an HEC token** in Splunk under **Settings**, **Data inputs**, **HTTP Event Collector**. Allow all 21 indexes of the app, and check in **Global Settings** that tokens are enabled.
3. **Install the desktop application** from [Releases](https://github.com/Reallysec/splunk-event-builder/releases/latest):

   | System | File |
   |---|---|
   | Windows (x64) | `.exe` or `.msi` |
   | macOS (Intel and Apple silicon) | `.dmg` |
   | Linux (x64) | `.deb`, `.rpm` or `.AppImage` |

   The installers are not code-signed yet, so Windows and macOS show a warning the first time.
4. **Connect.** The interface starts in Chinese; switch to English on the **Settings** page (设置). On the **Connection** page, enter the HEC URL (`https://your-splunk-host:8088`) and the token, click **Test Connection**, then **Establish Connection**. The REST API fields are optional.
5. **Send events.** Pick sourcetypes on the **Log Types** page, then click **Start** on the **Monitor** page.
6. **Check the result** in Splunk on the **Live Monitor** dashboard of the app.

If Splunk uses a self-signed certificate, add its CA to the trust store of your computer. Turn **Verify SSL certificate** off only on a trusted test network.

## Features

**Desktop application**

- **42 sourcetypes** in the format of the original products, sent to 21 indexes.
- **Adjustable rate** from 10 to 1,000 events per second. It keeps sending while the window is hidden.
- **Real figures**: rate, totals and events per index count only what Splunk accepted.
- **Event Log** with a sample of every batch, to look at the raw events.
- English and Chinese, light and dark theme.

**Splunk app**

- **Field extractions** for the simulated formats, at search time only.
- **Dashboards**: Overview, Live Monitor, Identity & Access, Network & Infrastructure, Endpoint & Cloud, Threat Detections, plus a start page and a setup guide.
- **Macros** for your own searches: `` `eb_normalize` `` gives every sourcetype the same `user`, `src_ip` and `dest_ip` fields; `` `eb_auth_failures` `` finds failed sign-ins across products.

<table>
  <tr>
    <td><img src=".github/assets/app-event-log.png" alt="Event Log of the desktop application with one event open"></td>
    <td><img src=".github/assets/app-log-types.png" alt="Choosing sourcetypes in the desktop application"></td>
  </tr>
  <tr>
    <td><img src=".github/assets/splunk-identity-access.png" alt="Identity and Access dashboard"></td>
    <td><img src=".github/assets/splunk-endpoint-cloud.png" alt="Endpoint and Cloud dashboard"></td>
  </tr>
</table>

## Simulated sourcetypes

| Domain | Sourcetypes |
|---|---|
| **Endpoint** | `WinEventLog:Security`, `WinEventLog:System`, `WinEventLog:Application`, `syslog`, `linux_secure`, `linux:audit` |
| **Network** | `cisco:asa`, `pan:traffic`, `fgt_traffic`, `cp_log`, `cisco:meraki`, `f5:bigip:ltm:access` |
| **Web** | `access_combined`, `nginx:plus:kv`, `apache:error` |
| **Identity and VPN** | `OktaIM2:log`, `azure:aad:signin`, `cisco:asa:vpn`, `pan:globalprotect` |
| **Cloud and SaaS** | `aws:cloudtrail`, `google:gcp:audit`, `o365:management:activity`, `salesforce:eventlogfile` |
| **EDR** | `crowdstrike:falcon:json`, `ms:defender:atp`, `sentinelone:activity` |
| **Privileged access** | `cyberark:epv:audit`, `hashicorp:vault:audit` |
| **Infrastructure** | `vmware:esxi:syslog`, `kube:apiserver:audit`, `docker:events`, `elasticsearch:log` |
| **DNS and proxy** | `named`, `microsoft:dns`, `squid`, `zscalernss-web` |
| **Database** | `mysql:generalquery`, `postgresql` |
| **Other** | `suricata`, `postfix:syslog`, `snow:incident`, `zabbix:alerts` |

## Detection rules

All 10 rules are off after installation. Turn them on in Splunk under **Settings**, **Searches, reports, and alerts**.

| Rule | Fires with the desktop application |
|---|---|
| Brute Force Login Detected | Yes |
| Impossible Travel Detected | Yes |
| AWS IAM Privilege Escalation | Yes |
| C2 Beaconing Pattern Detected | Yes |
| Credential Dumping Tool Detected | Yes |
| Lateral Movement Pass-the-Hash | Yes, with many Windows events |
| Data Exfiltration via Proxy | Yes, once a user passes 200 MB within one full clock hour |
| PAM Secret Accessed Outside Hours | Only between 22:00 and 06:00 or at weekends, Splunk server time |
| MFA Bypass or Factor Deactivation | Not yet: 2.0.2 does not simulate the event it needs |
| Privileged Container Created in K8s | Not yet: 2.0.2 does not simulate the event it needs |

## Architecture and data boundary

```mermaid
flowchart LR
  subgraph PC["Your computer"]
    G["Event generator"] --> S["HEC sender"]
  end
  subgraph SP["Your Splunk test system"]
    H["HTTP Event Collector<br>port 8088"] --> I["21 indexes"]
    I --> D["Dashboards"]
    I --> R["Detection rules"]
  end
  S -- "HTTPS" --> H
```

- The application connects to the HEC address you enter and, if you fill in the REST API fields, to that address when you test the connection. Nothing else.
- All events are made up from random values and fixed sample lists.
- Settings, including the tokens, are stored unencrypted in the application's local data on your computer. Use a token made for the test system.

## Supported versions

| Component | Supported |
|---|---|
| Splunk Enterprise | 9.0 and later; app 2.1.0 tested on 9.1, 9.4 and 10.2 |
| Splunk Cloud | Marked compatible by Splunkbase; not tested by us |
| Desktop application | Windows x64, macOS (Intel and Apple silicon), Linux x64 |

## Build from source

You need [Node.js](https://nodejs.org/) 20+ and [Rust](https://www.rust-lang.org/tools/install) (stable). On Linux also install `libwebkit2gtk-4.1-dev libappindicator3-dev librsvg2-dev patchelf`.

```bash
git clone https://github.com/Reallysec/splunk-event-builder.git
cd splunk-event-builder
npm install
npm run tauri dev     # run it
npm run tauri build   # installers in src-tauri/target/release/bundle/
```

The source of the Splunk app is in [`splunk-app/event_builder_for_splunk`](splunk-app/event_builder_for_splunk). To package it:

```bash
tar -czf event_builder_for_splunk.tar.gz -C splunk-app event_builder_for_splunk
```

| Path | Content |
|---|---|
| `src/` | User interface and event generator (React, TypeScript) |
| `src-tauri/` | Desktop shell and HEC client (Rust, Tauri v2) |
| `splunk-app/` | Splunk app published as Splunkbase 8561 |

The desktop application and the Splunk app have their own version numbers. Changes to both are in the [changelog](CHANGELOG.md).

## Support

- **New versions**: choose Watch › Custom on this repository and tick Releases.
- **Questions and bugs**: open an [issue](https://github.com/Reallysec/splunk-event-builder/issues).
- **Security vulnerabilities**: do not open a public issue; write to [support@reallysec.com](mailto:support@reallysec.com).

## License

Licensed under the [Apache License 2.0](LICENSE).

Splunk is a trademark or registered trademark of Splunk LLC in the United States and other countries. Event Builder For Splunk is an independent project and is not affiliated with, endorsed by, or sponsored by Splunk LLC or Cisco; the name identifies the platform it works with. All other product names and trademarks belong to their respective owners.

Copyright 2025-2026 [Anhui Splunk Information Technology Co., Ltd.](https://reallysec.com)
