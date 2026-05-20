export type ActorStatus = 'active' | 'dormant' | 'emerging';

export type ActorSophistication = 'low' | 'medium' | 'high';

export type ActorCategory = 'Nation-State' | 'eCrime' | 'Hacktivist' | 'Fraud';

export interface TargetProfile {
  sector: string;
  regions: string[];
  exposure: 'High' | 'Medium' | 'Low';
  priority: number;
}

export interface ActorIOC {
  id: string;
  type: 'IPv4' | 'Domain' | 'URL' | 'SHA256' | 'Email' | 'CVE';
  value: string;
  confidence: number;
  firstSeen: string;
  lastSeen: string;
  campaign: string;
}

export interface ThreatActor {
  id: string;
  name: string;
  aliases: string[];
  region: string;
  origin: string;
  motivation: string;
  category: ActorCategory;
  sophistication: ActorSophistication;
  status: ActorStatus;
  lastSeen: string;
  primaryTargets: string[];
  targetProfiles: TargetProfile[];
  targetedRegions: string[];
  iocs: ActorIOC[];
  ttps: string[];
  description: string;
  iocCount: number;
  activeCampaigns: number;
  trend: 'up' | 'stable';
}

export const threatActors: ThreatActor[] = [
  {
    id: 'actor-apt29',
    name: 'APT29',
    aliases: ['Cozy Bear', 'Midnight Blizzard'],
    region: 'Eastern Europe',
    origin: 'Russia',
    motivation: 'Espionage',
    category: 'Nation-State',
    sophistication: 'high',
    status: 'active',
    lastSeen: '2026-05-18',
    primaryTargets: ['Government', 'Defense', 'Diplomatic missions'],
    targetProfiles: [
      {
        sector: 'Government sector',
        regions: ['North America', 'Europe'],
        exposure: 'High',
        priority: 96,
      },
      { sector: 'Defense sector', regions: ['Europe', 'Baltics'], exposure: 'High', priority: 91 },
      { sector: 'Financial sector', regions: ['North America'], exposure: 'Medium', priority: 73 },
    ],
    targetedRegions: ['North America', 'Europe', 'Baltics'],
    iocs: [
      {
        id: 'ioc-apt29-001',
        type: 'Domain',
        value: 'login-microsoftonline-secure[.]com',
        confidence: 94,
        firstSeen: '2026-05-03',
        lastSeen: '2026-05-18',
        campaign: 'Cloud Embassy',
      },
      {
        id: 'ioc-apt29-002',
        type: 'IPv4',
        value: '185.231.154[.]77',
        confidence: 89,
        firstSeen: '2026-05-08',
        lastSeen: '2026-05-17',
        campaign: 'Cloud Embassy',
      },
      {
        id: 'ioc-apt29-003',
        type: 'SHA256',
        value: '5d9c9b7f1a4e2b8f4e68c62f8bbf6c4a90b342fa93dc7c87e51a5d02d1e391ac',
        confidence: 86,
        firstSeen: '2026-05-10',
        lastSeen: '2026-05-14',
        campaign: 'Token Frost',
      },
    ],
    ttps: ['T1566 Phishing', 'T1078 Valid Accounts', 'T1055 Process Injection'],
    description:
      'Russian-aligned espionage actor maintaining active credential theft and cloud access operations against government and defense targets.',
    iocCount: 847,
    activeCampaigns: 3,
    trend: 'up',
  },
  {
    id: 'actor-lazarus',
    name: 'Lazarus Group',
    aliases: ['Hidden Cobra', 'APT38'],
    region: 'East Asia',
    origin: 'DPRK',
    motivation: 'Financial and espionage',
    category: 'Nation-State',
    sophistication: 'high',
    status: 'active',
    lastSeen: '2026-05-16',
    primaryTargets: ['Finance', 'Cryptocurrency', 'Software supply chain'],
    targetProfiles: [
      {
        sector: 'Financial sector',
        regions: ['East Asia', 'North America'],
        exposure: 'High',
        priority: 98,
      },
      {
        sector: 'Technology sector',
        regions: ['APAC', 'North America'],
        exposure: 'High',
        priority: 89,
      },
      { sector: 'Government sector', regions: ['East Asia'], exposure: 'Medium', priority: 74 },
    ],
    targetedRegions: ['East Asia', 'APAC', 'North America'],
    iocs: [
      {
        id: 'ioc-lazarus-001',
        type: 'Domain',
        value: 'wallet-update-service[.]net',
        confidence: 93,
        firstSeen: '2026-05-01',
        lastSeen: '2026-05-16',
        campaign: 'Ledger Drift',
      },
      {
        id: 'ioc-lazarus-002',
        type: 'URL',
        value: 'hxxps://cdn-wallet-sync[.]com/api/v2/update',
        confidence: 90,
        firstSeen: '2026-05-04',
        lastSeen: '2026-05-15',
        campaign: 'Ledger Drift',
      },
      {
        id: 'ioc-lazarus-003',
        type: 'SHA256',
        value: 'c3aa2f2271e891e44e6d5d32bb62f49c8ef2e50b94f08d79fa7bc4b3610dd012',
        confidence: 87,
        firstSeen: '2026-05-07',
        lastSeen: '2026-05-13',
        campaign: 'Build Chain',
      },
    ],
    ttps: [
      'T1190 Exploit Public-Facing Application',
      'T1027 Obfuscated Files',
      'T1486 Data Encrypted for Impact',
    ],
    description:
      'DPRK-linked operator with current activity across cryptocurrency theft, supply-chain intrusion, and destructive ransomware-style tradecraft.',
    iocCount: 1203,
    activeCampaigns: 2,
    trend: 'up',
  },
  {
    id: 'actor-ta453',
    name: 'TA453',
    aliases: ['Charming Kitten', 'APT42'],
    region: 'Middle East',
    origin: 'Iran',
    motivation: 'Espionage',
    category: 'Nation-State',
    sophistication: 'high',
    status: 'active',
    lastSeen: '2026-05-15',
    primaryTargets: ['Financial services', 'Think tanks', 'Dissident communities'],
    targetProfiles: [
      {
        sector: 'Financial sector',
        regions: ['Middle East', 'Europe'],
        exposure: 'High',
        priority: 88,
      },
      { sector: 'Government sector', regions: ['Middle East'], exposure: 'High', priority: 84 },
      { sector: 'Media sector', regions: ['Europe'], exposure: 'Medium', priority: 69 },
    ],
    targetedRegions: ['Middle East', 'Europe'],
    iocs: [
      {
        id: 'ioc-ta453-001',
        type: 'Domain',
        value: 'mail-secure-gateway[.]org',
        confidence: 92,
        firstSeen: '2026-05-06',
        lastSeen: '2026-05-15',
        campaign: 'Scholar Net',
      },
      {
        id: 'ioc-ta453-002',
        type: 'Email',
        value: 'conference.office365-alerts@protonmail[.]com',
        confidence: 85,
        firstSeen: '2026-05-07',
        lastSeen: '2026-05-12',
        campaign: 'Scholar Net',
      },
      {
        id: 'ioc-ta453-003',
        type: 'URL',
        value: 'hxxps://auth-policy-review[.]info/session',
        confidence: 88,
        firstSeen: '2026-05-09',
        lastSeen: '2026-05-14',
        campaign: 'Credential Lantern',
      },
    ],
    ttps: ['T1566 Phishing', 'T1598 Phishing for Information', 'T1539 Steal Web Session Cookie'],
    description:
      'Iran-aligned phishing and account takeover actor actively targeting financial services and policy communities.',
    iocCount: 412,
    activeCampaigns: 1,
    trend: 'up',
  },
  {
    id: 'actor-lockbit',
    name: 'LockBit 4.0',
    aliases: ['ABCD', 'LockBit Black'],
    region: 'Eastern Europe',
    origin: 'Russia (eCrime)',
    motivation: 'Financial',
    category: 'eCrime',
    sophistication: 'high',
    status: 'active',
    lastSeen: '2026-05-17',
    primaryTargets: ['Healthcare', 'Manufacturing', 'Professional services'],
    targetProfiles: [
      {
        sector: 'Health sector',
        regions: ['North America', 'Europe'],
        exposure: 'High',
        priority: 95,
      },
      {
        sector: 'Manufacturing sector',
        regions: ['Europe', 'APAC'],
        exposure: 'High',
        priority: 86,
      },
      { sector: 'Financial sector', regions: ['North America'], exposure: 'Medium', priority: 71 },
    ],
    targetedRegions: ['North America', 'Europe', 'APAC'],
    iocs: [
      {
        id: 'ioc-lockbit-001',
        type: 'IPv4',
        value: '91.219.236[.]214',
        confidence: 95,
        firstSeen: '2026-05-02',
        lastSeen: '2026-05-17',
        campaign: 'Black Ledger',
      },
      {
        id: 'ioc-lockbit-002',
        type: 'Domain',
        value: 'restore-helpdesk[.]onion[.]link',
        confidence: 91,
        firstSeen: '2026-05-06',
        lastSeen: '2026-05-16',
        campaign: 'Black Ledger',
      },
      {
        id: 'ioc-lockbit-003',
        type: 'SHA256',
        value: 'af7946bc9b4a2b75563a6d7c6ad3b455cd773f4b687f62e95b741ba14ee5f91c',
        confidence: 88,
        firstSeen: '2026-05-09',
        lastSeen: '2026-05-15',
        campaign: 'Clinic Freeze',
      },
    ],
    ttps: [
      'T1486 Data Encrypted for Impact',
      'T1490 Inhibit System Recovery',
      'T1489 Service Stop',
    ],
    description:
      'Ransomware ecosystem with active affiliate-driven intrusions and high-volume infrastructure churn.',
    iocCount: 2847,
    activeCampaigns: 4,
    trend: 'stable',
  },
  {
    id: 'actor-killnet',
    name: 'KillNet',
    aliases: ['KillMilk'],
    region: 'Eastern Europe',
    origin: 'Russia',
    motivation: 'Hacktivism',
    category: 'Hacktivist',
    sophistication: 'medium',
    status: 'active',
    lastSeen: '2026-05-10',
    primaryTargets: ['Critical infrastructure', 'Government portals'],
    targetProfiles: [
      { sector: 'Government sector', regions: ['Europe'], exposure: 'High', priority: 82 },
      {
        sector: 'Power sector',
        regions: ['Europe', 'North America'],
        exposure: 'High',
        priority: 80,
      },
      { sector: 'Transport sector', regions: ['Europe'], exposure: 'Medium', priority: 66 },
    ],
    targetedRegions: ['Europe', 'North America'],
    iocs: [
      {
        id: 'ioc-killnet-001',
        type: 'IPv4',
        value: '45.133.216[.]19',
        confidence: 83,
        firstSeen: '2026-05-01',
        lastSeen: '2026-05-10',
        campaign: 'Civic Flood',
      },
      {
        id: 'ioc-killnet-002',
        type: 'Domain',
        value: 'status-gov-check[.]ru',
        confidence: 79,
        firstSeen: '2026-05-04',
        lastSeen: '2026-05-09',
        campaign: 'Civic Flood',
      },
      {
        id: 'ioc-killnet-003',
        type: 'URL',
        value: 'hxxps://power-grid-status[.]site/ping',
        confidence: 76,
        firstSeen: '2026-05-05',
        lastSeen: '2026-05-08',
        campaign: 'Grid Noise',
      },
    ],
    ttps: ['T1498 Network Denial of Service', 'T1499 Endpoint Denial of Service'],
    description:
      'Hacktivist collective continuing disruption attempts against public-sector and critical infrastructure services.',
    iocCount: 184,
    activeCampaigns: 1,
    trend: 'stable',
  },
  {
    id: 'actor-velvet-jackal',
    name: 'Velvet Jackal',
    aliases: ['VJACKAL', 'SilentFur'],
    region: 'Eastern Europe',
    origin: 'Eastern Europe',
    motivation: 'Financial',
    category: 'eCrime',
    sophistication: 'high',
    status: 'active',
    lastSeen: '2026-05-12',
    primaryTargets: ['Banking', 'FinTech', 'Payment processors'],
    targetProfiles: [
      {
        sector: 'Financial sector',
        regions: ['Europe', 'North America'],
        exposure: 'High',
        priority: 93,
      },
      { sector: 'Technology sector', regions: ['Europe'], exposure: 'Medium', priority: 75 },
      { sector: 'Health sector', regions: ['North America'], exposure: 'Medium', priority: 70 },
    ],
    targetedRegions: ['Europe', 'North America'],
    iocs: [
      {
        id: 'ioc-velvet-001',
        type: 'Domain',
        value: 'payroll-verification[.]cloud',
        confidence: 91,
        firstSeen: '2026-05-01',
        lastSeen: '2026-05-12',
        campaign: 'Night Market',
      },
      {
        id: 'ioc-velvet-002',
        type: 'IPv4',
        value: '193.32.162[.]44',
        confidence: 86,
        firstSeen: '2026-05-03',
        lastSeen: '2026-05-11',
        campaign: 'Night Market',
      },
      {
        id: 'ioc-velvet-003',
        type: 'URL',
        value: 'hxxps://card-vault-sync[.]app/check',
        confidence: 84,
        firstSeen: '2026-05-04',
        lastSeen: '2026-05-10',
        campaign: 'Night Market',
      },
    ],
    ttps: [
      'T1566.001 Spearphishing Attachment',
      'T1059 PowerShell',
      'T1041 Exfiltration Over C2 Channel',
    ],
    description:
      'High-tempo ransomware affiliate with mature initial access playbooks and rapid lateral movement.',
    iocCount: 693,
    activeCampaigns: 2,
    trend: 'up',
  },
  {
    id: 'actor-oxide-hydra',
    name: 'Oxide Hydra',
    aliases: ['OXHYDRA'],
    region: 'Middle East',
    origin: 'Middle East',
    motivation: 'Espionage',
    category: 'Nation-State',
    sophistication: 'high',
    status: 'active',
    lastSeen: '2026-05-09',
    primaryTargets: ['Energy', 'Telecom', 'Government'],
    targetProfiles: [
      { sector: 'Power sector', regions: ['Middle East'], exposure: 'High', priority: 94 },
      { sector: 'Government sector', regions: ['Middle East'], exposure: 'High', priority: 88 },
      {
        sector: 'Telecom sector',
        regions: ['Middle East', 'Europe'],
        exposure: 'Medium',
        priority: 77,
      },
    ],
    targetedRegions: ['Middle East', 'Europe'],
    iocs: [
      {
        id: 'ioc-oxide-001',
        type: 'CVE',
        value: 'CVE-2025-44228',
        confidence: 96,
        firstSeen: '2026-04-28',
        lastSeen: '2026-05-09',
        campaign: 'Sand Reef',
      },
      {
        id: 'ioc-oxide-002',
        type: 'Domain',
        value: 'vpn-session-renew[.]me',
        confidence: 90,
        firstSeen: '2026-05-01',
        lastSeen: '2026-05-08',
        campaign: 'Sand Reef',
      },
      {
        id: 'ioc-oxide-003',
        type: 'IPv4',
        value: '178.20.55[.]131',
        confidence: 87,
        firstSeen: '2026-05-02',
        lastSeen: '2026-05-07',
        campaign: 'Web Shell Tide',
      },
    ],
    ttps: [
      'T1190 Exploit Public-Facing Application',
      'T1098 Account Manipulation',
      'T1071.001 Web Protocols',
    ],
    description:
      'Persistent operator focused on long-term access and credential theft using web-shell ecosystems.',
    iocCount: 538,
    activeCampaigns: 1,
    trend: 'stable',
  },
  {
    id: 'actor-ember-fox',
    name: 'Ember Fox',
    aliases: ['EMBERFOX', 'Foxglove'],
    region: 'APAC',
    origin: 'APAC',
    motivation: 'Financial',
    category: 'Fraud',
    sophistication: 'medium',
    status: 'active',
    lastSeen: '2026-05-11',
    primaryTargets: ['E-commerce', 'Retail', 'Payment pages'],
    targetProfiles: [
      { sector: 'Financial sector', regions: ['APAC'], exposure: 'Medium', priority: 78 },
      { sector: 'Retail sector', regions: ['APAC', 'Europe'], exposure: 'High', priority: 86 },
      { sector: 'Technology sector', regions: ['APAC'], exposure: 'Medium', priority: 68 },
    ],
    targetedRegions: ['APAC', 'Europe'],
    iocs: [
      {
        id: 'ioc-ember-001',
        type: 'Domain',
        value: 'analytics-checkout-cdn[.]com',
        confidence: 89,
        firstSeen: '2026-05-01',
        lastSeen: '2026-05-11',
        campaign: 'Ember Cart',
      },
      {
        id: 'ioc-ember-002',
        type: 'URL',
        value: 'hxxps://pixel-order-sync[.]net/collect.js',
        confidence: 85,
        firstSeen: '2026-05-03',
        lastSeen: '2026-05-10',
        campaign: 'Ember Cart',
      },
      {
        id: 'ioc-ember-003',
        type: 'SHA256',
        value: '0e3dc44c0af93047102e38d0d0bbf0227ec7a41ac6b7d1a82b9b6f9150dc11f1',
        confidence: 82,
        firstSeen: '2026-05-04',
        lastSeen: '2026-05-09',
        campaign: 'Cart Mirror',
      },
    ],
    ttps: [
      'T1056 Input Capture',
      'T1555 Credentials from Password Stores',
      'T1021.001 Remote Services',
    ],
    description:
      'Fraud group specializing in credential harvesting and card skimming supply-chain attacks.',
    iocCount: 326,
    activeCampaigns: 1,
    trend: 'up',
  },
  {
    id: 'actor-northern-wisp',
    name: 'Northern Wisp',
    aliases: ['NWISP'],
    region: 'North America',
    origin: 'North America',
    motivation: 'Hacktivism',
    category: 'Hacktivist',
    sophistication: 'low',
    status: 'dormant',
    lastSeen: '2026-02-18',
    primaryTargets: ['Local Government', 'Education'],
    targetProfiles: [
      { sector: 'Government sector', regions: ['North America'], exposure: 'Low', priority: 42 },
      { sector: 'Education sector', regions: ['North America'], exposure: 'Low', priority: 38 },
    ],
    targetedRegions: ['North America'],
    iocs: [
      {
        id: 'ioc-wisp-001',
        type: 'Domain',
        value: 'school-status-board[.]net',
        confidence: 62,
        firstSeen: '2026-02-01',
        lastSeen: '2026-02-18',
        campaign: 'Signal Flare',
      },
    ],
    ttps: ['T1498 Network Denial of Service', 'T1585.001 Social Media Accounts'],
    description: 'Opportunistic actor with sporadic disruption campaigns and limited tooling.',
    iocCount: 74,
    activeCampaigns: 0,
    trend: 'stable',
  },
];

export const activeThreatActors = threatActors.filter((actor) => actor.status === 'active');
