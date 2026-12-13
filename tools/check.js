// NTOOL : vérification automatique (navigateur sans écran, Playwright).
// Usage : node tools/check.js            (bibliothèques chargées depuis Internet)
//         NTOOL_VENDOR=/chemin node tools/check.js   (copies locales : reactshim.js, pdf-lib.min.js)
const { chromium } = require('playwright');
const fs = require('fs'), path = require('path');
const ROOT = path.join(__dirname, '..'), V = process.env.NTOOL_VENDOR;
(async () => {
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 390, height: 844 } });
  const errs = [];
  p.on('pageerror', e => errs.push(e.message));
  if (V) await p.route(/^https:\/\/(cdnjs|cdn\.jsdelivr|fonts\.)/, r => {
    const u = r.request().url();
    const f = /\/react\.production/.test(u) ? 'reactshim.js' : /pdf-lib/.test(u) ? 'pdf-lib.min.js' : null;
    if (f) return r.fulfill({ contentType: 'text/javascript', body: fs.readFileSync(path.join(V, f)) });
    return /\.js/.test(u) ? r.fulfill({ contentType: 'text/javascript', body: '' }) : r.fulfill({ body: '' });
  });
  await p.goto('file://' + path.join(ROOT, 'index.html'));
  await p.waitForTimeout(1500);
  const lib = await p.evaluate(() => {
    const bad = [];
    FX_ORDER.forEach(k => { if (!FX[k]) bad.push('FX_ORDER: ' + k + ' absent de FX'); });
    Object.keys(FX).forEach(k => { const f = FX[k];
      if (!f.brand || !f.name) bad.push(k + ' : marque ou nom manquant');
      (f.modes || []).forEach(m => { if (!Array.isArray(m) || typeof m[0] !== 'string' || !(m[1] > 0)) bad.push(k + ' : mode invalide ' + JSON.stringify(m)); });
      if (FX_ORDER.indexOf(k) < 0) bad.push(k + ' : absent de FX_ORDER'); });
    return { n: Object.keys(FX).length, bad: bad, build: typeof NTOOL_BUILD !== 'undefined' ? NTOOL_BUILD : '?' };
  });
  const tiles = ['DMX', 'POWER', 'RIGG', 'COTATION', 'RÉSEAU', 'AUTRE'];
  for (const t of tiles) { try { await p.click('text=' + t, { timeout: 2000 }); await p.waitForTimeout(150); await p.goBack().catch(() => {}); await p.goto('file://' + path.join(ROOT, 'index.html')); await p.waitForTimeout(600); } catch (e) { errs.push('Tuile ' + t + ' : ' + e.message.split('\n')[0]); } }
  console.log('Build ' + lib.build + ' · ' + lib.n + ' projecteurs');
  lib.bad.forEach(x => console.log('  ✗ ' + x));
  errs.forEach(x => console.log('  ✗ ' + x));
  console.log(lib.bad.length + errs.length ? 'ÉCHEC' : 'OK');
  await b.close();
  process.exit(lib.bad.length + errs.length ? 1 : 0);
})();
