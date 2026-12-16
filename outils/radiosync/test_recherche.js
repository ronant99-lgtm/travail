// Test de la recherche d'une molécule (Formulaire v97, card « Traitement oncologique en cours »).
// Lancer depuis la racine du dépôt :  NODE_PATH=/opt/node-tools/node_modules node outils/radiosync/test_recherche.js
// Vérifie que les propositions apparaissent pendant la frappe (ex. « carbo » → Carboplatin), au clavier et à la souris.
const { chromium } = require('playwright-core');
const path = require('path'), fs = require('fs');
const FORM = 'file://' + path.resolve(__dirname, '..', '..', '0__FORMULAIRE.html');
let ko = 0;
const ok = (c, m) => { console.log((c ? '✅ ' : '❌ ') + m); if (!c) ko++; };
(async () => {
  const exe = [process.env.CHROME_PATH, '/opt/pw-browsers/chromium-1194/chrome-linux/chrome'].filter(Boolean).find(c => fs.existsSync(c));
  const b = await chromium.launch(exe ? { executablePath: exe } : {});
  const p = await b.newPage(); const errs = [];
  p.on('pageerror', e => errs.push(e.message));
  await p.goto(FORM); await p.waitForTimeout(800);
  const inp = p.locator('[data-onco-q]');
  const props = () => p.$$eval('#onco-sugg .onco-sugg-item', l => l.map(e => e.textContent));
  const taper = async q => { await inp.fill(''); await inp.pressSequentially(q, { delay: 10 }); return props(); };
  const premier = async (q, dci) => { const l = await taper(q); ok(l[0] && l[0].indexOf(dci) === 0, '« ' + q + ' » → ' + dci + ' proposé en premier' + (l[0] ? '' : ' (aucune proposition)')); };
  await premier('carbo', 'Carboplatin');
  await premier('CARBO', 'Carboplatin');
  await premier('paraplat', 'Carboplatin');
  await premier('pembro', 'Pembrolizumab');
  await premier('keytruda', 'Pembrolizumab');
  await premier('fluoro', '5-Fluorouracil');
  await premier('deruxtecan', 'Trastuzumab Deruxtecan');
  ok((await taper('trastu')).length === 3, '« trastu » → les 3 trastuzumab');
  await taper('zzz');
  ok(/Aucune molécule/.test(await p.$eval('#onco-sugg', e => e.textContent)), 'molécule absente : message « Précisions »');
  await taper('carbo'); await inp.press('Enter');
  const data = () => p.$eval('#onco-data', e => JSON.parse(e.value).map(x => x.dci).join(', '));
  ok(await data() === 'Carboplatin' && await inp.inputValue() === '', 'Entrée ajoute la 1re proposition et vide la recherche');
  await taper('pembro'); await inp.press('ArrowDown'); await inp.press('ArrowUp'); await inp.press('Enter');
  await taper('kisq'); await p.click('#onco-sugg .onco-sugg-item');
  ok(await data() === 'Carboplatin, Pembrolizumab, Ribociclib', 'flèches + Entrée, puis clic : ajoutés');
  ok(/déjà ajoutée/.test((await taper('carbo'))[0] || ''), 'molécule déjà dans la liste signalée');
  await inp.press('Enter'); await inp.press('Escape');
  ok(await data() === 'Carboplatin, Pembrolizumab, Ribociclib', 'pas de doublon');
  ok(await p.$eval('#onco-sugg', e => e.hidden), 'Échap ferme les propositions');
  ok(await p.evaluate(() => oncoTexte()) === 'carboplatin (Paraplatine), pembrolizumab (Keytruda), ribociclib (Kisqali)', 'texte du courrier');
  const fiche = await p.evaluate(() => ficheV2(serialiserDonnees(null)));
  ok(!/data-onco-q/.test(fiche) && /Ribociclib/.test(fiche), 'fiche : molécules enregistrées, zone de recherche non enregistrée');
  ok(!errs.length, 'aucune erreur JavaScript ' + JSON.stringify(errs));
  await b.close();
  console.log(ko ? '\n❌ ' + ko + ' échec(s)' : '\n✅ Tout est conforme');
  process.exit(ko ? 1 : 0);
})();
