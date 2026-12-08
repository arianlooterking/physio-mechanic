import type { APIRoute, GetStaticPaths } from 'astro';
import { LANG_CODES, type Lang } from '../../../i18n/langs';
import { href } from '../../../i18n';
import { common } from '../../../i18n/dict/common';
import { journal } from '../../../i18n/dict/journal';
import { fullName } from '../../../site/site';
import { getNotes, escapeXml as x, feedUrl } from '../../../site/journal';

/**
 * RSS 2.0 feed of one language's journal, written by hand.
 * The site's address is not decided yet: while `site` is not set in astro.config, links are
 * root-relative (readers resolve them against the feed's own address). Once it is set, they are absolute.
 */
export const getStaticPaths = (() => LANG_CODES.map((lang) => ({ params: { lang } }))) satisfies GetStaticPaths;

export const GET: APIRoute = async ({ params, site }) => {
  const lang = params.lang as Lang;
  const d = journal[lang];
  const notes = await getNotes(lang);
  const url = (path: string) => feedUrl(path, site);
  const home = url(href(lang, 'journal/'));
  const self = url(href(lang, 'journal/feed.xml'));
  const built = notes[0]?.entry.data.date ?? new Date(0);

  const items = notes.map((n) => {
    const link = url(href(lang, `journal/${n.slug}/`));
    const by = n.entry.data.author === 'leila' ? fullName(lang) : d.kind.site;
    return [
      '    <item>',
      `      <title>${x(n.entry.data.title)}</title>`,
      `      <link>${x(link)}</link>`,
      // Without a known site address the link is not a permanent absolute URL, so the guid says so.
      `      <guid isPermaLink="${site ? 'true' : 'false'}">${x(site ? link : `${lang}/journal/${n.slug}`)}</guid>`,
      `      <pubDate>${n.entry.data.date.toUTCString()}</pubDate>`,
      `      <dc:creator>${x(by)}</dc:creator>`,
      `      <description>${x(n.entry.data.summary)}</description>`,
      '    </item>',
    ].join('\n');
  });

  const xml = [
    '<?xml version="1.0" encoding="utf-8"?>',
    '<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom" xmlns:dc="http://purl.org/dc/elements/1.1/">',
    '  <channel>',
    `    <title>${x(`${d.index.title} · ${common[lang].site.title}`)}</title>`,
    `    <link>${x(home)}</link>`,
    `    <description>${x(d.feed.description)}</description>`,
    `    <language>${lang}</language>`,
    `    <lastBuildDate>${built.toUTCString()}</lastBuildDate>`,
    site ? `    <atom:link href="${x(self)}" rel="self" type="application/rss+xml" />` : '',
    ...items,
    '  </channel>',
    '</rss>',
    '',
  ]
    .filter((line) => line !== '')
    .join('\n');

  return new Response(xml + '\n', { headers: { 'Content-Type': 'application/rss+xml; charset=utf-8' } });
};
