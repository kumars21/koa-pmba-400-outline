const puppeteer = require('puppeteer-core');
const CHROME = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const file = process.argv[2];
const widths = (process.argv[3] || '360,390,768,1280').split(',').map(Number);
const shotDir = process.argv[4] || null;

const probe = () => {
  const vw = document.documentElement.clientWidth;
  const out = { vw, scrollWidth: document.documentElement.scrollWidth, offenders: [], small: [], tap: [], squashed: [] };
  const els = document.querySelectorAll('body *');
  for (const el of els) {
    const r = el.getBoundingClientRect();
    if (r.width === 0 || r.height === 0 || el.id === 'k-wm') continue;
    const cs = getComputedStyle(el);
    if (cs.visibility === 'hidden' || cs.display === 'none') continue;
    // horizontal overflow: element extends past viewport right edge (or left of 0)
    const right = r.right + window.scrollX;
    if (right > vw + 1 || r.left + window.scrollX < -1) {
      // ignore elements inside a horizontally scrollable ancestor
      let p = el.parentElement, scrollable = false;
      while (p && p !== document.body) {
        const pcs = getComputedStyle(p);
        if ((['auto','scroll'].includes(pcs.overflowX))) { scrollable = true; break; }
        p = p.parentElement;
      }
      if (!scrollable) {
        out.offenders.push({
          tag: el.tagName.toLowerCase(),
          cls: el.className && typeof el.className === 'string' ? el.className.slice(0, 30) : '',
          left: Math.round(r.left), right: Math.round(right), w: Math.round(r.width),
          text: (el.textContent || '').trim().slice(0, 45),
          style: (el.getAttribute('style') || '').slice(0, 90),
        });
      }
    }
    // squashed text: the box is narrower than its own content, so the text
    // spills out or is cut. Overflow-past-viewport checks miss this entirely.
    if (el.scrollWidth > el.clientWidth + 1 && el.clientWidth > 0) {
      const scrolls = ['auto', 'scroll'].includes(cs.overflowX);
      const hasOwnText = [...el.childNodes].some(n => n.nodeType === 3 && n.textContent.trim());
      if (!scrolls && hasOwnText) {
        out.squashed.push({
          tag: el.tagName.toLowerCase(),
          box: Math.round(el.clientWidth), content: Math.round(el.scrollWidth),
          text: (el.textContent || '').trim().slice(0, 40),
        });
      }
    }
    // text too small
    const fs = parseFloat(cs.fontSize);
    const hasText = [...el.childNodes].some(n => n.nodeType === 3 && n.textContent.trim());
    if (hasText && fs < 12.5) out.small.push({ tag: el.tagName.toLowerCase(), fs, text: (el.textContent || '').trim().slice(0, 35) });
    // tap targets
    if (el.tagName === 'A' || el.tagName === 'BUTTON' || cs.cursor === 'pointer') {
      if (r.height < 44 || r.width < 44) out.tap.push({ tag: el.tagName.toLowerCase(), h: Math.round(r.height), w: Math.round(r.width), text: (el.textContent || '').trim().slice(0, 35) });
    }
  }
  // dedupe offenders by right/text
  const seen = new Set();
  out.offenders = out.offenders.filter(o => { const k = o.tag + o.right + o.text; if (seen.has(k)) return false; seen.add(k); return true; });
  const seen2 = new Set();
  out.small = out.small.filter(o => { const k = o.fs + o.text; if (seen2.has(k)) return false; seen2.add(k); return true; });
  const seen4 = new Set();
  out.squashed = out.squashed.filter(o => { const k = o.tag + o.text + o.box; if (seen4.has(k)) return false; seen4.add(k); return true; });
  const seen3 = new Set();
  out.tap = out.tap.filter(o => { const k = o.text + o.h + o.w; if (seen3.has(k)) return false; seen3.add(k); return true; });
  return out;
};

(async () => {
  const browser = await puppeteer.launch({ executablePath: CHROME, headless: 'new', args: ['--allow-file-access-from-files', '--font-render-hinting=none'] });
  for (const w of widths) {
    const page = await browser.newPage();
    await page.setViewport({ width: w, height: 900, deviceScaleFactor: 1 });
    await page.goto(file.startsWith('http') ? file : 'file://' + file, { waitUntil: 'networkidle0', timeout: 60000 });
    await new Promise(r => setTimeout(r, 1800));

    const tabs = await page.evaluate(() =>
      [...document.querySelectorAll('#k-tabs button')].map(b => (b.textContent || '').trim()));

    for (const tab of (tabs.length ? tabs : ['Overview'])) {
      await page.evaluate((name) => {
        const b = [...document.querySelectorAll('#k-tabs button')]
          .find(x => (x.textContent || '').trim() === name);
        if (b) b.click();
      }, tab);
      await new Promise(r => setTimeout(r, 700));
      // open every accordion so collapsed content is measured too
      await page.evaluate(() => {
        document.querySelectorAll('*').forEach(el => {
          const st = el.getAttribute('style') || '';
          if (/cursor:\s*pointer/.test(st) && /padding:\s*(18px 22px|13px 18px)/.test(st)) el.click();
        });
      });
      await new Promise(r => setTimeout(r, 900));
      const res = await page.evaluate(probe);
      const overflow = res.scrollWidth - res.vw;
      console.log(`\n### ${w}px — tab "${tab}"  scrollWidth=${res.scrollWidth} vw=${res.vw} overflow=${overflow > 1 ? 'YES +' + overflow : 'no'}`);
      if (res.offenders.length) {
        console.log('  OVERFLOW ELEMENTS (' + res.offenders.length + '):');
        res.offenders.slice(0, 12).forEach(o => console.log(`   - <${o.tag}> w=${o.w} left=${o.left} right=${o.right} "${o.text}" [${o.style}]`));
      }
      if (res.squashed.length) console.log('  SQUASHED TEXT (' + res.squashed.length + '): ' + res.squashed.slice(0, 8).map(s => `box${s.box}<content${s.content} "${s.text}"`).join(' | '));
      if (res.small.length) console.log('  SMALL TEXT (' + res.small.length + '): ' + res.small.slice(0, 6).map(s => `${s.fs}px "${s.text}"`).join(' | '));
      if (res.tap.length) console.log('  SMALL TAPS (' + res.tap.length + '): ' + res.tap.slice(0, 6).map(s => `${s.w}x${s.h} "${s.text}"`).join(' | '));
      if (shotDir && tab === 'Overview') await page.screenshot({ path: `${shotDir}/w${w}.png`, fullPage: false });
    }
    await page.close();
  }
  await browser.close();
})();
