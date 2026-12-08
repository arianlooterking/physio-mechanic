// Checks the built site in dist/ (run `astro build` first; `npm run verify` does both).
import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { LANGS } from '../src/i18n/langs';
import { FEATURES } from '../src/features/registry';

const dist = join(__dirname, '..', 'dist');
const read = (p: string) => readFileSync(join(dist, p), 'utf8');

function htmlFiles(dir = dist): string[] {
  return readdirSync(dir).flatMap((name) => {
    const p = join(dir, name);
    if (statSync(p).isDirectory()) return htmlFiles(p);
    return name.endsWith('.html') ? [p] : [];
  });
}

describe('built site', () => {
  it('exists', () => expect(existsSync(join(dist, 'index.html'))).toBe(true));

  it.each(LANGS.map((l) => [l.code, l.dir]))('%s home page has the right lang and dir', (code, dir) => {
    const html = read(`${code}/index.html`);
    expect(html).toMatch(new RegExp(`<html[^>]*lang="${code}"`));
    expect(html).toMatch(new RegExp(`<html[^>]*dir="${dir}"`));
    for (const l of LANGS) expect(html).toContain(`hreflang="${l.hreflang}"`);
  });

  it('shows every tool on every home page', () => {
    for (const l of LANGS) {
      const html = read(`${l.code}/index.html`);
      for (const f of FEATURES) expect(html, `${l.code}:${f.id}`).toContain(`data-feature="${f.id}"`);
    }
  });

  it('leaves no unfilled {placeholder} or undefined in any page', () => {
    for (const file of htmlFiles()) {
      const text = readFileSync(file, 'utf8').replace(/<script[\s\S]*?<\/script>/g, '').replace(/<style[\s\S]*?<\/style>/g, '');
      expect(text, file).not.toMatch(/\{\w+\}|>undefined<|NaN/);
    }
  });

  it('has no internal link that points at a missing page', () => {
    for (const file of htmlFiles()) {
      const html = readFileSync(file, 'utf8');
      for (const [, href] of html.matchAll(/href="(\/[^"#?]*)/g)) {
        const target = href.endsWith('/') ? join(dist, href, 'index.html') : join(dist, href);
        expect(existsSync(target), `${file} → ${href}`).toBe(true);
      }
    }
  });

  it('ships a 404 page and security headers', () => {
    expect(existsSync(join(dist, '404.html'))).toBe(true);
    expect(read('_headers')).toContain('Content-Security-Policy');
  });
});
