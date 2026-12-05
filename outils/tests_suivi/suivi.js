// Fiche patient v10 (suivi) : ouverture depuis RT.html, préparation, consultation, courrier (courrier type du 13/11/2026),
// enregistrement direct dans M:\patients\fiches patients, anciennes fiches patients (v7).
// Lancer depuis la racine du dépôt :  NODE_PATH=<…>/node_modules node outils/tests_suivi/suivi.js
// Patients FICTIFS uniquement. Navigateur à l'heure de Paris.
const C = require('../tests_etape_C/commun.js'), fs = require('fs');
const PORT = 8792, base = 'http://127.0.0.1:' + PORT + '/patients/';
let echecs = 0;
const ok = (c, m) => { if (!c) echecs++; console.log((c ? '✅ ' : '❌ ') + m); };
const versHttp = u => u.replace('file:///M:/patients/', base);
const A = 'fin de ttt faite/Fiche_S100_SUIVI_Paul.html', B = 'en cours/Fiche_S100_SUIVI_Paul_2.html', X = 'fin de ttt faite/Fiche_S200_AUTRE_Anne.html';
const SUIVI = 'fiches patients/Suivi_S100_SUIVI_Paul.html';
const pret = p => p.waitForFunction(() => document.getElementById('m-voile').style.display === 'none' && (window.D || document.getElementById('page-liste').classList.contains('active')), null, { timeout: 10000 });
const ecrit = p => p.evaluate(() => enregistrer().then(() => M.chaine));

(async () => {
  const srv = C.serveur(PORT), { b } = await C.navigateur(), errs = [];
  const ctx = await b.newContext({ acceptDownloads: true, timezoneId: 'Europe/Paris', locale: 'fr-FR', viewport: { width: 1280, height: 900 } });
  const g = await ctx.newPage(); C.suivre(g, errs, 'gen');
  await g.goto(base + '0__FORMULAIRE.html'); await C.preparerM(g); await g.reload();
  const v2 = P => g.evaluate(P => { Object.keys(P).forEach(k => { const el = document.getElementById(k); if (el) el.value = P[k]; }); autoNiveauxDoses(); return ficheV2(serialiserDonnees(null)); }, P);

  // ── Fiches de traitement fictives ──
  // A : méningiome traité en 2025, classé ; courrier, fin de traitement, suivi prévu, OAR, CTCAE
  await g.evaluate(() => {
    document.getElementById('oar-data').value = JSON.stringify([{ name: 'Chiasma', metric: 'Dmax', constraint: '54', value: '52.3' }, { name: 'Tronc cérébral', metric: 'Dmax', constraint: '54', value: '' }]);
    document.getElementById('ctcae-fin-data').value = JSON.stringify([{ item: 'Alopécie', grade: 1 }]);
    document.getElementById('tox-history').value = JSON.stringify([{ dose: '30', toxicite: 'Céphalées G1' }]);
  });
  await C.ecrireM(g, A, await v2({ nom: 'SUIVI Paul', dossier: 'S100', ddn: '1960-03-12', sexe: 'M', 'date-consult': '2025-01-10', 'date-debut': '2025-02-03', 'date-fin': '2025-03-14',
    'loc-hr': 'sinus caverneux gauche', 'dose-tot': '54', 'nb-seances': '30', indication: 'radiothérapie d\'un méningiome de grade 1 du sinus caverneux gauche.', 'crc-atcd': 'HTA\nDiabète de type 2',
    'crc-histoire': 'Découverte sur diplopie en 2024', 'ttt-en-cours': 'Amlodipine 5 mg', 'ec-ps': '1', 'ec-poids': '72.5', 'ec-eva': '0', 'ec-traitement': 'Amlodipine 5 mg ; dexaméthasone 2 mg en décroissance',
    toxicites: 'Asthénie G1', 's6m': '2025-06-14', 'corresp-nom': 'Dr NEURO', 'oar-region': 'encephale', 'crc-poids': '73', 'crc-taille': '174' }));
  await g.reload();
  // B : nouveau traitement en 2026, deux lésions, encore « en cours »
  await g.evaluate(() => { document.getElementById('flag-lesions').checked = true;
    document.getElementById('lesions-data').value = JSON.stringify([{ nom: 'Lésion frontale D', si: '', dose: '27', fx: '3', principale: true }, { nom: 'Lésion pariétale G', si: '', dose: '20', fx: '1', principale: false }]); });
  await C.ecrireM(g, B, await v2({ nom: 'SUIVI Paul', dossier: 'S100', ddn: '1960-03-12', sexe: 'M', 'date-consult': '2026-09-01', 'date-debut': '2026-09-20', 'date-fin': '2026-09-24', 'dose-tot': '27', 'nb-seances': '3',
    indication: 'radiothérapie stéréotaxique de deux métastases cérébrales', 'crc-histoire': 'Apparition de deux lésions cérébrales en août 2026', 'onco-libre': 'Hormonothérapie par létrozole', 'atcd-rth': 'Sein D, 50 Gy/25 fractions en 2009', 'ec-traitement': 'Dexaméthasone 4 mg', 'crc-taille': '175' }));
  await g.reload();
  await C.ecrireM(g, X, await v2({ nom: 'AUTRE Anne', dossier: 'S200', ddn: '1971-01-01', 'date-debut': '2024-05-06', 'date-fin': '2024-05-10', 'loc-hr': 'Rachis L2', 'dose-tot': '20', 'nb-seances': '5' }));
  const avantA = await C.lireM(g, A), avantB = await C.lireM(g, B);

  // ── 1. RT.html : « 🩺 Suivi de ce patient » ──
  const rt = await ctx.newPage(); C.suivre(rt, errs, 'RT');
  await rt.goto(base + 'RT.html'); await rt.waitForTimeout(2000);
  await rt.click('text=🔎 Patient déjà traité'); await rt.waitForFunction(() => !document.querySelector('.rt-rech-q').disabled, null, { timeout: 15000 });
  await rt.fill('.rt-rech-q', 'suivi paul');
  const urls = await rt.evaluate(() => { const u = []; window.open = x => { u.push(x); return null; }; document.querySelector('.rt-rech-pat .btn-secondary').click(); ouvrirSuivis(); return u; });
  ok(urls.length === 2 && /FICHE_PATIENT\.html\?fiches=en%20cours%2FFiche_S100_SUIVI_Paul_2\.html&fiches=fin%20de%20ttt%20faite%2FFiche_S100_SUIVI_Paul\.html$/.test(urls[0]) && /\/FICHE_PATIENT\.html$/.test(urls[1]),
    'RT.html « 🩺 Suivi de ce patient » → ' + urls[0].replace(/^.*\//, '') + ' ; « 🩺 Suivis » → ' + urls[1].replace(/^.*\//, ''));
  await rt.close();

  // ── 2. Préparation de la consultation ──
  const p = await ctx.newPage(); C.suivre(p, errs, 'FP');
  await p.goto(versHttp(urls[0]) + '&fiches=' + encodeURIComponent(X)); await pret(p); await p.waitForTimeout(300);
  ok((p._dialogs || []).some(d => /1 fiche\(s\) écartée\(s\)/.test(d) && /AUTRE Anne/.test(d)), 'fiche d\'un autre patient écartée, avec un message');
  ok(await p.textContent('#header-name') === 'SUIVI Paul' && /S100/.test(await p.textContent('#header-dossier')) && await p.inputValue('#id-ddn') === '1960-03-12', 'identité reprise des fiches : ' + await p.textContent('#header-name') + await p.textContent('#header-dossier'));
  ok(await p.inputValue('#ctx-atcd') === 'HTA\nDiabète de type 2' && /repris du courrier initial du 10\/01\/2025/.test(await p.textContent('#ctx-atcd-source')), 'antécédents repris du courrier initial');
  ok(await p.inputValue('#ctx-atcdRth') === 'Sein D, 50 Gy/25 fractions en 2009\nsinus caverneux gauche, 54 Gy en 30 fractions, du 03/02/2025 au 14/03/2025' && /repris des fiches/.test(await p.textContent('#ctx-atcdRth-source')),
    'antécédents de radiothérapie : ligne notée dans la fiche + traitement précédent (' + (await p.inputValue('#ctx-atcdRth')).replace(/\n/g, ' | ') + ')');
  ok(await p.inputValue('#ctx-histoire') === 'Apparition de deux lésions cérébrales en août 2026' && /courrier initial du 01\/09\/2026/.test(await p.textContent('#ctx-histoire-source')), 'histoire de la maladie reprise du courrier initial le plus récent');
  const cours = await p.textContent('#prep-ttt-cours');
  ok(/Hormonothérapie par létrozole/.test(cours) && /fiche de traitement \(consultation du 01\/09\/2026\)/.test(cours) && /En fin de radiothérapie \(24\/09\/2026\)Dexaméthasone 4 mg/.test(cours) && /Pas encore de consultation de suivi/.test(cours),
    'traitements en cours : fin de radiothérapie, actuel, oncologique (' + cours.replace(/\s+/g, ' ') + ')');
  const rtTxt = (await p.textContent('#prep-rt')).replace(/\s+/g, ' ');
  ok(/du 03\/02\/2025 au 14\/03\/2025 · classé/.test(rtTxt) && /Dose délivrée : CTV HR 54 Gy\/30 fractions au niveau de sinus caverneux gauche/.test(rtTxt), 'rappel du traitement 2025 (classé) : dates et dose délivrée');
  ok(/En fin d'irradiation \(14\/03\/2025\) : PS 1, poids 72,5 kg, EVA 0\/10/.test(rtTxt) && /Symptômes : à 30 Gy : Céphalées G1 ; Asthénie G1 ; CTCAE en fin de traitement : Alopécie grade 1/.test(rtTxt) && /Traitements en cours à la fin de la radiothérapie : Amlodipine 5 mg ; dexaméthasone/.test(rtTxt), 'fin d\'irradiation : état général, symptômes, traitements');
  ok(/PTV lésion 1 \(Lésion frontale D\) : 27 Gy\/3 fractions/.test(rtTxt) && /PTV lésion 2 \(Lésion pariétale G\) : 20 Gy\/1 fraction/.test(rtTxt) && /· en cours/.test(rtTxt) && /traitement suivi dans le courrier/.test(rtTxt), 'traitement 2026 : les DEUX lésions, repéré comme traitement suivi dans le courrier');
  let liste = await C.listerM(p);
  ok(!liste.some(n => /^fiches patients\//.test(n)), 'consulter ne crée aucun fichier de suivi');
  await p.screenshot({ path: C.OUT + '/suivi_1_preparation.png', fullPage: true });

  // ── 3. Consultation et compte rendu ──
  await p.click('text=＋ Consultation de ce jour');
  ok(await p.inputValue('#ef-ttt') === 'Hormonothérapie par létrozole' && /précédent : 72,5 kg/.test(await p.textContent('#ef-poids-avant')), 'saisie : traitement oncologique en cours et poids précédent repris');
  ok(/Alopécie/.test(await p.textContent('#ef-tox-rows')) && /dernier : G1/.test(await p.textContent('#ef-tox-rows')) && /Radionécrose/.test(await p.textContent('#ef-tox-rows')), 'toxicités : item déjà coté (dernier grade) et items de la région traitée');
  ok(await p.isVisible('#ef-ref') && (await p.textContent('#ef-ref')).indexOf('Lésion frontale D') > 0, 'deux traitements : choix du traitement concerné proposé');
  ok(await p.inputValue('#ef-ttt-actuel') === 'Dexaméthasone 4 mg' && /fin de radiothérapie \(24\/09\/2026\)/.test(await p.textContent('#ef-ttt-actuel-source')) && (await p.textContent('#ef-ttt-fin')).trim() === 'Dexaméthasone 4 mg',
    'saisie : traitement en cours en fin de radiothérapie rappelé, et repris comme traitement actuel à mettre à jour');
  ok(await p.inputValue('#ef-taille') === '175' && /reprise : 175 cm \(courrier initial du 01\/09\/2026\)/.test(await p.textContent('#ef-taille-avant')), 'saisie : taille reprise du courrier initial (adulte)');
  await p.fill('#ef-date', '2026-11-30'); await p.fill('#ef-ps', '0'); await p.fill('#ef-poids', '74'); await p.fill('#ef-ttt-actuel', 'Amlodipine 5 mg, arrêt de la dexaméthasone');
  ok(await p.inputValue('#ef-imc') === '24,2', 'saisie : IMC calculé (74 kg, 175 cm → ' + await p.inputValue('#ef-imc') + ')');
  await p.fill('#ef-symptomes', 'Pas de céphalées, pas de déficit.'); await p.fill('#ef-texte', 'Examen neurologique normal.');
  await p.selectOption('.img-row select', 'irm'); await p.fill('.img-row input[type=date]', '2026-11-20'); await p.fill('.img-row textarea', 'diminution de taille des deux lésions traitées, pas de nouvelle lésion.');
  await p.evaluate(() => { onEchDelai(0, '3'); onEchChamp(0, 'imagerie', 'irm'); onEchDelai(1, '6'); });
  const ech = await p.evaluate(() => efEcheances.slice(0, 2).map(e => e.date));
  ok(ech[0] === '2027-02-28' && ech[1] === '2027-05-30', 'échéances : 30/11/2026 + 3 mois → ' + ech[0] + ' (fin de mois), + 6 mois → ' + ech[1]);
  // Courrier type de l'utilisateur, sans les lignes facultatives
  const TYPE = ['Je vois ce jour le patient en consultation de surveillance à 2 mois du traitement par radiothérapie stéréotaxique de deux métastases cérébrales.', '',
    'Antécédents :', 'HTA', 'Diabète de type 2', '',
    'Antécédents de radiothérapie :', 'Sein D, 50 Gy/25 fractions en 2009', 'sinus caverneux gauche, 54 Gy en 30 fractions, du 03/02/2025 au 14/03/2025', '',
    'Traitement en cours en fin de radiothérapie : Dexaméthasone 4 mg', '',
    'Traitement en cours actuel : Amlodipine 5 mg, arrêt de la dexaméthasone', '',
    'Traitement oncologique en cours : Hormonothérapie par létrozole', '',
    'Histoire de la maladie : Apparition de deux lésions cérébrales en août 2026', '',
    'Pour rappel, le traitement se déroulait du 20/09/2026 au 24/09/2026 et délivrait la dose de :', '- PTV lésion 1 (Lésion frontale D) : 27 Gy/3 fractions', '- PTV lésion 2 (Lésion pariétale G) : 20 Gy/1 fraction', '',
    'En fin d\'irradiation, les symptômes étaient :', '',
    'Ce jour, le patient se présente avec :', 'OMS 0, poids 74 kg, taille 175 cm, IMC 24,2 kg/m²', 'Pas de céphalées, pas de déficit.', 'Examen neurologique normal.', '',
    'Je le vois avec une IRM du 20/11/2026 qui retrouve : diminution de taille des deux lésions traitées, pas de nouvelle lésion.', '',
    'Pour la suite de sa prise en charge, nous prévoyons :', '- dans 3 mois (février 2027) : consultation de radiothérapie, avec IRM', '- dans 6 mois (mai 2027) : Dr NEURO'].join('\n');
  let cr = await p.textContent('#cr-apercu');
  ok(cr === TYPE, 'courrier : conforme au courrier type pendant la saisie' + (cr === TYPE ? '' : '\n--- obtenu ---\n' + cr + '\n--- attendu ---\n' + TYPE));
  await p.screenshot({ path: C.OUT + '/suivi_2_consultation.png', fullPage: true });
  // Lignes facultatives : toxicités cotées, synthèse « Au total », seconde imagerie
  await p.evaluate(() => { const i = efToxRows.findIndex(r => r.item === 'Alopécie'); efToxRows[i].grade = '0'; const j = efToxRows.findIndex(r => r.item === 'Céphalées'); efToxRows[j].grade = '1'; renderEfTox(); });
  await p.selectOption('#ef-reponse', 'RP'); await p.fill('#ef-conclusion', 'Bon contrôle à 2 mois.');
  await p.click('text=＋ Ajouter une imagerie');
  await p.evaluate(() => { efImageries[1].type = 'autre'; efImageries[1].typeAutre = 'IRM médullaire'; efImageries[1].resultat = 'normale.'; renderEfImageries(); majApercuCR(); });
  cr = await p.textContent('#cr-apercu');
  ok(cr.indexOf('Pas de céphalées, pas de déficit.\nCotation CTCAE v6 : Alopécie grade 0 ; Céphalées grade 1.\nExamen neurologique normal.') > 0 && cr.indexOf('Toxicités') < 0 && cr.indexOf('Au total : réponse partielle. Bon contrôle à 2 mois.') > 0 && cr.indexOf('Je le vois également avec une imagerie (IRM médullaire) qui retrouve : normale.') > 0
    && cr.indexOf('Cotation CTCAE') < cr.indexOf('Je le vois avec') && cr.indexOf('Au total') > cr.indexOf('Je le vois également') && cr.indexOf('Au total') < cr.indexOf('Pour la suite'), 'courrier : symptômes cotés (CTCAE) rangés avec les symptômes, seconde imagerie et « Au total » à leur place');
  // Traitement concerné : le premier traitement
  const idA = await p.evaluate(() => D.traitements[0].id);
  await p.selectOption('#ef-ref', idA);
  cr = await p.textContent('#cr-apercu');
  ok(cr.indexOf('à 21 mois du traitement par radiothérapie d\'un méningiome de grade 1 du sinus caverneux gauche.') > 0 && cr.indexOf('Pour rappel, le traitement se déroulait du 03/02/2025 au 14/03/2025 et délivrait la dose de 54 Gy/30 fractions au niveau de sinus caverneux gauche.') > 0
    && cr.indexOf('En fin d\'irradiation, les symptômes étaient : à 30 Gy : Céphalées G1 ; Asthénie G1 ; CTCAE en fin de traitement : Alopécie grade 1') > 0, 'courrier : autre traitement concerné → délai, rappel et symptômes de fin d\'irradiation de ce traitement');
  await p.selectOption('#ef-ref', '');
  await p.uncheck('#cr-opt-atcd'); await p.uncheck('#cr-opt-histoire');
  cr = await p.textContent('#cr-apercu');
  ok(cr.indexOf('Antécédents :') < 0 && cr.indexOf('Histoire de la maladie') < 0 && cr.indexOf('Antécédents de radiothérapie :') > 0, 'courrier : antécédents et histoire retirés par les cases');
  await p.check('#cr-opt-atcd'); await p.check('#cr-opt-histoire');
  await p.selectOption('#ef-type', 'appel');
  ok((await p.textContent('#cr-apercu')).indexOf('J\'ai ce jour le patient au téléphone, à 2 mois du traitement par') === 0, 'courrier : phrase d\'introduction adaptée à un appel');
  await p.selectOption('#ef-type', 'consultation');
  await p.click('text=Enregistrer la consultation'); await ecrit(p);
  liste = await C.listerM(p);
  ok(liste.includes(SUIVI), 'fichier de suivi créé à la première consultation : ' + liste.filter(n => /^fiches patients\//.test(n)).join(', '));
  let f1 = await C.lireM(p, SUIVI);
  ok(/<meta name="suivi-rt" content="1">/.test(f1.texte) && /id="patient-data"/.test(f1.texte) && f1.texte.length < 20000 && !/function parseFicheTraitement/.test(f1.texte), 'fichier de données seules (' + Math.round(f1.texte.length / 1024) + ' Ko), avec lanceur');
  ok(/Enregistré à/.test(await p.textContent('#m-barre')) && /suivi=fiches%20patients%2FSuivi_S100_SUIVI_Paul\.html/.test(p.url()), 'bandeau : ' + (await p.textContent('#m-barre')).trim().slice(0, 90));
  ok((await C.lireM(p, A)).texte === avantA.texte && (await C.lireM(p, A)).mtime === avantA.mtime && (await C.lireM(p, B)).mtime === avantB.mtime, 'les fiches de traitement ne sont pas modifiées');
  ok((await p.textContent('#cr-apercu')).indexOf('- dans 3 mois (février 2027) : consultation de radiothérapie, avec IRM') > 0 && /Courrier — consultation du 30\/11\/2026/.test(await p.textContent('#cr-titre')), 'courrier de la consultation enregistrée affiché');
  const ics = await p.evaluate(() => texteICS('2027-02-28'));
  ok(/SUMMARY:Suivi RT — S100 S\.P\.\r\n/.test(ics) && !/Paul/.test(ics) && !/ningiome/i.test(ics) && /DTSTART;VALUE=DATE:20270228/.test(ics) && /DTEND;VALUE=DATE:20270301/.test(ics), 'rendez-vous Outlook : n° de dossier et initiales seulement');
  await p.click('.tab[data-page="preparation"]');
  const der = (await p.textContent('#prep-derniere')).replace(/\s+/g, ' ');
  ok(/30\/11\/2026/.test(der) && /Réponse partielle/.test(der) && /Bon contrôle à 2 mois/.test(der) && /Symptômes : Pas de céphalées/.test(der) && /IRM du 20\/11\/2026 : diminution de taille/.test(der), 'préparation : dernière consultation reprise (symptômes, imagerie, synthèse)');
  ok(/28\/02\/2027/.test(await p.textContent('#prep-echeances')) && /consultation du 30\/11\/2026/.test(await p.textContent('#prep-echeances')), 'préparation : suite prévue = celle de la dernière consultation');
  await p.screenshot({ path: C.OUT + '/suivi_3_apres.png', fullPage: true });

  // ── 4. Réouverture, sans réécriture ──
  const q = await ctx.newPage(); C.suivre(q, errs, 'FP2');
  await q.goto(base + 'FICHE_PATIENT.html?suivi=' + encodeURIComponent(SUIVI)); await pret(q);
  ok(await q.evaluate(() => D.suivi.length === 1 && D.suivi[0].conclusion === 'Bon contrôle à 2 mois.' && D.suivi[0].imageries.length === 2 && D.version === 5 && D.traitements.length === 2 && D.contexte.atcd === 'HTA\nDiabète de type 2'), 'suivi rouvert : consultation, traitements et antécédents retrouvés');
  await q.waitForTimeout(1500);
  await q.evaluate(() => { Object.defineProperty(document, 'visibilityState', { get: () => 'hidden', configurable: true }); document.dispatchEvent(new Event('visibilitychange')); });
  await q.waitForTimeout(400);
  ok((await C.lireM(q, SUIVI)).mtime === f1.mtime, 'simple consultation du suivi : fichier non réécrit');
  // Lanceur : double-clic sur le fichier de suivi
  fs.mkdirSync(C.SRV + '/patients/fiches patients', { recursive: true }); fs.writeFileSync(C.SRV + '/patients/' + SUIVI, f1.texte);
  const l = await ctx.newPage(); C.suivre(l, errs, 'lanceur');
  await l.goto(base + SUIVI); await l.waitForURL(/FICHE_PATIENT\.html\?suivi=/, { timeout: 8000 }); await pret(l);
  ok(await l.textContent('#header-name') === 'SUIVI Paul', 'double-clic sur le fichier de suivi → Fiche patient ouverte sur ce patient');
  await l.close();

  // ── 5. Deux onglets : rien n'est écrasé ──
  await p.click('.tab[data-page="consultation"]'); await p.click('text=＋ Nouvelle consultation');
  await p.fill('#ef-date', '2027-02-26'); await p.fill('#ef-texte', 'Seconde consultation.');
  ok(await p.inputValue('#ef-ttt') === 'Hormonothérapie par létrozole' && /consultation du 30\/11\/2026/.test(await p.textContent('#ef-ttt-source')) && await p.inputValue('#ef-ttt-actuel') === 'Amlodipine 5 mg, arrêt de la dexaméthasone' && await p.inputValue('#ef-taille') === '175',
    'consultation suivante : traitements (actuel et oncologique) et taille repris de la consultation précédente');
  const cr2 = await p.textContent('#cr-apercu');
  ok(cr2.indexOf('Histoire de la maladie :\nApparition de deux lésions cérébrales en août 2026\nConsultation du 30/11/2026 : réponse partielle. Bon contrôle à 2 mois.\n') > 0 && cr2.indexOf('à 5 mois du traitement') > 0,
    'consultation suivante : l\'« Au total » de la précédente est ajouté à l\'histoire de la maladie'); await p.click('text=Enregistrer la consultation'); await ecrit(p);
  const f2 = await C.lireM(p, SUIVI);
  liste = await C.listerM(p);
  const sv = liste.find(n => /^_rt\/sauvegardes\/suivis\/\d{4}-\d{2}-\d{2}\/fiches patients__Suivi_S100_SUIVI_Paul\.html$/.test(n));
  ok(sv && (await C.lireM(p, sv)).texte === f1.texte, 'copie du jour = version précédente (' + sv + ')');
  await q.fill('#ctx-atcd', 'Antécédents saisis dans l\'autre onglet'); await q.dispatchEvent('#ctx-atcd', 'change'); await ecrit(q);
  ok(/modifié ici le/.test(await q.textContent('#ctx-atcd-source')), 'antécédents modifiés ici : mention affichée');
  ok(/modifié ailleurs/.test(await q.textContent('#m-barre')) && (await C.lireM(q, SUIVI)).texte === f2.texte, 'conflit entre deux onglets détecté, rien écrasé');
  await q.close();

  // ── 6. Depuis RT.html une seconde fois : le suivi existant est rouvert, pas de doublon ──
  const r = await ctx.newPage(); C.suivre(r, errs, 'FP3');
  await r.goto(versHttp(urls[0])); await pret(r);
  liste = await C.listerM(r);
  ok(/suivi=fiches%20patients%2FSuivi_S100_SUIVI_Paul\.html/.test(r.url()) && await r.evaluate(() => D.suivi.length === 2) && liste.filter(n => /^fiches patients\//.test(n)).length === 1, '« Suivi de ce patient » une seconde fois : suivi existant rouvert, pas de doublon');
  await r.close();

  // ── 6 bis. Nouveau traitement : le Formulaire reprend l'histoire de la maladie complétée par le suivi ──
  await p.click('.tab[data-page="preparation"]');
  await p.fill('#ctx-atcd', 'HTA\nDiabète de type 2\nÉpilepsie depuis 2026'); await p.dispatchEvent('#ctx-atcd', 'change'); await ecrit(p);
  const suiviAvant = await C.lireM(p, SUIVI);
  const n = await ctx.newPage(); C.suivre(n, errs, 'reprise');
  await n.goto(base + '0__FORMULAIRE.html?reprise=' + encodeURIComponent(B) + '&reprise=' + encodeURIComponent(A));
  await n.waitForFunction(() => document.getElementById('nom').value, null, { timeout: 8000 }); await n.waitForTimeout(400);
  const rp = await n.evaluate(() => ({ h: document.getElementById('crc-histoire').value, a: document.getElementById('crc-atcd').value, rth: document.getElementById('atcd-rth').value, ttt: document.getElementById('ttt-en-cours').value, onco: document.getElementById('onco-libre').value }));
  const HIST = 'Apparition de deux lésions cérébrales en août 2026\nRadiothérapie : Lésion frontale D, 27 Gy/3 fractions ; Lésion pariétale G, 20 Gy/1 fraction du 20/09/2026 au 24/09/2026.\nConsultation du 30/11/2026 : réponse partielle. Bon contrôle à 2 mois.';
  ok(rp.h === HIST, 'nouveau traitement : histoire de la maladie = courrier initial + radiothérapie + « Au total » du suivi' + (rp.h === HIST ? '' : '\n--- obtenu ---\n' + rp.h));
  ok(rp.a === 'HTA\nDiabète de type 2\nÉpilepsie depuis 2026', 'nouveau traitement : antécédents retouchés dans le suivi repris (' + rp.a.replace(/\n/g, ' | ') + ')');
  ok(rp.ttt === 'Amlodipine 5 mg, arrêt de la dexaméthasone' && rp.onco === '' && (n._dialogs || []).some(d => /traitements en cours \(consultation de suivi du 26\/02\/2027\)/.test(d)),
    'nouveau traitement : traitement en cours actuel de la dernière consultation repris (' + rp.ttt + ') ; traitement oncologique non repris');
  ok((n._dialogs || []).some(d => /Fiche de suivi du patient lue \(Suivi_S100_SUIVI_Paul\.html\) : 2 lignes ajoutées à l'histoire de la maladie/.test(d) && /histoire de la maladie \(à jour du suivi\)/.test(d)), 'nouveau traitement : le message de reprise signale la fiche de suivi');
  ok((await C.lireM(n, SUIVI)).mtime === suiviAvant.mtime && (await C.lireM(n, SUIVI)).texte === suiviAvant.texte, 'la fiche de suivi est lue, pas modifiée');
  await n.close();
  // Patient sans fiche de suivi : reprise comme avant
  const n2 = await ctx.newPage(); C.suivre(n2, errs, 'reprise2');
  await n2.goto(base + '0__FORMULAIRE.html?reprise=' + encodeURIComponent(X));
  await n2.waitForFunction(() => document.getElementById('nom').value, null, { timeout: 8000 }); await n2.waitForTimeout(400);
  ok(await n2.inputValue('#nom') === 'AUTRE Anne' && await n2.inputValue('#ttt-en-cours') === '' && !(n2._dialogs || []).some(d => /Fiche de suivi/.test(d)), 'patient sans fiche de suivi : reprise inchangée');
  await n2.close();

  // ── 7. Fiche classée entre-temps, fiche supprimée ──
  await p.evaluate(async ({ B }) => {
    const root = await (await navigator.storage.getDirectory()).getDirectoryHandle('patients');
    const src = await root.getDirectoryHandle('en cours'), dst = await root.getDirectoryHandle('fin de ttt faite');
    const nom = B.split('/')[1], txt = await (await (await src.getFileHandle(nom)).getFile()).text();
    const w = await (await dst.getFileHandle(nom, { create: true })).createWritable(); await w.write(txt); await w.close();
    await src.removeEntry(nom);
    await dst.removeEntry('Fiche_S100_SUIVI_Paul.html');
  }, { B });
  const s = await ctx.newPage(); C.suivre(s, errs, 'FP4');
  await s.goto(base + 'FICHE_PATIENT.html?suivi=' + encodeURIComponent(SUIVI)); await pret(s);
  const etat = await s.evaluate(() => D.traitements.map(t => ({ c: t.chemin, i: !!t.introuvable, d: t.dateDebut })));
  ok(etat.length === 2 && etat[1].c === 'fin de ttt faite/Fiche_S100_SUIVI_Paul_2.html' && !etat[1].i, 'fiche classée entre-temps : retrouvée dans « fin de ttt faite »');
  ok(etat[0].i && /fiche non retrouvée/.test(await s.textContent('#prep-rt')) && /sinus caverneux gauche, 54 Gy en 30 fractions/.test(await s.textContent('#prep-rt')), 'fiche disparue : signalée, sa dernière lecture reste affichée');
  await s.click('.tab[data-page="traitements"]');
  ok(/Chiasma/.test(await s.textContent('#ttt-list')) && /52,3/.test(await s.textContent('#ttt-list')) && !/Tronc cérébral/.test(await s.textContent('table.oar')), 'détail : doses reçues par les organes à risque (valeurs renseignées seulement)');
  await s.screenshot({ path: C.OUT + '/suivi_4_traitements.png', fullPage: true });
  await s.close();

  // ── 8. Ancienne fiche patient (v7) ──
  const o = await ctx.newPage(); o.on('dialog', d => d.accept()); o.on('pageerror', () => {});
  await o.goto(base + 'anciennes/FICHE_PATIENT_v7.html');
  await o.evaluate((txt) => { finishImport([parseFicheTraitement(txt, 'Fiche_S200_AUTRE_Anne.html')], []);
    openEntryForm(); document.getElementById('ef-date').value = '2024-08-01'; document.getElementById('ef-texte').value = 'Suivi saisi avec la v7'; document.getElementById('ef-reponse').value = 'RP'; saveEntry(); }, (await C.lireM(g, X)).texte);
  const [dl] = await Promise.all([o.waitForEvent('download'), o.evaluate(() => sauvegarderFiche())]);
  const vieux = fs.readFileSync(await dl.path(), 'utf8'); await o.close();
  const V7 = 'fiches patients/PATIENT_AUTRE_Anne_S200.html';
  await C.ecrireM(g, V7, vieux);
  const a = await ctx.newPage(); C.suivre(a, errs, 'FP5');
  await a.goto(base + 'FICHE_PATIENT.html'); await pret(a); await a.waitForTimeout(300);
  const tab = (await a.textContent('#liste-zone')).replace(/\s+/g, ' ');
  ok(/SUIVI Paul/.test(tab) && /AUTRE Anne/.test(tab) && /ancien format/.test(tab) && /28\/02\/2027/.test(tab) && tab.indexOf('SUIVI Paul') < tab.indexOf('AUTRE Anne'), 'liste des suivis : les deux patients, prochaine échéance, ancien format signalé');
  await a.screenshot({ path: C.OUT + '/suivi_5_liste.png', fullPage: true });
  await a.click('tr.clic:has-text("AUTRE Anne")'); await pret(a);
  ok(await a.evaluate(() => D.version === 5 && D.suivi.some(e => e.texte === 'Suivi saisi avec la v7' && e.reponse === 'RP') && D.traitements.length === 1 && D.traitements[0].chemin === 'fin de ttt faite/Fiche_S200_AUTRE_Anne.html' && !D.traitements[0].introuvable),
    'ancienne fiche patient v7 ouverte : suivi repris, traitement relié à sa fiche');
  await a.waitForTimeout(1200);
  ok((await C.lireM(a, V7)).texte === vieux, 'ancienne fiche patient consultée : non réécrite');
  await a.selectOption('#id-statut', 'pdv'); await ecrit(a);
  liste = await C.listerM(a);
  const conv = liste.find(n => /^_rt\/sauvegardes\/conversions\/.*__fiches patients__PATIENT_AUTRE_Anne_S200\.html$/.test(n));
  const neuf = await C.lireM(a, V7);
  ok(conv && (await C.lireM(a, conv)).texte === vieux && /<meta name="suivi-rt"/.test(neuf.texte) && neuf.texte.length < vieux.length / 3, 'modifiée : passée au nouveau format (' + Math.round(vieux.length / 1024) + ' → ' + Math.round(neuf.texte.length / 1024) + ' Ko), original gardé dans conversions');
  await a.close();

  // ── 9. Le Formulaire : rendez-vous Outlook réduit ──
  await g.evaluate(() => { document.getElementById('nom').value = 'SUIVI Paul'; document.getElementById('dossier').value = 'S100'; document.getElementById('indication').value = 'Méningiome'; document.getElementById('date-sd').value = '2026-12-01'; });
  const [dl2] = await Promise.all([g.waitForEvent('download'), g.evaluate(() => exportICS('date-sd', 'Scanner dosimétrique', 'Scanner dosimétrique (planification RT)'))]);
  const ics2 = fs.readFileSync(await dl2.path(), 'utf8');
  ok(/SUMMARY:Scanner dosimétrique · S100 S\.P\.\r\n/.test(ics2) && !/Paul/.test(ics2) && !/ningiome/.test(ics2), 'Formulaire : rendez-vous Outlook sans nom complet ni indication');

  // ── 10. Clôture dans RT.html : « 🩺 Créer le suivi » (v10), prochain RDV de radiothérapie ──
  // Fiche terminée, section 6 : oncologue d'abord, puis radiothérapie avec IRM
  const Y = 'en cours/Fiche_S300_CLOTURE_Marc.html', SY = 'fiches patients/Suivi_S300_CLOTURE_Marc.html';
  await g.reload();
  await C.ecrireM(g, Y, await g.evaluate(() => {
    const P = { nom: 'CLOTURE Marc', dossier: 'S300', ddn: '1958-07-01', sexe: 'M', 'date-sd': '2026-10-01', 'date-debut': '2026-10-12', 'date-fin': '2026-11-20', 'loc-hr': 'Prostate', 'dose-tot': '60', 'nb-seances': '20',
      s6m: '2027-01-10', 's1-interlocuteur': 'correspondant', s12m: '2027-03-15', 's2-interlocuteur': 'radiotherapie', 's2-imagerie': 'irm', 's2-delai': '4' };
    Object.keys(P).forEach(k => { document.getElementById(k).value = P[k]; }); autoNiveauxDoses(); return ficheV2(serialiserDonnees(null));
  }));
  const r2 = await ctx.newPage(); C.suivre(r2, errs, 'RT2');
  await r2.goto(base + 'RT.html'); await r2.waitForFunction(() => document.querySelector('.patient-card .rt-cloture'), null, { timeout: 15000 });
  const carte = '.patient-card:has-text("CLOTURE Marc")';
  ok(await r2.locator(carte + ' .rt-cloture button:has-text("🩺 Créer le suivi")').count() === 1 && await r2.locator('.patient-card:has-text("CLOTURE Marc") .rt-cloture button:has-text("Ouvrir le suivi")').count() === 0,
    'RT.html, clôture : bouton « 🩺 Créer le suivi » (pas encore de suivi)');
  await r2.evaluate(() => { window._urls = []; window.open = x => { window._urls.push(x); return null; }; });
  await r2.locator(carte + ' .rt-cloture button:has-text("🩺 Créer le suivi")').evaluate(e => e.click());
  const uC = (await r2.evaluate(() => window._urls))[0] || '';
  ok(/FICHE_PATIENT\.html\?fiches=en%20cours%2FFiche_S300_CLOTURE_Marc\.html&creer=1$/.test(uC), '« Créer le suivi » → ' + uC.replace(/^.*\//, ''));
  const f3 = await ctx.newPage(); C.suivre(f3, errs, 'FP6');
  await f3.goto(versHttp(uC)); await pret(f3);
  await f3.waitForFunction(() => M.lien && !M.sale, null, { timeout: 8000 });
  liste = await C.listerM(f3);
  ok(liste.includes(SY) && /suivi=fiches%20patients%2FSuivi_S300_CLOTURE_Marc\.html/.test(f3.url()), 'fichier de suivi créé aussitôt, sans saisie : ' + SY);
  ok((await C.lireM(f3, Y)).texte.length > 0 && await f3.evaluate(() => D.suivi.length === 0), 'aucune consultation inventée ; la fiche de traitement n\'est que lue');
  const card = (await f3.textContent('#prep-echeances')).replace(/\s+/g, ' ');
  ok(/^Prochain RDV en radiothérapie : 15\/03\/2027 — RDV 4 mois — Radiothérapie \+ IRM/.test(card) && /10\/01\/2027 — RDV — Correspondant/.test(card),
    'card « Suite prévue » : prochain RDV de radiothérapie en tête, puis tous les RDV (' + card + ')');
  await f3.screenshot({ path: C.OUT + '/suivi_6_cloture.png', fullPage: true });
  await f3.close();
  await r2.evaluate(() => relireFiches());
  ok(await r2.locator(carte + ' .rt-cloture button:has-text("🩺 Ouvrir le suivi")').count() === 1, 'RT.html relu : le bouton devient « 🩺 Ouvrir le suivi »');
  await r2.locator(carte + ' .rt-cloture button:has-text("🩺 Ouvrir le suivi")').evaluate(e => e.click());
  const uO = (await r2.evaluate(() => window._urls))[1] || '';
  ok(/\?fiches=en%20cours%2FFiche_S300_CLOTURE_Marc\.html$/.test(uO), '« Ouvrir le suivi » → sans création (' + uO.replace(/^.*\//, '') + ')');
  await r2.screenshot({ path: C.OUT + '/suivi_7_rt_cloture.png', fullPage: true });
  await r2.close();
  // creer=1 pour un patient qui a déjà un suivi : rouvert, pas de doublon
  const f4 = await ctx.newPage(); C.suivre(f4, errs, 'FP7');
  await f4.goto(base + 'FICHE_PATIENT.html?fiches=' + encodeURIComponent('fin de ttt faite/Fiche_S100_SUIVI_Paul_2.html') + '&creer=1'); await pret(f4); await f4.waitForTimeout(600);
  liste = await C.listerM(f4);
  ok(liste.filter(n => /^fiches patients\/Suivi_S100/.test(n)).length === 1 && /Suivi_S100_SUIVI_Paul\.html/.test(f4.url()), 'creer=1 pour un patient déjà suivi : suivi existant rouvert, pas de doublon');
  ok(await f4.evaluate(() => planEstRT({ motif: 'RDV 3 mois — Radiothérapie + IRM' }) && planEstRT({ motif: 'RDV — Radiothérapie' }) && !planEstRT({ motif: 'RDV — Correspondant' }) && !planEstRT({ rt: false, motif: 'RDV — Radiothérapie' })),
    'ancienne copie sans repère : RDV de radiothérapie reconnu à son libellé');
  // Liste des suivis : colonne « Prochain RDV radiothérapie »
  await f4.goto(base + 'FICHE_PATIENT.html'); await pret(f4); await f4.waitForTimeout(300);
  const ent = await f4.$$eval('#liste-zone thead th', t => t.map(x => x.textContent));
  const ligne = (await f4.textContent('#liste-zone tr.clic:has-text("CLOTURE Marc")')).replace(/\s+/g, ' ');
  const cellules = await f4.$$eval('#liste-zone tr.clic', trs => trs.map(tr => [...tr.children].map(td => td.textContent.trim())));
  const cm = cellules.find(c => /CLOTURE Marc/.test(c[0])) || [];
  ok(ent[4] === 'Prochain RDV radiothérapie' && /10\/01\/2027/.test(cm[3]) && !/15\/03/.test(cm[3]) && /15\/03\/2027/.test(cm[4]) && /IRM/.test(cm[4]),
    'liste : « Prochaine échéance » 10/01/2027 (oncologue), « Prochain RDV radiothérapie » 15/03/2027 (' + ligne + ')');
  const ca = cellules.find(c => /AUTRE Anne/.test(c[0])) || [];
  ok(ca[4] === '' || ca[4] === '—', 'patient perdu de vue ou sans RDV de radiothérapie : rien d\'alarmant (« ' + ca[4] + ' »)');
  await f4.screenshot({ path: C.OUT + '/suivi_8_liste_rt.png', fullPage: true });
  await f4.close();

  console.log('\nERREURS JS :', errs);
  console.log(echecs || errs.length ? '\n❌ ' + echecs + ' échec(s)' : '\n✅ Tout est conforme');
  await b.close(); srv.close();
  process.exit(echecs || errs.length ? 1 : 0);
})();
