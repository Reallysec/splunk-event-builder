# Changelog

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
