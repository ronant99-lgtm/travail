// Une carte du Récap par traitement (RT.html, 17/12/2026). Cas de l'utilisateur : un patient « en attente ttt »
// pour qui on lance « Nouveau traitement pour ce patient ». Avant, le Récap ne gardait qu'une carte par patient
// (la fiche enregistrée en dernier) : le traitement en attente disparaissait. Patients FICTIFS uniquement.
const C = require('./commun.js');
const PORT = 8792, base = 'http://127.0.0.1:' + PORT + '/patients/';
let ko = 0;
const ok = (c, m) => { console.log((c ? '✅ ' : '❌ ') + m); if (!c) ko++; };
const jour = n => { const d = new Date(Date.now() + n * 864e5); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); };
(async () => {
  const srv = C.serveur(PORT), { b, ctx } = await C.navigateur(), errs = [];
  const g = await ctx.newPage(); C.suivre(g, errs, 'gen');
  await g.goto(base + '0__FORMULAIRE.html'); await C.preparerM(g); await g.reload();
  const v2 = P => g.evaluate(P => { Object.keys(P).forEach(k => { const el = document.getElementById(k); if (el) el.value = P[k]; }); return ficheV2(serialiserDonnees(null)); }, P);
  // Ancienne fiche (Formulaire v77 et avant) : pas de repère « fiche-rt » ; ses versions ont la même date de consultation
  const v1 = async P => (await v2(P)).replace('<meta name="fiche-rt" content="2">', '');
  await g.evaluate(async () => { const d = await (await navigator.storage.getDirectory()).getDirectoryHandle('patients');
    for (const n of ['en cours', 'fin de ttt faite', 'sans ttt']) await d.getDirectoryHandle(n, { create: true }); });
  const X = 'en cours/Fiche_X1_ESSAI_Xavier.html';
  await C.ecrireM(g, X, await v2({ nom: 'ESSAI Xavier', dossier: 'X1', ddn: '1960-03-03', 'date-consult': jour(-20), 'date-sd': jour(-10), 'date-debut': jour(30), 'dose-tot': '30', 'nb-seances': '10', 'loc-hr': 'Rachis' }));
  // Anciennes fiches à la racine : deux versions du même traitement (V1), et deux traitements (V2)
  await g.reload(); await C.ecrireM(g, 'Fiche_V1_VIEUX_Victor.html', await v1({ nom: 'VIEUX Victor', dossier: 'V1', 'date-consult': jour(-60), 'date-sd': jour(-50), 'dose-tot': '20' }));
  await g.waitForTimeout(50); await g.reload(); await C.ecrireM(g, 'Fiche_V1_VIEUX_Victor_v2.html', await v1({ nom: 'VIEUX Victor', dossier: 'V1', 'date-consult': jour(-60), 'date-sd': jour(-50), 'date-debut': jour(-40), 'date-fin': jour(-30), 'dose-tot': '20' }));
  await g.reload(); await C.ecrireM(g, 'Fiche_V2_VIEUX_Wanda.html', await v1({ nom: 'VIEUX Wanda', dossier: 'V2', 'date-consult': jour(-90), 'date-sd': jour(-80), 'dose-tot': '20' }));
  await g.reload(); await C.ecrireM(g, 'Fiche_V2_VIEUX_Wanda_bis.html', await v1({ nom: 'VIEUX Wanda', dossier: 'V2', 'date-consult': jour(-5), 'dose-tot': '8' }));

  // 1. Récap : Xavier en dosimétrie ; validation de la dosimétrie (« En attente ttt ») et notes faites dans le Récap
  const rt = await ctx.newPage(); C.suivre(rt, errs, 'RT');
  await rt.goto(base + 'RT.html'); await rt.waitForTimeout(2000);
  const cartes = nom => rt.evaluate(n => patients.filter(p => p.nom === n).map(p => ({ f: p._sourceFile, g: groupeAffichage(p), med: p.medecin, alerte: p.alerte })).sort((a, b) => a.f < b.f ? -1 : 1), nom);
  ok((await cartes('ESSAI Xavier')).length === 1 && (await cartes('ESSAI Xavier'))[0].g === 'dosimetrie', '1 carte pour Xavier, en dosimétrie');
  await rt.evaluate(() => { const p = patients.find(x => x.nom === 'ESSAI Xavier'); p.step_dosimetrie = 'fait'; p.medecin = 'Dr Test'; p.alerte = 'Masque à refaire'; savePatients(patients); renderAll(); applyFilters(); });
  ok((await cartes('ESSAI Xavier'))[0].g === 'attente', 'dosimétrie validée : Xavier « En attente ttt »');
  const v = await cartes('VIEUX Victor'), w = await cartes('VIEUX Wanda');
  ok(v.length === 1 && v[0].f === 'Fiche_V1_VIEUX_Victor_v2.html', 'ancienne fiche recopiée (même date de consultation) : une carte, la version la plus récente');
  ok(w.length === 2, 'anciennes fiches de deux consultations différentes : deux cartes');

  // 2. « Nouveau traitement pour ce patient » depuis la fiche en attente, enregistré dans M:
  const f = await ctx.newPage(); C.suivre(f, errs, 'F');
  await f.goto(base + '0__FORMULAIRE.html?reprise=' + encodeURIComponent(X)); await f.waitForFunction(() => document.getElementById('nom').value, null, { timeout: 8000 });
  await f.evaluate(P => { Object.keys(P).forEach(k => document.getElementById(k).value = P[k]); }, { 'date-consult': jour(0), 'loc-hr': 'Fémur', 'dose-tot': '8', 'nb-seances': '1' });
  await f.click('#m-barre .m-bt'); await f.waitForTimeout(700);
  const liste = await C.listerM(f);
  ok(liste.includes('en cours/Fiche_X1_ESSAI_Xavier_2.html') && liste.includes(X), 'nouvelle fiche « _2 » dans « en cours », la fiche en attente intacte');
  await rt.evaluate(() => relireFiches()); await rt.waitForTimeout(1500);
  let x = await cartes('ESSAI Xavier');
  ok(x.length === 2, 'Récap : deux cartes pour Xavier (' + x.map(c => c.f + ' ' + c.g).join(' ; ') + ')');
  ok(x[0].f === X && x[0].g === 'attente' && x[0].med === 'Dr Test' && x[0].alerte === 'Masque à refaire', 'traitement en attente : toujours « En attente ttt », médecin et alerte gardés');
  ok(x[1].f === 'en cours/Fiche_X1_ESSAI_Xavier_2.html' && x[1].g === 'suivi' && !x[1].med, 'nouveau traitement : carte à part, en consultation');

  // 3. La fiche en attente est réenregistrée (Formulaire) : pas de bascule entre les deux cartes
  await g.reload(); await g.waitForTimeout(300);
  await C.ecrireM(g, X, await v2({ nom: 'ESSAI Xavier', dossier: 'X1', ddn: '1960-03-03', 'date-consult': jour(-20), 'date-sd': jour(-10), 'date-debut': jour(30), 'dose-tot': '30', 'nb-seances': '10', 'loc-hr': 'Rachis', notes: 'modifiée' }));
  await rt.evaluate(() => relireFiches()); await rt.waitForTimeout(1500);
  x = await cartes('ESSAI Xavier');
  ok(x.length === 2 && x[0].f === X && x[0].g === 'attente' && x[0].med === 'Dr Test' && x[1].g === 'suivi', 'fiche en attente réenregistrée : chaque carte garde son traitement');

  // 4. Récap enregistré avant le 17/12/2026 (cartes sans repère de format) : pas de carte en double
  await rt.evaluate(() => { patients.forEach(p => { delete p._format2; }); savePatients(patients); });
  await rt.evaluate(() => relireFiches()); await rt.waitForTimeout(1500);
  ok((await cartes('ESSAI Xavier')).length === 2 && (await cartes('VIEUX Victor')).length === 1 && (await cartes('VIEUX Wanda')).length === 2, 'cartes d\'un Récap plus ancien : rattachées sans doublon');

  // 5. Sans suite, Réactiver, Classer : seulement le traitement concerné
  await rt.evaluate(() => mettreSansSuite(patients.find(p => p._sourceFile === 'en cours/Fiche_X1_ESSAI_Xavier_2.html').id));
  await rt.waitForTimeout(200); await rt.click('.rt-ok'); await rt.waitForTimeout(1500);
  let l = await C.listerM(rt);
  ok(l.includes('sans ttt/Fiche_X1_ESSAI_Xavier_2.html') && l.includes(X), 'Sans suite du nouveau traitement : seule sa fiche est déplacée');
  x = await cartes('ESSAI Xavier');
  ok(x.length === 1 && x[0].f === X && x[0].g === 'attente' && x[0].med === 'Dr Test', 'la carte du traitement en attente reste, inchangée');
  ok(await rt.evaluate(() => SANS_SUITE.filter(s => s.fiche.nom === 'ESSAI Xavier').length === 1), 'liste « Sans suite » : le nouveau traitement');
  await rt.evaluate(async () => { await reactiver(SANS_SUITE.findIndex(s => s.fiche.nom === 'ESSAI Xavier')); });
  x = await cartes('ESSAI Xavier');
  ok(x.length === 2 && x[1].f === 'en cours/Fiche_X1_ESSAI_Xavier_2.html', 'Réactiver : la seconde carte revient');
  await rt.evaluate(async f => { const p = patients.find(x => x._sourceFile === f); p._clotureCourrier = true; p._clotureExcel = true; await classerPatient(p.id); }, X);
  l = await C.listerM(rt);
  ok(l.includes('fin de ttt faite/Fiche_X1_ESSAI_Xavier.html') && l.includes('en cours/Fiche_X1_ESSAI_Xavier_2.html'), 'Classer le premier traitement : le second reste dans « en cours »');
  x = await cartes('ESSAI Xavier');
  ok(x.length === 1 && x[0].f === 'en cours/Fiche_X1_ESSAI_Xavier_2.html', 'Récap : il reste la carte du second traitement');
  // Ancienne fiche recopiée : classer emporte ses versions
  await rt.evaluate(async () => { const p = patients.find(x => x.nom === 'VIEUX Victor'); p._clotureCourrier = true; p._clotureExcel = true; await classerPatient(p.id); });
  l = await C.listerM(rt);
  ok(l.includes('fin de ttt faite/Fiche_V1_VIEUX_Victor.html') && l.includes('fin de ttt faite/Fiche_V1_VIEUX_Victor_v2.html'), 'ancienne fiche : ses deux versions sont classées ensemble');
  await rt.evaluate(async () => { const p = patients.find(x => x._sourceFile === 'Fiche_V2_VIEUX_Wanda_bis.html'); await supprimerPatient(p.id); });
  l = await C.listerM(rt);
  ok(l.includes('_rt/corbeille/Fiche_V2_VIEUX_Wanda_bis.html') && l.includes('Fiche_V2_VIEUX_Wanda.html') && (await cartes('VIEUX Wanda')).length === 1, 'Supprimer un traitement : l\'autre traitement du patient reste');
  await rt.screenshot({ path: C.OUT + '/traitements.png', fullPage: true });

  const e = errs.filter(x => !/net::/.test(x));
  ok(!e.length, 'aucune erreur JavaScript ' + JSON.stringify(e));
  await b.close(); srv.close();
  console.log(ko ? '\n❌ ' + ko + ' échec(s)' : '\n✅ Tout est conforme');
  process.exit(ko ? 1 : 0);
})();
