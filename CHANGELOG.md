# Changelog

## v2.1.0 — 2027-01-01

### Features
- Simulates two attacks, each every 5 minutes: an Okta MFA factor is deactivated and the same user signs in 30 seconds later, and a privileged Kubernetes pod is created. With them, the events for all 10 detection rules of the Splunk app are simulated
- Windows events 4648 (sign-in with explicit credentials) and 4769 (Kerberos service ticket) have their own content. Before, they were sent as event 4672
- New logo
- Windows: the system title bar is gone. The minimize, maximize and close buttons are part of the interface

### Fixes
- Status and error messages follow the language of the interface. Before, some were always in Chinese
- The first start uses the system language. Before, it was always Chinese. A language you already chose is kept
- Time stamps inside the events are correct: `linux:audit` was in milliseconds, `vmware:esxi:syslog` had the fraction twice, and `access_combined` always had the time zone +0800

### Security
- Two unused commands that could read and write any file were removed

## Splunk app 2.1.1 — 2027-01-01

- Overview: the bar charts show the names of all indexes and domains
- Setup guide: explains which desktop version the MFA and Kubernetes rules need
- New app icon
- Company name corrected

## Splunk app 2.1.0 — 2027-01-01

The source of the companion app is now in this repository, in `splunk-app/`.

- Field extractions rewritten to match the events the desktop application sends
- All 10 detection rules rewritten
- Dashboard panels that stayed empty or counted the wrong events fixed
- Live Monitor refreshes every 10 seconds instead of using real-time searches
- Line-breaking and timestamp settings removed, because they also affected real data with the same sourcetype names
- New macros `eb_normalize` and `eb_auth_failures`
- App icon and updated setup guide

## v2.0.2 — 2027-01-01

### Fixes
- Events keep being generated and sent when you leave the Monitor page or hide the window
- The EPS setting is now the real total rate. Before, about a tenth of it was sent, or far more than it with many log types selected
- EPS, total events and per-index figures count only events Splunk accepted, and start from zero on each start
- "Test Connection" also checks the HEC URL and token, and works when only HEC is filled in
- A warning appears when Splunk answers too slowly to keep up with the EPS setting
- The Event Log shows a sample of each batch, and stands still while an event is open
- "Connected" now requires a working HEC connection, because events are sent through it
- Saving different connection settings clears the old "Connected" state

## v2.0.1 — 2027-01-01

Initial public release.

### Features
- Generate synthetic security log events across 42 sourcetypes and 21 data domains
- Real-time HEC delivery to Splunk with configurable batch size and rate
- Support for Windows, macOS (Intel + Apple Silicon), and Linux
- Built with Tauri v2 + React + TypeScript
- Persistent connection settings via localStorage
- Live event preview and per-sourcetype controls

### Security
- TLS certificates are now verified for both the REST API and HEC, and verification is on by default. Turn off "Verify SSL certificate" only for self-signed certificates on a trusted network

### Supported Sourcetypes
Endpoint, Network, Identity, Cloud (AWS/GCP/Azure/O365), EDR, PAM, Infrastructure, DNS, VPN, Proxy, Email, IDS, Database, ITSM, Monitoring, SaaS, Kubernetes/Docker
