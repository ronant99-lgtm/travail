// Étape C2 : bibliothèque de templates commune (M:\patients\_rt\templates.json)
const C = require('./commun.js'), fs = require('fs');
const PORT = 8776, base = 'http://127.0.0.1:' + PORT + '/patients/';
const ok = (c, m) => console.log((c ? '✅ ' : '❌ ') + m);
const lib = async (p) => { const f = await C.lireM(p, '_rt/templates.json'); return f && JSON.parse(f.texte); };
(async () => {
  const srv = C.serveur(PORT), { b, ctx } = await C.navigateur(), errs = [];
  const g = await ctx.newPage(); C.suivre(g, errs, 'gen');
  await g.goto(base + '0__FORMULAIRE.html'); await C.preparerM(g); await g.reload();
  const [X, Y] = await g.evaluate(() => { const ids = Object.keys(TEMPLATES); return [ids[0], ids[1]]; });
  // 1. Ancienne fiche (v77) : X en « ANCIENNE VERSION » + un template qu'elle seule possède
  const o = await ctx.newPage(); C.suivre(o, errs, 'v77');
  await o.goto(base + 'anciennes/0__FORMULAIRE_v77.html');
  await o.evaluate(X => {
    TEMPLATES[X].courrier.justification = 'ANCIENNE VERSION';
    TEMPLATES.tpl_ancien_seul = JSON.parse(JSON.stringify(TEMPLATES[X])); TEMPLATES.tpl_ancien_seul.label = 'Ancien seul';
    TEMPLATE_GROUPS[0].ids.push('tpl_ancien_seul'); syncLibraryField();
    document.getElementById('nom').value = 'OLD Lib'; document.getElementById('dossier').value = 'L1';
  }, X);
  const [dl] = await Promise.all([o.waitForEvent('download'), o.evaluate(() => sauvegarderFiche())]);
  await dl.saveAs(C.OUT + '/old_lib.html'); await o.close();
  await C.ecrireM(g, 'Fiche_old.html', fs.readFileSync(C.OUT + '/old_lib.html', 'utf8'));
  await g.waitForTimeout(1200);
  // 2. Fiche récente (nouveau format, encore avec sa copie) : X en « NOUVELLE VERSION », Y supprimé
  ok(/n'existe pas encore/.test(await g.textContent('#m-barre')), '1 bandeau : bibliothèque commune pas encore créée');
  await g.evaluate(({ X, Y }) => { TEMPLATES[X].courrier.justification = 'NOUVELLE VERSION'; delete TEMPLATES[Y];
    TEMPLATE_GROUPS.forEach(gr => { gr.ids = gr.ids.filter(i => i !== Y); }); syncLibraryField(); }, { X, Y });
  await g.fill('#nom', 'NEW Lib'); await g.fill('#dossier', 'L2'); await g.click('#m-barre .m-bt.prim'); await g.waitForTimeout(500);
  const avantCreation = await C.lireM(g, 'en cours/Fiche_L2_NEW_Lib.html');
  ok(/id="template-library"/.test(avantCreation.texte), '2 tant que la bibliothèque commune n\'existe pas, la fiche garde sa copie');
  // 3. Création à partir des fiches
  await g.click('text=Créer à partir des fiches de M:'); await g.waitForTimeout(800);
  const rapport = await g.textContent('#m-voile-texte');
  console.log('--- rapport ---\n' + rapport + '\n---');
  await g.click('text=Créer la bibliothèque commune'); await g.waitForTimeout(600);
  let L = await lib(g);
  const aTrier = (L.groups.find(x => /À trier/.test(x.label)) || { ids: [] }).ids;
  ok(L && L.templates[X].courrier.justification === 'NOUVELLE VERSION' && L.templates.tpl_ancien_seul && L.templates[Y]
     && aTrier.includes('tpl_ancien_seul') && aTrier.includes(Y), '3 templates.json créé : version la plus récente gardée, anciens ajoutés « À trier » (' + Object.keys(L.templates).length + ' templates)');
  ok(/2 template\(s\) présent\(s\) seulement/.test(rapport) && /1 template\(s\) avec une autre version/.test(rapport), '3 rapport : 2 repris, 1 différence signalée');
  await g.evaluate(() => mEnregistrer('test').then(() => M.chaine));
  const apresCreation = await C.lireM(g, 'en cours/Fiche_L2_NEW_Lib.html');
  ok(apresCreation.texte === avantCreation.texte, '3 la création ne réécrit pas la fiche ouverte');
  ok(!/n'existe pas encore/.test(await g.textContent('#m-barre')), '3 bandeau à jour');
  // 4. Fiche rouverte : bibliothèque commune ; modifiée → plus de copie dans la fiche
  const t1 = await C.ouvrirFiche(ctx, base, 'en cours/Fiche_L2_NEW_Lib.html', errs);
  ok(await t1.evaluate(() => !!TEMPLATES.tpl_ancien_seul && JSON.parse(document.getElementById('template-library').value).format === 1), '4 fiche rouverte avec la bibliothèque commune');
  await t1.fill('#notes', 'modif'); await t1.evaluate(() => mEnregistrer('test').then(() => M.chaine));
  const fl = await C.lireM(t1, 'en cours/Fiche_L2_NEW_Lib.html');
  ok(!/id="template-library"/.test(fl.texte) && fl.texte.length < 20000, '4 fiche enregistrée sans copie de la bibliothèque : ' + Math.round(fl.texte.length / 1024) + ' Ko (avant : ' + Math.round(avantCreation.texte.length / 1024) + ' Ko)');
  // 5. Éditeur : enregistrement immédiat + copie de la version précédente
  const avantEd = (await C.lireM(t1, '_rt/templates.json')).texte;
  await t1.evaluate(X => { toggleTemplateEditor(); editorLoad(X); document.getElementById('ed-label').value = 'X modifié'; editorSave(); }, X);
  await t1.waitForTimeout(600);
  L = await lib(t1);
  const sv = (await C.listerM(t1)).filter(n => n.startsWith('_rt/sauvegardes/templates/'));
  ok(L.templates[X].label === 'X modifié' && sv.length === 1 && (await C.lireM(t1, sv[0])).texte === avantEd, '5 éditeur → templates.json mis à jour, version précédente gardée (' + sv[0] + ')');
  ok(/bibliothèque commune/.test(await t1.textContent('#ed-status')), '5 message : ' + await t1.textContent('#ed-status'));
  // 6. Deux onglets : la modification de l'onglet resté en retard n'écrase rien
  const t2 = await ctx.newPage(); C.suivre(t2, errs, 't2');
  await t2.goto(base + '0__FORMULAIRE.html'); await t2.waitForTimeout(800);
  await t1.evaluate(X => { editorLoad(X); document.getElementById('ed-label').value = 'X modifié 2'; editorSave(); }, X); await t1.waitForTimeout(600);
  await t2.evaluate(X => { toggleTemplateEditor(); editorLoad(X); document.getElementById('ed-label').value = 'X conflit'; editorSave(); }, X); await t2.waitForTimeout(800);
  L = await lib(t2);
  ok(L.templates[X].label === 'X modifié 2' && /autre onglet/.test(await t2.textContent('#ed-status')) && await t2.evaluate(X => TEMPLATES[X].label, X) === 'X modifié 2',
     '6 onglet en retard : rien d\'écrasé, version à jour rechargée');
  // 7. Retour sur un onglet : bibliothèque modifiée ailleurs → rechargée
  L.templates[X].label = 'Externe'; await C.ecrireM(t1, '_rt/templates.json', JSON.stringify(L));
  await t1.evaluate(() => { document.dispatchEvent(new Event('visibilitychange')); }); await t1.waitForTimeout(600);
  ok(await t1.evaluate(X => TEMPLATES[X].label, X) === 'Externe', '7 retour sur l\'onglet : bibliothèque rechargée');
  // 8. Template supprimé : la fiche qui l'utilisait le garde affiché
  await t1.evaluate(() => { document.getElementById('template-select').value = 'tpl_ancien_seul'; });
  await t1.fill('#notes', 'avec template'); await t1.evaluate(() => mEnregistrer('test').then(() => M.chaine));
  await t1.evaluate(() => { editorLoad('tpl_ancien_seul'); editorDelete(); }); await t1.waitForTimeout(600);
  ok(!(await lib(t1)).templates.tpl_ancien_seul, '8 template supprimé de la bibliothèque commune');
  const t3 = await C.ouvrirFiche(ctx, base, 'en cours/Fiche_L2_NEW_Lib.html', errs);
  ok(await t3.evaluate(() => { const s = document.getElementById('template-select'); return s.value + ' / ' + s.options[s.selectedIndex].text; }) === 'tpl_ancien_seul / Ancien seul', '8 la fiche garde son template (supprimé) affiché');
  await t3.close(); await t2.close();
  // 9. Fichier abîmé : jamais réécrit
  await C.ecrireM(t1, '_rt/templates.json', '{ abîmé');
  const t4 = await ctx.newPage(); C.suivre(t4, errs, 't4'); await t4.goto(base + '0__FORMULAIRE.html'); await t4.waitForTimeout(800);
  ok(/illisible/.test(await t4.textContent('#m-barre')), '9 bandeau : templates.json illisible');
  await t4.evaluate(X => { toggleTemplateEditor(); editorLoad(Object.keys(TEMPLATES)[0]); document.getElementById('ed-label').value = 'tentative'; editorSave(); }, X); await t4.waitForTimeout(500);
  ok((await C.lireM(t4, '_rt/templates.json')).texte === '{ abîmé' && /pas enregistré/.test(await t4.textContent('#ed-status')), '9 éditeur : rien n\'est réécrit');
  // 10. Poste où M: n'est pas encore autorisé : bibliothèque intégrée, bouton pour charger celle de M:
  const ctx2 = await b.newContext(); const t5 = await ctx2.newPage(); C.suivre(t5, errs, 't5');
  await t5.goto(base + '0__FORMULAIRE.html'); await t5.waitForTimeout(500);
  ok(/version intégrée/.test(await t5.textContent('#m-barre')), '10 sans accès à M: : « version intégrée » + bouton');
  console.log('\nERREURS JS :', errs);
  await b.close(); srv.close();
})();
