import { resolve } from 'node:path';

import tailwindcss from '@tailwindcss/vite';
import { TanStackRouterVite } from '@tanstack/router-plugin/vite';
import viteReact from '@vitejs/plugin-react';
import valibotPlugin from 'vite-plugin-valibot-env';
import { defineConfig } from 'vitest/config';

import { envSchema } from './src/env';

export default defineConfig({
  plugins: [
    valibotPlugin(envSchema),
    TanStackRouterVite({ routeToken: 'layout', autoCodeSplitting: true }),
    viteReact(),
    tailwindcss(),
  ],
  server: {
    port: 8086,
    strictPort: true,
  },
  test: {
    globals: true,
    environment: 'jsdom',
  },
  define: { global: 'window' },
  resolve: {
    dedupe: ['@radix-ui/react-dismissable-layer'],
    alias: [
      {
        find: /zod\/v4\/core/,
        replacement: resolve('../../', 'node_modules', 'zod', 'v4', 'core'),
      },
      {
        find: '@',
        replacement: resolve(__dirname, './src'),
      },
    ],
  },
});
