// @ts-check
import { defineConfig } from 'astro/config';

// Fully static output: every page is plain HTML on Cloudflare's edge.
// No server code runs per request, so there is nothing to crash at runtime.
export default defineConfig({
  output: 'static',
  trailingSlash: 'always',
  build: { format: 'directory', inlineStylesheets: 'auto' },
  compressHTML: true,
});
