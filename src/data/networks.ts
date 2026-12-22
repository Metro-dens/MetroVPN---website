export interface IspPackage {
  name: string;
  codes: string;
  transport: string;
  deviceSupport: string;
  status: 'active' | 'testing';
  note?: string;
}

export interface IspNetwork {
  id: string;
  name: string;
  shortName: string;
  summary: string;
  stackTags: string[];
  packages: IspPackage[];
}

export const ISP_NETWORKS: IspNetwork[] = [
  {
    id: 'dialog',
    name: 'Dialog SIM & 4G Router',
    shortName: 'Dialog',
    summary:
      'Production-verified WS+TLS, direct TCP+TLS, and native ECH tunnels tuned for zero Anytime Data deduction across Dialog mobile and Home Broadband routers.',
    stackTags: ['VLESS WS+TLS', 'Direct TCP', 'Native ECH'],
    packages: [
      {
        name: 'Zoom SIM Bypass',
        codes: 'Rs. 724 / 224',
        transport: 'VLESS WS+TLS (Port 52) · Direct TCP Backup',
        deviceSupport: 'Android · iOS · PC',
        status: 'active',
        note: 'Verified 0 MB Anytime Data deduction with zero-balance SIMs.',
      },
      {
        name: 'Zoom Home Router',
        codes: 'Rs. 724 / 298',
        transport: 'VLESS TCP+TLS (443)',
        deviceSupport: '4G Routers · Wi-Fi Clients · PC',
        status: 'active',
        note: 'On iPhone over zero-balance router Wi-Fi, turn off Mobile Data / Wi-Fi Assist while connecting.',
      },
      {
        name: 'FunBlaster & Social SIM',
        codes: 'Rs. 197 / 547 / 148 / 498 / 348 / 488',
        transport: 'VLESS TLS & Native ECH (Trojan / VLESS)',
        deviceSupport: 'Android · iOS',
        status: 'active',
      },
      {
        name: 'Home Social Router',
        codes: 'Rs. 590',
        transport: 'VLESS TCP+TLS (443)',
        deviceSupport: 'Dialog 4G Routers',
        status: 'active',
      },
      {
        name: 'TikTok Unlimited Bypass',
        codes: 'Rs. 997 / 297',
        transport: 'VLESS TCP+TLS (443)',
        deviceSupport: 'Android · iOS · PC',
        status: 'active',
        note: 'Use Rs. 297 or Rs. 997 (truly unlimited). Avoid Rs. 277 — Dialog caps Rs. 277 at 15 GB.',
      },
    ],
  },
  {
    id: 'mobitel',
    name: 'Mobitel SIM (ALL-IP IPv6)',
    shortName: 'Mobitel',
    summary:
      'Zero-rated Cloudflare IPv6 WebSocket+TLS architecture built specifically for Mobitel Work & Learn / Zoom packages on both Android and iPhone.',
    stackTags: ['Cloudflare IPv6', 'VLESS WS+TLS', 'iOS .mobileconfig'],
    packages: [
      {
        name: 'Work & Learn / Zoom (Android)',
        codes: 'Rs. 222 / 874',
        transport: 'VLESS WS+TLS over Cloudflare IPv6 (:443)',
        deviceSupport: 'MetroVPN App · v2rayNG',
        status: 'active',
        note: 'Enable IPv4/IPv6 APN protocol in Android SIM settings for instant connect.',
      },
      {
        name: 'Work & Learn / Zoom (iOS)',
        codes: 'Rs. 222 / 874',
        transport: 'VLESS WS+TLS + One-Time .mobileconfig IPv6 Profile',
        deviceSupport: 'V2Box · Streisand (iPhone / iPad)',
        status: 'active',
        note: 'Paid VIP Mobitel iOS orders automatically generate a watermarked one-time Safari profile link.',
      },
    ],
  },
  {
    id: 'slt',
    name: 'SLT Fiber & 4G Router',
    shortName: 'SLT Fiber',
    summary:
      'High-throughput Singapore TCP+TLS tunnels engineered for SLT Fiber Meet Max, Netflix Unlimited, and SLT 4G Prepaid/Postpaid routers.',
    stackTags: ['VLESS TCP+TLS', 'High Throughput', 'Low Ping SG'],
    packages: [
      {
        name: 'Fiber Zoom Meet Max / Lite',
        codes: 'Meet Max / Meet Lite',
        transport: 'VLESS TCP+TLS (443)',
        deviceSupport: 'PC · Android · iOS · Router',
        status: 'active',
      },
      {
        name: 'Fiber Netflix Unlimited',
        codes: 'Netflix Add-on',
        transport: 'VLESS TCP+TLS (443)',
        deviceSupport: 'PC · Android · iOS · Smart TV',
        status: 'active',
      },
      {
        name: 'Meet Max Postpaid Router',
        codes: 'Rs. 490 Postpaid',
        transport: 'VLESS TCP+TLS (443)',
        deviceSupport: 'SLT 4G Routers · Wi-Fi Clients',
        status: 'active',
      },
      {
        name: 'Meet Max Prepaid Router',
        codes: 'Rs. 235 Prepaid',
        transport: 'VLESS TCP+TLS (443)',
        deviceSupport: 'SLT 4G Routers · Wi-Fi Clients',
        status: 'active',
      },
    ],
  },
  {
    id: 'hutch',
    name: 'Hutch SIM',
    shortName: 'Hutch',
    summary:
      'Clean low-latency VLESS TLS tunnels optimized for Hutch Zoom and Social add-on packs with stable day-and-night speeds.',
    stackTags: ['VLESS TLS', 'Stable Bypass'],
    packages: [
      {
        name: 'Hutch Zoom Package',
        codes: 'Rs. 224',
        transport: 'VLESS TCP+TLS (443)',
        deviceSupport: 'Android · iOS · PC',
        status: 'active',
      },
      {
        name: 'Hutch Social Packages',
        codes: 'Rs. 299 / 699 / 999',
        transport: 'VLESS TCP+TLS (443)',
        deviceSupport: 'Android · iOS · PC',
        status: 'active',
      },
    ],
  },
  {
    id: 'airtel',
    name: 'Airtel SIM',
    shortName: 'Airtel',
    summary:
      'Dedicated SNI-matched VLESS TLS routes for Airtel Zoom, YouTube, and TikTok packages.',
    stackTags: ['VLESS TLS', 'Dedicated SNI'],
    packages: [
      {
        name: 'Airtel Zoom Package',
        codes: 'Rs. 215',
        transport: 'VLESS TCP+TLS (443)',
        deviceSupport: 'Android · iOS · PC',
        status: 'active',
      },
      {
        name: 'Airtel YouTube Package',
        codes: 'Rs. 260',
        transport: 'VLESS TCP+TLS (443)',
        deviceSupport: 'Android · iOS · PC',
        status: 'active',
      },
      {
        name: 'Airtel TikTok Package',
        codes: 'Rs. 997 / 297',
        transport: 'VLESS TCP+TLS (443)',
        deviceSupport: 'Android · iOS · PC',
        status: 'active',
      },
    ],
  },
];
