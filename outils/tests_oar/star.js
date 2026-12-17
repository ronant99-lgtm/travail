// Test du tableau OAR « Cœur — radioablation TV (STAR) » (Formulaire v98).
// Lancer depuis la racine du dépôt :  NODE_PATH=/opt/node-tools/node_modules node outils/tests_oar/star.js
// Vérifie : chargement du tableau (RAVENTA), statuts OK / Dépassé / Insuffisant, lignes (info) jamais évaluées,
// mot Mosaic, enregistrement dans la fiche, et que les autres tableaux OAR sont inchangés (comparés à la v97 de git).
const { chromium } = require('playwright-core');
const path = require('path'), fs = require('fs'), cp = require('child_process'), os = require('os');
const RACINE = path.resolve(__dirname, '..', '..');
const FORM = 'file://' + path.join(RACINE, '0__FORMULAIRE.html');
let ko = 0;
const ok = (c, m) => { console.log((c ? '✅ ' : '❌ ') + m); if (!c) ko++; };
async function tableau(p, region, nb) {
  return p.evaluate(([region, nb]) => {
    document.getElementById('nb-seances').value = nb;
    document.getElementById('oar-region').value = region;
    saveOARData([]); loadOARRegion();
    return getOARData().map(r => [r._sectionHeader || '', r.name || '', r.metric || '', r.constraint || '', !!r._info, !!r._floor]);
  }, [region, nb]);
}
(async () => {
  const exe = [process.env.CHROME_PATH, '/opt/pw-browsers/chromium-1194/chrome-linux/chrome'].filter(Boolean).find(c => fs.existsSync(c));
  const b = await chromium.launch(exe ? { executablePath: exe } : {});
  const p = await b.newPage({ viewport: { width: 1300, height: 900 } }); const errs = [];
  p.on('pageerror', e => errs.push(e.message));
  await p.goto(FORM); await p.waitForTimeout(800);

  ok(await p.$eval('#oar-region', s => [...s.options].some(o => o.value === 'star')), 'menu Région OAR : « Cœur — radioablation TV (STAR) »');
  const t = await tableau(p, 'star', '1');
  const lignes = t.filter(r => !r[0]);
  ok(t.filter(r => r[0]).length === 3, '3 sections (cible, structures cardiaques, organes extracardiaques)');
  const lim = (n, m) => lignes.find(r => r[1] === n && r[2] === m && !r[4]);
  ok(lim('PTV', 'V25 Gy (couverture)') && lim('PTV', 'V25 Gy (couverture)')[3] === '95' && lim('PTV', 'V25 Gy (couverture)')[5], 'PTV V25 Gy ≥ 95 % (plancher)');
  ok(lim('Défibrillateur (boîtier)', 'Dmax — boîtier hors du faisceau direct')[3] === '0.5', 'défibrillateur Dmax 0,5 Gy');
  ok(lim('Coronaires gauches', 'Dmax')[3] === '14' && lim('Aorte', 'Dmax')[3] === '20', 'coronaires gauches 14 Gy, aorte 20 Gy');
  ok(lim('Canal rachidien', 'Dmax')[3] === '7' && lim('Œsophage', 'Dmax')[3] === '14.5', 'canal rachidien 7 Gy, œsophage 14,5 Gy');
  ok(lim('Estomac', 'D5 cm³')[3] === '17.4' && lim('Foie', 'Vol. crit. ≥ 700 cm³')[3] === '11.6', 'estomac et foie : Timmerman 1 fx');
  ok(lignes.some(r => r[1] === 'Valve mitrale' && /à relever/.test(r[2]) && r[3] === '' && r[4]), 'valves : ligne à relever, sans seuil');
  ok(!lignes.some(r => /^Cœur \/ péricarde/.test(r[1])), 'pas de contrainte cardiaque de stéréotaxie thoracique (Timmerman cœur)');
  ok(lignes.filter(r => / — tolérance$/.test(r[2])).every(r => r[4]), 'lignes « tolérance » toutes informatives');
  const head = await p.$eval('#oar-table-container thead', e => e.textContent);
  ok(/Contrainte \(RAVENTA\)/.test(head), 'en-tête « Contrainte (RAVENTA) »');
  ok(/RAVENTA · 25 Gy \/ 1 fx/.test(await p.$eval('#oar-mode-display', e => e.textContent)), 'bandeau du référentiel');

  // Statuts
  const st = await p.evaluate(() => {
    const rows = getOARData(), idx = (n, m) => rows.findIndex(r => r.name === n && r.metric === m);
    const out = {};
    const essai = (k, i, v) => { updateOARValue(i, v); out[k] = document.getElementById('oar-status-' + i).textContent; };
    essai('cov_ok', idx('PTV', 'V25 Gy (couverture)'), '96');
    essai('cov_ko', idx('PTV', 'V25 Gy (couverture)'), '93');
    essai('icd_ko', idx('Défibrillateur (boîtier)', 'Dmax — boîtier hors du faisceau direct'), '0,8');
    essai('tol_info', idx('Défibrillateur (boîtier)', 'Dmax — tolérance'), '0,8');
    essai('poum_ok', idx('Poumons', 'Volume restant sous 7 Gy (V totale − V7 Gy)'), '2100');
    renderOARTable(getOARData());
    out.tol_rendu = document.getElementById('oar-status-' + idx('Défibrillateur (boîtier)', 'Dmax — tolérance')).textContent;
    return out;
  });
  ok(/OK/.test(st.cov_ok) && /Insuffisant/.test(st.cov_ko), 'couverture : OK à 96 %, Insuffisant à 93 %');
  ok(/Dépassé/.test(st.icd_ko), 'défibrillateur à 0,8 Gy : Dépassé');
  ok(!/OK|Dépassé/.test(st.tol_info) && !/OK|Dépassé/.test(st.tol_rendu), 'ligne tolérance : jamais de statut (saisie et réaffichage)');
  ok(/OK/.test(st.poum_ok), 'poumons : 2 100 cm³ restants sous 7 Gy → OK');

  // Mot Mosaic
  const mot = await p.evaluate(() => buildContraintesOARLines().join('\n'));
  ok(/RAVENTA \(Blanck 2020\) · 25 Gy en 1 fraction/.test(mot), 'mot Mosaic : en-tête RAVENTA');
  ok(/PTV — V25 Gy \(couverture\) ≥ 95 %/.test(mot) && /Défibrillateur \(boîtier\) — Dmax — boîtier hors du faisceau direct ≤ 0.5 Gy/.test(mot), 'mot Mosaic : ≥ et ≤ selon la contrainte');

  // Enregistrement dans la fiche
  const fiche = await p.evaluate(() => ficheV2(serialiserDonnees(null)));
  ok(/RAVENTA/.test(fiche) && /_star/.test(fiche), 'fiche : tableau enregistré');

  await p.screenshot({ path: path.join(os.tmpdir(), 'star_oar.png'), fullPage: false, clip: await p.$eval('#oar-table-container', e => { const r = e.getBoundingClientRect(); return { x: 0, y: Math.max(0, r.top + scrollY - 120), width: 1300, height: 900 }; }) }).catch(() => {});

  // Autres tableaux inchangés : comparaison avec la version de git (HEAD)
  const ancien = path.join(os.tmpdir(), 'formulaire_ref_star.html');
  let ref = null;
  try { ref = cp.execSync('git show HEAD:0__FORMULAIRE.html', { cwd: RACINE, maxBuffer: 64e6 }).toString(); } catch (e) {}
  if (ref && !/value="star"/.test(ref)) {
    fs.writeFileSync(ancien, ref);
    const p2 = await b.newPage(); await p2.goto('file://' + ancien); await p2.waitForTimeout(800);
    for (const [reg, nb] of [['thorax', '1'], ['thorax', '30'], ['encephale', '1'], ['medullo', '30'], ['rachis', '5']]) {
      const a = JSON.stringify(await tableau(p2, reg, nb)), n = JSON.stringify(await tableau(p, reg, nb));
      ok(a === n, 'tableau ' + reg + ' (' + nb + ' fx) identique à la version précédente');
    }
    await p2.close();
  } else console.log('ℹ️ comparaison avec la version précédente non faite (HEAD contient déjà le tableau STAR)');

  ok(!errs.length, 'aucune erreur JavaScript ' + JSON.stringify(errs));
  await b.close();
  console.log(ko ? '\n❌ ' + ko + ' échec(s)' : '\n✅ Tout est conforme');
  process.exit(ko ? 1 : 0);
})();
