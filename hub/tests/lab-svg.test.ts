import { describe, expect, it } from 'vitest';
import { toSvgString, type SvgNode } from '../src/lab/svg';

describe('svg nodes', () => {
  it('writes groups with their children, escapes text and drops undefined attributes', () => {
    const nodes: SvgNode[] = [
      { k: 'g', tag: 'g', a: { class: 'x' } },
      { k: 'a', tag: 'line', a: { x1: 1.23456, y1: undefined }, in: 'g' },
      { k: 't', tag: 'text', a: { x: 2 }, text: 'a < b & "c"' },
    ];
    expect(toSvgString(nodes)).toBe(
      '<g data-k="g" class="x"><line data-k="a" x1="1.23"></line></g><text data-k="t" x="2">a &lt; b &amp; &quot;c&quot;</text>',
    );
  });
});
