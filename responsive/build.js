/* Injects overrides.css into the bundled single-file page.
   The real page lives as a JSON-encoded string on the
   <script type="__bundler/template"> line of index.html. */
const fs = require('fs');
const path = require('path');

const SRC = process.argv[2];           // pristine index.html (bundle)
const OUT = process.argv[3];           // where to write the patched bundle
const CSS = fs.readFileSync(path.join(__dirname, 'overrides.css'), 'utf8');

if (/\{\{|\}\}/.test(CSS)) {
  throw new Error('overrides.css contains {{ or }} — would collide with template interpolation');
}

const lines = fs.readFileSync(SRC, 'utf8').split('\n');

// locate the template line: the line right after <script type="__bundler/template">
const tagIdx = lines.findIndex(l => /<script\s+type="__bundler\/template">/.test(l));
if (tagIdx === -1) throw new Error('template script tag not found');
const tplIdx = tagIdx + 1;

let page = JSON.parse(lines[tplIdx]);
const before = page.length;

// strip any previously injected block so the build is idempotent
page = page.replace(/\n\/\* K-RESPONSIVE-START \*\/[\s\S]*?\/\* K-RESPONSIVE-END \*\/\n/, '');

// append to the LAST <style> block in the document (the app's own stylesheet,
// not the @font-face block) so it wins the cascade over earlier rules
const lastStyleClose = page.lastIndexOf('</style>');
if (lastStyleClose === -1) throw new Error('no </style> found in template');

const block = '\n/* K-RESPONSIVE-START */\n' + CSS + '\n/* K-RESPONSIVE-END */\n';
page = page.slice(0, lastStyleClose) + block + page.slice(lastStyleClose);

// re-encode. JSON.stringify does not escape "/", but the original bundle
// escapes </script> as </script> so the string cannot break out of the
// enclosing <script> element. Reapply that escaping.
let encoded = JSON.stringify(page).replace(/<\/script>/gi, '<\\u002Fscript>');

lines[tplIdx] = encoded;
fs.writeFileSync(OUT, lines.join('\n'));

console.log(`template ${before} -> ${page.length} bytes (+${page.length - before})`);
console.log(`css injected: ${CSS.length} bytes`);
console.log(`wrote ${OUT} (${fs.statSync(OUT).size} bytes)`);

// sanity: the written file must re-parse to the same string
const check = JSON.parse(fs.readFileSync(OUT, 'utf8').split('\n')[tplIdx]);
if (check !== page) throw new Error('round-trip mismatch');
if (fs.readFileSync(OUT, 'utf8').split('\n').length !== lines.length) throw new Error('line count changed');
console.log('round-trip OK');
