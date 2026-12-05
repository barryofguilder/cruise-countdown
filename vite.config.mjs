import { defineConfig } from 'vite';
import { extensions, classicEmberSupport, ember } from '@embroider/vite';
import { babel } from '@rollup/plugin-babel';
import tailwindcss from '@tailwindcss/vite';
import { offline } from './lib/vite-plugin-offline.mjs';

/**
 * Deployment path. See the matching note in config/environment.js, which
 * reads the same variable so the two can't drift. This is the path the
 * BROWSER requests, not where the origin stores the files. Development and
 * tests always use '/'.
 */
const ROOT_URL = process.env.ROOT_URL || '/cruise-countdown/';

export default defineConfig(({ command, mode, isPreview }) => ({
  // Production builds and `pnpm preview` (which serves that build) use the
  // deployment path. The dev server and `pnpm test` stay at '/'.
  base:
    (command === 'build' && mode === 'production') || isPreview
      ? ROOT_URL
      : '/',
  plugins: [
    classicEmberSupport(),
    ember(),
    tailwindcss(),
    babel({
      babelHelpers: 'runtime',
      extensions,
    }),
    offline(),
  ],
}));
