export interface FaqItem {
  id: string;
  question: string;
  answer: string;
}

export const FAQ_ITEMS: FaqItem[] = [
  {
    id: 'faq-zero-drain',
    question: 'Will this deduct my normal Anytime Data or SIM balance?',
    answer:
      'No — as long as you order the exact config matching your active package (such as Dialog Zoom 724/224, Mobitel Zoom 222/874, or Dialog TikTok 997/297). Important: Dialog Rs. 277 TikTok is capped at 15 GB by Dialog itself; always activate Rs. 297 or Rs. 997 for true unlimited TikTok bypass.',
  },
  {
    id: 'faq-delivery',
    question: 'How fast do I receive my VPN key after bank transfer?',
    answer:
      'Both our Telegram Bot (@Metrodens_bot) and WhatsApp Bot verify payment slips and generate your personal config automatically — typically delivered within 60 seconds to a few minutes, 24/7.',
  },
  {
    id: 'faq-mobitel-ios',
    question: 'Does Mobitel Zoom (222 / 874) work on iPhone / iPad?',
    answer:
      'Yes. Paid VIP Mobitel Zoom iOS orders automatically generate a private, one-time Safari .mobileconfig IPv6 profile alongside your V2Box / Streisand URI so your Mobitel SIM switches cleanly to IPv6.',
  },
  {
    id: 'faq-ios-notifications',
    question: 'Why are WhatsApp/Instagram notifications delayed on iPhone with a zero-balance SIM?',
    answer:
      'By default, iOS bypasses the VPN tunnel for Apple Push (apsd), so push notifications only arrive on Wi-Fi when your SIM has 0 MB Anytime Data. Open V2Box or Streisand, turn ON "Include All Networks", toggle Airplane Mode for 5 seconds, and reconnect.',
  },
  {
    id: 'faq-sharing',
    question: 'Can I share one VPN config across multiple friends or devices?',
    answer:
      'Each key is bound to your personal account and device limits to keep Singapore node speeds fast and uncrowded for every paying member. Sharing configs triggers automated protection.',
  },
  {
    id: 'faq-trial',
    question: 'Can I test speeds or check payment proof before ordering?',
    answer:
      'Yes — you can inspect verified daily customer receipts in @MetroVpnPaidProof and check free trial availability directly inside @Metrodens_bot or our WhatsApp Bot before purchasing a VIP plan.',
  },
];
