// Tests des calculs du Formulaire (début de l'étape 6 : cas de référence).
// Lancer depuis la racine du dépôt :  NODE_PATH=<…>/node_modules node outils/tests_calculs/calculs.js
// Le navigateur est réglé à l'HEURE DE PARIS, comme le poste de l'hôpital : le bac à sable est à l'heure
// universelle et ne voit pas les erreurs de date liées au changement d'heure (défaut corrigé en v89).
let chromium;
try { ({ chromium } = require('playwright-core')); } catch (e) { ({ chromium } = require('playwright')); }
const fs = require('fs'), path = require('path');
const DEPOT = path.resolve(__dirname, '..', '..');
const exe = [process.env.CHROME_PATH, '/opt/pw-browsers/chromium-1194/chrome-linux/chrome'].filter(Boolean).find(c => fs.existsSync(c));
let echecs = 0;
const ok = (c, m) => { if (!c) echecs++; console.log((c ? '✅ ' : '❌ ') + m); };
const proche = (a, b) => a != null && Math.abs(a - b) < 0.005;

(async () => {
  const b = await chromium.launch({ executablePath: exe });
  const ctx = await b.newContext({ timezoneId: 'Europe/Paris', locale: 'fr-FR', acceptDownloads: true });
  const p = await ctx.newPage(), errs = [];
  p.on('pageerror', e => errs.push(e.message));
  let reponse = ''; const dialogues = [];
  p.on('dialog', d => { dialogues.push(d.type() + ': ' + d.message()); d.accept(reponse); });
  await p.goto('file://' + path.join(DEPOT, '0__FORMULAIRE.html')); await p.waitForTimeout(800);

  // 1. Dates de suivi : fin de traitement + n mois, sur le calendrier
  const SUIVI = [
    ['2026-02-10', '3', '2026-05-10'],   // hiver → été : rendait le 09/05 avant la v89
    ['2026-01-15', '6', '2026-07-15'],
    ['2026-03-20', '1', '2026-04-20'],
    ['2026-12-01', '4', '2027-04-01'],
    ['2026-07-15', '6', '2027-01-15'],   // été → hiver
    ['2026-06-10', '3', '2026-09-10'],
    ['2026-08-31', '6', '2027-02-28'],   // mois plus court : dernier jour du mois
    ['2027-08-31', '6', '2028-02-29'],   // année bissextile
    ['2026-01-31', '1', '2026-02-28'],
    ['2026-11-30', '6', '2027-05-30'],
    ['2026-09-30', '5', '2027-02-28'],
    ['2026-10-25', '5', '2027-03-25']
  ];
  for (const [fin, mois, attendu] of SUIVI) {
    const r = await p.evaluate(([fin, mois]) => {
      document.getElementById('date-fin').value = fin;
      document.getElementById('s1-delai').value = mois;
      document.getElementById('s6m').value = '';
      calcSuivi();
      return document.getElementById('s6m').value;
    }, [fin, mois]);
    ok(r === attendu, 'suivi : fin ' + fin + ' + ' + mois + ' mois → ' + r + (r === attendu ? '' : ' (attendu ' + attendu + ')'));
  }

  // 2. EQD2 : valeurs de référence (D × (d + α/β) / (2 + α/β))
  const EQD2 = [[45, 25, 2, 42.75], [50, 25, 3, 50], [30, 10, 3, 36], [30, 10, 10, 32.5], [8, 1, 10, 12], [20, 5, 2, 30], [54, 3, 10, 126], [36, 20, 2, 34.2]];
  for (const [D, n, ab, attendu] of EQD2) {
    const r = await p.evaluate(([D, n, ab]) => eqd2(D, n, ab), [D, n, ab]);
    ok(proche(r, attendu), 'EQD2 ' + D + ' Gy / ' + n + ' fr, α/β ' + ab + ' → ' + r + (proche(r, attendu) ? '' : ' (attendu ' + attendu + ')'));
  }
  // … et son inverse : dose physique qui donne un EQD2 donné
  for (const [D, n, ab, e] of EQD2) {
    const r = await p.evaluate(([e, n, ab]) => physFromEQD2(e, n, ab), [e, n, ab]);
    ok(proche(r, D), 'dose physique pour ' + e + ' Gy EQD2 en ' + n + ' fr, α/β ' + ab + ' → ' + (r == null ? r : r.toFixed(3)));
  }
  ok(await p.evaluate(() => eqd2('', 5, 3) === null && eqd2(20, 0, 3) === null && eqd2(20, 5, '') === null), 'EQD2 : donnée manquante → pas de valeur');

  // 3. Ré-irradiation : cumul, et EQD2 forcé saisi avec une virgule
  const prep = () => p.evaluate(() => {
    document.getElementById('flag-rerth').checked = true; toggleReirr();
    document.getElementById('nb-seances').value = '5'; document.getElementById('reirr-ant-fx').value = '25';
    setReirr([{ nom: 'Moelle', ab: '2', dAnt: '45', eqdAntOvr: '', plafond: '55', dNew: '10', eqdNewOvr: '', dNewVal: '', mime: '' }]);
    renderReirrTable();
  });
  const calc = () => p.evaluate(() => Object.assign({ stocke: getReirr()[0].eqdAntOvr }, reirrCompute(getReirr()[0])));
  await prep();
  let k = await calc();
  ok(proche(k.eqdAnt, 42.75) && proche(k.eqdNew, 10) && proche(k.cumul, 52.75) && !k.over && proche(k.budget, 12.25), 'ré-irradiation : 45 Gy/25 fr + 10 Gy/5 fr (α/β 2) → cumul ' + k.cumul + ', reste ' + k.budget);
  reponse = '45,5'; await p.evaluate(() => forcerEQD2(0, 'eqdAntOvr')); k = await calc();
  ok(proche(k.eqdAnt, 45.5) && proche(k.cumul, 55.5) && k.over && k.ovrAnt, 'EQD2 forcé « 45,5 » → ' + k.eqdAnt + ' (cumul ' + k.cumul + ', plafond 55 dépassé : ' + k.over + ') — était lu 45 avant la v89');
  ok(k.stocke === '45.5', 'EQD2 forcé enregistré sous la forme « ' + k.stocke + ' »');
  reponse = '45.5'; await p.evaluate(() => forcerEQD2(0, 'eqdAntOvr')); k = await calc();
  ok(proche(k.eqdAnt, 45.5), 'EQD2 forcé « 45.5 » → ' + k.eqdAnt);
  const nAvant = dialogues.length;
  reponse = 'abc'; await p.evaluate(() => forcerEQD2(0, 'eqdAntOvr')); k = await calc();
  ok(proche(k.eqdAnt, 45.5) && dialogues.slice(nAvant).some(d => /^alert: Valeur non reconnue/.test(d)), 'EQD2 forcé illisible (« abc ») : refusé avec un message, valeur précédente gardée');
  reponse = ''; await p.evaluate(() => forcerEQD2(0, 'eqdAntOvr')); k = await calc();
  ok(proche(k.eqdAnt, 42.75) && !k.ovrAnt, 'EQD2 forcé vidé → retour au calcul automatique (' + k.eqdAnt + ')');
  // Fiche plus ancienne où « 45,5 » est resté écrit avec une virgule
  await p.evaluate(() => { const a = getReirr(); a[0].eqdAntOvr = '45,5'; setReirr(a); renderReirrTable(); }); k = await calc();
  ok(proche(k.eqdAnt, 45.5) && k.over, 'valeur « 45,5 » déjà enregistrée dans une fiche : lue 45,5');

  // 4. Les statistiques lisent ce cumul comme le Formulaire
  await p.evaluate(() => { document.getElementById('nom').value = 'CALCUL Test'; document.getElementById('dossier').value = 'Z777'; });
  const [dl] = await Promise.all([p.waitForEvent('download'), p.evaluate(() => sauvegarderFiche())]);
  const fiche = fs.readFileSync(await dl.path(), 'utf8');
  const s = await ctx.newPage(); s.on('pageerror', e => errs.push('stats ' + e.message));
  await s.goto('file://' + path.join(DEPOT, 'extraire_stats.html')); await s.waitForTimeout(300);
  const re = await s.evaluate(t => extraire(t, 'x.html', 0)._x.reirr, fiche);
  ok(re.length === 1 && re[0].nom === 'Moelle' && re[0].over === true, 'statistiques : plafond dépassé vu aussi (' + JSON.stringify(re) + ')');

  // 4 bis. Taille et IMC (v91) : courrier initial, CR en cours, CR de fin de traitement
  const imc = await p.evaluate(() => {
    const set = (id, v) => { const el = document.getElementById(id); el.value = v; el.dispatchEvent(new Event('input', { bubbles: true })); };
    set('crc-ps', '1'); set('crc-poids', '72'); set('crc-taille', '172'); set('crc-eva', '2');
    const affiche = document.getElementById('crc-imc').value;
    genereCourrier(true);
    const courrier = document.getElementById('crc-courrier').value;
    set('ec-ps', '1'); set('ec-poids', '70'); renderCREnCours();
    const enCours = document.getElementById('ec-apercu').textContent, fin = buildCRbisLines().join('\n');
    set('crc-taille', '1.72');   // taille saisie en mètres : pas d'IMC plutôt qu'un IMC faux
    return { affiche, courrier, enCours, fin, enMetres: document.getElementById('crc-imc').value, ref: [imcTexte(72, 172), imcTexte('72,5', '172'), imcTexte(20, 110), imcTexte('', 172), imcTexte(72, '')] };
  });
  ok(imc.affiche === '24,3' && JSON.stringify(imc.ref) === JSON.stringify(['24,3', '24,5', '16,5', '', '']), 'IMC : 72 kg / 172 cm → ' + imc.affiche + ' ; autres cas ' + JSON.stringify(imc.ref));
  ok(/Examen clinique \(J0\) : PS 1, poids 72 kg, taille 172 cm, IMC 24,3 kg\/m², EVA 2\/10/.test(imc.courrier), 'courrier initial : taille et IMC sur la ligne PS, poids, EVA');
  ok(/État général : PS 1, poids 70 kg \(IMC 23,7 kg\/m²\)/.test(imc.enCours), 'CR en cours : IMC du jour (poids du jour, taille du courrier initial)');
  ok(/Poids 70 kg \(IMC 23,7 kg\/m²\)/.test(imc.fin), 'CR de fin de traitement : IMC du jour');
  ok(imc.enMetres === '', 'taille saisie en mètres (1.72) : pas d\'IMC affiché');
  await p.evaluate(() => { document.getElementById('crc-taille').value = '172'; majIMC(); });

  // 5. Dose par fraction
  const frac = await p.evaluate(() => { document.getElementById('dose-tot').value = '37.5'; document.getElementById('nb-seances').value = '15'; calcFrac(''); return document.getElementById('dose-frac').value; });
  ok(frac === '2.50 Gy', 'dose par fraction 37,5 Gy / 15 fr → ' + frac);

  console.log('\nERREURS JS :', errs);
  console.log(echecs || errs.length ? '\n❌ ' + echecs + ' échec(s)' : '\n✅ Tous les calculs sont conformes');
  await b.close();
  process.exit(echecs || errs.length ? 1 : 0);
})();
