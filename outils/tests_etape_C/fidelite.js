const C = require('./commun.js'), fs = require('fs');
const PORT = 8771, base = 'http://127.0.0.1:' + PORT + '/patients/';
// Remplit une fiche « riche » (patient fictif) dans un Formulaire ouvert
const REMPLIR = () => {
  const P = { nom: 'FICTIF Alice', dossier: 'Z900', ddn: '1958-04-03', 'date-consult': '2026-09-01', 'corresp-nom': 'Dr Test',
    'date-sd': '2026-09-10', 'date-debut': '2026-09-20', 'date-fin': '2026-10-30', notes: 'Note de départ',
    'atcd-rth': 'Sein G, 50 Gy/25 fractions en 2015', indication: 'Indication fictive\nsur deux lignes', 'ttt-en-cours': '\nligne après un saut' };
  Object.keys(P).forEach(k => { const el = document.getElementById(k); if (el) el.value = P[k]; });
  document.getElementById('sexe').value = 'F';
  const sel = document.getElementById('template-select');
  const opt = Array.from(sel.options).find(o => o.value && /poumon|pulm/i.test(o.textContent)) || sel.options[2];
  sel.value = opt.value; applyTemplate();
  document.getElementById('corresp-inst').value = 'Grenoble';
  document.getElementById('flag-rerth').checked = true; toggleReirr();
  document.getElementById('reirr-ant-label').value = '2019'; document.getElementById('reirr-ant-fx').value = '25';
  document.getElementById('flag-lesions').checked = true;
  setLesions([{ nom: 'Poumon LSD', si: '', dose: '54', fx: '3', principale: true }, { nom: 'Surrénale G', si: '', dose: '37.5', fx: '5', principale: false }]);
  toggleLesions(); renderLesionsTable();
  document.getElementById('tox-history').value = JSON.stringify([{ date: '2026-10-01', dose: '20', toxicite: 'Asthénie G1' }]);
  refreshToxHistoryDisplay();
  const oui = document.querySelector('input[name="meta-statut"][value="oui"]'); if (oui) { oui.checked = true; toggleMeta(); }
  document.querySelectorAll('.meta-loc').forEach(c => { if (c.value === 'Pulmonaire' || c.value === 'Surrénalienne') c.checked = true; });
  syncMetaLocalisation();
  const cv = document.createElement('canvas'); cv.width = 400; cv.height = 300; const g = cv.getContext('2d');
  for (let i = 0; i < 400; i += 4) { g.fillStyle = 'hsl(' + i + ',70%,50%)'; g.fillRect(i, 0, 4, 300); }
  document.getElementById('img-irm').value = cv.toDataURL('image/png'); restoreImages();
  if (typeof genereCourrier === 'function') genereCourrier(true);
  const ec = document.getElementById('ec-toxicite'); if (ec) ec.value = 'RAS fictif';
  return document.getElementById('template-select').value;
};
(async () => {
  const srv = C.serveur(PORT), { b, ctx } = await C.navigateur(), errs = [];
  const p = await ctx.newPage(); C.suivre(p, errs, 'gen');
  // 1. Fiche riche, ancien format (v77, comme les fiches actuelles)
  await p.goto(base + 'anciennes/0__FORMULAIRE_v77.html');
  console.log('template appliqué :', await p.evaluate(REMPLIR));
  let [dl] = await Promise.all([p.waitForEvent('download'), p.evaluate(() => sauvegarderFiche())]);
  await dl.saveAs(C.SRV + '/patients/riche_v77.html');
  const ancien = fs.readFileSync(C.SRV + '/patients/riche_v77.html', 'utf8');
  console.log('fiche v77 :', Math.round(ancien.length / 1024), 'Ko');
  // A. Ouverture « à l'ancienne » (double-clic sur l'ancienne fiche)
  const a = await ctx.newPage(); C.suivre(a, errs, 'A');
  await a.goto(base + 'riche_v77.html'); await a.waitForTimeout(800);
  const snapA = await a.evaluate(C.SNAP);
  // B. Même fiche ouverte par le nouveau Formulaire, depuis M:
  await C.preparerM(p);
  await C.ecrireM(p, 'riche_v77.html', ancien);
  const pb = await C.ouvrirFiche(ctx, base, 'riche_v77.html', errs);
  const snapB = await pb.evaluate(C.SNAP);
  const IGN = /^(m-|ed-current-id$)/;
  console.log('\n=== A (ancienne ouverture) vs B (nouveau Formulaire) :', C.comparer(snapA, snapB, IGN));
  console.log('bandeau B :', await pb.textContent('#m-barre'));
  const avant = await C.lireM(pb, 'riche_v77.html');
  await pb.waitForTimeout(500);
  await pb.evaluate(() => mEnregistrer('test').then(() => M.chaine));
  const apresRien = await C.lireM(pb, 'riche_v77.html');
  console.log('consultation sans saisie → fichier inchangé :', apresRien.texte === avant.texte && apresRien.mtime === avant.mtime);
  // C. Modification → passage au nouveau format
  await pb.fill('#notes', 'Note modifiée');
  await pb.evaluate(() => mEnregistrer('test').then(() => M.chaine));
  const v2 = await C.lireM(pb, 'riche_v77.html');
  console.log('après modification : nouveau format =', v2.texte.indexOf('id="fiche-donnees"') > 0, '·', Math.round(v2.texte.length / 1024), 'Ko', '· bandeau :', await pb.textContent('#m-barre'));
  const liste = await C.listerM(pb);
  console.log('fichiers dans M: :', liste);
  const conv = liste.find(n => n.startsWith('_rt/sauvegardes/conversions/'));
  console.log('original gardé identique :', conv && (await C.lireM(pb, conv)).texte === ancien);
  const snapB2 = await pb.evaluate(C.SNAP);
  const pc = await C.ouvrirFiche(ctx, base, 'riche_v77.html', errs);
  const snapC = await pc.evaluate(C.SNAP);
  console.log('\n=== B (après modif) vs C (relu au nouveau format) :', C.comparer(snapB2, snapC, IGN));
  fs.writeFileSync(C.OUT + '/riche_v2.html', v2.texte);
  // D. Les autres outils lisent l'ancienne et la nouvelle fiche de la même façon
  const ancienModifie = ancien.replace('Note de départ', 'Note modifiée');
  const lecteurs = [
    ['RT.html', t => { const r = parseFicheRT(t, 'x.html'); if (r) { delete r.id; delete r.importedAt; delete r._importedAt; delete r._format2; /* repère du format, différent par nature */ } return r; }],
    ['FICHE_PATIENT.html', t => { const r = parseFicheTraitement(t, 'x.html'); if (r) { delete r.id; delete r.importeLe; } return r; }],
    ['extraire_stats.html', t => { const r = extraire(t, 'x.html', 0); return r; }]
  ];
  for (const [page, fn] of lecteurs) {
    const q = await ctx.newPage(); C.suivre(q, errs, page);
    await q.goto(base + page); await q.waitForTimeout(500);
    const res = await q.evaluate(({ src, a, n }) => { const f = eval('(' + src + ')'); return [JSON.stringify(f(a)), JSON.stringify(f(n))]; }, { src: fn.toString(), a: ancienModifie, n: v2.texte });
    const ra = JSON.parse(res[0]), rn = JSON.parse(res[1]);
    const diff = ra && rn ? Object.keys(Object.assign({}, ra, rn)).filter(k => JSON.stringify(ra[k]) !== JSON.stringify(rn[k])).map(k => k + ': ' + JSON.stringify(ra[k]).slice(0, 120) + ' → ' + JSON.stringify(rn[k]).slice(0, 120)) : ['lecture impossible : ' + res.join(' / ').slice(0, 200)];
    console.log('\n=== ' + page + ' : ancienne vs nouvelle fiche :', diff);
  }
  const rep = await pc.evaluate(t => { const r = repriseLireFiche(t, 'x.html'); return JSON.stringify(r); }, v2.texte);
  console.log('\nReprise (v78) sur la nouvelle fiche :', rep);
  await pc.screenshot({ path: C.OUT + '/c_relu.png' });
  console.log('\nERREURS JS :', errs);
  await b.close(); srv.close();
})();
