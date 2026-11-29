// Courrier initial (Formulaire v93 ; v95 : pacemaker / défibrillateur et allergies en section 1) : comparaison ligne à ligne avec le courrier type de l'utilisateur (14/11/2026).
// Lancer depuis la racine du dépôt :  NODE_PATH=<…>/node_modules node outils/tests_courrier/courrier_initial.js
// Patients FICTIFS uniquement. Navigateur à l'heure de Paris.
let chromium;
try { ({ chromium } = require('playwright-core')); } catch (e) { ({ chromium } = require('playwright')); }
const fs = require('fs'), path = require('path');
const DEPOT = path.resolve(__dirname, '..', '..');
const exe = [process.env.CHROME_PATH, '/opt/pw-browsers/chromium-1194/chrome-linux/chrome'].filter(Boolean).find(c => fs.existsSync(c));
let echecs = 0;
const ok = (c, m) => { if (!c) echecs++; console.log((c ? '✅ ' : '❌ ') + m); };
// Compare deux listes de lignes et nomme la première différence
function memes(obtenu, attendu, titre) {
  const o = obtenu.split('\n');
  for (let i = 0; i < Math.max(o.length, attendu.length); i++) {
    if (o[i] !== attendu[i]) { ok(false, titre + ' — ligne ' + (i + 1) + ' :\n     obtenu  : ' + JSON.stringify(o[i]) + '\n     attendu : ' + JSON.stringify(attendu[i])); return; }
  }
  ok(true, titre + ' (' + attendu.length + ' lignes identiques)');
}

(async () => {
  const b = await chromium.launch({ executablePath: exe });
  const ctx = await b.newContext({ timezoneId: 'Europe/Paris', locale: 'fr-FR' });
  const p = await ctx.newPage(), errs = [];
  p.on('pageerror', e => errs.push(e.message));
  p.on('dialog', d => d.accept());
  await p.goto('file://' + path.join(DEPOT, '0__FORMULAIRE.html')); await p.waitForTimeout(800);

  // Remplit la fiche (valeurs, cases), puis génère le courrier
  const generer = (P, cases) => p.evaluate(({ P, cases }) => {
    // fiche remise à zéro (comme un nouveau patient) avant chaque cas
    document.querySelectorAll('input:not([type=checkbox]):not([type=radio]), textarea:not(#template-library)').forEach(el => { el.value = ''; });
    document.querySelectorAll('select').forEach(el => { el.selectedIndex = 0; });
    document.getElementById('onco-data').value = '[]';
    Object.keys(P).forEach(k => { const el = document.getElementById(k); el.value = P[k]; });
    Object.keys(cases || {}).forEach(k => { document.getElementById(k).checked = cases[k]; });
    calcFrac(''); calcFrac('-br'); calcSuivi();
    genereCourrier(true);
    return { courrier: document.getElementById('crc-courrier').value, radiosync: radioSyncLignes() };
  }, { P, cases });

  // 1. Patiente, fiche complète
  const A = await generer({
    nom: 'FICTIF Alice', dossier: 'Z901', sexe: 'F', 'date-consult': '2026-11-14', 'date-fin': '2027-01-29',
    indication: 'radiothérapie antalgique D6D7 sur une évolution osseuse\nd\'un carcinome bronchique.',
    'crc-ps': '1', 'crc-poids': '62.5', 'crc-taille': '165', 'crc-eva': '4',
    'crc-situation': 'Douleur dorsale depuis 2 mois', 'crc-exam-libre': 'Douleur à la palpation de D6.\nPas de déficit neurologique.',
    'crc-atcd': 'HTA', 'atcd-rth': 'Sein D, 50 Gy/25 fractions en 2009', 'mosaic-pm-detail': 'défibrillateur, centre de rythmologie prévenu',
    'allergie-detail': 'iode',
    'onco-data': JSON.stringify([{ dci: 'Pembrolizumab', nom: 'Keytruda' }]), 'onco-libre': 'depuis mars 2026',
    'ttt-en-cours': 'Amlodipine 5 mg\nParacétamol 1 g x 3/j', 'crc-histoire': 'Carcinome bronchique diagnostiqué en 2025.',
    'dose-tot': '30', 'nb-seances': '10', technique: 'VMAT', 'loc-hr': 'D6D7', 'fusion-modalite': 'IRM',
    'crc-justif': 'le contrôle antalgique', 'crc-effic': 'une amélioration de la douleur en 4 à 6 semaines', 'crc-tol': 'œsophagite, asthénie.',
    'crc-suite': 'Le scanner sera réalisé le 20/11.', 'crc-rdv': 'Bilan biologique le 25/11',
    'crc-suivi': 'une IRM du rachis à 3 mois',
    s6m: '2026-12-03', 's1-interlocuteur': 'correspondant', 'corresp-nom': 'Dr FICTIF', 's1-imagerie': 'sans',
    's2-delai': '3', 's2-interlocuteur': 'radiotherapie', 's2-imagerie': 'irm',
    's3-delai': '6', stlibre: 'Annulé'
  }, { 'flag-irm': true, 'mosaic-pm-check': false, 'flag-allergie': true });
  memes(A.courrier, [
    'Je vois ce jour la patiente en consultation pour radiothérapie antalgique D6D7 sur une évolution osseuse d\'un carcinome bronchique.', '',
    'Ce jour, la patiente se présente avec : OMS 1, poids 62,5 kg, taille 165 cm, IMC 23,0 kg/m², EVA 4/10.', '',
    'Elle présente en plainte symptomatique : Douleur dorsale depuis 2 mois', '',
    'À l\'examen clinique :', 'Douleur à la palpation de D6.', 'Pas de déficit neurologique.', '',
    'Je reprends avec elle ses antécédents et l\'histoire de la maladie.', '',
    'Antécédents : HTA', '',
    'Antécédents de radiothérapie : Sein D, 50 Gy/25 fractions en 2009', '',
    'Pacemaker / défibrillateur : présent (défibrillateur, centre de rythmologie prévenu)', '',
    'Allergies : iode', '',
    'Traitement oncologique en cours : pembrolizumab (Keytruda) ; depuis mars 2026', '',
    'Traitements en cours :', 'Amlodipine 5 mg', 'Paracétamol 1 g x 3/j', '',
    'Histoire de la maladie : Carcinome bronchique diagnostiqué en 2025.', '',
    'Je reprends ces éléments avec elle.',
    'À l\'aide du PPS remis en main propre ce jour, nous discutons d\'une indication de radiothérapie antalgique D6D7 sur une évolution osseuse d\'un carcinome bronchique à une dose de 30 Gy en 10 fractions (3 Gy/fraction) en VMAT',
    'avec comme objectif le contrôle antalgique',
    ', comme résultats attendus une amélioration de la douleur en 4 à 6 semaines',
    'et éléments de surveillance de la toxicité œsophagite, asthénie.',
    'Ceux-ci feront l\'objet d\'une analyse dosimétrique pour évaluer les éléments de surveillance spécifiques.', '',
    'Pour la suite de sa prise en charge, nous prévoyons un scanner et une IRM de fusion pour un traitement dans les prochaines semaines.',
    'Le scanner sera réalisé le 20/11.'
  ].concat(A.radiosync, ['',
    'Nous notons pour la suite les rendez-vous déjà prévus :',
    '- le 03/12/2026 : Dr FICTIF',
    'Bilan biologique le 25/11', '',
    'Par ailleurs, en termes de surveillance, nous discuterons d\'une IRM du rachis à 3 mois :',
    '- le 29/04/2027 (3 mois après la radiothérapie) : consultation de radiothérapie, avec IRM'
  ]), 'patiente, fiche complète : courrier conforme au courrier type');
  ok(A.radiosync.length === 2 && /^Traitement oncologique et radiothérapie \(RadioSync/.test(A.radiosync[0]), 'lignes RadioSync présentes après « Pour la suite… » (' + A.radiosync.join(' | ') + ')');
  ok(!/localisation/.test(A.courrier), 'la localisation n\'est plus écrite dans la phrase de dose');

  // 2. Patient, sexe non précisé, fiche presque vide : repères à compléter, rubriques vides absentes
  const B = await generer({ nom: 'FICTIF Bruno', dossier: 'Z902', sexe: '' }, { 'flag-irm': false, 'mosaic-pm-check': true, 'flag-allergie': false });
  memes(B.courrier, [
    'Je vois ce jour le patient en consultation pour [résumé d\'indication].', '',
    'Ce jour, le patient se présente avec : [OMS, poids].', '',
    'Je reprends avec lui ses antécédents et l\'histoire de la maladie.', '',
    'Pas de pacemaker / défibrillateur', '',
    'Pas d\'allergie connue', '',
    'Je reprends ces éléments avec lui.',
    'À l\'aide du PPS remis en main propre ce jour, nous discutons d\'une indication de [résumé d\'indication] à une dose de [dose et technique]',
    'avec comme objectif [objectif]',
    ', comme résultats attendus [résultats attendus]',
    'et éléments de surveillance de la toxicité [éléments de surveillance].',
    'Ceux-ci feront l\'objet d\'une analyse dosimétrique pour évaluer les éléments de surveillance spécifiques.', '',
    'Pour la suite de sa prise en charge, nous prévoyons un scanner pour un traitement dans les prochaines semaines.'
  ], 'sexe non précisé, fiche vide : « le patient », repères […], rubriques vides absentes');
  const toast = await p.evaluate(() => { document.getElementById('crc-courrier').value = 'x'; genereCourrier(false); return document.getElementById('toast') ? document.getElementById('toast').textContent : ''; });
  ok(/sexe non précisé/.test(toast), 'avertissement « sexe non précisé » à la génération (' + toast + ')');

  // 3. Homme, 1re ligne du suivi vide : toutes les lignes vont dans la surveillance ; TEP de fusion ; boost
  const C = await generer({ nom: 'FICTIF Cyril', dossier: 'Z903', sexe: 'M', 'date-fin': '2027-02-10',
    'dose-tot': '50', 'nb-seances': '25', 'dose-tot-br': '10', 'nb-seances-br': '5', 'dose-tot-ri': '', 'nb-seances-ri': '', technique: 'Stéréotaxie CyberKnife', 'fusion-modalite': 'TEP',
    'crc-suivi': 'Scanner TAP tous les 3 mois\nConsultation alternée avec l\'oncologue',
    'crc-justif': 'Selon les recommandations, contrôle local.', 'crc-tol': 'PRO : pas de sur-risque.\nRetard de cicatrisation.',
    's2-delai': '3', 's2-interlocuteur': 'radiotherapie', 's2-imagerie': 'scanner', 's3-delai': 'autre', 's3-delai-autre': '1 an', 's3-interlocuteur': 'autre', 's3-interlocuteur-autre': 'pneumologue', 's3-imagerie': 'autre', 's3-imagerie-autre': 'EFR', stlibre: 'Planifié'
  }, { 'flag-irm': true, 'mosaic-pm-check': true, 'flag-allergie': false });
  const c = C.courrier.split('\n');
  ok(c.some(l => /^À l'aide du PPS .* à une dose de 50 Gy en 25 fractions \(2 Gy\/fraction\) en stéréotaxie \(CyberKnife\) — boost : 10 Gy en 5 fractions \(2 Gy\/fraction\)$/.test(l)), 'dose : technique après la dose HR, puis boost');
  ok(c.includes('Pour la suite de sa prise en charge, nous prévoyons un scanner et une TEP de fusion pour un traitement dans les prochaines semaines.'), 'TEP de fusion cochée → « et une TEP de fusion »');
  ok(!c.some(l => /^Nous notons/.test(l)), '1re ligne du suivi vide et pas de RDV : pas de phrase « Nous notons… »');
  const j = c.indexOf('avec comme objectif :');
  ok(j > 0 && c[j + 1] === 'Selon les recommandations, contrôle local.' && c[j + 2] === ', comme résultats attendus [résultats attendus]'
     && c[j + 3] === 'et éléments de surveillance de la toxicité :' && c[j + 4] === 'PRO : pas de sur-risque.' && c[j + 5] === 'Retard de cicatrisation.',
     'texte de template (majuscule ou plusieurs lignes) : à la ligne après « : » ; point final ajouté une seule fois');
  const i = c.indexOf('Par ailleurs, en termes de surveillance, nous discuterons de :');
  ok(i > 0 && JSON.stringify(c.slice(i + 1)) === JSON.stringify(['Scanner TAP tous les 3 mois', 'Consultation alternée avec l\'oncologue',
    '- le 10/05/2027 (3 mois après la radiothérapie) : consultation de radiothérapie, avec scanner', '- 1 an après la radiothérapie : pneumologue, avec EFR']),
    'surveillance : suivi proposé sur plusieurs lignes, puis lignes 2 et 3 de l\'organisation du suivi');

  // 4. Pacemaker / défibrillateur et allergies dans la section 1 (v95)
  const pm = await p.evaluate(() => {
    const $ = id => document.getElementById(id), vu = el => getComputedStyle(el).display !== 'none';
    const r = {};
    // Fiche enregistrée avant la v95 avec « Pas de PM » décoché : la case de la section 1 s'affiche cochée
    $('mosaic-pm-check').checked = false; $('mosaic-pm-detail').value = 'pacemaker Medtronic'; $('pm-present').checked = false;
    initFormulaire();
    r.ouverture = [$('pm-present').checked, vu($('mosaic-pm-detail')), $('mosaic-pm-detail').value];
    genereMosaic(); r.mosaicPresent = $('mosaic-output').value;
    genereCourrier(true); r.courrierPresent = $('crc-courrier').value;
    // On décoche : plus de pacemaker, précisions effacées
    $('pm-present').click();
    r.decoche = [$('pm-present').checked, $('mosaic-pm-check').checked, $('mosaic-pm-detail').value, vu($('mosaic-pm-detail'))];
    r.mosaicAbsent = $('mosaic-output').value;
    genereCourrier(true); r.courrierAbsent = $('crc-courrier').value;
    // On coche : la ligne de précisions apparaît
    $('pm-present').click(); r.recoche = [$('mosaic-pm-check').checked, vu($('mosaic-pm-detail'))];
    // Allergies : case cochée sans précision → repère ; décochée → texte effacé
    $('flag-allergie').click(); r.allergieVisible = vu($('allergie-detail'));
    genereCourrier(true); r.courrierAllergieVide = $('crc-courrier').value;
    $('allergie-detail').value = 'latex'; $('flag-allergie').click(); r.allergieDecoche = [$('allergie-detail').value, vu($('allergie-detail'))];
    r.ongletMosaicSansCase = !document.querySelector('#page-mosaic input[type=checkbox]#mosaic-pm-check');
    return r;
  });
  ok(JSON.stringify(pm.ouverture) === JSON.stringify([true, true, 'pacemaker Medtronic']), 'fiche d\'avant la v95 avec un pacemaker : case cochée dans la section 1, précisions affichées');
  ok(/^pacemaker \/ défibrillateur : présent \(pacemaker Medtronic\)$/m.test(pm.mosaicPresent), 'mot Mosaic : « pacemaker / défibrillateur : présent (…) »');
  ok(/^Pacemaker \/ défibrillateur : présent \(pacemaker Medtronic\)$/m.test(pm.courrierPresent), 'courrier initial : « Pacemaker / défibrillateur : présent (…) »');
  ok(JSON.stringify(pm.decoche) === JSON.stringify([false, true, '', false]), 'case décochée : « Pas de PM » enregistré, précisions effacées et masquées');
  ok(/^pas de pacemaker \/ défibrillateur$/m.test(pm.mosaicAbsent) && !/\bPM\b/.test(pm.mosaicAbsent), 'mot Mosaic : « pas de pacemaker / défibrillateur » (mis à jour aussitôt)');
  ok(/^Pas de pacemaker \/ défibrillateur$/m.test(pm.courrierAbsent), 'courrier initial : « Pas de pacemaker / défibrillateur »');
  ok(JSON.stringify(pm.recoche) === JSON.stringify([false, true]), 'case recochée : ligne de précisions visible');
  ok(pm.allergieVisible && /^Allergies : \[type d'allergie\]$/m.test(pm.courrierAllergieVide), 'allergie cochée sans précision : ligne visible, repère « [type d\'allergie] » dans le courrier');
  ok(JSON.stringify(pm.allergieDecoche) === JSON.stringify(['', false]), 'allergie décochée : type effacé et masqué');
  const ordre = pm.courrierAbsent.split('\n').filter(l => /^(Antécédents de radiothérapie|Pas de pacemaker|Pas d'allergie|Allergies|Traitement oncologique)/.test(l));
  ok(/^Pas de pacemaker/.test(ordre[0]) && /^(Pas d'allergie|Allergies)/.test(ordre[1]), 'ordre : pacemaker puis allergies (' + ordre.join(' | ') + ')');

  console.log('\nERREURS JS :', errs);
  await b.close();
  if (echecs || errs.length) process.exitCode = 1;
})();
