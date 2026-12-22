# Metro Dens VPN — Official Website

Official multi-page website for **Metro Dens VPN** (`metrodens.site`), built with **Astro** + **Vanilla CSS** + the custom crimson ASCII Wolf Hero canvas engine.

## Pages
- `/` — Interactive Wolf ASCII Hero + Metrics, Networks, Pricing, 3-Step Flow, Client Ecosystem, FAQ & CTA
- `/pricing` — Unlimited VIP Plans & 30-Day Data Packs (Rs. 150 – Rs. 3,000)
- `/networks` — Full Sri Lankan ISP Package Matrix (Dialog, Mobitel, SLT Fiber, Hutch, Airtel)
- `/setup` — Interactive Setup Guides (MetroVPN Android `.mv`, v2rayNG, iOS V2Box/Streisand, Mobitel iOS IPv6, Windows/Router)
- `/download` — MetroVPN Android APK + Official iOS/Android/Desktop Clients
- `/status` — Singapore Node & Bot Infrastructure Overview + Network Changelog
- `/terms` & `/privacy` — Terms of Service & Zero-Logs Privacy Policy

## Commands

```bash
npm install
npm run dev      # Local development server on http://localhost:4321
npm run build    # Static production bundle in ./dist
npm run preview  # Preview ./dist locally
```

## Updating Links, Plans, or Packages
- Bot URLs, WhatsApp number, and APK link: `src/data/links.ts`
- Data packs & VIP plans: `src/data/plans.ts`
- ISP package compatibility list: `src/data/networks.ts`
- Wolf Hero story copy (`SCENES.act1` / `SCENES.act2`): `public/assets/js/wolf-engine.js`
