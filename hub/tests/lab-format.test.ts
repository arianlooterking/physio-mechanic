import { describe, expect, it } from 'vitest';
import { labFormat, leadSentence, put, symbolsHtml } from '../src/lab/format';

describe('lab formatting', () => {
  it('writes Persian digits on Persian pages and Latin digits elsewhere', () => {
    expect(labFormat('fa-IR').whole(351.4)).toBe('۳۵۱');
    expect(labFormat('en-GB').one(7.16)).toBe('7.2');
    expect(labFormat('tr-TR').fixed1(4.93)).toBe('4,9');
    expect(labFormat('en-GB').fixed1(5)).toBe('5.0');
  });

  it('never prints a negative zero', () => {
    expect(labFormat('en-GB').whole(-0.2)).toBe('0');
  });

  it('fills placeholders with formatted strings', () => {
    expect(put('{n} times', { n: '7.2' })).toBe('7.2 times');
    expect(put('{n} and {m}', { n: '1' })).toBe('1 and {m}');
  });

  it('sets the model’s letters as isolated variables and escapes the rest', () => {
    expect(symbolsHtml('M muscle force, x_P its distance <b>')).toBe(
      '<bdi><var>M</var></bdi> muscle force, <bdi><var>x</var><sub>P</sub></bdi> its distance &lt;b&gt;',
    );
    expect(symbolsHtml('Moment and dx')).toBe('Moment and dx');
    expect(symbolsHtml('نیروی عضله M و d')).toContain('<bdi><var>d</var></bdi>');
  });

  it('splits off the lead sentence', () => {
    expect(leadSentence('Movement. Nothing accelerates.')).toEqual(['Movement.', 'Nothing accelerates.']);
    expect(leadSentence('No stop')).toEqual(['No stop', '']);
  });
});
