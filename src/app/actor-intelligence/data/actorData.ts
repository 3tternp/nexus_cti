export type ActorSophistication = 'Nation-State' | 'eCrime' | 'Hacktivist';
export type TLPLevel = 'WHITE' | 'GREEN' | 'AMBER' | 'RED';
export type NodeType = 'actor' | 'ioc' | 'campaign';

export interface ATTACKTechnique {
  id: string;
  name: string;
  tactic: string;
}

export interface LinkedIOC {
  id: string;
  value: string;
  type: string;
  confidence: number;
  tlp: TLPLevel;
  lastSeen: string;
  description: string;
}

export interface Campaign {
  id: string;
  name: string;
  status: 'Active' | 'Dormant' | 'Concluded';
  startDate: string;
  endDate?: string;
  targetSectors: string[];
  iocCount: number;
  description: string;
  ttps: string[];
}

export interface ThreatActor {
  id: string;
  name: string;
  aliases: string[];
  origin: string;
  motivation: string;
  sophistication: ActorSophistication;
  attackGroup: string;
  attackTechniques: ATTACKTechnique[];
  iocCount: number;
  activeCampaigns: number;
  targetSectors: string[];
  firstSeen: string;
  lastActivity: string;
  description: string;
  linkedIOCs: LinkedIOC[];
  campaigns: Campaign[];
  riskScore: number;
}

export const threatActors: ThreatActor[] = [
  {
    id: 'actor-apt29',
    name: 'APT29',
    aliases: ['Cozy Bear', 'Midnight Blizzard', 'The Dukes', 'IRON HEMLOCK'],
    origin: 'Russia',
    motivation: 'Espionage · Intelligence Collection',
    sophistication: 'Nation-State',
    attackGroup: 'G0016',
    attackTechniques: [
      { id: 'T1566', name: 'Phishing', tactic: 'Initial Access' },
      { id: 'T1078', name: 'Valid Accounts', tactic: 'Defense Evasion' },
      { id: 'T1055', name: 'Process Injection', tactic: 'Privilege Escalation' },
      { id: 'T1027', name: 'Obfuscated Files', tactic: 'Defense Evasion' },
      { id: 'T1071', name: 'App Layer Protocol', tactic: 'C2' },
    ],
    iocCount: 847,
    activeCampaigns: 3,
    targetSectors: ['Government', 'Defense', 'Think Tanks', 'Healthcare'],
    firstSeen: '2008-01-01',
    lastActivity: '2026-05-13',
    description: 'APT29 is a sophisticated Russian state-sponsored threat actor attributed to the SVR (Foreign Intelligence Service). Known for long-dwell-time intrusions, living-off-the-land techniques, and supply chain compromises including the SolarWinds SUNBURST campaign.',
    riskScore: 94,
    linkedIOCs: [
      { id: 'ioc-apt29-1', value: '185.220.101.47', type: 'IPv4', confidence: 96, tlp: 'RED', lastSeen: '2026-05-13', description: 'Active C2 server — SUNBURST-v3 cluster' },
      { id: 'ioc-apt29-2', value: 'update-cdn.microsoftonline-secure.net', type: 'Domain', confidence: 91, tlp: 'RED', lastSeen: '2026-05-12', description: 'Typosquatted domain for credential harvesting' },
      { id: 'ioc-apt29-3', value: 'http://185.220.101.47/payload/stage2.ps1', type: 'URL', confidence: 84, tlp: 'AMBER', lastSeen: '2026-05-11', description: 'Stage-2 PowerShell dropper URL' },
      { id: 'ioc-apt29-4', value: 'b8f3a1e4d7c2f5a8e1b4d7f0a3c6e9b2d5f8a1e4b7c0d3f6a9e2b5c8d1f4a7', type: 'SHA256', confidence: 67, tlp: 'AMBER', lastSeen: '2026-05-02', description: 'Obfuscated .NET loader — SUNBURST-v3' },
      { id: 'ioc-apt29-5', value: 'svchost-update.azureedge-cdn.net', type: 'Domain', confidence: 88, tlp: 'RED', lastSeen: '2026-05-10', description: 'Secondary C2 domain masquerading as Azure CDN' },
    ],
    campaigns: [
      {
        id: 'camp-apt29-1',
        name: 'Operation Midnight Frost',
        status: 'Active',
        startDate: '2026-02-01',
        targetSectors: ['Government', 'Defense'],
        iocCount: 312,
        description: 'Targeted spearphishing campaign against NATO-aligned government entities. Uses SUNBURST-v3 loader with encrypted C2 channels.',
        ttps: ['T1566', 'T1078', 'T1071', 'T1055'],
      },
      {
        id: 'camp-apt29-2',
        name: 'Operation Velvet Hammer',
        status: 'Active',
        startDate: '2026-03-15',
        targetSectors: ['Healthcare', 'Pharma'],
        iocCount: 198,
        description: 'Targeting pharmaceutical research institutions for COVID-variant vaccine data exfiltration.',
        ttps: ['T1566', 'T1027', 'T1041'],
      },
      {
        id: 'camp-apt29-3',
        name: 'Operation Sable Dusk',
        status: 'Dormant',
        startDate: '2025-09-01',
        endDate: '2026-01-30',
        targetSectors: ['Think Tanks', 'NGOs'],
        iocCount: 337,
        description: 'Long-dwell intrusion campaign against policy research organizations. Average dwell time: 287 days.',
        ttps: ['T1078', 'T1055', 'T1027'],
      },
    ],
  },
  {
    id: 'actor-lazarus',
    name: 'Lazarus Group',
    aliases: ['Hidden Cobra', 'APT38', 'Zinc', 'Guardians of Peace'],
    origin: 'DPRK',
    motivation: 'Financial Gain · Espionage · Sabotage',
    sophistication: 'Nation-State',
    attackGroup: 'G0032',
    attackTechniques: [
      { id: 'T1190', name: 'Exploit Public-Facing App', tactic: 'Initial Access' },
      { id: 'T1027', name: 'Obfuscated Files', tactic: 'Defense Evasion' },
      { id: 'T1486', name: 'Data Encrypted for Impact', tactic: 'Impact' },
      { id: 'T1041', name: 'Exfiltration Over C2', tactic: 'Exfiltration' },
      { id: 'T1059', name: 'Command & Scripting Interpreter', tactic: 'Execution' },
    ],
    iocCount: 1203,
    activeCampaigns: 2,
    targetSectors: ['Finance', 'Cryptocurrency', 'Defense', 'Media'],
    firstSeen: '2009-01-01',
    lastActivity: '2026-05-14',
    description: 'Lazarus Group is a DPRK state-sponsored threat actor responsible for some of the most financially damaging cyberattacks in history, including the $81M Bangladesh Bank heist and numerous cryptocurrency exchange thefts totaling over $3B.',
    riskScore: 97,
    linkedIOCs: [
      { id: 'ioc-laz-1', value: '45.33.32.156', type: 'IPv4', confidence: 96, tlp: 'RED', lastSeen: '2026-05-14', description: 'Primary C2 — Operation GoldDust' },
      { id: 'ioc-laz-2', value: 'update-cdn.microsoftonline-secure.net', type: 'Domain', confidence: 91, tlp: 'RED', lastSeen: '2026-05-14', description: 'Phishing domain — credential harvesting kit v4.2' },
      { id: 'ioc-laz-3', value: 'a4f2e8b1c3d6f9a2e5b8c1d4f7a0e3b6', type: 'MD5', confidence: 82, tlp: 'AMBER', lastSeen: '2026-05-09', description: 'AppleJeus variant — crypto exchange targeting' },
      { id: 'ioc-laz-4', value: 'crypto-wallet-verify.com', type: 'Domain', confidence: 89, tlp: 'RED', lastSeen: '2026-05-13', description: 'Fake crypto wallet verification portal' },
      { id: 'ioc-laz-5', value: 'lazarus-c2.onion', type: 'Domain', confidence: 77, tlp: 'RED', lastSeen: '2026-05-08', description: 'Tor-based backup C2 infrastructure' },
      { id: 'ioc-laz-6', value: '91.243.44.12', type: 'IPv4', confidence: 85, tlp: 'RED', lastSeen: '2026-05-12', description: 'Secondary C2 — Operation TraderTraitor' },
    ],
    campaigns: [
      {
        id: 'camp-laz-1',
        name: 'Operation GoldDust',
        status: 'Active',
        startDate: '2026-01-10',
        targetSectors: ['Cryptocurrency', 'DeFi'],
        iocCount: 567,
        description: 'Large-scale cryptocurrency theft campaign targeting DeFi protocols and exchange hot wallets. Estimated $340M stolen to date.',
        ttps: ['T1190', 'T1059', 'T1041', 'T1486'],
      },
      {
        id: 'camp-laz-2',
        name: 'Operation TraderTraitor',
        status: 'Active',
        startDate: '2026-03-01',
        targetSectors: ['Finance', 'Banking'],
        iocCount: 636,
        description: 'Targeting SWIFT-connected financial institutions. Social engineering of trading platform employees via LinkedIn.',
        ttps: ['T1566', 'T1027', 'T1041'],
      },
    ],
  },
  {
    id: 'actor-ta453',
    name: 'TA453',
    aliases: ['Charming Kitten', 'APT42', 'Phosphorus', 'Mint Sandstorm'],
    origin: 'Iran',
    motivation: 'Espionage · Influence Operations',
    sophistication: 'Nation-State',
    attackGroup: 'G1030',
    attackTechniques: [
      { id: 'T1566', name: 'Phishing', tactic: 'Initial Access' },
      { id: 'T1598', name: 'Phishing for Information', tactic: 'Reconnaissance' },
      { id: 'T1539', name: 'Steal Web Session Cookie', tactic: 'Credential Access' },
      { id: 'T1055', name: 'Process Injection', tactic: 'Privilege Escalation' },
      { id: 'T1114', name: 'Email Collection', tactic: 'Collection' },
    ],
    iocCount: 412,
    activeCampaigns: 1,
    targetSectors: ['FinServ', 'Think Tanks', 'Journalists', 'Academia'],
    firstSeen: '2014-01-01',
    lastActivity: '2026-05-11',
    description: 'TA453 is an Iranian state-sponsored group attributed to the IRGC Intelligence Organization. Specializes in credential phishing, social engineering via fake personas, and multi-persona impersonation (MPI) attacks targeting Western policy researchers.',
    riskScore: 78,
    linkedIOCs: [
      { id: 'ioc-ta453-1', value: 'phish-verify@microsecure-accounts.com', type: 'Email', confidence: 76, tlp: 'GREEN', lastSeen: '2026-05-11', description: 'Spearphishing sender — FinServ executives' },
      { id: 'ioc-ta453-2', value: 'a4f2e8b1c3d6f9a2e5b8c1d4f7a0e3b6', type: 'MD5', confidence: 79, tlp: 'AMBER', lastSeen: '2026-05-10', description: 'CharmPower infostealer — browser credential theft' },
      { id: 'ioc-ta453-3', value: 'secure-docshare.net', type: 'Domain', confidence: 83, tlp: 'AMBER', lastSeen: '2026-05-09', description: 'Fake document sharing portal for credential harvest' },
      { id: 'ioc-ta453-4', value: '194.165.16.11', type: 'IPv4', confidence: 71, tlp: 'AMBER', lastSeen: '2026-05-07', description: 'C2 server — CharmPower exfil endpoint' },
    ],
    campaigns: [
      {
        id: 'camp-ta453-1',
        name: 'Operation Saffron Rose',
        status: 'Active',
        startDate: '2026-04-01',
        targetSectors: ['Think Tanks', 'Journalists'],
        iocCount: 412,
        description: 'Multi-persona impersonation campaign targeting Western policy researchers. Uses fake academic personas to build rapport before delivering malicious documents.',
        ttps: ['T1566', 'T1598', 'T1539', 'T1114'],
      },
    ],
  },
  {
    id: 'actor-lockbit',
    name: 'LockBit 4.0',
    aliases: ['ABCD', 'LockBit Black', 'LockBit Green'],
    origin: 'Russia (eCrime)',
    motivation: 'Financial Gain · Ransomware-as-a-Service',
    sophistication: 'eCrime',
    attackGroup: 'G0139',
    attackTechniques: [
      { id: 'T1486', name: 'Data Encrypted for Impact', tactic: 'Impact' },
      { id: 'T1490', name: 'Inhibit System Recovery', tactic: 'Impact' },
      { id: 'T1489', name: 'Service Stop', tactic: 'Impact' },
      { id: 'T1078', name: 'Valid Accounts', tactic: 'Initial Access' },
      { id: 'T1021', name: 'Remote Services', tactic: 'Lateral Movement' },
    ],
    iocCount: 2847,
    activeCampaigns: 4,
    targetSectors: ['Healthcare', 'Manufacturing', 'Legal', 'Education'],
    firstSeen: '2019-09-01',
    lastActivity: '2026-05-14',
    description: 'LockBit 4.0 is the most prolific ransomware-as-a-service operation globally. Operates an affiliate program with 100+ active affiliates. Epoch 5 build targets ESXi hypervisors. Responsible for 23% of all ransomware incidents in 2026.',
    riskScore: 91,
    linkedIOCs: [
      { id: 'ioc-lb-1', value: '3d9c2a8f1b6e4d7a9f2c5e8b1d4a7f0e3c6b9d2a5f8e1b4d7a0f3c6e9b2d5a8', type: 'SHA256', confidence: 88, tlp: 'AMBER', lastSeen: '2026-05-13', description: 'LockBit 4.0 Epoch 5 ransomware payload' },
      { id: 'ioc-lb-2', value: 'ransom-support.onion', type: 'Domain', confidence: 83, tlp: 'RED', lastSeen: '2026-05-14', description: 'Victim negotiation portal — Tor hidden service' },
      { id: 'ioc-lb-3', value: '192.168.100.254', type: 'IPv4', confidence: 74, tlp: 'AMBER', lastSeen: '2026-05-10', description: 'Affiliate C2 — lateral movement staging' },
      { id: 'ioc-lb-4', value: 'lockbit-leak.onion', type: 'Domain', confidence: 91, tlp: 'RED', lastSeen: '2026-05-14', description: 'Data leak site — victim extortion portal' },
      { id: 'ioc-lb-5', value: 'e3b0c44298fc1c149afbf4c8996fb924', type: 'MD5', confidence: 86, tlp: 'RED', lastSeen: '2026-05-12', description: 'ESXi encryptor binary — Epoch 5' },
    ],
    campaigns: [
      {
        id: 'camp-lb-1',
        name: 'Operation Crimson Tide',
        status: 'Active',
        startDate: '2026-04-15',
        targetSectors: ['Healthcare', 'Hospitals'],
        iocCount: 891,
        description: 'Coordinated ransomware campaign targeting hospital networks. 14 confirmed victims. Average ransom demand: $4.2M.',
        ttps: ['T1486', 'T1490', 'T1489', 'T1078'],
      },
      {
        id: 'camp-lb-2',
        name: 'Operation Iron Forge',
        status: 'Active',
        startDate: '2026-03-20',
        targetSectors: ['Manufacturing', 'OT/ICS'],
        iocCount: 743,
        description: 'Targeting industrial manufacturers with OT/ICS environments. Attempts to pivot from IT to OT networks.',
        ttps: ['T1021', 'T1078', 'T1486'],
      },
      {
        id: 'camp-lb-3',
        name: 'Operation Scales of Justice',
        status: 'Active',
        startDate: '2026-02-10',
        targetSectors: ['Legal', 'Law Firms'],
        iocCount: 612,
        description: 'Targeting law firms for sensitive client data exfiltration prior to encryption. Double-extortion model.',
        ttps: ['T1486', 'T1041', 'T1490'],
      },
      {
        id: 'camp-lb-4',
        name: 'Operation Campus Lock',
        status: 'Dormant',
        startDate: '2025-11-01',
        endDate: '2026-02-01',
        targetSectors: ['Education', 'Universities'],
        iocCount: 601,
        description: 'University and research institution targeting. Exploited unpatched VPN appliances for initial access.',
        ttps: ['T1190', 'T1486', 'T1490'],
      },
    ],
  },
  {
    id: 'actor-killnet',
    name: 'KillNet',
    aliases: ['KillMilk', 'Anonymous Russia'],
    origin: 'Russia',
    motivation: 'Hacktivism · Pro-Kremlin Influence',
    sophistication: 'Hacktivist',
    attackGroup: 'G1003',
    attackTechniques: [
      { id: 'T1498', name: 'Network DoS', tactic: 'Impact' },
      { id: 'T1499', name: 'Endpoint DoS', tactic: 'Impact' },
      { id: 'T1583', name: 'Acquire Infrastructure', tactic: 'Resource Development' },
    ],
    iocCount: 184,
    activeCampaigns: 1,
    targetSectors: ['Critical Infrastructure', 'Government', 'Healthcare'],
    firstSeen: '2022-01-01',
    lastActivity: '2026-05-09',
    description: 'KillNet is a pro-Russian hacktivist collective conducting DDoS campaigns against NATO-aligned nations. Primarily targets critical infrastructure and government websites. Operates via Telegram for coordination and recruitment.',
    riskScore: 52,
    linkedIOCs: [
      { id: 'ioc-kn-1', value: '2001:db8:85a3::8a2e:370:7334', type: 'IPv6', confidence: 72, tlp: 'GREEN', lastSeen: '2026-05-09', description: 'DDoS botnet node — UDP flood participant' },
      { id: 'ioc-kn-2', value: '185.220.101.200', type: 'IPv4', confidence: 68, tlp: 'GREEN', lastSeen: '2026-05-08', description: 'Botnet C2 — DDoS coordination' },
      { id: 'ioc-kn-3', value: 'killnet-ops.onion', type: 'Domain', confidence: 61, tlp: 'GREEN', lastSeen: '2026-05-05', description: 'Operations coordination portal' },
    ],
    campaigns: [
      {
        id: 'camp-kn-1',
        name: 'Operation NATO Siege',
        status: 'Active',
        startDate: '2026-04-20',
        targetSectors: ['Government', 'Critical Infrastructure'],
        iocCount: 184,
        description: 'Coordinated DDoS campaign against NATO member state government websites. Volumetric UDP floods peaking at 2.3 Tbps.',
        ttps: ['T1498', 'T1499', 'T1583'],
      },
    ],
  },
];

// Graph data for force-directed visualization
export interface GraphNode {
  id: string;
  label: string;
  type: NodeType;
  group: string;
  value?: number;
}

export interface GraphLink {
  source: string;
  target: string;
  label: string;
}

export function buildGraphData(actorId: string): { nodes: GraphNode[]; links: GraphLink[] } {
  const actor = threatActors.find((a) => a.id === actorId);
  if (!actor) return { nodes: [], links: [] };

  const nodes: GraphNode[] = [
    { id: actor.id, label: actor.name, type: 'actor', group: actor.sophistication, value: actor.riskScore },
  ];
  const links: GraphLink[] = [];

  actor.campaigns.forEach((c) => {
    nodes.push({ id: c.id, label: c.name, type: 'campaign', group: c.status, value: c.iocCount });
    links.push({ source: actor.id, target: c.id, label: 'runs' });
  });

  actor.linkedIOCs.slice(0, 6).forEach((ioc) => {
    nodes.push({ id: ioc.id, label: ioc.value.length > 24 ? ioc.value.slice(0, 22) + '…' : ioc.value, type: 'ioc', group: ioc.type, value: ioc.confidence });
    links.push({ source: actor.id, target: ioc.id, label: 'linked' });
    // Link some IOCs to campaigns
    if (actor.campaigns[0]) {
      links.push({ source: actor.campaigns[0].id, target: ioc.id, label: 'uses' });
    }
  });

  return { nodes, links };
}
