# NEXUS-CTI

Unified Cyber Threat Intelligence application built with Next.js 15, React 19, TypeScript, and Tailwind CSS.

## Features

- Threat Intelligence Dashboard
- IOC Explorer
- Threat Actors
- Campaigns
- Feed Manager (ingestion sources + health)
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
- `/threat-hunting`
- `/dissemination`
- `/reports`

## Scripts

- `npm run dev` - Dev server on port 4028
- `npm run build` - Production build
- `npm run serve` - Production server (`next start`)
- `npm run lint` - ESLint
- `npm run format` - Prettier
- `npm run type-check` - TypeScript checks

## License

MIT (see LICENSE).
