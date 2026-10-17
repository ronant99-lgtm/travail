// extraire_stats.html v3 : lignes de post cslt.xlsx collées depuis Excel, ajoutées aux fiches (patients FICTIFS)
// Lancer depuis la racine du dépôt :  NODE_PATH=<…>/node_modules node outils/tests_stats/excel.js
const C = require('../tests_etape_C/commun.js'), fs = require('fs');
const PORT = 8781, base = 'http://127.0.0.1:' + PORT + '/patients/';
let nOk = 0, nKo = 0;
const ok = (c, m) => { c ? nOk++ : nKo++; console.log((c ? '✅ ' : '❌ ') + m); };
const egal = (a, b, m) => ok(JSON.stringify(a) === JSON.stringify(b), m + (JSON.stringify(a) === JSON.stringify(b) ? '' : ' — obtenu ' + JSON.stringify(a) + ', attendu ' + JSON.stringify(b)));

// Lignes A → V (22 colonnes), comme copiées dans Excel. Les dates N et O sans année (« 12-janv. ») sont celles qu'Excel affiche.
const L = (a) => { while (a.length < 22) a.push(''); return a.join('\t'); };
const EXCEL = [
  L(['date', 'nouveau', 'nom', 'num', 'pathos prim', 'loc M', 'corres', 'ttt type', 'Ttt fait', 'Pedia', 'proton', 'rerth', 'IRM', 'SD', 'TTT deb', 'TTT fin', 'Dose', 'Nbre', 'suivi prévu', 'date suite', 'DC au suivi', 'constat au suivi']),
  L(['05/01/2026', '1', 'FICTIF Alain', 'T100', 'poumon', '', 'CLB', 'SBRT', '1', '', '', '', '', '', '12-janv.', '16/01/2026', '50', '5']),             // 1 : a aussi une fiche
  L(['20/12/2025', '1', 'FICTIF Béa', 'T101', 'sein', 'os', 'IDH', '', '1', '', '', '', '', '', '5-janv.', '05/01/2026', '8', '1']),                  // 2 : début en 2026
  L(['09/01/2025', '1', 'FICTIF Carl', 'T102', 'cranioph', '', 'IHOPe', '', '1', '1', '1', '2', '24/01/2025', '24-janv.', '17-févr.', '02/04/2025', '50', '28']),
  L(['09/01/2025', '1', 'FICTIF Dan', 'T103', 'SV', '', 'ext', '', '2', '', '', '2']),                                                               // 4 : non traité
  L(['13/01/2025', '1', 'FICTIF Eve', 'T104', 'GBM', 'frontalG', 'CHU', '', '1', '1', '', '2', '22/01/2025', '', '10-févr.', '25/03/2025', '60', '2']),
  L(['04/02/2025', '1', 'FICTIF Eve', 'T104', 'GBM', '', 'IHOPe', '', '1', '1', '', '', '22/01/2025', '', '10-févr.', '25/03/2025', '60', '2']),     // 6 : même traitement
  L(['19/02/2025', '1', 'FICTIF Fred', 'T105', 'Poumon', '', 'LIG', '', '1', '', '', '', '', '', '17-mars', '26/032025', '50', '5']),                // 7 : fin illisible
  L(['16/01/2025', '1', 'FICTIF Gil', 'T106', 'sein', 'crane', 'CLB', '', '1', '', '', '1', '31/01/2025', '', '7-févr.', '', '15', '1']),            // 8 : réirradiation
  L(['10/02/2026', '1', 'FICTIF Hugo', 'T107', 'prostate', 'spine', 'ext', 'VMAT', '1', '', '', '', '', '', '4-mars', '18/03/2026', '40', '10']),
  L(['12/02/2026', '1', 'FICTIF Iris', 'T108', 'medullo', '', 'IHOPe', 'proton', '1', '1', '', '', '', '', '2-avr.', '29/05/2026', '54', '30', '', '', '', '"constat\nsur deux lignes"']),
  ''
].join('\r\n');

(async () => {
  const srv = C.serveur(PORT), { b, ctx } = await C.navigateur(), errs = [];
  // Deux fiches fictives créées avec le Formulaire : T100 (aussi dans l'Excel) et T200 (seulement en fiche)
  const fiches = [];
  for (const P of [
    { nom: 'FICTIF Alain', dossier: 'T100', 'date-consult': '2026-01-05', pathologie: 'NSCLC', technique: 'Stéréotaxie VersaHD', 'dose-tot': '50', 'nb-seances': '5', 'date-debut': '2026-01-12', 'date-fin': '2026-01-16' },
    { nom: 'FICTIF Zoé', dossier: 'T200', 'date-consult': '2025-02-10', pathologie: 'Médulloblastome', technique: 'Protonthérapie', 'dose-tot': '54', 'nb-seances': '30', 'date-debut': '2025-03-03', 'date-fin': '2025-04-11' }
  ]) {
    const p = await ctx.newPage(); C.suivre(p, errs, 'Formulaire');
    await p.goto(base + '0__FORMULAIRE.html'); await p.waitForTimeout(800);
    await p.evaluate(P => { Object.keys(P).forEach(k => { const el = document.getElementById(k); el.value = P[k]; el.dispatchEvent(new Event('change', { bubbles: true })); }); }, P);
    const [dl] = await Promise.all([p.waitForEvent('download'), p.evaluate(() => sauvegarderFiche())]);
    const f = C.OUT + '/stats_' + P.dossier + '.html'; await dl.saveAs(f); fiches.push(f); await p.close();
  }

  const s = await ctx.newPage(); C.suivre(s, errs, 'extraire_stats');
  await s.goto(base + 'extraire_stats.html'); await s.waitForTimeout(300);

  // Lecture des dates telles qu'Excel les affiche
  const d = await s.evaluate(() => [
    dateExcel('07/01/2025', ''), dateExcel('13-janv.', '2025-01-07'), dateExcel('5-janv.', '2025-12-20'), dateExcel('10-janv.', '2025-01-29'),
    dateExcel('18-févr.', '2025-01-08'), dateExcel('2-déc.', '2026-01-10'), dateExcel('13-janv.-25', ''), dateExcel('13/01/25', ''), dateExcel('45670', ''),
    dateExcel('25/032025', '2025-02-18'), dateExcel('', ''), dateExcel('31/02/2025', '')]);
  egal(d, ['2025-01-07', '2025-01-13', '2026-01-05', '2025-01-10', '2025-02-18', '2025-12-02', '2025-01-13', '2025-01-13', '2025-01-13', null, '', null],
    'dates : complètes, sans année (année la plus proche de la consultation, y compris au changement d’année), numéro de série, illisibles');
  const ty = await s.evaluate(() => [
    { technique: '', dose_tot_gy: '50', nb_fractions: '28' }, { technique: '', dose_tot_gy: '50', nb_fractions: '5' }, { technique: '', dose_tot_gy: '8', nb_fractions: '1' },
    { technique: '', dose_tot_gy: '15', nb_fractions: '1' }, { technique: '', dose_tot_gy: '25', nb_fractions: '5' }, { technique: 'Stéréotaxie CyberKnife' },
    { technique: 'SBRT' }, { technique: 'VMAT', dose_tot_gy: '50', nb_fractions: '5' }, { technique: '', protontherapie: 1 }, { technique: 'Tomotherapy' }, { technique: '' }
  ].map(r => { const t = typeTraitement(r); return t.lib + (t.deduit ? '*' : ''); }));
  egal(ty, ['VMAT*', 'SBRT / stéréotaxie*', 'VMAT*', 'SBRT / stéréotaxie*', 'VMAT*', 'SBRT / stéréotaxie', 'SBRT / stéréotaxie', 'VMAT', 'Protonthérapie', 'Tomotherapy', 'Non précisé'],
    'type de traitement : écrit, sinon déduit de la dose (* = déduit)');

  // Fiches, puis lignes collées
  await s.setInputFiles('#files', fiches); await s.waitForTimeout(500);
  await s.fill('#excel-txt', EXCEL); await s.click('#btn-excel'); await s.waitForTimeout(300);
  const etat = await s.evaluate(() => ({ n: ETAT.excel.length, al: ETAT.excelAlertes, dbl: baseLignes().doublons, total: baseLignes().lignes.length,
    v: ETAT.excel.map(r => r.date_debut + '|' + r.date_fin + '|' + r._x.traite + '|' + r.pediatrique + r.protontherapie + r.reirradiation) }));
  egal(etat.n, 10, '10 lignes Excel lues (intitulés et ligne vide ignorés)');
  egal(etat.dbl, 1, 'T100, présent en fiche et dans l’Excel, compté une fois');
  egal(etat.total, 11, '11 consultations au total (2 fiches + 9 lignes Excel)');
  egal(etat.v.slice(0, 4), ['2026-01-12|2026-01-16|1|000', '2026-01-05|2026-01-05|1|000', '2025-02-17|2025-04-02|1|110', '||0|000'], 'dates, « Ttt fait » et indicateurs (2 = non)');
  egal(etat.v[7], '2025-02-07||1|001', 'rerth = 1 : réirradiation');
  ok(etat.al.some(a => /ligne 8 .*fin \(P\) illisible « 26\/032025 »/.test(a)), 'date « 26/032025 » signalée');
  ok(etat.al.some(a => /ligne 6 .*60 Gy en 2 fractions/.test(a)), 'dose par fraction improbable signalée');
  ok(etat.al.some(a => /ligne 7 \(.*\) : même traitement que la ligne 6/.test(a)), 'même traitement collé deux fois signalé');
  egal(etat.al.length, 4, 'pas d’autre alerte (la dose improbable l’est sur les 2 lignes)');
  // Recoller les mêmes lignes n'ajoute rien
  await s.fill('#excel-txt', EXCEL); await s.click('#btn-excel'); await s.waitForTimeout(300);
  egal(await s.evaluate(() => ETAT.excel.length), 10, 'mêmes lignes recollées : rien d’ajouté');
  // Valeurs trouvées : variantes à harmoniser
  const vx = await s.evaluate(() => { const c = valeursExcel(ETAT.excel); return { E: c[0].groupes, nE: c[0].valeurs.length, I: c[4].valeurs, L: c[7].valeurs, Hg: c[3].groupes.length }; });
  egal(vx.E, [[['poumon', 1], ['Poumon', 1]]], 'colonne E : « poumon » et « Poumon » signalés comme variantes');
  egal(vx.nE, 8, 'colonne E : 8 libellés différents');
  egal(vx.I, [['1', 9], ['2', 1]], 'colonne I : valeurs comptées');
  egal(vx.L, [['', 6], ['2', 3], ['1', 1]], 'colonne L : vides comptés');
  const pr = await s.evaluate(() => [['medullo', 'Médulloblastome'], ['méningiome', 'meningiomme'], ['ependymome', 'épendymome '], ['GBM', 'DIPG'], ['sein', 'SV'], ['os', 'os '], ['prostate', 'poumon'], ['ORL', 'orl'], ['crane', 'cranioph']].map(p => variantes(p[0], p[1])));
  egal(pr, [true, true, true, false, false, true, false, true, false], 'variantes : abréviation, faute de frappe, accent, espace, majuscules ; pas de faux rapprochement (crane ≠ cranioph)');
  ok(/1 groupe\(s\) de variantes/.test(await s.textContent('#excel-valeurs summary')), 'résumé « Valeurs trouvées » affiché');

  const bilan = await s.evaluate(() => thBilan(selection()).map(b => ({ t: b.titre, rows: b.rows })));
  const an = bilan[0].rows;
  egal(an, [
    ['2025', 7, 6, 1, 0, 4, 2, 0, 3, 1],
    ['2026', 4, 4, 0, 2, 1, 1, 0, 1, 0],
    ['Total', 11, 10, 1, 2, 5, 3, 0, 4, 1]
  ], 'activité par année (année du début, ou de la consultation si non traité)');
  egal(bilan[3].rows.map(r => r[0] + ':' + r[1]), ['GBM:2', 'medullo:2', 'poumon:2', 'sein:2', 'cranioph:1', 'prostate:1', 'SV:1'], 'pathologies regroupées (NSCLC → poumon, Médulloblastome → medullo, Poumon = poumon)');
  // Sélection d'une année
  await s.fill('#f-du', '2025-01-01'); await s.fill('#f-au', '2025-12-31'); await s.dispatchEvent('#f-au', 'change'); await s.waitForTimeout(300);
  egal(await s.evaluate(() => selection().length), 7, 'sélection 2025 : 7 consultations (le non traité compté sur sa date de consultation)');
  const txt = await s.textContent('#analyses');
  ok(/0 — Bilan d’activité/.test(txt) && /Activité par année/.test(txt), 'bilan affiché');
  await s.screenshot({ path: C.OUT + '/stats_excel.png', fullPage: true });
  // Export CSV : même colonnes qu'avant, lignes Excel comprises
  const [dl] = await Promise.all([s.waitForEvent('download'), s.click('#btn-dl')]);
  const csv = fs.readFileSync(await dl.path(), 'utf8').split('\r\n');
  egal(csv.length - 2, 7, 'CSV de la sélection : 7 lignes');
  ok(!/FICTIF/.test(csv.join('\n')), 'CSV pseudonymisé : aucun nom');
  // Retirer les lignes Excel
  await s.click('#btn-excel-clear'); await s.waitForTimeout(200);
  egal(await s.evaluate(() => baseLignes().lignes.length), 2, 'lignes Excel retirées : restent les 2 fiches');
  egal(errs, [], 'aucune erreur JavaScript');
  console.log('\n' + nOk + ' OK, ' + nKo + ' échec(s). Capture : ' + C.OUT + '/stats_excel.png');
  await b.close(); srv.close();
  process.exitCode = nKo ? 1 : 0;
})();
