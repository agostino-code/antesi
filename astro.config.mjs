import { defineConfig } from 'astro/config';
import react from '@astrojs/react';
import tailwindcss from '@tailwindcss/vite';

// Published as a GitHub project page at https://agostino-code.github.io/antesi/,
// so production builds are served from the /antesi/ subpath. Dev stays at root.
const isProd = process.env.NODE_ENV === 'production';

export default defineConfig({
  site: 'https://agostino-code.github.io',
  base: isProd ? '/antesi/' : '/',
  integrations: [react()],
  vite: {
    plugins: [tailwindcss()],
  },
});