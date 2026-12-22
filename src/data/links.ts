export const LINKS = {
  brand: 'Metro Dens VPN',
  domain: 'metrodens.site',
  telegramBot: 'https://t.me/Metrodens_bot',
  telegramBotHandle: '@Metrodens_bot',
  telegramChannel: 'https://t.me/METRODENSVPN',
  telegramChannelHandle: '@METRODENSVPN',
  proofChannel: 'https://t.me/MetroVpnPaidProof',
  proofChannelHandle: '@MetroVpnPaidProof',
  adminSupport: 'https://t.me/METRODENZ',
  adminSupportHandle: '@METRODENZ',
  whatsappNumber: '94713141800',
  whatsappDisplay: '+94 71 314 1800',
  whatsappBot: 'https://wa.me/94713141800?text=Hi%20Metro%20Dens%20VPN',
  // Swap to a direct GitHub Release / CDN APK URL whenever published
  androidApkUrl: 'https://t.me/METRODENSVPN',
  androidAppVersion: '1.5.3',
  androidPackageId: 'site.metrodens.vpn',
  clients: {
    v2boxIos: 'https://apps.apple.com/app/v2box-v2ray-client/id6446814690',
    streisandIos: 'https://apps.apple.com/app/streisand/id6450534064',
    v2rayNgAndroid: 'https://github.com/2dust/v2rayNG/releases',
    v2rayNWindows: 'https://github.com/2dust/v2rayN/releases',
    hiddifyAll: 'https://github.com/hiddify/hiddify-app/releases',
  },
} as const;

export function buildWhatsappOrderUrl(planLabel: string, price: string): string {
  const text = `Hi Metro Dens VPN, I would like to order: ${planLabel} (Rs. ${price})`;
  return `https://wa.me/${LINKS.whatsappNumber}?text=${encodeURIComponent(text)}`;
}
