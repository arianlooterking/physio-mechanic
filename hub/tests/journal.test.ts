import { describe, expect, it } from 'vitest';
import { readdirSync, readFileSync, existsSync } from 'node:fs';
import { join } from 'node:path';
import {
  plainText, wordCount, readingMinutes, groupByYear, escapeXml, feedUrl, neighbours,
  splitTemplate, splitLatin, langsOf,
} from '../src/site/journal';

describe('reading time', () => {
  it('reads words, not markup, links or footnote markers', () => {
    const md = '## A heading\n\nSee [the source](https://example.org/a-b-c) and `code`.[^1]\n\n| a | b |\n| --- | --: |\n\n[^1]: A note.';
    expect(plainText(md)).not.toMatch(/https|\[|\]|\||#/);
    expect(wordCount(plainText(md))).toBe(11); // A heading · See the source and code · a b · A note
  });

  it('keeps a Persian compound with a half-space as one word', () => {
    expect(wordCount('عضله‌ها می‌شوند')).toBe(2);
  });

  it('rounds up and never says zero minutes', () => {
    expect(readingMinutes('', 'en')).toBe(1);
    expect(readingMinutes('word '.repeat(231), 'en')).toBe(2);
    expect(readingMinutes('kelime '.repeat(190), 'tr')).toBe(1);
    expect(readingMinutes('واژه '.repeat(201), 'fa')).toBe(2);
  });
});

describe('grouping by year', () => {
  const d = (s: string) => ({ date: new Date(s) });
  it('keeps order and starts a group at each new year', () => {
    const groups = groupByYear([d('2027-03-01'), d('2027-01-05'), d('2026-12-08')], (x) => x.date);
    expect(groups.map((g) => [g.year, g.items.length])).toEqual([[2027, 2], [2026, 1]]);
  });
  it('uses the UTC calendar year', () => {
    expect(groupByYear([d('2026-12-31T23:30:00Z')], (x) => x.date)[0].year).toBe(2026);
  });
  it('returns nothing for nothing', () => {
    expect(groupByYear([], () => new Date())).toEqual([]);
  });
});

describe('feed escaping', () => {
  it('escapes the five XML characters', () => {
    expect(escapeXml(`<a href="x">Tom & Jerry's</a>`)).toBe('&lt;a href=&quot;x&quot;&gt;Tom &amp; Jerry&apos;s&lt;/a&gt;');
  });
  it('does not double-escape and keeps other scripts as they are', () => {
    expect(escapeXml('&amp; اطلس Günlük')).toBe('&amp;amp; اطلس Günlük');
  });
  it('drops control characters XML cannot carry', () => {
    expect(escapeXml('a\u0000b\u0008c\td\ne')).toBe('abc\td\ne');
  });
  it('writes root-relative links until the site address is known', () => {
    expect(feedUrl('/en/journal/')).toBe('/en/journal/');
    expect(feedUrl('/en/journal/', new URL('https://example.org'))).toBe('https://example.org/en/journal/');
  });
});

describe('neighbours in a newest-first list', () => {
  it('gives the earlier and the later note', () => {
    expect(neighbours(['c', 'b', 'a'], 1)).toEqual({ earlier: 'a', later: 'c' });
    expect(neighbours(['c', 'b', 'a'], 0)).toEqual({ earlier: 'b', later: undefined });
    expect(neighbours(['c', 'b', 'a'], 2)).toEqual({ earlier: undefined, later: 'b' });
  });
  it('lists the languages of a note in site order', () => {
    const notes = [{ slug: 'x', lang: 'en' }, { slug: 'x', lang: 'fa' }, { slug: 'y', lang: 'tr' }] as const;
    expect(langsOf(notes, 'x')).toEqual(['fa', 'en']);
  });
});

describe('templates and Latin runs', () => {
  it('splits a template at its placeholders', () => {
    expect(splitTemplate('By {models}, FBX by {fbx}.')).toEqual(['By ', { key: 'models' }, ', FBX by ', { key: 'fbx' }, '.']);
  });
  it('isolates licence names and paths inside Persian', () => {
    const runs = splitLatin('با مجوز CC BY-SA 4.0 منتشر شده از llm-junkie/ha.');
    expect(runs.filter((r) => r.latin).map((r) => r.text)).toEqual(['CC BY-SA 4.0', 'llm-junkie/ha']);
    expect(runs.map((r) => r.text).join('')).toBe('با مجوز CC BY-SA 4.0 منتشر شده از llm-junkie/ha.');
  });
});

describe('journal content', () => {
  const dir = join(__dirname, '..', 'src', 'content', 'journal');
  const slugs = existsSync(dir) ? readdirSync(dir, { withFileTypes: true }).filter((e) => e.isDirectory()).map((e) => e.name) : [];
  for (const slug of slugs) {
    for (const file of readdirSync(join(dir, slug)).filter((f) => f.endsWith('.md'))) {
      const text = readFileSync(join(dir, slug, file), 'utf8');
      it(`${slug}/${file}: front matter is complete and the slug is a plain address`, () => {
        expect(slug).toMatch(/^[a-z0-9]+(-[a-z0-9]+)*$/);
        expect(file).toMatch(/^(fa|tr|en)\.md$/);
        for (const key of ['title', 'summary', 'date', 'author']) expect(text).toMatch(new RegExp(`^${key}: .+`, 'm'));
      });
      if (file === 'fa.md') {
        it(`${slug}/fa.md: uses Persian ی and ک, not Arabic ي and ك`, () => {
          expect(text).not.toMatch(/[يك]/);
        });
      }
    }
  }
});
