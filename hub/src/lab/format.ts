/**
 * Number formatting for the lab, shared by the server render and the browser,
 * so a Persian page shows Persian digits in both.
 */
export type LabFormat = {
  /** Whole number: forces in newtons, degrees. */
  whole: (n: number) => string;
  /** One decimal place at most: kilograms, centimetres, newton-metres, ratios. */
  one: (n: number) => string;
  /** Always one decimal place: values that should not jump in width (4.9, 5.0). */
  fixed1: (n: number) => string;
};

export function labFormat(locale: string): LabFormat {
  const whole = new Intl.NumberFormat(locale, { useGrouping: false, maximumFractionDigits: 0 });
  const one = new Intl.NumberFormat(locale, { useGrouping: false, maximumFractionDigits: 1 });
  const fixed1 = new Intl.NumberFormat(locale, { useGrouping: false, minimumFractionDigits: 1, maximumFractionDigits: 1 });
  // Avoid "-0" when a value rounds to nothing.
  const clean = (n: number, digits: number) => {
    const f = 10 ** digits;
    const v = Math.round(n * f) / f;
    return Object.is(v, -0) ? 0 : v;
  };
  return {
    whole: (n) => whole.format(clean(n, 0)),
    one: (n) => one.format(clean(n, 1)),
    fixed1: (n) => fixed1.format(clean(n, 1)),
  };
}

/** Replace {name} placeholders with already formatted strings. */
export function put(template: string, vars: Record<string, string>): string {
  return template.replace(/\{(\w+)\}/g, (m, key: string) => (key in vars ? vars[key] : m));
}

const HTML_ESC: Record<string, string> = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' };

/**
 * Escape a sentence and set the model's letters in it as variables: M, J, P, W, d, x, y,
 * with `x_P` written as x with a subscript P. Each is isolated so it keeps its place in
 * right-to-left text.
 */
export function symbolsHtml(text: string): string {
  const safe = text.replace(/[&<>"]/g, (c) => HTML_ESC[c]);
  return safe.replace(/(^|[^\p{L}\p{N}_])([MJPWdxy])(?:_([PW]))?(?![\p{L}\p{N}_])/gu, (_, pre: string, sym: string, sub?: string) =>
    `${pre}<bdi><var>${sym}</var>${sub ? `<sub>${sub}</sub>` : ''}</bdi>`);
}

/** Split "Lead sentence. The rest." at its first full stop. */
export function leadSentence(text: string): [string, string] {
  const i = text.indexOf('. ');
  return i < 0 ? [text, ''] : [text.slice(0, i + 1), text.slice(i + 2)];
}
