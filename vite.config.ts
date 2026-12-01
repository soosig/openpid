/// <reference types="vitest/config" />
import { execFileSync } from 'node:child_process';
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import path from 'node:path';
import { defineConfig, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';

/* The site is served from a sub-path on GitHub Pages (https://<user>.github.io/<repo>/). The deploy workflow sets
   BASE_PATH from the repository name, so a fork works without editing this file. */
const base = process.env.BASE_PATH ?? '/openpid/';

/** After the build, write one HTML file per page (real URLs that return 200, with their own title and description),
    a 404 page for unknown addresses, a sitemap and robots.txt. See scripts/prerender.ts. */
function staticPages(): Plugin {
  let outDir = 'dist';
  return {
    name: 'openpid:static-pages',
    apply: 'build',
    configResolved(c) { outDir = path.resolve(c.root, c.build.outDir); },
    writeBundle() { execFileSync(process.execPath, ['scripts/prerender.ts', outDir, base], { stdio: 'inherit' }); },
  };
}

/** Collect the licence of every third-party package that ends up in the bundle into licenses/third-party.txt. */
function thirdPartyLicences(): Plugin {
  return {
    name: 'openpid:third-party-licences',
    apply: 'build',
    generateBundle() {
      const pkgs = new Map<string, string>();
      for (const id of this.getModuleIds()) {
        const m = /[\\/]node_modules[\\/]((?:@[^\\/]+[\\/])?[^\\/]+)[\\/]/.exec(id.split('?')[0]);
        if (m) pkgs.set(m[1].replace(/\\/g, '/'), id.slice(0, m.index + m[0].length));
      }
      const out = [...pkgs].sort(([a], [b]) => a.localeCompare(b)).map(([name, dir]) => {
        const pj = JSON.parse(readFileSync(path.join(dir, 'package.json'), 'utf8')) as { version: string; license?: string; homepage?: string };
        const file = readdirSync(dir).find(f => /^(licen[cs]e|copying)(\.(md|txt))?$/i.test(f));
        const text = file ? readFileSync(path.join(dir, file), 'utf8').trim() : `Licence: ${pj.license ?? 'see package'}`;
        return `${name} ${pj.version} (${pj.license ?? 'unknown'})${pj.homepage ? '\n' + pj.homepage : ''}\n\n${text}`;
      });
      const head = 'Third-party software bundled into OpenPID. Generated at build time from the modules in the bundle.\n\n';
      this.emitFile({ type: 'asset', fileName: 'licenses/third-party.txt', source: head + out.join('\n\n' + '='.repeat(78) + '\n\n') + '\n' });
    },
  };
}

/** Make `vite preview` answer like GitHub Pages: unknown addresses get 404.html with status 404. */
function pagesLikePreview(): Plugin {
  return {
    name: 'openpid:pages-like-preview',
    configurePreviewServer(server) {
      const dist = path.resolve(server.config.root, server.config.build.outDir);
      return () => {
        server.middlewares.use((req, res, next) => {
          const url = decodeURIComponent((req.url ?? '/').split('?')[0]);
          if (url.endsWith('.html') && existsSync(path.join(dist, url))) return next(); // a page: served next
          res.statusCode = 404;
          res.setHeader('Content-Type', 'text/html; charset=utf-8');
          res.end(readFileSync(path.join(dist, '404.html')));
        });
      };
    },
  };
}

export default defineConfig(({ isPreview }) => ({
  base,
  /* The dev server falls back to index.html for every address; the preview serves the built files like GitHub Pages. */
  appType: isPreview ? 'mpa' : 'spa',
  plugins: [react(), thirdPartyLicences(), staticPages(), pagesLikePreview()],
  build: {
    target: 'es2023',
    sourcemap: true,
    chunkSizeWarningLimit: 2500,
  },
  server: { port: 5173 },
  preview: { port: 4173 },
  test: {
    include: ['src/**/*.test.ts'],
    environment: 'happy-dom',
  },
}));
