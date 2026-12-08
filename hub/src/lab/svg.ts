/**
 * A tiny, framework-free description of an SVG drawing: a flat list of keyed elements.
 * The same list is written to a string on the server (so the page works without
 * JavaScript) and patched into the live SVG on the client (so focus, pointer capture
 * and transitions survive every update).
 */
export type Tag = 'g' | 'path' | 'line' | 'circle' | 'ellipse' | 'rect' | 'text' | 'polygon';

export type SvgNode = {
  /** Unique key; becomes `data-k`. */
  k: string;
  tag: Tag;
  /** Attributes. `undefined` removes or omits the attribute. */
  a: Record<string, string | number | undefined>;
  /** Text content, for `text`. */
  text?: string;
  /** Key of the parent group; top level when absent. */
  in?: string;
};

const ESC: Record<string, string> = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' };
export const esc = (s: string) => s.replace(/[&<>"]/g, (c) => ESC[c]);

/** Round to two decimals for compact, stable markup. */
export const r2 = (n: number) => Math.round(n * 100) / 100;

function attrs(n: SvgNode): string {
  let out = ` data-k="${esc(n.k)}"`;
  for (const [key, v] of Object.entries(n.a)) {
    if (v === undefined) continue;
    out += ` ${key}="${esc(typeof v === 'number' ? String(r2(v)) : v)}"`;
  }
  return out;
}

/** Serialise the nodes (children after their group, in list order). */
export function toSvgString(nodes: SvgNode[]): string {
  const children = new Map<string | undefined, SvgNode[]>();
  for (const n of nodes) {
    const list = children.get(n.in) ?? [];
    list.push(n);
    children.set(n.in, list);
  }
  const write = (parent: string | undefined): string =>
    (children.get(parent) ?? [])
      .map((n) => `<${n.tag}${attrs(n)}>${n.text !== undefined ? esc(n.text) : ''}${n.tag === 'g' ? write(n.k) : ''}</${n.tag}>`)
      .join('');
  return write(undefined);
}

const NS = 'http://www.w3.org/2000/svg';

/** Bring a live SVG element in line with the nodes, creating what is missing. */
export function patch(svg: SVGSVGElement, nodes: SvgNode[]): void {
  const found = new Map<string, Element>();
  svg.querySelectorAll('[data-k]').forEach((el) => found.set(el.getAttribute('data-k')!, el));
  for (const n of nodes) {
    let el = found.get(n.k);
    if (!el) {
      el = document.createElementNS(NS, n.tag);
      el.setAttribute('data-k', n.k);
      (n.in ? found.get(n.in) ?? svg : svg).appendChild(el);
      found.set(n.k, el);
    }
    for (const [key, v] of Object.entries(n.a)) {
      if (v === undefined) el.removeAttribute(key);
      else {
        const s = typeof v === 'number' ? String(r2(v)) : v;
        if (el.getAttribute(key) !== s) el.setAttribute(key, s);
      }
    }
    if (n.text !== undefined && el.textContent !== n.text) el.textContent = n.text;
  }
}
