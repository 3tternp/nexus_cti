# Changelog

All notable changes to NEXUS-CTI are tracked here.  
Format follows [Keep a Changelog](https://keepachangelog.com/en/1.0.0/). Versioning follows [Semantic Versioning](https://semver.org/).

---

## [0.2.0] — 2026-05-25

### Added

- **🌑 Dark Web Monitoring** — new full-featured module at `/darkweb-monitoring`:
  - **Credential Search** — search leaked credentials by domain, username, or email across 8 configurable intel sources; results show masked password (reveal toggle), source type badge, severity, breach date, TLP, expandable data types, password hash, and Telegram channel attribution.
  - **All Leaks panel** — filterable table of all stored credentials with severity and source-type multi-select filters; live-reload via API.
  - **Telegram Intel** — monitor/unmonitor 5 threat actor channels; view subscriber counts, risk scores with progress bars, credential dump counts, category tags, and expandable recent posts with credential counts and keyword highlights.
  - **Monitoring Rules** — create, toggle, and delete domain/username/email/keyword monitoring rules with real-time, daily, or weekly alert frequency; match counts and last-triggered timestamps; full API persistence.
  - **Intel Sources** — toggle and manually sync 8 sources (HaveIBeenPwned, DeHashed, IntelligenceX, BreachForums Archive, Telegram Channels, Paste Sites Monitor, RaidForums Archive, Stealer Logs DB) with reliability scores and indexed record counts.
  - **Stats bar** — at-a-glance metrics: total indexed credentials (38.2B), critical exposures, monitored domains, and active Telegram channels.
- Added `Dark Web Monitor` nav item to the INTELLIGENCE sidebar group with a live badge (count: 6).
- Added `/api/darkweb-monitoring` REST endpoint supporting credential search, add credential, and full CRUD for monitoring rules.
- Added `src/lib/darkweb/` data layer — typed interfaces (`LeakedCredential`, `TelegramChannel`, `MonitoringRule`, `IntelSource`), mock dataset (12 credentials, 5 Telegram channels, 5 rules, 8 sources), and in-memory store with search, add, and rule management helpers.

---

## [0.1.0] — 2026-05-20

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
