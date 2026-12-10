import { describe, expect, it } from 'vitest';
import {
  aboutPath,
  countWaiting,
  dayLine,
  firstOf,
  fold,
  groupRequests,
  hasUnread,
  linkify,
  matchNotes,
  relTime,
  summaryParts,
  titleOf,
  unreadCount,
} from '../src/desk/format';
import { desk } from '../src/i18n/dict/desk';
import type { DeskRequest, NoteSummary, Status } from '../src/desk/types';

const T0 = Date.UTC(2026, 11, 10, 9, 0, 0);
let seq = 0;
function req(status: Status, opts: Partial<DeskRequest> & { ai?: number[] } = {}): DeskRequest {
  const { ai = [], ...rest } = opts;
  seq++;
  return {
    id: `r${seq}`,
    created: T0,
    updated: T0 + seq,
    status,
    lang: 'fa',
    messages: [{ by: 'her', at: T0, text: `request ${seq}` }, ...ai.map((at) => ({ by: 'ai' as const, at, text: 'answer' }))],
    readAt: T0,
    ...rest,
  };
}

describe('unread answers', () => {
  it('counts only answers by Claude after she last read the request', () => {
    const r = req('working', { ai: [T0 - 10, T0 + 10, T0 + 20], readAt: T0 });
    expect(unreadCount(r)).toBe(2);
    expect(hasUnread(r)).toBe(true);
    expect(hasUnread({ ...r, readAt: T0 + 20 })).toBe(false);
  });
  it('never counts her own messages', () => {
    const r = req('sent');
    r.messages.push({ by: 'her', at: T0 + 99, text: 'more' });
    expect(unreadCount(r)).toBe(0);
  });
});

describe('titleOf', () => {
  it('takes the first line', () => {
    const r = req('sent');
    r.messages[0].text = '  Add the Lachman video\nand the source too';
    expect(titleOf(r)).toBe('Add the Lachman video');
  });
  it('cuts a long line at a word and marks the cut', () => {
    const r = req('sent');
    r.messages[0].text = 'word '.repeat(40).trim();
    const t = titleOf(r, 30);
    expect(t.endsWith('…')).toBe(true);
    expect(t.length).toBeLessThanOrEqual(31);
    expect(t).not.toMatch(/ …$/);
  });
});

describe('the day line', () => {
  it('counts each request once, under the first that applies', () => {
    const list = [
      req('working', { ai: [T0 + 5] }), // unread wins over working
      req('question'),
      req('working'),
      req('sent'),
      req('seen'),
      req('done'),
      req('withdrawn'),
    ];
    expect(countWaiting(list)).toEqual({ unread: 1, question: 1, working: 1, waiting: 2 });
  });
  it('says "nothing open" when nothing waits', () => {
    const parts = summaryParts('en', { unread: 0, question: 0, working: 0, waiting: 0 }, desk.en.summary);
    expect(parts).toEqual([{ kind: 'clear', text: desk.en.summary.clear }]);
  });
  it('uses the singular for one and Persian digits in Persian', () => {
    const en = summaryParts('en', { unread: 1, question: 0, working: 2, waiting: 0 }, desk.en.summary);
    expect(en.map((p) => p.text)).toEqual(['1 answer to read', '2 requests in progress']);
    const fa = summaryParts('fa', { unread: 2, question: 0, working: 0, waiting: 0 }, desk.fa.summary);
    expect(fa[0].text).toBe('۲ پاسخ برای خواندن');
  });
  it('points each part at the most recent matching request', () => {
    const older = req('question');
    const newer = req('question');
    expect(firstOf([older, newer], 'question')?.id).toBe(newer.id);
    expect(firstOf([older], 'working')).toBeUndefined();
  });
  it('writes the day in her calendar', () => {
    expect(dayLine('en', T0)).toBe('Thursday 10 December');
    expect(dayLine('fa', T0)).toBe('پنجشنبه ۱۹ آذر');
    expect(dayLine('tr', T0)).toBe('10 Aralık Perşembe');
  });
});

describe('groupRequests', () => {
  it('puts open requests first and finished ones after, newest activity first', () => {
    const a = req('done');
    const b = req('sent');
    const c = req('working');
    const { open, closed } = groupRequests([a, b, c]);
    expect(open.map((r) => r.id)).toEqual([c.id, b.id]);
    expect(closed.map((r) => r.id)).toEqual([a.id]);
  });
});

describe('relTime', () => {
  const now = T0;
  it('reads naturally in each language', () => {
    expect(relTime('en', now - 10_000, now, 'just now')).toBe('just now');
    expect(relTime('en', now - 5 * 60_000, now, 'x')).toBe('5 minutes ago');
    expect(relTime('en', now - 3 * 3600_000, now, 'x')).toBe('3 hours ago');
    expect(relTime('en', now - 26 * 3600_000, now, 'x')).toBe('yesterday');
    expect(relTime('fa', now - 3 * 3600_000, now, 'x')).toBe('۳ ساعت پیش');
    expect(relTime('tr', now - 3 * 3600_000, now, 'x')).toBe('3 saat önce');
  });
  it('gives a date after a week, with the year only when it differs', () => {
    expect(relTime('en', Date.UTC(2026, 10, 2, 12), now, 'x')).toBe('2 November');
    expect(relTime('en', Date.UTC(2025, 10, 2, 12), now, 'x')).toBe('2 November 2025');
  });
});

describe('linkify', () => {
  it('finds addresses and leaves a sentence’s full stop outside', () => {
    expect(linkify('Done: https://github.com/a/b/pull/3. Check it.')).toEqual([
      { text: 'Done: ' },
      { text: 'https://github.com/a/b/pull/3', url: 'https://github.com/a/b/pull/3' },
      { text: '. Check it.' },
    ]);
  });
  it('handles Persian punctuation and text without links', () => {
    expect(linkify('ببینید https://x.dev/fa/،').map((p) => p.url).filter(Boolean)).toEqual(['https://x.dev/fa/']);
    expect(linkify('no links')).toEqual([{ text: 'no links' }]);
  });
  it('never turns other schemes into links', () => {
    expect(linkify('javascript:alert(1) data:text/html,x').every((p) => !p.url)).toBe(true);
  });
});

describe('note search', () => {
  const notes: NoteSummary[] = [
    { id: 'a', created: 0, updated: 0, pinned: false, title: 'یادداشت زانو', excerpt: 'تست لاکمن' },
    { id: 'b', created: 0, updated: 0, pinned: true, title: 'Shoulder', excerpt: 'Painful arc and Neer' },
  ];
  it('matches every word, ignoring case, Arabic letters and half-spaces', () => {
    expect(matchNotes(notes, 'neer ARC').map((n) => n.id)).toEqual(['b']);
    expect(matchNotes(notes, 'يادداشت').map((n) => n.id)).toEqual(['a']);
    expect(matchNotes(notes, '').length).toBe(2);
    expect(fold('می‌خواهم')).toBe('میخواهم');
  });
});

describe('aboutPath', () => {
  it('accepts a page of the site and refuses the home page, the desk and anything else', () => {
    expect(aboutPath('/fa/tests/lachman-test/')).toBe('/fa/tests/lachman-test/');
    expect(aboutPath('/en/')).toBeNull();
    expect(aboutPath('/tr/desk/')).toBeNull();
    expect(aboutPath('https://evil.example/fa/x/')).toBeNull();
    expect(aboutPath('/de/x/')).toBeNull();
    expect(aboutPath('/fa/x y/')).toBeNull();
  });
});
