# NEXUS-CTI Wiki

This page summarizes the main analyst workflows in the NEXUS-CTI application.

## Dashboard

Route: `/threat-intelligence-dashboard`

The dashboard is the operational launch point. Most dashboard elements are clickable:

- Org Risk Score opens unreviewed alerts.
- Active IOCs opens IOC Explorer filtered to active indicators.
- Feed Health and Ingest Rate open Feed Manager.
- High-Confidence IOCs opens IOC Explorer filtered to confidence `>= 80`.
- Critical CVEs open IOC Explorer filtered to the selected CVE.
- Decay rows and decay-by-type rows open IOC Explorer with matching filters.
- Feed health rows open Feed Manager filtered to the source feed.
- Alert rows open the selected alert in the Alerts page.
- Active threat actor cards open the selected actor detail page.

The dashboard header refresh button updates the live timestamp. Feed ingestion health refreshes automatically every 5 minutes in Feed Manager.

## IOC Explorer

Route: `/ioc-explorer`

IOC Explorer supports:

- Filtering by IOC value, actor, tag, type, TLP, decay state, confidence, feed source, ATT&CK technique, and date range.
- Manual IOC creation through `Add IOC`.
- Refreshing active indicators.
- Exporting the current filtered result set as a STIX-style JSON bundle.
- Row selection and detail panel review.
- Detail pivot actions for WHOIS, passive DNS, Shodan, VirusTotal, and STIX context.
- Related IOC navigation.
- Tag clicks that filter the table.

Useful URL filters:

- `/ioc-explorer?confidenceMin=80`
- `/ioc-explorer?decayState=ACTIVE`
- `/ioc-explorer?types=CVE`
- `/ioc-explorer?search=CVE-2026-1337&types=CVE`

## Feed Manager

Route: `/feed-manager`

Feed Manager tracks ingestion sources, status, schedules, last fetch time, and last ingest counts. Enabled feeds auto-refresh every 5 minutes.

Supported feed types:

- API
- JSON
- CSV
- TXT
- STIX/TAXII

Included open-source IOC feeds:

- AlienVault OTX
- ThreatFox
- URLhaus Online Malware URLs
- Feodo Tracker Botnet C2
- SSLBL malicious SSL certificates
- SSLBL JA3 fingerprints
- PhishTank online valid phishing
- OpenPhish Community Feed
- Emerging Threats compromised IPs
- CISA KEV
- MISP TAXII 2.1 placeholder

Useful URL filters:

- `/feed-manager?search=URLhaus`
- `/feed-manager?search=AlienVault%20OTX`

## Alerts

Route: `/alerts`

Alerts provides a triage queue with:

- Total, critical, and unreviewed alert counts.
- Status filtering.
- Search across title, detail, source, and affected asset.
- Selected alert detail review.

Useful URL filters:

- `/alerts?status=unreviewed`
- `/alerts?alert=alert-001`

## Threat Actors

Route: `/threat-actors`

Threat actor records include:

- Active/dormant/emerging status.
- Aliases, region, motivation, and sophistication.
- Target sectors.
- Targeted regions.
- Related IOCs.
- Observed TTPs.
- Active campaign count.

Useful URL filter:

- `/threat-actors?actor=actor-apt29`

## Operational Notes

- The app currently uses demo/mock data for analyst workflows.
- Feed auto-refresh updates UI state inside the running browser session.
- Manual IOC additions are stored in client state for the session.
- Demo auth is simulated and does not enforce MFA or a backend identity provider.
