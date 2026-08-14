/* Restructures the header and footer of the bundled template.
   CSS alone cannot do this:
     - the tab row must stick to the viewport while the brand rows scroll away,
       which needs it out of the header's sticky box;
     - the footer identity line must break only between segments, which needs
       each segment to be its own nowrap element.
   Interactive elements (bindings, style-hover, the WhatsApp SVG) are lifted
   out of the original markup verbatim and re-parented, never retyped. */
const fs = require('fs');

const SRC = process.argv[2];
const OUT = process.argv[3];

const lines = fs.readFileSync(SRC, 'utf8').split('\n');
const tagIdx = lines.findIndex(l => /<script\s+type="__bundler\/template">/.test(l));
if (tagIdx === -1) throw new Error('template script tag not found');
const tplIdx = tagIdx + 1;
let page = JSON.parse(lines[tplIdx]);

const take = (src, re, what) => {
  const m = src.match(re);
  if (!m) throw new Error('could not extract ' + what);
  return m[0];
};

// ---------------------------------------------------------------- header ---
const headerRe = /<header id="k-header"[\s\S]*?<\/header>/;
const header = take(page, headerRe, 'header');

const nav = take(header, /<nav style="display:flex; gap:4px">[\s\S]*?<\/nav>/, 'nav')
  .replace('<nav style="display:flex; gap:4px">', '<nav id="k-tabs" style="display:flex; gap:4px">');
const pdfBtn = take(header, /<button sc-camel-on-click="\{\{ doPrint \}\}"[\s\S]*?<\/button>/, 'PDF button');
const enrol = take(header, /<a href="mailto:[\s\S]*?<\/a>/, 'enrol link');
const whatsapp = take(header, /<a href="https:\/\/wa\.me\/[\s\S]*?<\/a>/, 'whatsapp link');
const koastraSrc = take(header, /<img src="[^"]+" alt="Koastra"/, 'header koastra img').match(/src="([^"]+)"/)[1];
const dvSrc = take(header, /<img src="[^"]+" alt="Datavalley"/, 'header datavalley img').match(/src="([^"]+)"/)[1];

/* Optical sizing: the marks are matched on cap height, not bounding box.
   The Datavalley wordmark has the shorter cap height, so it is set ~12.5%
   larger in raw px than Koastra to read as the same size. */
const HEADER_KOASTRA = 26, HEADER_DV = 29;
const FOOTER_KOASTRA = 22, FOOTER_DV = 25;

const COLLAB = "font-family:'IBM Plex Mono',monospace; font-size:0.7rem; letter-spacing:0.12em; text-transform:uppercase; white-space:nowrap";

const newHeader =
`<div id="k-topbar" style="position:sticky; top:0; z-index:10; background:#263773; color:#F4F1EA; display:flex; align-items:center; gap:20px; padding:0 32px; height:64px; box-shadow:0 2px 20px rgba(38,55,115,0.3)">
    <header id="k-header" style="display:contents">
      <div id="k-lockup" style="display:flex; align-items:center; gap:12px; margin-right:auto; min-width:0">
        <img src="${koastraSrc}" alt="Koastra" style="height:${HEADER_KOASTRA}px; display:block; flex-shrink:0">
        <span id="k-tagline" style="font-family:'IBM Plex Mono',monospace; font-size:9px; letter-spacing:0.22em; color:rgba(244,241,234,0.55); border-left:1px solid rgba(244,241,234,0.25); padding-left:12px; white-space:nowrap">BUILT FOR EXECUTION</span>
        <span id="k-collab-group" style="display:flex; align-items:center; gap:12px; flex-shrink:0">
          <span class="k-rule" aria-hidden="true" style="width:1px; height:22px; background:rgba(244,241,234,0.4); flex-shrink:0"></span>
          <span class="k-collab" style="${COLLAB}; color:rgba(244,241,234,0.6)">in collaboration with</span>
          <img src="${dvSrc}" alt="Datavalley" style="height:${HEADER_DV}px; display:block; flex-shrink:0">
        </span>
      </div>
      <div id="k-actions" style="display:flex; align-items:center; gap:12px; flex-wrap:nowrap">
        ${enrol}
        ${whatsapp}
        ${pdfBtn}
      </div>
    </header>
    <div id="k-tabbar" style="display:contents">
      ${nav}
    </div>
  </div>`;

page = page.replace(headerRe, newHeader);

// ---------------------------------------------------------------- footer ---
const footerRe = /<footer[\s\S]*?<\/footer>/;
const footer = take(page, footerRe, 'footer');
const fKoastra = take(footer, /<img src="[^"]+" alt="Koastra"/, 'footer koastra img').match(/src="([^"]+)"/)[1];
const fDv = take(footer, /<img src="[^"]+" alt="Datavalley"/, 'footer datavalley img').match(/src="([^"]+)"/)[1];

/* Each segment is its own nowrap span with a separate "·" separator, so the
   line wraps between segments and never mid-segment. */
const SEGMENTS = [
  'KOASTRA AUSTRALIA PTY LTD',
  'ABN 80 696 094 345',
  'KOA-PMBA-400',
  'VERSION 2.1',
  '14 AUGUST 2026',
];
const identity = SEGMENTS
  .map(seg => `<span style="white-space:nowrap">${seg}</span>`)
  .join('<span aria-hidden="true" style="opacity:0.55">·</span>');

/* The page watermark is a single fixed layer at 0.055 opacity; it cannot be
   dimmed per-region. A translucent paper wash on the footer transmits ~55% of
   it, putting the effective opacity behind this text at ~0.03. */
const newFooter =
`<footer style="position:relative; z-index:1; border-top:1px solid #E3DED2; background:rgba(244,241,234,0.46); padding:26px 16px 30px; font-family:'IBM Plex Mono',monospace; font-size:10.5px; letter-spacing:0.08em; color:#6B7180">
    <div id="k-foot-inner" style="max-width:1060px; margin:0 auto; display:flex; flex-direction:column; align-items:center; gap:15px; text-align:center">
      <div id="k-foot-lockup" style="display:flex; flex-direction:column; align-items:center; gap:9px">
        <span class="k-collab" style="${COLLAB}; color:#8A8F9C">in collaboration with</span>
        <div id="k-foot-marks" style="display:flex; align-items:center; gap:12px">
          <img src="${fKoastra}" alt="Koastra" style="height:${FOOTER_KOASTRA}px; display:block; flex-shrink:0">
          <span class="k-rule" aria-hidden="true" style="width:1px; height:20px; background:rgba(107,113,128,0.4); flex-shrink:0"></span>
          <img src="${fDv}" alt="Datavalley" style="height:${FOOTER_DV}px; display:block; flex-shrink:0">
        </div>
      </div>
      <div id="k-foot-id" style="display:flex; flex-wrap:wrap; justify-content:center; gap:2px 8px">${identity}</div>
      <div id="k-foot-note" style="max-width:62ch">MERIDIAN, HARBOUR, VERTEX &amp; SENTINEL ARE FICTIONAL TRAINING PROGRAMS</div>
    </div>
  </footer>`;

page = page.replace(footerRe, newFooter);

// ------------------------------------------------------------ assertions ---
const must = [
  ['topbar', 'id="k-topbar"'], ['lockup', 'id="k-lockup"'], ['actions', 'id="k-actions"'],
  ['tabbar', 'id="k-tabbar"'], ['tabs nav', 'id="k-tabs"'], ['footer inner', 'id="k-foot-inner"'],
  ['footer id line', 'id="k-foot-id"'], ['tab binding', '{{ t.go }}'], ['print binding', '{{ doPrint }}'],
  ['tabs loop', '{{ tabs }}'], ['whatsapp', 'wa.me/61412887657'], ['enrol', 'mailto:sandeep@koastra.com.au'],
];
for (const [name, needle] of must) {
  if (!page.includes(needle)) throw new Error('missing after restructure: ' + name);
}
for (const seg of SEGMENTS) {
  if (!page.includes(`<span style="white-space:nowrap">${seg}</span>`)) throw new Error('identity segment not wrapped: ' + seg);
}
if ((page.match(/<header/g) || []).length !== 1) throw new Error('expected exactly one header');
if ((page.match(/<footer/g) || []).length !== 1) throw new Error('expected exactly one footer');
if (page.includes('KOASTRA AUSTRALIA PTY LTD · ABN')) throw new Error('old unsegmented identity line still present');
console.log('header + footer restructured; all bindings intact');

let encoded = JSON.stringify(page).replace(/<\/script>/gi, '<\\u002Fscript>');
lines[tplIdx] = encoded;
fs.writeFileSync(OUT, lines.join('\n'));
if (JSON.parse(fs.readFileSync(OUT, 'utf8').split('\n')[tplIdx]) !== page) throw new Error('round-trip mismatch');
console.log(`wrote ${OUT} — round-trip OK`);
