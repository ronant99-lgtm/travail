// Fiche patient v8 (suivi) : ouverture depuis RT.html, préparation, consultation, compte rendu,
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
  const v2 = P => g.evaluate(P => { Object.keys(P).forEach(k => { const el = document.getElementById(k); if (el) el.value = P[k]; }); return ficheV2(serialiserDonnees(null)); }, P);

  // ── Fiches de traitement fictives ──
  // A : méningiome traité en 2025, classé ; courrier, fin de traitement, suivi prévu, OAR, CTCAE
  await g.evaluate(() => {
    document.getElementById('oar-data').value = JSON.stringify([{ name: 'Chiasma', metric: 'Dmax', constraint: '54', value: '52.3' }, { name: 'Tronc cérébral', metric: 'Dmax', constraint: '54', value: '' }]);
    document.getElementById('ctcae-fin-data').value = JSON.stringify([{ item: 'Alopécie', grade: 1 }]);
    document.getElementById('tox-history').value = JSON.stringify([{ dose: '30', toxicite: 'Céphalées G1' }]);
  });
  await C.ecrireM(g, A, await v2({ nom: 'SUIVI Paul', dossier: 'S100', ddn: '1960-03-12', sexe: 'M', 'date-consult': '2025-01-10', 'date-debut': '2025-02-03', 'date-fin': '2025-03-14',
    'loc-hr': 'Méningiome du sinus caverneux G', 'dose-tot': '54', 'nb-seances': '30', indication: 'Méningiome de grade 1, non opérable', 'crc-atcd': 'HTA\nDiabète de type 2',
    'crc-histoire': 'Découverte sur diplopie en 2024', 'ttt-en-cours': 'Amlodipine 5 mg', 'ec-ps': '1', 'ec-poids': '72.5', 'ec-eva': '0', 'ec-traitement': 'Amlodipine 5 mg ; dexaméthasone 2 mg en décroissance',
    toxicites: 'Asthénie G1', 's6m': '2025-06-14', 'corresp-nom': 'Dr NEURO', 'oar-region': 'encephale' }));
  await g.reload();
  // B : nouveau traitement en 2026, deux lésions, encore « en cours »
  await g.evaluate(() => { document.getElementById('flag-lesions').checked = true;
    document.getElementById('lesions-data').value = JSON.stringify([{ nom: 'Lésion frontale D', si: '', dose: '27', fx: '3', principale: true }, { nom: 'Lésion pariétale G', si: '', dose: '20', fx: '1', principale: false }]); });
  await C.ecrireM(g, B, await v2({ nom: 'SUIVI Paul', dossier: 'S100', ddn: '1960-03-12', sexe: 'M', 'date-consult': '2026-09-01', 'date-debut': '2026-09-20', 'dose-tot': '27', 'nb-seances': '3', 'atcd-rth': 'Sein D, 50 Gy/25 fractions en 2009' }));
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
  const cours = await p.textContent('#prep-ttt-cours');
  ok(/Amlodipine 5 mg ; dexaméthasone 2 mg en décroissance/.test(cours) && /fin de traitement du 14\/03\/2025/.test(cours), 'traitements en cours aux dernières nouvelles : ' + cours.replace(/\s+/g, ' '));
  const rtTxt = (await p.textContent('#prep-rt')).replace(/\s+/g, ' ');
  ok(/du 03\/02\/2025 au 14\/03\/2025 · classé/.test(rtTxt) && /Méningiome du sinus caverneux G, 54 Gy en 30 fractions/.test(rtTxt), 'radiothérapie 2025 (classée), cible et dose');
  ok(/PS 1, poids 72,5 kg, EVA 0\/10/.test(rtTxt) && /à 30 Gy : Céphalées G1/.test(rtTxt) && /Asthénie G1/.test(rtTxt) && /Alopécie grade 1/.test(rtTxt), 'état à la fin du traitement : état général et tolérance');
  ok(/Lésion frontale D, 27 Gy en 3 fractions ; Lésion pariétale G, 20 Gy en 1 fraction/.test(rtTxt) && /· en cours/.test(rtTxt), 'radiothérapie 2026 : les DEUX lésions, avec leurs doses');
  ok(/Sein D, 50 Gy\/25 fractions en 2009/.test(rtTxt), 'radiothérapie plus ancienne notée dans la fiche');
  ok(/14\/06\/2025/.test(await p.textContent('#prep-echeances')) || /Aucune/.test(await p.textContent('#prep-echeances')), 'suite prévue : ' + (await p.textContent('#prep-echeances')).replace(/\s+/g, ' '));
  let liste = await C.listerM(p);
  ok(!liste.some(n => /^fiches patients\//.test(n)), 'consulter ne crée aucun fichier de suivi');
  await p.screenshot({ path: C.OUT + '/suivi_1_preparation.png', fullPage: true });

  // ── 3. Consultation et compte rendu ──
  await p.click('text=＋ Consultation de ce jour');
  ok(await p.inputValue('#ef-ttt') === 'Amlodipine 5 mg ; dexaméthasone 2 mg en décroissance' && /précédent : 72,5 kg/.test(await p.textContent('#ef-poids-avant')), 'saisie : traitements en cours et poids précédent repris');
  ok(/Alopécie/.test(await p.textContent('#ef-tox-rows')) && /dernier : G1/.test(await p.textContent('#ef-tox-rows')) && /Radionécrose/.test(await p.textContent('#ef-tox-rows')), 'toxicités : item déjà coté (dernier grade) et items de la région traitée');
  await p.fill('#ef-date', '2026-11-30'); await p.fill('#ef-ps', '0'); await p.fill('#ef-poids', '74'); await p.fill('#ef-ttt', 'Amlodipine 5 mg');
  await p.fill('#ef-texte', 'Pas de diplopie. IRM du 20/11/2026 : stabilité du méningiome.');
  await p.evaluate(() => { const i = efToxRows.findIndex(r => r.item === 'Alopécie'); efToxRows[i].grade = '0'; const j = efToxRows.findIndex(r => r.item === 'Céphalées'); efToxRows[j].grade = '1'; renderEfTox(); });
  await p.selectOption('#ef-reponse', 'stable'); await p.fill('#ef-conclusion', 'Bon contrôle local à 20 mois.');
  await p.evaluate(() => { onEchDelai(0, '3'); onEchChamp(0, 'imagerie', 'irm'); onEchDelai(1, '6'); });
  const ech = await p.evaluate(() => efEcheances.slice(0, 2).map(e => e.date));
  ok(ech[0] === '2027-02-28' && ech[1] === '2027-05-30', 'échéances : 30/11/2026 + 3 mois → ' + ech[0] + ' (fin de mois), + 6 mois → ' + ech[1]);
  const cr = await p.textContent('#cr-apercu');
  const attendu = ['Consultation de suivi de radiothérapie du 30/11/2026', 'Antécédents :\nHTA\nDiabète de type 2', 'Rappel des traitements par radiothérapie :\n- Sein D, 50 Gy/25 fractions en 2009\n- Méningiome du sinus caverneux G, 54 Gy en 30 fractions, du 03/02/2025 au 14/03/2025\n- Lésion frontale D, 27 Gy en 3 fractions ; Lésion pariétale G, 20 Gy en 1 fraction, débuté le 20/09/2026',
    'Traitements en cours : Amlodipine 5 mg', 'Ce jour : PS 0, poids 74 kg.\nPas de diplopie. IRM du 20/11/2026 : stabilité du méningiome.', 'Tolérance (CTCAE v6) : Alopécie grade 0 ; Céphalées grade 1.', 'Efficacité : maladie stable.',
    'Conclusion :\nBon contrôle local à 20 mois.', 'Suite de la prise en charge :\nDans 3 mois : radiothérapie, avec IRM.\nDans 6 mois : Dr NEURO.'];
  const manque = attendu.filter(a => cr.indexOf(a) < 0);
  ok(!manque.length, 'compte rendu : aperçu complet pendant la saisie' + (manque.length ? ' — MANQUE : ' + JSON.stringify(manque) : ''));
  await p.screenshot({ path: C.OUT + '/suivi_2_consultation.png', fullPage: true });
  await p.uncheck('#cr-opt-atcd');
  ok((await p.textContent('#cr-apercu')).indexOf('Antécédents') < 0, 'compte rendu : antécédents retirés par la case');
  await p.check('#cr-opt-atcd');
  await p.click('text=Enregistrer la consultation'); await ecrit(p);
  liste = await C.listerM(p);
  ok(liste.includes(SUIVI), 'fichier de suivi créé à la première consultation : ' + liste.filter(n => /^fiches patients\//.test(n)).join(', '));
  let f1 = await C.lireM(p, SUIVI);
  ok(/<meta name="suivi-rt" content="1">/.test(f1.texte) && /id="patient-data"/.test(f1.texte) && f1.texte.length < 20000 && !/function parseFicheTraitement/.test(f1.texte), 'fichier de données seules (' + Math.round(f1.texte.length / 1024) + ' Ko), avec lanceur');
  ok(/Enregistré à/.test(await p.textContent('#m-barre')) && /suivi=fiches%20patients%2FSuivi_S100_SUIVI_Paul\.html/.test(p.url()), 'bandeau : ' + (await p.textContent('#m-barre')).trim().slice(0, 90));
  ok((await C.lireM(p, A)).texte === avantA.texte && (await C.lireM(p, A)).mtime === avantA.mtime && (await C.lireM(p, B)).mtime === avantB.mtime, 'les fiches de traitement ne sont pas modifiées');
  ok((await p.textContent('#cr-apercu')).indexOf('Dans 3 mois : radiothérapie, avec IRM.') > 0 && /consultation du 30\/11\/2026/.test(await p.textContent('#cr-titre')), 'compte rendu de la consultation enregistrée affiché');
  const ics = await p.evaluate(() => texteICS('2027-02-28'));
  ok(/SUMMARY:Suivi RT — S100 S\.P\.\r\n/.test(ics) && !/Paul/.test(ics) && !/ningiome/i.test(ics) && /DTSTART;VALUE=DATE:20270228/.test(ics) && /DTEND;VALUE=DATE:20270301/.test(ics), 'rendez-vous Outlook : n° de dossier et initiales seulement');
  await p.click('.tab[data-page="preparation"]');
  const der = (await p.textContent('#prep-derniere')).replace(/\s+/g, ' ');
  ok(/30\/11\/2026/.test(der) && /Stable/.test(der) && /Bon contrôle local/.test(der), 'préparation : dernière consultation reprise');
  ok(/28\/02\/2027/.test(await p.textContent('#prep-echeances')) && /consultation du 30\/11\/2026/.test(await p.textContent('#prep-echeances')), 'préparation : suite prévue = celle de la dernière consultation');
  await p.screenshot({ path: C.OUT + '/suivi_3_apres.png', fullPage: true });

  // ── 4. Réouverture, sans réécriture ──
  const q = await ctx.newPage(); C.suivre(q, errs, 'FP2');
  await q.goto(base + 'FICHE_PATIENT.html?suivi=' + encodeURIComponent(SUIVI)); await pret(q);
  ok(await q.evaluate(() => D.suivi.length === 1 && D.suivi[0].conclusion === 'Bon contrôle local à 20 mois.' && D.traitements.length === 2 && D.contexte.atcd === 'HTA\nDiabète de type 2'), 'suivi rouvert : consultation, traitements et antécédents retrouvés');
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
  await p.fill('#ef-date', '2027-02-26'); await p.fill('#ef-texte', 'Seconde consultation.'); await p.click('text=Enregistrer la consultation'); await ecrit(p);
  const f2 = await C.lireM(p, SUIVI);
  liste = await C.listerM(p);
  const sv = liste.find(n => /^_rt\/sauvegardes\/suivis\/\d{4}-\d{2}-\d{2}\/fiches patients__Suivi_S100_SUIVI_Paul\.html$/.test(n));
  ok(sv && (await C.lireM(p, sv)).texte === f1.texte, 'copie du jour = version précédente (' + sv + ')');
  await q.fill('#ctx-atcd', 'Antécédents saisis dans l\'autre onglet'); await q.dispatchEvent('#ctx-atcd', 'change'); await ecrit(q);
  ok(/modifié ailleurs/.test(await q.textContent('#m-barre')) && (await C.lireM(q, SUIVI)).texte === f2.texte, 'conflit entre deux onglets détecté, rien écrasé');
  await q.close();

  // ── 6. Depuis RT.html une seconde fois : le suivi existant est rouvert, pas de doublon ──
  const r = await ctx.newPage(); C.suivre(r, errs, 'FP3');
  await r.goto(versHttp(urls[0])); await pret(r);
  liste = await C.listerM(r);
  ok(/suivi=fiches%20patients%2FSuivi_S100_SUIVI_Paul\.html/.test(r.url()) && await r.evaluate(() => D.suivi.length === 2) && liste.filter(n => /^fiches patients\//.test(n)).length === 1, '« Suivi de ce patient » une seconde fois : suivi existant rouvert, pas de doublon');
  await r.close();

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
  ok(etat[0].i && /fiche non retrouvée/.test(await s.textContent('#prep-rt')) && /Méningiome du sinus caverneux G, 54 Gy en 30 fractions/.test(await s.textContent('#prep-rt')), 'fiche disparue : signalée, sa dernière lecture reste affichée');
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
  ok(await a.evaluate(() => D.version === 4 && D.suivi.some(e => e.texte === 'Suivi saisi avec la v7' && e.reponse === 'RP') && D.traitements.length === 1 && D.traitements[0].chemin === 'fin de ttt faite/Fiche_S200_AUTRE_Anne.html' && !D.traitements[0].introuvable),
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

  console.log('\nERREURS JS :', errs);
  console.log(echecs || errs.length ? '\n❌ ' + echecs + ' échec(s)' : '\n✅ Tout est conforme');
  await b.close(); srv.close();
  process.exit(echecs || errs.length ? 1 : 0);
})();
