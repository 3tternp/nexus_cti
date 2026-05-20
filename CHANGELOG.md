# Changelog

All notable changes to NEXUS-CTI are tracked here.

## 2026-05-20

### Added

- Added a dedicated Alerts page with queue filtering, severity/status badges, and alert detail review.
- Added a shared alert catalog used by both the dashboard and the Alerts page.
- Added a shared threat actor catalog with active status, targeted sectors, targeted regions, related IOCs, and active campaign counts.
- Added manual IOC creation in IOC Explorer.
- Added IOC detail pivots for WHOIS, passive DNS, Shodan, VirusTotal, and STIX export context.
- Added clickable related IOCs and tag-based filtering in IOC details.
- Added additional open-source IOC feeds:
  - URLhaus Online Malware URLs
  - Feodo Tracker Botnet C2
  - SSLBL malicious SSL certificates
  - SSLBL JA3 fingerprints
  - PhishTank online valid phishing
  - OpenPhish Community Feed
  - Emerging Threats compromised IPs
- Added `TXT` feed type support in Feed Manager.
- Added 5-minute automatic refresh behavior for enabled feeds in Feed Manager.

### Changed

- Dashboard metrics, charts, CVEs, decay states, feed rows, alerts, and active threat actors now navigate to filtered or detail views.
- Dashboard header now displays live 5-minute auto-refresh status.
- IOC Explorer now reads URL query parameters for dashboard-driven filters.
- Feed Manager now reads URL query parameters for source filtering.
- Alerts now reads URL query parameters for selected alert and status filters.
- Threat Actors page now reads URL query parameters for selected actor details.
- Sidebar Alerts route now points to `/alerts` instead of the Coming Soon placeholder.

### Fixed

- Fixed active threat actor records not matching detail views.
- Fixed missing target sector, targeted region, and IOC detail data for threat actors.
- Fixed IOC Explorer header actions that previously had no handlers.
- Fixed a Next.js 15 `searchParams` page prop issue on the Coming Soon page.
- Fixed a block comment syntax issue in IOC worker types.
