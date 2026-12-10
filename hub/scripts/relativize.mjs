/**
 * Makes a copy of the built site that works from any folder, with no web server rules:
 * every address that starts at the site root ("/fa/atlas/") becomes relative to the page it
 * is on ("../../fa/atlas/index.html"). The real site on Cloudflare does not need this; it is
 * for previews that are served as plain files (a Claude artifact, a zip, a USB stick).
 *
 *   node scripts/relativize.mjs [--from dist] [--to dist-preview] [--entry fa/index.html]
 *                                [--search "text for <meta name=claude:search>"]
 *
 * --entry puts a copy of that page at the root as index.html, in place of the language chooser,
 * for hosts that open index.html and where a redirect by script is not certain to work.
 */
import { cp, mkdir, readdir, readFile, rm, writeFile } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import { dirname, extname, join, posix, relative, sep } from 'node:path';

const args = process.argv.slice(2);
const arg = (name, fallback) => {
  const i = args.indexOf(`--${name}`);
  return i >= 0 ? args[i + 1] : fallback;
};
const FROM = arg('from', 'dist');
const TO = arg('to', 'dist-preview');
const SEARCH = arg('search', '');
const ENTRY = arg('entry', '');

/** Some file hosts keep names that begin with "_" for themselves, so Astro's _astro/ folder gets another name. */
const ASSETS = ['_astro/', 'assets/'];
/** Other files whose own name begins with "_" (Astro names a stylesheet after "[slug]"): old name → new name. */
const underscored = new Map();
/** Mesh files that were wrapped as text: name → size of the wrapped file. */
const wrappedBytes = new Map();
const renamed = (text) => {
  let out = text.split(ASSETS[0]).join(ASSETS[1]);
  for (const [from, to] of underscored) out = out.split(`/${from}`).join(`/${to}`);
  return out;
};

/**
 * Mesh files (.pzb) are binary, and some file hosts serve only text and images, so each one is
 * written as a .json file that holds it in base64.
 */
/** Files a plain-file preview has no use for. */
const SKIP = new Set(['_headers']);
const SKIP_EXT = new Set();

async function walk(dir) {
  const out = [];
  for (const entry of await readdir(dir, { withFileTypes: true })) {
    const path = join(dir, entry.name);
    if (entry.isDirectory()) out.push(...(await walk(path)));
    else out.push(path);
  }
  return out;
}

const files = (await walk(FROM)).map((f) => relative(FROM, f).split(sep).join('/'));
const exists = new Set(files);
for (const file of files) {
  const name = posix.basename(file);
  if (name.startsWith('_') && !SKIP.has(name)) underscored.set(name, name.replace(/^_+/, ''));
}

/** "/fa/atlas/#nerve" seen from "fa/lab/index.html" → "../atlas/index.html#nerve" */
function relativeTo(page, target) {
  const [, path, tail = ''] = /^([^?#]*)(.*)$/.exec(target);
  let file = path.replace(/^\//, '');
  if (file === '' || file.endsWith('/')) file += 'index.html';
  else if (!exists.has(file) && exists.has(`${file}/index.html`)) file += '/index.html';
  const from = posix.dirname(page);
  let rel = posix.relative(from === '.' ? '' : from, file);
  if (!rel.startsWith('.')) rel = `./${rel}`;
  return rel + tail;
}

const rootOf = (page) => {
  const depth = page.split('/').length - 1;
  return depth === 0 ? './' : '../'.repeat(depth);
};

let rewritten = 0;
function html(page, text) {
  // Attributes that hold an address.
  text = text.replace(/\b(href|src|action|poster)="(\/(?!\/)[^"]*)"/g, (_, attr, target) => {
    rewritten++;
    return `${attr}="${relativeTo(page, target)}"`;
  });
  // The root the scripts read when they fetch the atlas files.
  text = text.replace(/data-root="\/"/g, `data-root="${rootOf(page)}"`);
  // Stylesheets that Astro inlined into the page.
  text = text.replace(/url\((["']?)\/(?!\/)/g, (_, q) => `url(${q}${rootOf(page)}`);
  // The language chooser sends the reader on to "<root><lang>/".
  text = text.replace(/\(pick \|\| fallback\) \+ '\/'/g, "(pick || fallback) + '/index.html'");
  if (SEARCH && !text.includes('name="claude:search"')) {
    const meta = `<meta name="claude:search" content="${SEARCH.replace(/&/g, '&amp;').replace(/"/g, '&quot;')}">`;
    text = text.replace(/<\/title>/, `</title>${meta}`);
  }
  return text;
}

function css(file, text) {
  // Fonts sit next to the stylesheets in _astro/.
  return text.replace(/url\((["']?)\/(?!\/)([^)"']+)/g, (_, q, target) => `url(${q}${relativeTo(file, `/${target}`)}`);
}

function js(text) {
  // Vite's preload helper builds root-relative addresses for chunks; make it start from the script itself.
  return text.replace(/function\((\w)\)\{return`\/`\+\1\}/g, (_, v) => `function(${v}){return new URL(\`../\`+${v},import.meta.url).href}`);
}

if (existsSync(TO)) await rm(TO, { recursive: true });
await mkdir(TO, { recursive: true });

for (const file of files) {
  const name = posix.basename(file);
  const ext = extname(file);
  if (SKIP.has(name) || SKIP_EXT.has(ext)) continue;
  const target = join(TO, renamed(file));
  await mkdir(dirname(target), { recursive: true });
  if (ext === '.html') await writeFile(target, renamed(html(file, await readFile(join(FROM, file), 'utf8'))));
  else if (ext === '.css') await writeFile(target, renamed(css(file, await readFile(join(FROM, file), 'utf8'))));
  else if (ext === '.js') await writeFile(target, renamed(js(await readFile(join(FROM, file), 'utf8'))));
  else if (ext === '.pzb') {
    // A mesh file, as text: {"pzb": "<base64>"}. The engine unwraps it (src/atlas/engine.ts).
    const wrapped = JSON.stringify({ pzb: (await readFile(join(FROM, file))).toString('base64') });
    await writeFile(`${target}.json`, wrapped);
    wrappedBytes.set(posix.basename(file), Buffer.byteLength(wrapped));
  } else await cp(join(FROM, file), target);
}

// The catalogues name the mesh files and their sizes; point them at the wrapped files.
for (const file of files.filter((f) => /^atlas\/[^/]+\.json$/.test(f))) {
  const catalogue = JSON.parse(await readFile(join(FROM, file), 'utf8'));
  if (catalogue.format !== 'PZB1') continue;
  for (const layer of catalogue.layers) {
    const bytes = wrappedBytes.get(layer.file);
    if (bytes) { layer.file += '.json'; layer.bytes = bytes; }
  }
  await writeFile(join(TO, file), JSON.stringify(catalogue));
}

if (ENTRY) {
  if (!exists.has(ENTRY)) throw new Error(`--entry ${ENTRY} is not a page of ${FROM}`);
  await writeFile(join(TO, 'index.html'), renamed(html('index.html', await readFile(join(FROM, ENTRY), 'utf8'))));
}

// Nothing may still point at the root of the server.
const left = [];
for (const file of (await walk(TO)).map((f) => relative(TO, f).split(sep).join('/'))) {
  if (!/\.(html|css)$/.test(file)) continue;
  const text = await readFile(join(TO, file), 'utf8');
  const hits = text.match(/\b(?:href|src)="\/(?!\/)[^"]*"|url\(["']?\/(?!\/)[^)]*\)/g);
  if (hits) left.push(`${file}: ${hits.slice(0, 3).join(' ')}`);
}
if (left.length) {
  console.error(`Root-relative addresses are left in:\n${left.join('\n')}`);
  process.exit(1);
}
console.log(`${TO}: ${files.length} files copied, ${rewritten} addresses made relative.`);
