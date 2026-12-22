// @ts-check
import { defineConfig } from 'astro/config';

const site = process.env.SITE_URL || 'https://metrodens.site';
const base = process.env.SITE_BASE || '/';

export default defineConfig({
  site,
  base,
  compressHTML: true,
});
