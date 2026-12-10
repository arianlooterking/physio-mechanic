// Checks the built site in dist/. Run `astro build` first; `npm run verify` does both.
import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs';
import { join, relative, sep } from 'node:path';
import { describe, expect, it } from 'vitest';
import { LANGS } from '../src/i18n/langs';
import { TOOLS, isExternal } from '../src/site/site';

/**
 * Areas of the site that are linked already but whose pages are being built separately.
 * Links into them are not checked. DELETE each entry when its pages are merged;
 * the test below fails as a reminder once an area exists.
 */
const AREAS_NOT_BUILT_YET: readonly string[] = [];

const dist = join(__dirname, '..', 'dist');
const read = (p: string) => readFileSync(join(dist, p), 'utf8');

function files(ext: string, dir = dist): string[] {
  if (!existsSync(dir)) return [];
  return readdirSync(dir).flatMap((name) => {
    const p = join(dir, name);
    if (statSync(p).isDirectory()) return files(ext, p);
    return name.endsWith(ext) ? [p] : [];
  });
}
const pages = files('.html');
/** The page's path inside dist/, always with forward slashes (Windows gives backslashes). */
const name = (file: string) => relative(dist, file).split(sep).join('/');
const pending = new RegExp(`^/(${LANGS.map((l) => l.code).join('|')})/(${AREAS_NOT_BUILT_YET.join('|') || '-'})/`);

/** Where an address inside the site should be found on disk, or null if it is not ours to check. */
function target(url: string): string | null {
  if (!url.startsWith('/') || url.startsWith('//')) return null;
  const path = decodeURIComponent(url.split('#')[0].split('?')[0]);
  if (AREAS_NOT_BUILT_YET.length && pending.test(path)) return null;
  return path.endsWith('/') ? join(dist, path, 'index.html') : join(dist, path);
}

describe('built site', () => {
  it('exists (run `npm run build` first)', () => {
    expect(existsSync(join(dist, 'index.html')), 'dist/index.html').toBe(true);
    expect(pages.length).toBeGreaterThan(LANGS.length);
  });

  it('has a language picker at the root and a 404 page', () => {
    expect(existsSync(join(dist, '404.html'))).toBe(true);
    const root = read('index.html');
    for (const l of LANGS) expect(root, l.code).toContain(`/${l.code}/`);
  });

  it.each(LANGS.map((l) => [l.code, l.dir] as const))('every page under /%s/ says lang and dir (%s)', (code, dir) => {
    const mine = pages.filter((f) => name(f).startsWith(`${code}/`));
    expect(mine.length).toBeGreaterThan(0);
    for (const file of mine) {
      const html = readFileSync(file, 'utf8');
      const tag = html.match(/<html[^>]*>/)?.[0] ?? '';
      expect(tag, name(file)).toContain(`lang="${code}"`);
      expect(tag, name(file)).toContain(`dir="${dir}"`);
    }
  });

  it('gives every page the same set of pages in the other languages', () => {
    for (const l of LANGS) {
      for (const file of pages.filter((f) => name(f).startsWith(`${l.code}/`))) {
        const html = readFileSync(file, 'utf8');
        for (const other of LANGS) expect(html, `${name(file)} → ${other.code}`).toContain(`hreflang="${other.hreflang}"`);
      }
    }
  });

  it('has a title and a description on every page', () => {
    for (const file of pages) {
      const html = readFileSync(file, 'utf8');
      expect(html, name(file)).toMatch(/<title>[^<]{3,}<\/title>/);
      // The language picker at "/" and the 404 page are not pages to be found by a search engine.
      if (!['index.html', '404.html'].includes(name(file))) expect(html, name(file)).toMatch(/<meta name="description" content="[^"]{20,}"/);
    }
  });

  it('builds a page in every language for every live tool that lives on this site', () => {
    for (const tool of TOOLS) {
      if (tool.status !== 'live' || !tool.to || isExternal(tool.to)) continue;
      if (AREAS_NOT_BUILT_YET.includes(tool.to.replace(/\/$/, ''))) continue;
      for (const lang of tool.langs) expect(existsSync(join(dist, lang, tool.to, 'index.html')), `${lang}/${tool.to}`).toBe(true);
    }
  });

  it('has no link, script, style, image or font address that points at a missing file', () => {
    const missing: string[] = [];
    for (const file of pages) {
      const html = readFileSync(file, 'utf8');
      for (const [, url] of html.matchAll(/\s(?:href|src|poster|data-src)="([^"]+)"/g)) {
        const t = target(url);
        if (t && !existsSync(t)) missing.push(`${name(file)} → ${url}`);
      }
      for (const [, list] of html.matchAll(/\ssrcset="([^"]+)"/g)) {
        for (const part of list.split(',')) {
          const t = target(part.trim().split(/\s+/)[0]);
          if (t && !existsSync(t)) missing.push(`${name(file)} → ${part.trim()}`);
        }
      }
    }
    for (const file of [...files('.css'), ...pages]) {
      const css = readFileSync(file, 'utf8');
      for (const [, url] of css.matchAll(/url\(\s*['"]?(\/[^'")\s]+)['"]?\s*\)/g)) {
        const t = target(url);
        if (t && !existsSync(t)) missing.push(`${name(file)} → url(${url})`);
      }
    }
    expect(missing).toEqual([]);
  });

  it('keeps the list of unbuilt areas honest', () => {
    for (const area of AREAS_NOT_BUILT_YET) {
      const built = LANGS.some((l) => existsSync(join(dist, l.code, area, 'index.html')));
      expect(built, `"${area}" has pages now: remove it from AREAS_NOT_BUILT_YET in tests/build.test.ts`).toBe(false);
    }
  });

  it('leaves no unfilled {placeholder}, "undefined" or NaN in what a visitor reads', () => {
    for (const file of pages) {
      const html = readFileSync(file, 'utf8');
      const text = html.replace(/<script[\s\S]*?<\/script>/g, '').replace(/<style[\s\S]*?<\/style>/g, '').replace(/<[^>]+>/g, ' ');
      expect(text, name(file)).not.toMatch(/\{\w+\}|\bundefined\b|\bNaN\b/);
      for (const [, , value] of html.matchAll(/\s(aria-label|title|placeholder|alt|content)="([^"]*)"/g)) {
        expect(value, name(file)).not.toMatch(/\{\w+\}|\bundefined\b|\bNaN\b/);
      }
    }
  });

  it('loads nothing from another origin', () => {
    // Plain <a> links may point anywhere; scripts, styles, images, frames and media may not.
    const foreign: string[] = [];
    for (const file of pages) {
      const html = readFileSync(file, 'utf8');
      for (const [tag] of html.matchAll(/<(?:script|link|img|iframe|video|audio|source)\b[^>]*?\s(?:src|href)="(?:https?:)?\/\/[^"]*"[^>]*>/g)) {
        foreign.push(`${name(file)}: ${tag}`);
      }
    }
    expect(foreign).toEqual([]);
  });

  it('ships the security headers', () => {
    const headers = read('_headers');
    expect(headers).toContain("Content-Security-Policy: default-src 'self'");
    expect(headers).toContain("frame-ancestors 'none'");
    expect(headers).toContain('X-Content-Type-Options: nosniff');
    expect(headers).toContain('Referrer-Policy:');
  });

  it('ships both mesh sets of the atlas', () => {
    for (const set of ['figure', 'atlas']) {
      expect(existsSync(join(dist, 'atlas', `${set}.json`)), set).toBe(true);
      for (const layer of ['bone', 'muscle', 'nerve']) expect(existsSync(join(dist, 'atlas', `${set}-${layer}.pzb`)), `${set}-${layer}`).toBe(true);
    }
  });
});
