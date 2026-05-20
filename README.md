# NEXUS-CTI

Unified Cyber Threat Intelligence application built with Next.js 15, React 19, TypeScript, and Tailwind CSS.

## Features

- Threat Intelligence Dashboard with clickable metric cards, charts, feed rows, alerts, CVEs, decay states, and actor panels
- IOC Explorer with filtering, detail pivots, related IOC navigation, STIX export, refresh, and manual IOC creation
- Threat Actors with active actor drill-downs, sector/region targeting, related IOCs, and campaign context
- Campaigns
- Feed Manager (open-source IOC feed sources, health, run-now actions, and 5-minute automatic refresh)
- Alerts queue with 12 triageable alerts, status filtering, and detail review
- Threat Hunting (run hunts + triage results)
- Dissemination (connectors + delivery queue)
- Reports (create + view report library)

## Running Locally

Install dependencies:

```bash
npm install
```

Development (HMR) on port 4028:

```bash
npm run dev
```

Production build + run (no HMR):

```bash
npm run build
npm run serve -- -p 4028
```

Open:

- http://localhost:4028/

## Demo Auth

The current auth screen uses demo credentials and a simulated login/register flow. After sign-in it routes to the dashboard (no MFA).

## Key Routes

- `/` (auth)
- `/threat-intelligence-dashboard`
- `/ioc-explorer`
- `/threat-actors`
- `/campaigns`
- `/feed-manager`
- `/alerts`
- `/threat-hunting`
- `/dissemination`
- `/reports`

## Recent Updates

- Dashboard data is now functional and clickable across metrics, charts, feed health, alerts, CVEs, decay states, and threat actors.
- Feed Manager includes additional open-source IOC feeds such as URLhaus, Feodo Tracker, SSLBL, PhishTank, OpenPhish, and Emerging Threats.
- Enabled feeds automatically refresh every 5 minutes in the Feed Manager UI.
- IOC Explorer now supports adding manual IOCs, refreshing active indicators, exporting a STIX-style bundle, filtering by dashboard links, and pivoting/enriching IOC details.
- Threat actor records now share a common catalog with targeted sectors, targeted regions, related IOCs, and active campaign counts.
- Alerts now have a dedicated `/alerts` page instead of routing to Coming Soon.

## Documentation

- Changelog: [CHANGELOG.md](./CHANGELOG.md)
- Wiki guide: [docs/wiki/NEXUS-CTI-Wiki.md](./docs/wiki/NEXUS-CTI-Wiki.md)

## Scripts

- `npm run dev` - Dev server on port 4028
- `npm run build` - Production build
- `npm run serve` - Production server (`next start`)
- `npm run lint` - ESLint
- `npm run format` - Prettier
- `npm run type-check` - TypeScript checks

## License

MIT (see LICENSE).
