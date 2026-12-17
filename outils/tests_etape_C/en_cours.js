// Dossier « en cours » (Formulaire v87, 05/11/2026) : les nouvelles fiches y sont créées ; les fiches
// plus anciennes restent à la racine jusqu'à leur classement. RT.html lit les deux pendant la transition.
// Patients FICTIFS uniquement.
const C = require('./commun.js');
const PORT = 8786, base = 'http://127.0.0.1:' + PORT + '/patients/';
const ok = (c, m) => console.log((c ? '✅ ' : '❌ ') + m);
(async () => {
  const srv = C.serveur(PORT), { b, ctx } = await C.navigateur(), errs = [];
  const g = await ctx.newPage(); C.suivre(g, errs, 'gen');
  await g.goto(base + '0__FORMULAIRE.html'); await C.preparerM(g); await g.reload();
  const v2 = P => g.evaluate(P => { Object.keys(P).forEach(k => { const el = document.getElementById(k); if (el) el.value = P[k]; }); return ficheV2(serialiserDonnees(null)); }, P);
  const fini = { 'date-consult': '2026-08-01', 'date-debut': '2026-09-01', 'date-fin': '2026-09-20', 'dose-tot': '30', 'nb-seances': '10', 'loc-hr': 'Rachis' };

  // 0. Sans dossier « en cours » : RT.html lit la racine comme avant
  await C.ecrireM(g, 'Fiche_A1_RACINE_Alice.html', await v2(Object.assign({ nom: 'RACINE Alice', dossier: 'A1' }, fini)));
  const r0 = await ctx.newPage(); C.suivre(r0, errs, 'RT0');
  await r0.goto(base + 'RT.html'); await r0.waitForTimeout(1800);
  ok(await r0.evaluate(() => patients.length === 1 && patients[0]._sourceFile === 'Fiche_A1_RACINE_Alice.html' && document.getElementById('rt-boot').classList.contains('cache')),
     'sans dossier « en cours » : RT.html s\'ouvre et lit la fiche de la racine');
  await r0.close();

  // Fiches fictives : D1 a une ancienne fiche à la racine et une nouvelle dans « en cours »
  await g.reload();
  await C.ecrireM(g, 'Fiche_D1_DOUBLE_Denis.html', await v2({ nom: 'DOUBLE Denis', dossier: 'D1', 'date-consult': '2025-01-10', 'date-debut': '2025-02-01', 'date-fin': '2025-02-14', 'dose-tot': '20', 'nb-seances': '5' }));
  await g.reload();
  await C.ecrireM(g, 'en cours/Fiche_D1_DOUBLE_Denis.html', await v2(Object.assign({ nom: 'DOUBLE Denis', dossier: 'D1' }, fini)));
  await g.reload();
  await C.ecrireM(g, 'en cours/Fiche_C1_SUITE_Chloe.html', await v2({ nom: 'SUITE Chloe', dossier: 'C1', 'date-consult': '2026-10-20' }));
  // Dossiers de M:\patients (RT.html ne les crée pas)
  await g.evaluate(async () => { const d = await (await navigator.storage.getDirectory()).getDirectoryHandle('patients');
    await d.getDirectoryHandle('fin de ttt faite', { create: true }); await d.getDirectoryHandle('sans ttt', { create: true }); });

  // 1. Formulaire : nouvelle fiche créée dans « en cours » ; nom déjà pris à la racine → _2
  const f = await ctx.newPage(); C.suivre(f, errs, 'F');
  await f.goto(base + '0__FORMULAIRE.html'); await f.waitForTimeout(500);
  await f.evaluate(P => { Object.keys(P).forEach(k => document.getElementById(k).value = P[k]); }, Object.assign({ nom: 'NOUVEAU Bruno', dossier: 'B1' }, fini));
  await f.click('#m-barre .m-bt'); await f.waitForTimeout(600);
  const f2 = await ctx.newPage(); C.suivre(f2, errs, 'F2');
  await f2.goto(base + '0__FORMULAIRE.html'); await f2.waitForTimeout(500);
  await f2.evaluate(P => { Object.keys(P).forEach(k => document.getElementById(k).value = P[k]); }, Object.assign({ nom: 'RACINE Alice', dossier: 'A1' }, fini));
  await f2.click('#m-barre .m-bt'); await f2.waitForTimeout(600);
  let liste = await C.listerM(f);
  ok(liste.includes('en cours/Fiche_B1_NOUVEAU_Bruno.html') && !liste.includes('Fiche_B1_NOUVEAU_Bruno.html'), 'Formulaire : nouvelle fiche créée dans « en cours »');
  ok(liste.includes('en cours/Fiche_A1_RACINE_Alice_2.html') && (f2._dialogs || []).some(d => /existe déjà/.test(d)), 'Formulaire : nom déjà pris à la racine → « _2 » dans « en cours », avec avertissement');
  ok(/M:\\patients\\en cours\\Fiche_B1_NOUVEAU_Bruno\.html/.test(await f.textContent('#m-barre')), 'Formulaire : bandeau « M:\\patients\\en cours\\… »');
  await f.fill('#notes', 'Modifiée après création'); await f.evaluate(() => mEnregistrer('test').then(() => M.chaine));
  ok(/Modifiée après création/.test((await C.lireM(f, 'en cours/Fiche_B1_NOUVEAU_Bruno.html')).texte), 'Formulaire : enregistrement automatique dans « en cours »');
  await f.close(); await f2.close();

  // 2. RT.html lit la racine et « en cours »
  const rt = await ctx.newPage(); C.suivre(rt, errs, 'RT');
  await rt.goto(base + 'RT.html'); await rt.waitForTimeout(2000);
  const src = await rt.evaluate(() => patients.map(p => p.nom + ' → ' + p._sourceFile).sort());
  // Une carte par traitement (17/12/2026) : Denis (2025 à la racine, 2026 dans « en cours ») et Alice (racine + « _2 ») ont deux cartes
  ok(src.length === 6 && src.includes('NOUVEAU Bruno → en cours/Fiche_B1_NOUVEAU_Bruno.html') && src.includes('SUITE Chloe → en cours/Fiche_C1_SUITE_Chloe.html')
     && src.includes('DOUBLE Denis → en cours/Fiche_D1_DOUBLE_Denis.html') && src.includes('DOUBLE Denis → Fiche_D1_DOUBLE_Denis.html')
     && src.includes('RACINE Alice → Fiche_A1_RACINE_Alice.html') && src.includes('RACINE Alice → en cours/Fiche_A1_RACINE_Alice_2.html'), 'RT.html : fiches de la racine et de « en cours » dans le Récap, une carte par traitement');
  console.log('   ' + src.join(' ; '));
  const id = nom => rt.evaluate(n => patients.find(p => p.nom === n).id, nom);
  // Ligne Excel et chemin copié pour une fiche de « en cours »
  const excel = await rt.evaluate(async i => { let t = null; navigator.clipboard.writeText = async s => { t = s; }; await copierLigneExcel(i, document.createElement('button')); return t; }, await id('NOUVEAU Bruno'));
  ok(excel && excel.split('\t')[2] === 'NOUVEAU Bruno', 'RT.html : « Copier la ligne Excel » pour une fiche de « en cours »');
  const chemin = await rt.evaluate(async i => { let t = null; navigator.clipboard.writeText = async s => { t = s; }; copyFichePath(document.createElement('button'), i); await new Promise(r => setTimeout(r, 50)); return t; }, await id('NOUVEAU Bruno'));
  ok(chemin === 'M:\\patients\\en cours\\Fiche_B1_NOUVEAU_Bruno.html', 'RT.html : chemin copié ' + chemin);
  // Recherche « Patient déjà traité » : dossier « en cours » parcouru
  const rech = await rt.evaluate(async () => { await rechIndexer(() => {}); return Object.keys(INDEX.recherche); });
  ok(rech.includes('en cours/Fiche_C1_SUITE_Chloe.html') && rech.includes('Fiche_A1_RACINE_Alice.html'), 'RT.html : la recherche parcourt « en cours » et la racine');

  // 3. Classer : depuis « en cours », depuis la racine, et les deux à la fois
  const classer = nom => rt.evaluate(async n => { const p = patients.find(x => x.nom === n); p._clotureCourrier = true; p._clotureExcel = true; await classerPatient(p.id); }, nom);
  const classerTous = async nom => { while (await rt.evaluate(n => patients.some(x => x.nom === n), nom)) await classer(nom); };
  await classer('NOUVEAU Bruno'); liste = await C.listerM(rt);
  ok(liste.includes('fin de ttt faite/Fiche_B1_NOUVEAU_Bruno.html') && !liste.includes('en cours/Fiche_B1_NOUVEAU_Bruno.html'), 'Classer une fiche de « en cours » → « fin de ttt faite »');
  await classer('RACINE Alice'); liste = await C.listerM(rt);
  ok(liste.filter(n => /^fin de ttt faite\/Fiche_A1_/.test(n)).length === 1 && liste.filter(n => /^(en cours\/)?Fiche_A1_/.test(n)).length === 1
     && await rt.evaluate(() => patients.filter(x => x.nom === 'RACINE Alice').length === 1), 'Classer un traitement : l\'autre traitement du même patient reste en place et dans le Récap');
  await classerTous('RACINE Alice'); liste = await C.listerM(rt);
  ok(liste.includes('fin de ttt faite/Fiche_A1_RACINE_Alice.html') && liste.includes('fin de ttt faite/Fiche_A1_RACINE_Alice_2.html')
     && !liste.includes('Fiche_A1_RACINE_Alice.html') && !liste.includes('en cours/Fiche_A1_RACINE_Alice_2.html'), 'Classer le second : les deux fiches du patient sont dans « fin de ttt faite »');
  await classerTous('DOUBLE Denis'); liste = await C.listerM(rt);
  ok(liste.includes('fin de ttt faite/Fiche_D1_DOUBLE_Denis.html') && liste.some(n => /^fin de ttt faite\/Fiche_D1_DOUBLE_Denis \(2\)\.html$/.test(n))
     && !liste.some(n => /^(en cours\/)?Fiche_D1/.test(n)), 'Classer : même nom à la racine et dans « en cours » → pas d\'écrasement, « (2) »');

  // 4. Sans suite, Réactiver (retour dans « en cours »), Supprimer (corbeille)
  await rt.evaluate(async () => { mettreSansSuite(patients.find(x => x.nom === 'SUITE Chloe').id); });
  await rt.waitForTimeout(200); await rt.click('.rt-ok'); await rt.waitForTimeout(1200);
  liste = await C.listerM(rt);
  ok(liste.includes('sans ttt/Fiche_C1_SUITE_Chloe.html') && !liste.includes('en cours/Fiche_C1_SUITE_Chloe.html'), 'Sans suite depuis « en cours » → « sans ttt »');
  await rt.evaluate(async () => { await reactiver(SANS_SUITE.findIndex(s => s.fiche.nom === 'SUITE Chloe')); });
  liste = await C.listerM(rt);
  ok(liste.includes('en cours/Fiche_C1_SUITE_Chloe.html') && await rt.evaluate(() => patients.some(p => p._sourceFile === 'en cours/Fiche_C1_SUITE_Chloe.html')), 'Réactiver → retour dans « en cours » et dans le Récap');
  await rt.evaluate(async () => { await supprimerPatient(patients.find(x => x.nom === 'SUITE Chloe').id); });
  liste = await C.listerM(rt);
  ok(liste.includes('_rt/corbeille/Fiche_C1_SUITE_Chloe.html') && !liste.includes('en cours/Fiche_C1_SUITE_Chloe.html'), 'Supprimer une fiche de « en cours » → corbeille');
  ok(await rt.evaluate(() => patients.filter(p => p._sourceFile).length === 0), 'Récap vide après classement et suppression');
  await rt.screenshot({ path: C.OUT + '/en_cours.png' });

  console.log('\nERREURS JS :', errs.filter(e => !/net::/.test(e)));
  await b.close(); srv.close();
})();
