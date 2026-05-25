# 🛡️ NEXUS-CTI

> **Unified Cyber Threat Intelligence Platform** — built with Next.js 15, React 19, TypeScript, and Tailwind CSS.

[![Version](https://img.shields.io/badge/version-0.2.0-blue)](#) [![Next.js](https://img.shields.io/badge/Next.js-15-black)](#) [![React](https://img.shields.io/badge/React-19-61dafb)](#) [![TypeScript](https://img.shields.io/badge/TypeScript-5-3178c6)](#) [![License](https://img.shields.io/badge/license-MIT-green)](#)

---

## ✨ Features

### 🔍 Intelligence
| Feature | Description |
|---|---|
| 📊 **Threat Intel Dashboard** | Clickable metric cards, charts, feed health rows, active alerts, CVEs, decay states, and actor panels |
| 🔎 **IOC Explorer** | Filter, pivot, enrich IOCs — manual creation, STIX export, related IOC navigation |
| 👤 **Threat Actors** | Actor drill-downs with targeted sectors/regions, related IOCs, and campaign context |
| 🎯 **Campaigns** | Track active and historical threat campaigns |
| 🌑 **Dark Web Monitor** *(new in v0.2.0)* | Search leaked credentials by domain/username/email, monitor Telegram channels, manage alerting rules, and track 8 intel sources |

### ⚙️ Operations
| Feature | Description |
|---|---|
| 📡 **Feed Manager** | Open-source IOC feeds with health status, run-now actions, and 5-minute auto-refresh |
| 🏹 **Threat Hunting** | Run hunts and triage results |
| 📄 **Reports** | Create and browse report library |
| 📤 **Dissemination** | Connectors and delivery queue |

### 🔔 Administration
| Feature | Description |
|---|---|
| 🚨 **Alerts** | 12 triageable alerts with severity/status filtering and detail review |
| 🔑 **API Keys** | *(coming soon)* |
| ⚙️ **Settings** | *(coming soon)* |

---

## 🌑 Dark Web Monitor — Highlights

The v0.2.0 flagship feature gives analysts a full dark web exposure surface:

- **Credential Search** — query by domain, username, or email across 8 intel sources (HaveIBeenPwned, DeHashed, IntelligenceX, BreachForums, Stealer Logs DB, and more). Results show masked passwords, breach date, TLP classification, and expandable data-type details.
- **All Leaks** — full stored credential table with severity and source-type filters.
- **Telegram Intel** — monitor/unmonitor threat actor channels, view subscriber counts, risk scores, dump counts, and expandable recent posts with credential counts and keyword tags.
- **Monitoring Rules** — create domain/username/email/keyword rules with real-time, daily, or weekly alert frequency. Toggle or delete rules with instant API persistence.
- **Intel Sources** — toggle and manually sync 8 sources with reliability scores and indexed record counts.

---

## 🚀 Running Locally

```bash
# Install dependencies
npm install

# Development server with HMR on port 4028
npm run dev

# Production build + serve
npm run build
npm run serve -- -p 4028
```

Open **http://localhost:4028**

---

## 🔐 Demo Auth

Demo credentials are built-in — no backend required:

| Role | Email | Password |
|---|---|---|
| 👑 Admin | `admin@nexus-cti.io` | `Nx$Admin2026!` |
| 🔍 Analyst | `analyst@nexus-cti.io` | `Nx$SOC2026!` |
| 👁️ Read-Only | `readonly@nexus-cti.io` | `Nx$View2026!` |

---

## 🗺️ Key Routes

| Route | Page |
|---|---|
| `/` | Auth (login / sign-up) |
| `/threat-intelligence-dashboard` | Main dashboard |
| `/ioc-explorer` | IOC search & enrichment |
| `/threat-actors` | Threat actor profiles |
| `/campaigns` | Campaign tracker |
| `/darkweb-monitoring` | 🌑 Dark web & leaked credential monitor |
| `/feed-manager` | IOC feed management |
| `/threat-hunting` | Hunt workbench |
| `/reports` | Report library |
| `/dissemination` | Connector delivery queue |
| `/alerts` | Alert triage queue |

---

## 🛠️ Scripts

```bash
npm run dev          # Dev server (port 4028, HMR)
npm run build        # Production build
npm run serve        # Production server (next start)
npm run lint         # ESLint
npm run lint:fix     # ESLint with auto-fix
npm run format       # Prettier
npm run type-check   # TypeScript type check
```

---

## 🏗️ Tech Stack

- **Framework:** Next.js 15 (App Router)
- **UI:** React 19 + Tailwind CSS 3 + Lucide React icons
- **Language:** TypeScript 5
- **Charts:** Recharts
- **Forms:** React Hook Form
- **Notifications:** Sonner
- **Linting:** ESLint + Prettier

---

## 📚 Documentation

- 📋 [CHANGELOG.md](./CHANGELOG.md) — version history
- 📖 [docs/wiki/NEXUS-CTI-Wiki.md](./docs/wiki/NEXUS-CTI-Wiki.md) — full wiki guide

---

## 📄 License

MIT — see [LICENSE](./LICENSE).
