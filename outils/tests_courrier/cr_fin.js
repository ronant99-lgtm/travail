// CR de fin de traitement (Formulaire v94) : comparaison avec le modèle de l'utilisateur (14/11/2026).
// Lancer depuis la racine du dépôt :  NODE_PATH=<…>/node_modules node outils/tests_courrier/cr_fin.js
// Patients FICTIFS uniquement. Navigateur à l'heure de Paris.
let chromium;
try { ({ chromium } = require('playwright-core')); } catch (e) { ({ chromium } = require('playwright')); }
const fs = require('fs'), path = require('path');
const DEPOT = path.resolve(__dirname, '..', '..');
const exe = [process.env.CHROME_PATH, '/opt/pw-browsers/chromium-1194/chrome-linux/chrome'].filter(Boolean).find(c => fs.existsSync(c));
let echecs = 0;
const ok = (c, m) => { if (!c) echecs++; console.log((c ? '✅ ' : '❌ ') + m); };
function memes(obtenu, attendu, titre) {
  for (let i = 0; i < Math.max(obtenu.length, attendu.length); i++) {
    if (obtenu[i] !== attendu[i]) { ok(false, titre + ' — ligne ' + (i + 1) + ' :\n     obtenu  : ' + JSON.stringify(obtenu[i]) + '\n     attendu : ' + JSON.stringify(attendu[i])); return; }
  }
  ok(true, titre + ' (' + attendu.length + ' lignes identiques)');
}

(async () => {
  const b = await chromium.launch({ executablePath: exe });
  const ctx = await b.newContext({ timezoneId: 'Europe/Paris', locale: 'fr-FR', viewport: { width: 1280, height: 1000 } });
  const p = await ctx.newPage(), errs = [];
  p.on('pageerror', e => errs.push(e.message));
  p.on('dialog', d => d.accept());
  await p.goto('file://' + path.join(DEPOT, '0__FORMULAIRE.html')); await p.waitForTimeout(800);

  // Fiche remise à zéro, champs et cases remplis, puis CR de fin de traitement
  const cr = (P, cases) => p.evaluate(({ P, cases }) => {
    document.querySelectorAll('input:not([type=checkbox]):not([type=radio]), textarea:not(#template-library)').forEach(el => { el.value = ''; });
    document.querySelectorAll('select').forEach(el => { el.selectedIndex = 0; });
    document.querySelectorAll('input[type=checkbox]').forEach(el => { el.checked = false; });
    ['onco-data', 'lesions-data', 'tox-history', 'ctcae-fin-data', 'oar-data', 'ec-loc-cumul', 'crf-chapitres'].forEach(id => { document.getElementById(id).value = '[]'; });
    Object.keys(cases || {}).forEach(k => { document.getElementById(k).checked = cases[k]; });
    Object.keys(P).forEach(k => { const el = document.getElementById(k); el.value = typeof P[k] === 'string' ? P[k] : JSON.stringify(P[k]); });
    calcFrac(''); calcSuivi(); autoNiveauxDoses();
    return { lignes: buildCRbisLines(), suite: buildSuiviBis().split('\n') };
  }, { P, cases });

  // 1. Une localisation : modèle complet
  const A = await cr({
    indication: 'radiothérapie stéréotaxique d\'une métastase pariétale droite\nd\'un adénocarcinome pulmonaire',
    'loc-hr': 'Pariétal D', 'ref-modalite': 'IRM', 'date-scan': '2026-10-18', 'scan-serie-image': 'Se4 Im125', 'fusion-modalite': 'IRM', 'date-irm': '2026-10-18',
    'date-debut': '2026-10-26', 'date-fin': '2026-11-06', technique: 'VMAT', 'dose-tot': '30', 'nb-seances': '10',
    toxicites: 'Radiodermite G1 en fin de traitement', 'tox-history': [{ dose: '20', toxicite: 'asthénie G1' }], 'ctcae-fin-data': [{ item: 'Alopécie', grade: 1 }],
    'onco-data': [{ dci: 'Osimertinib', nom: 'Tagrisso' }],
    'ec-ps': '1', 'ec-poids': '70', 'crc-taille': '172', 'ec-eva': '2', 'ec-toxicite': 'Alopécie G1', 'ec-notes-libres': 'Patiente rassurée', 'ec-traitement': 'Dexaméthasone 2 mg', 'ec-dose-cumul': '27',
    'crf-chapitres': [{ interr: 'oui', detail: '5 jours, panne machine' }],
    's1-delai': '3', 'corresp-nom': 'Dr FICTIF'
  }, { 'flag-scan': true, 'flag-irm': true });
  memes(A.lignes, [
    'Compte rendu de fin de traitement de radiothérapie',
    'radiothérapie stéréotaxique d\'une métastase pariétale droite d\'un adénocarcinome pulmonaire', '',
    'Localisation traitée : Pariétal D IRM 18/10/2026 Se4 Im125',
    'IRM de fusion le 18/10/2026',
    'Date de début de radiothérapie : 26/10/2026',
    'Date de fin de radiothérapie : 06/11/2026',
    'Interruption de traitement (>3 jours) : oui (5 jours, panne machine)', '',
    'Technique : VMAT', 'Photons 6 MV', '',
    'Dose délivrée :', 'CTV HR 30 Gy/10 fractions au niveau de Pariétal D',
    '1 fraction quotidienne, 5 fractions par semaine', '',
    'Les données des histogrammes-doses-volumes relatant des doses reçues aux organes critiques sont disponibles sur simple demande au secrétariat de radiothérapie.', '',
    'Dose reçue le jour de la consultation : 27 Gy / 30 Gy', '',
    'Traitement concomitant : osimertinib (Tagrisso)', '',
    'Tolérance de la radiothérapie : ', 'Radiodermite G1 en fin de traitement', 'À 20 Gy : asthénie G1', 'CTCAE v6 : Alopécie G1', '',
    'À la dernière consultation :', 'OMS 1, poids 70 kg (IMC 23,7 kg/m²), EVA 2/10', 'Toxicité : Alopécie G1', 'Remarques : Patiente rassurée', '',
    'Traitements en cours : Dexaméthasone 2 mg', '',
    'Suite de la prise en charge :'
  ].concat(A.suite), 'une localisation : CR conforme au modèle');
  ok(/^Dans 3 mois/.test(A.suite[0]), 'suite de la prise en charge reprise de la section 6 (' + A.suite[0] + ')');

  // 2. Multi-lésions, stéréotaxie, 1 jour/2 : un chapitre par lésion, dose reçue dans chaque chapitre
  const B = await cr({
    indication: 'stéréotaxie de deux métastases cérébrales', technique: 'Stéréotaxie CyberKnife', 'date-debut': '2026-10-20', 'date-fin': '2026-10-24',
    'ref-modalite': 'TDM', 'date-scan': '2026-10-10', 'scan-serie-image': 'Se2 Im40',
    'lesions-data': [{ nom: 'Frontal D', si: 'Se4 Im80', dose: '27', fx: '3', principale: true }, { nom: 'Cervelet G', si: '', dose: '20', fx: '1', principale: false }],
    'ec-loc-cumul': ['27', ''], 'crf-chapitres': [{}, { debut: '2026-10-22', fin: '2026-10-22' }]
  }, { 'flag-lesions': true, 'flag-scan': true, 'flag-1j2': true });
  const bl = B.lignes;
  memes(bl.slice(3, 17), [
    'Localisation traitée : Frontal D TDM 10/10/2026 Se4 Im80',
    'Date de début de radiothérapie : 20/10/2026', 'Date de fin de radiothérapie : 24/10/2026',
    'Interruption de traitement (>3 jours) : non', 'Dose reçue le jour de la consultation : 27 Gy / 27 Gy', '',
    'Localisation traitée : Cervelet G TDM 10/10/2026 Se2 Im40',
    'Date de début de radiothérapie : 22/10/2026', 'Date de fin de radiothérapie : 22/10/2026',
    'Interruption de traitement (>3 jours) : non', 'Dose reçue le jour de la consultation : […] Gy / 20 Gy', '',
    'Technique : Stéréotaxie CyberKnife', 'Photons 6 MV'
  ], 'multi-lésions : un chapitre par lésion (série · image de la lésion, sinon de l\'imagerie ; dates propres ; dose reçue)');
  ok(bl.includes('Isodose 80%') && bl.includes('1 fraction 1 jour/2'), 'stéréotaxie : « Isodose 80% », case « 1 jour/2 » cochée → « 1 fraction 1 jour/2 »');
  ok(!bl.some((l, i) => i > 17 && /^Dose reçue/.test(l)), 'multi-lésions : pas de ligne générale « Dose reçue » après les histogrammes');
  ok(!bl.some(l => /Au total/.test(l)) && bl.includes('Traitement concomitant : '), '« Au total » retiré ; « Traitement concomitant » gardé (vide sans traitement oncologique)');
  ok(bl.includes('[OMS, poids, EVA]'), 'dernière consultation non renseignée : repère [OMS, poids, EVA]');

  // 3. Protonthérapie, stéréotaxie sans « 1 jour/2 » → quotidien ; fraction unique
  const C = await cr({ technique: 'Protonthérapie', 'dose-tot': '54', 'nb-seances': '30' });
  ok(C.lignes.includes('Protons') && !C.lignes.includes('Photons 6 MV'), 'protonthérapie → « Protons »');
  const D = await cr({ technique: 'Stéréotaxie VersaHD', 'dose-tot': '45', 'nb-seances': '3' });
  ok(D.lignes.includes('1 fraction quotidienne, 5 fractions par semaine'), 'stéréotaxie sans « 1 jour/2 » → traitement quotidien');
  const E = await cr({ technique: 'VMAT', 'dose-tot': '8', 'nb-seances': '1' });
  ok(E.lignes.includes('Fraction unique'), 'une seule séance → « Fraction unique »');

  // 4. Onglet : tableau des localisations, saisie, enregistrement dans la fiche
  await cr({ indication: 'x', 'date-debut': '2026-10-20', 'date-fin': '2026-10-24', technique: 'Stéréotaxie CyberKnife',
    'lesions-data': [{ nom: 'Frontal D', si: '', dose: '27', fx: '3' }, { nom: 'Cervelet G', si: '', dose: '20', fx: '1' }] }, { 'flag-lesions': true, 'flag-1j2': true });
  await p.evaluate(() => showPage('apercubis', document.querySelectorAll('.tab')[6]));
  ok(await p.locator('#crf-rows tbody tr').count() === 2, 'onglet : une ligne par lésion');
  await p.locator('#crf-rows tbody tr').nth(1).locator('select').selectOption('oui');
  await p.locator('#crf-rows tbody tr').nth(1).locator('input[type=text]').fill('4 jours, mucite');
  const apres = await p.evaluate(() => ({ data: JSON.parse(document.getElementById('crf-chapitres').value), apercu: document.getElementById('apercubis-content').textContent,
    fiche: serialiserDonnees(null) }));
  ok(apres.data[1].interr === 'oui' && apres.data[1].detail === '4 jours, mucite' && /Interruption de traitement \(>3 jours\) : oui \(4 jours, mucite\)/.test(apres.apercu), 'onglet : interruption saisie → enregistrée et reprise dans l\'aperçu');
  ok(/id="crf-chapitres"[^>]*4 jours, mucite/.test(apres.fiche) && /id="flag-1j2"[^>]*checked/.test(apres.fiche), 'fiche : chapitres et case « 1 jour/2 » enregistrés');
  await p.screenshot({ path: path.join(require('os').tmpdir(), 'cr_fin.png'), fullPage: false });

  console.log('\nERREURS JS :', errs);
  await b.close();
  if (echecs || errs.length) process.exitCode = 1;
})();
