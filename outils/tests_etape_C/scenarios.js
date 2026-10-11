const C = require('./commun.js'), fs = require('fs'), path = require('path');
const PORT = 8774, base = 'http://127.0.0.1:' + PORT + '/patients/';
const ok = (c, m) => console.log((c ? '✅ ' : '❌ ') + m);
const enreg = p => p.evaluate(() => mEnregistrer('test').then(() => M.chaine));
const cacher = p => p.evaluate(() => { Object.defineProperty(document, 'visibilityState', { get: () => 'hidden', configurable: true }); document.dispatchEvent(new Event('visibilitychange')); return new Promise(r => setTimeout(r, 300)).then(() => M.chaine); });
(async () => {
  const srv = C.serveur(PORT), { b, ctx } = await C.navigateur(), errs = [];
  const p = await ctx.newPage(); C.suivre(p, errs, 'S1');
  await p.goto(base + '0__FORMULAIRE.html'); await C.preparerM(p); await p.reload();
  // S1. Création
  ok(/pas encore enregistrée/.test(await p.textContent('#m-barre')), 'S1 bandeau « pas encore enregistrée » sur un Formulaire vierge');
  await p.fill('#nom', 'DUPONT Jean'); await p.fill('#dossier', 'Z1'); await p.fill('#dose-tot', '60');
  await p.click('#m-barre .m-bt'); await p.waitForTimeout(500);
  let liste = await C.listerM(p);
  ok(liste.includes('Fiche_Z1_DUPONT_Jean.html'), 'S1 fiche créée à la racine : ' + liste.join(', '));
  ok(/fiche=Fiche_Z1_DUPONT_Jean.html/.test(p.url()), 'S1 adresse mise à jour (rechargement = même fiche)');
  ok(/Enregistrée à/.test(await p.textContent('#m-barre')), 'S1 bandeau : ' + (await p.textContent('#m-barre')).trim());
  let f1 = await C.lireM(p, 'Fiche_Z1_DUPONT_Jean.html');
  ok(f1.texte.length < 100000 && /id="fiche-donnees"/.test(f1.texte) && /id="page-saisie"/.test(f1.texte), 'S1 nouveau format, ' + Math.round(f1.texte.length / 1024) + ' Ko');
  // S2. Enregistrement en quittant l'onglet + copie du jour
  await p.fill('#notes', 'Note S2');
  await cacher(p);
  let f2 = await C.lireM(p, 'Fiche_Z1_DUPONT_Jean.html');
  ok(/Note S2/.test(f2.texte), 'S2 enregistré en quittant l\'onglet');
  liste = await C.listerM(p);
  const sv = liste.find(n => /^_rt\/sauvegardes\/fiches\/\d{4}-\d{2}-\d{2}\/Fiche_Z1_DUPONT_Jean.html$/.test(n));
  ok(sv && (await C.lireM(p, sv)).texte === f1.texte, 'S2 copie du jour = version précédente (' + sv + ')');
  await p.fill('#notes', 'Note S2 bis'); await enreg(p);
  ok((await C.lireM(p, sv)).texte === f1.texte, 'S2 une seule copie par jour (la copie n\'est pas remplacée)');
  // S3. Même nom → _2
  const p3 = await ctx.newPage(); C.suivre(p3, errs, 'S3');
  await p3.goto(base + '0__FORMULAIRE.html'); await p3.fill('#nom', 'DUPONT Jean'); await p3.fill('#dossier', 'Z1');
  await p3.click('#m-barre .m-bt'); await p3.waitForTimeout(500);
  liste = await C.listerM(p3);
  ok(liste.includes('Fiche_Z1_DUPONT_Jean_2.html') && (p3._dialogs || []).some(d => /existe déjà/.test(d)), 'S3 nom déjà pris → _2, avec avertissement');
  await p3.close();
  // S4. Double-clic sur une fiche dans un sous-dossier (lanceur)
  await C.ecrireM(p, 'fin de ttt faite/Fiche_lanceur.html', f2.texte);
  fs.mkdirSync(C.SRV + '/patients/fin de ttt faite', { recursive: true });
  fs.writeFileSync(C.SRV + '/patients/fin de ttt faite/Fiche_lanceur.html', f2.texte);
  const p4 = await ctx.newPage(); C.suivre(p4, errs, 'S4');
  await p4.goto(base + 'fin%20de%20ttt%20faite/Fiche_lanceur.html');
  await p4.waitForFunction(() => typeof M !== 'undefined' && M.lien, null, { timeout: 8000 });
  ok(/0__FORMULAIRE\.html\?fiche=fin%20de%20ttt%20faite%2FFiche_lanceur\.html/.test(p4.url()) && await p4.inputValue('#nom') === 'DUPONT Jean', 'S4 double-clic → Formulaire avec la fiche (' + p4.url().split('/').pop() + ')');
  await p4.close();
  // S5. Conflit : même fiche ouverte dans deux onglets
  const a = await C.ouvrirFiche(ctx, base, 'Fiche_Z1_DUPONT_Jean.html', errs);
  const c = await C.ouvrirFiche(ctx, base, 'Fiche_Z1_DUPONT_Jean.html', errs);
  await a.fill('#notes', 'Version onglet A'); await enreg(a);
  await c.fill('#notes', 'Version onglet C'); await enreg(c);
  const f5 = await C.lireM(c, 'Fiche_Z1_DUPONT_Jean.html');
  ok(/Version onglet A/.test(f5.texte) && !/Version onglet C/.test(f5.texte) && /modifiée ailleurs/.test(await c.textContent('#m-barre')), 'S5 conflit détecté, rien écrasé : ' + (await c.textContent('#m-barre')).slice(0, 70));
  await c.close();
  // S6. Identité changée
  await a.fill('#nom', 'MARTIN Paul'); await enreg(a);
  let f6 = await C.lireM(a, 'Fiche_Z1_DUPONT_Jean.html');
  ok(/DUPONT Jean/.test(f6.texte) && /a changé/.test(await a.textContent('#m-barre')), 'S6 changement de nom → enregistrement suspendu');
  await a.fill('#nom', 'DUPONT Jean-Marc');   // correction
  await a.click('text=C\'est une correction'); await a.evaluate(() => M.chaine);
  f6 = await C.lireM(a, 'Fiche_Z1_DUPONT_Jean.html');
  ok(/DUPONT Jean-Marc/.test(f6.texte), 'S6 « correction » → enregistré dans la même fiche');
  await a.fill('#nom', 'BERNARD Luc'); await a.fill('#dossier', 'Z2'); await enreg(a);
  await a.click('text=C\'est un autre patient'); await a.waitForTimeout(600);
  liste = await C.listerM(a);
  f6 = await C.lireM(a, 'Fiche_Z1_DUPONT_Jean.html');
  ok(liste.includes('Fiche_Z2_BERNARD_Luc.html') && /DUPONT Jean-Marc/.test(f6.texte) && !/BERNARD/.test(f6.texte), 'S6 « autre patient » → nouvelle fiche, l\'ancienne intacte');
  await a.close();
  // S7. « Nouvelle fiche » sur une fiche ouverte
  const n = await C.ouvrirFiche(ctx, base, 'Fiche_Z1_DUPONT_Jean.html', errs);
  await n.fill('#notes', 'Dernière saisie avant nouvelle fiche');
  await n.click('text=Nouvelle fiche'); await n.waitForTimeout(500);
  const f7 = await C.lireM(n, 'Fiche_Z1_DUPONT_Jean.html');
  ok(/Dernière saisie avant nouvelle fiche/.test(f7.texte) && await n.inputValue('#nom') === '' && await n.evaluate(() => M.lien === null) && !/fiche=/.test(n.url()), 'S7 « Nouvelle fiche » : dernière saisie enregistrée, formulaire vidé et détaché');
  await n.fill('#nom', 'AUTRE Patient'); await n.fill('#dossier', 'Z3'); await enreg(n);
  ok(/DUPONT Jean-Marc/.test((await C.lireM(n, 'Fiche_Z1_DUPONT_Jean.html')).texte), 'S7 la fiche précédente n\'est pas écrasée par le nouveau patient');
  await n.close();
  // S8. Fermeture avec des modifications non enregistrées
  const fe = await C.ouvrirFiche(ctx, base, 'Fiche_Z1_DUPONT_Jean.html', errs);
  await fe.fill('#notes', 'Saisie juste avant fermeture');
  await fe.close({ runBeforeUnload: true }); await p.waitForTimeout(800);
  ok((fe._dialogs || []).some(d => /^beforeunload/.test(d)), 'S8 alerte à la fermeture');
  console.log('ℹ️ S8 écriture lancée à la fermeture terminée dans ce test :', /Saisie juste avant fermeture/.test((await C.lireM(p, 'Fiche_Z1_DUPONT_Jean.html')).texte), '(dans Edge, l\'alerte laisse le temps de finir)');
  // S9. Autorisation à redonner (Edge redémarré)
  const pa = await ctx.newPage(); C.suivre(pa, errs, 'S9');
  await pa.addInitScript(() => {
    const q = FileSystemHandle.prototype.queryPermission;
    let accorde = false;
    FileSystemHandle.prototype.queryPermission = async function() { return accorde ? 'granted' : 'prompt'; };
    FileSystemHandle.prototype.requestPermission = async function() { accorde = true; return 'granted'; };
  });
  await pa.goto(base + '0__FORMULAIRE.html?fiche=Fiche_Z1_DUPONT_Jean.html'); await pa.waitForTimeout(800);
  const voile = await pa.textContent('#m-voile-texte');
  await pa.click('#m-voile-boutons button'); await pa.waitForFunction(() => M.lien, null, { timeout: 5000 });
  ok(/Autoriser/.test(voile) && await pa.inputValue('#nom') === 'DUPONT Jean-Marc', 'S9 « Autoriser » puis fiche ouverte');
  await pa.close();
  // S10. Fiche introuvable
  const pi = await ctx.newPage(); C.suivre(pi, errs, 'S10');
  await pi.goto(base + '0__FORMULAIRE.html?fiche=Fiche_absente.html'); await pi.waitForTimeout(800);
  const t10 = await pi.textContent('#m-voile-texte');
  await pi.click('text=Continuer sans la fiche'); await pi.waitForTimeout(300);
  ok(/introuvable/.test(t10) && await pi.evaluate(() => document.getElementById('m-voile').style.display === 'none' && !M.lien), 'S10 fiche introuvable → message, puis Formulaire vierge utilisable');
  await pi.close();
  // S11. RT.html lit les fiches au nouveau format et les ouvre dans le Formulaire
  const rt = await ctx.newPage(); C.suivre(rt, errs, 'RT');
  await rt.goto(base + 'RT.html'); await rt.waitForTimeout(2500);
  const noms = await rt.evaluate(() => patients.map(x => x.nom + ' → ' + x._sourceFile));
  ok(noms.some(x => /DUPONT Jean-Marc → Fiche_Z1_DUPONT_Jean.html/.test(x)), 'S11 RT.html lit les fiches au nouveau format : ' + noms.join(' ; '));
  const urls = await rt.evaluate(() => { const u = []; window.open = x => { u.push(x); return null; };
    openFicheRT(patients.find(x => /DUPONT/.test(x.nom)).id); ouvrirDansFormulaire(''); ouvrirDansFormulaire('sans ttt/Fiche X.html'); return u; });
  ok(urls[0] === 'file:///M:/patients/0__FORMULAIRE.html?fiche=Fiche_Z1_DUPONT_Jean.html' && urls[1] === 'file:///M:/patients/0__FORMULAIRE.html'
     && urls[2] === 'file:///M:/patients/0__FORMULAIRE.html?fiche=sans%20ttt%2FFiche%20X.html', 'S11 RT « Ouvrir la fiche » / « Nouveau traitement » / sans suite → ' + urls.join(' | '));
  await rt.screenshot({ path: C.OUT + '/rt.png' });
  // S12. Ancienne fiche avec une grosse image PNG : compressée au passage au nouveau format
  const g = await ctx.newPage(); C.suivre(g, errs, 'S12');
  await g.goto(base + 'anciennes/0__FORMULAIRE_v72.html');
  await g.evaluate(() => {
    document.getElementById('nom').value = 'IMAGE Test'; document.getElementById('dossier').value = 'I1';
    const cv = document.createElement('canvas'); cv.width = 1920; cv.height = 1080; const x = cv.getContext('2d'), im = x.createImageData(1920, 1080);
    for (let i = 0; i < im.data.length; i += 4) { im.data[i] = Math.random() * 255; im.data[i + 1] = (i / 4) % 255; im.data[i + 2] = 128; im.data[i + 3] = 255; }
    x.putImageData(im, 0, 0);
    document.getElementById('img-dose').value = cv.toDataURL('image/png');
  });
  const [dl] = await Promise.all([g.waitForEvent('download'), g.evaluate(() => sauvegarderFiche())]);
  const fimg = C.OUT + '/img_v72.html'; await dl.saveAs(fimg); await g.close();
  const timg = fs.readFileSync(fimg, 'utf8');
  await C.ecrireM(p, 'Fiche_image.html', timg);
  const pimg = await C.ouvrirFiche(ctx, base, 'Fiche_image.html', errs);
  await pimg.fill('#notes', 'modif'); await pimg.evaluate(() => mEnregistrer('test').then(() => M.chaine));
  const vimg = (await C.lireM(pimg, 'Fiche_image.html')).texte;
  ok(/id="img-dose" type="hidden" value="data:image\/jpeg/.test(vimg), 'S12 image recompressée en JPEG : fiche ' + Math.round(timg.length / 1048576 * 10) / 10 + ' Mo → ' + Math.round(vimg.length / 1024) + ' Ko');
  await pimg.close();
  // S13. Fiche déplacée (ex. « Classer » dans RT.html) pendant qu'elle est ouverte : rien n'est recréé
  await C.ecrireM(p, 'Fiche_deplacee.html', f2.texte);
  const dp = await C.ouvrirFiche(ctx, base, 'Fiche_deplacee.html', errs);
  await p.evaluate(async () => { const d = await (await navigator.storage.getDirectory()).getDirectoryHandle('patients'); await d.removeEntry('Fiche_deplacee.html'); });
  await dp.fill('#notes', 'après déplacement'); await dp.evaluate(() => mEnregistrer('test').then(() => M.chaine));
  ok(!(await C.listerM(dp)).includes('Fiche_deplacee.html') && /plus à cet endroit/.test(await dp.textContent('#m-barre')), 'S13 fiche déplacée : pas recréée, message clair');
  await dp.close();
  console.log('\nERREURS JS :', errs.filter(e => !/net::|Failed to load/.test(e)));
  await b.close(); srv.close();
})();
