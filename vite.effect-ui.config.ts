// @effect-diagnostics experimentalApiUsage:off
import { defineConfig } from 'vite'

import { DevToolsVite } from '@effect/ui-devtools/node'
import tailwindcss from '@tailwindcss/vite'

/** The Effect UI trial (effect-ui.html). It has its own config so the Foldkit app stays as it is. */
export default defineConfig({
  base: './',
  resolve: { tsconfigPaths: true },
  plugins: [
    tailwindcss(),
    DevToolsVite.plugin({ overlay: { exclude: ['MovedCursor'] } }),
  ],
  build: {
    outDir: 'dist-effect-ui',
    chunkSizeWarningLimit: 1600,
    rolldownOptions: { input: 'effect-ui.html' },
  },
  optimizeDeps: { entries: ['src/effect-ui/entry.ts'] },
})
