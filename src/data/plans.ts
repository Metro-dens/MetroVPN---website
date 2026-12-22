export interface Plan {
  id: string;
  name: string;
  category: 'data' | 'vip';
  quota: string;
  duration: string;
  price: string;
  priceNumeric: number;
  badge?: string;
  featured?: boolean;
  highlights: string[];
}

export const DATA_PLANS: Plan[] = [
  {
    id: 'data-100',
    name: 'Starter 100',
    category: 'data',
    quota: '100 GB',
    duration: '30 Days',
    price: '150',
    priceNumeric: 150,
    highlights: ['All 5 Sri Lankan ISPs', 'Singapore SG2 low-latency', 'Instant bot key delivery'],
  },
  {
    id: 'data-200',
    name: 'Standard 200',
    category: 'data',
    quota: '200 GB',
    duration: '30 Days',
    price: '250',
    priceNumeric: 250,
    highlights: ['All 5 Sri Lankan ISPs', 'Android .mv + iOS V2Box', 'Auto usage alerts'],
  },
  {
    id: 'data-300',
    name: 'Plus 300',
    category: 'data',
    quota: '300 GB',
    duration: '30 Days',
    price: '300',
    priceNumeric: 300,
    badge: 'BALANCED',
    highlights: ['All 5 Sri Lankan ISPs', 'VLESS WS, TCP & ECH', 'Priority SG routing'],
  },
  {
    id: 'data-400',
    name: 'Pro 400',
    category: 'data',
    quota: '400 GB',
    duration: '30 Days',
    price: '350',
    priceNumeric: 350,
    highlights: ['All 5 Sri Lankan ISPs', 'High-throughput streaming', 'Auto usage alerts'],
  },
  {
    id: 'data-500',
    name: 'Max 500',
    category: 'data',
    quota: '500 GB',
    duration: '30 Days',
    price: '400',
    priceNumeric: 400,
    highlights: ['All 5 Sri Lankan ISPs', 'Router & PC compatible', 'Instant renewal in bot'],
  },
];

export const VIP_PLANS: Plan[] = [
  {
    id: 'vip-30',
    name: 'VIP Monthly',
    category: 'vip',
    quota: 'Unlimited',
    duration: '30 Days',
    price: '450',
    priceNumeric: 450,
    badge: 'MOST POPULAR',
    featured: true,
    highlights: [
      'Unmetered high-speed Singapore bandwidth',
      'Full ISP bypass suite (Dialog, Mobitel, SLT, Hutch, Airtel)',
      'Auto iOS .mobileconfig for Mobitel Zoom',
      '1-tap .mv config for MetroVPN Android',
    ],
  },
  {
    id: 'vip-60',
    name: 'VIP 2-Month',
    category: 'vip',
    quota: 'Unlimited',
    duration: '60 Days',
    price: '700',
    priceNumeric: 700,
    badge: 'SAVE 22%',
    highlights: [
      'Rs. 350 / month effective rate',
      'Unmetered Singapore SG nodes',
      'Full Android, iOS, PC & Router support',
      '24/7 automated renewal reminders',
    ],
  },
  {
    id: 'vip-90',
    name: 'VIP Quarter',
    category: 'vip',
    quota: 'Unlimited',
    duration: '90 Days',
    price: '900',
    priceNumeric: 900,
    badge: 'BEST VALUE',
    highlights: [
      'Rs. 300 / month effective rate',
      'Unmetered Singapore SG nodes',
      'Priority protocol updates & failover',
      'Direct @METRODENZ support access',
    ],
  },
  {
    id: 'vip-180',
    name: 'VIP Half-Year',
    category: 'vip',
    quota: 'Unlimited',
    duration: '180 Days',
    price: '1,500',
    priceNumeric: 1500,
    badge: 'POWER USER',
    highlights: [
      'Rs. 250 / month effective rate',
      '6 months uninterrupted access',
      'All upcoming bypass protocols included',
      'Priority support & config switches',
    ],
  },
  {
    id: 'vip-365',
    name: 'VIP Annual',
    category: 'vip',
    quota: 'Unlimited',
    duration: '365 Days',
    price: '3,000',
    priceNumeric: 3000,
    badge: 'SAVE 45%',
    highlights: [
      'Rs. 250 / month all year',
      'Zero monthly renewal hassle',
      'Full SG-01 + SG-02 infrastructure',
      'Free ISP package switches anytime',
    ],
  },
];
