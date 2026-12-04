// Test di regressione per Respiro: apre il gioco in un browser headless, avvia ogni capitolo,
// controlla errori JS, posizione di lampioni/leve/piastre e che tutti i suoni si possano generare.
// Uso: node tests/ci.js   (da root del repo). Con Chrome locale: CHROME=/usr/bin/google-chrome node tests/ci.js
const path = require('path');
let pup;
try { pup = require('puppeteer'); } catch (e) { pup = require('puppeteer-core'); }
const sleep = ms => new Promise(r => setTimeout(r, ms));

(async () => {
  const browser = await pup.launch({
    headless: 'new',
    executablePath: process.env.CHROME || undefined,
    args: ['--no-sandbox', '--autoplay-policy=no-user-gesture-required']
  });
  const page = await browser.newPage();
  await page.setViewport({ width: 900, height: 420 });
  const errors = [];
  page.on('pageerror', e => errors.push('pageerror: ' + e.message));
  page.on('console', m => { if (m.type() === 'error' && !/fonts\.g|ERR_|Failed to load resource|manifest/.test(m.text())) errors.push('console: ' + m.text()); });
  await page.goto('file://' + path.resolve(__dirname, '..', 'index.html') + '?debug', { waitUntil: 'domcontentloaded' });
  await sleep(800);
  if (!(await page.evaluate(() => !!window.__r))) { console.log('FAIL: hook di debug assente'); process.exit(1); }
  await page.mouse.click(450, 200);
  await sleep(1800);

  const problems = await page.evaluate(async () => {
    const R = window.__r, T = 24, bad = [];
    const wait = ms => new Promise(r => setTimeout(r, ms));
    for (let ch = 0; ch < 8; ch++) {
      R.start(ch, false); await wait(500);
      const g = R.G, L = g.L, at = (x, y) => L.at(Math.floor(x / T), Math.floor(y / T));
      const chk = (kind, x, y, i) => {
        const below = at(x, y + 1), inside = at(x, y - 1);
        if (!below) bad.push(`ch${ch + 1} ${kind}#${i} senza terreno`);
        if (inside) bad.push(`ch${ch + 1} ${kind}#${i} dentro un blocco`);
      };
      g.lamps.forEach((l, i) => chk('lampione', l.x, l.y, i));
      g.levers.forEach((l, i) => chk('leva', l.x, l.y, i));
      g.plates.forEach((p, i) => chk('piastra', p.x + p.w / 2, p.y + 4, i));
      if (!g.exit) bad.push(`ch${ch + 1} manca l'uscita`);
      if (!g.cps || !g.cps.length) bad.push(`ch${ch + 1} nessun checkpoint`);
      // gioca un po' (il bot non fa nulla): non deve lanciare errori
      g.state === 'cine' && (g.cineT = 99);
      await wait(1200);
    }
    // tutti i suoni devono potersi generare in entrambe le modalità
    for (const lite of [false, true]) {
      R.Snd.setLite(lite);
      for (const f of ['step', 'land', 'jump', 'crack', 'snap', 'debris', 'swim', 'plunge', 'wade', 'splash', 'cloth', 'thud', 'boom', 'rumble', 'clink', 'drip', 'chime', 'ping', 'yawn', 'drag']) {
        try { R.Snd[f](1, 1); } catch (e) { bad.push('Snd.' + f + ' (lite=' + lite + '): ' + e.message); }
      }
    }
    return bad;
  });
  await browser.close();
  const all = errors.concat(problems);
  if (all.length) { console.log('FALLITO:\n- ' + all.join('\n- ')); process.exit(1); }
  console.log('OK: 8 capitoli avviati, nessun errore');
})();
