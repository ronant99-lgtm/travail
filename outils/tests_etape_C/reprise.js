// Étape C3 : « 🔎 Patient déjà traité » dans RT.html, puis « Nouveau traitement pour ce patient »
const C = require('./commun.js'), fs = require('fs');
const PORT = 8777, base = 'http://127.0.0.1:' + PORT + '/patients/';
const ok = (c, m) => console.log((c ? '✅ ' : '❌ ') + m);
const versHttp = u => u.replace('file:///M:/patients/', base);
(async () => {
  const srv = C.serveur(PORT), { b, ctx } = await C.navigateur(), errs = [];
  const g = await ctx.newPage(); C.suivre(g, errs, 'gen');
  await g.goto(base + '0__FORMULAIRE.html'); await C.preparerM(g); await g.reload();
  // Fiches fictives : Y (2 traitements classés, dont une ancienne fiche v77), Z (sans suite), W (en cours)
  const o = await ctx.newPage(); C.suivre(o, errs, 'v77');
  await o.goto(base + 'anciennes/0__FORMULAIRE_v77.html');
  await o.evaluate(() => { const P = { nom: 'REPRISE Yvette', dossier: 'R1', ddn: '1950-05-05', 'loc-hr': 'Sein G', 'dose-tot': '50', 'nb-seances': '25', 'date-debut': '2020-01-06', 'date-fin': '2020-02-14' };
    Object.keys(P).forEach(k => document.getElementById(k).value = P[k]); document.getElementById('sexe').value = 'F';
    // Données cliniques de l'ancienne fiche (2020) : seules les plus récentes doivent être reprises
    document.getElementById('pathologie').value = 'Sein'; document.getElementById('histologie').value = 'carcinome lobulaire';
    document.getElementById('crc-atcd').value = 'HTA, diabète'; document.getElementById('crc-histoire').value = 'Histoire 2020';
    // v96 : correspondant et poids anciens (remplacés par ceux de 2024), pacemaker noté seulement en 2020
    document.getElementById('corresp-nom').value = 'Dr ANCIEN'; document.getElementById('crc-poids').value = '64';
    document.getElementById('mosaic-pm-check').checked = false; document.getElementById('mosaic-pm-detail').value = 'pacemaker posé en 2019'; });
  const [dl] = await Promise.all([o.waitForEvent('download'), o.evaluate(() => sauvegarderFiche())]);
  await dl.saveAs(C.OUT + '/r1_old.html'); await o.close();
  await C.ecrireM(g, 'fin de ttt faite/Fiche_R1_REPRISE_Yvette_40.html', fs.readFileSync(C.OUT + '/r1_old.html', 'utf8'));
  const v2 = async P => g.evaluate(P => { resetForm.call && 0; Object.keys(P).forEach(k => { const el = document.getElementById(k); if (el) el.value = P[k]; }); return ficheV2(serialiserDonnees(null)); }, P);
  // Fiche récente (2024) : pathologie, histologie, métastases (dont une valeur inconnue), CIM-10 avec code cible, histoire de la maladie
  await g.evaluate(() => {
    document.querySelector('input[name="meta-statut"][value="oui"]').checked = true; toggleMeta();
    ['Osseuse', 'Hépatique'].forEach(v => { document.querySelector('.meta-loc[value="' + v + '"]').checked = true; });
    const fausse = document.querySelector('.meta-loc[value="Tronc"]'); fausse.checked = true; fausse.value = 'Locus inconnu';   // localisation d'une autre version
    document.getElementById('cim10-data').value = JSON.stringify([{ c: 'C50.9', role: 'primitif', cible: false, prec: '', lib: 'sein' }, { c: 'C79.5', role: 'secondaire', cible: true, prec: '', lib: 'os' }]);
    // v96 : hôpital absent de la liste actuelle (→ « Autre »), allergie
    document.getElementById('corresp-inst').add(new Option('Clinique Lointaine')); document.getElementById('corresp-inst').value = 'Clinique Lointaine';
    document.getElementById('flag-allergie').checked = true; toggleAllergie(); document.getElementById('allergie-detail').value = 'iode';
  });
  await C.ecrireM(g, 'fin de ttt faite/Fiche_R1_REPRISE_Yvette.html', await v2({ nom: 'REPRISE Yvette', dossier: 'R1', ddn: '1950-05-05', sexe: 'F', 'loc-hr': 'Rachis D8', 'dose-tot': '8', 'nb-seances': '1', 'date-debut': '2024-03-04', 'date-fin': '2024-03-04',
    pathologie: 'Sein', histologie: 'carcinome canalaire', 'crc-histoire': 'Histoire 2024',
    'corresp-nom': 'Dr RECENT', 'crc-taille': '163', 'crc-poids': '61', 'ec-poids': '58.5' }));
  await g.reload();
  await C.ecrireM(g, 'sans ttt/Fiche_Z5_ZETA_Zoe.html', await v2({ nom: 'ZETA Zoé', dossier: 'Z5', ddn: '1970-01-01', 'date-consult': '2025-06-01' }));
  await g.reload();
  await C.ecrireM(g, 'Fiche_W1_WALTER_Willy.html', await v2({ nom: 'WALTER Willy', dossier: 'W1', 'loc-hr': 'Prostate', 'dose-tot': '60', 'nb-seances': '20', 'date-debut': '2026-10-01', 'date-consult': '2026-09-01' }));
  const avant = { a: await C.lireM(g, 'fin de ttt faite/Fiche_R1_REPRISE_Yvette_40.html'), b: await C.lireM(g, 'fin de ttt faite/Fiche_R1_REPRISE_Yvette.html') };
  // RT.html : recherche
  const rt = await ctx.newPage(); C.suivre(rt, errs, 'RT');
  await rt.goto(base + 'RT.html'); await rt.waitForTimeout(2000);
  await rt.click('text=🔎 Patient déjà traité'); await rt.waitForFunction(() => !document.querySelector('.rt-rech-q').disabled, null, { timeout: 15000 });
  const etat1 = await rt.textContent('.rt-rech-etat');
  await rt.fill('.rt-rech-q', 'yvette');
  const res = await rt.textContent('.rt-rech-res');
  ok(/REPRISE Yvette/.test(res) && (res.match(/📄 Ouvrir/g) || []).length === 2 && /Classé/.test(res) && /du 04\/03\/2024 au 04\/03\/2024 — Rachis D8 — 8 Gy \/ 1 fr/.test(res) && /du 06\/01\/2020 au 14\/02\/2020 — Sein G — 50 Gy \/ 25 fr/.test(res),
     'RT recherche « yvette » : 1 patient, 2 traitements classés (y compris l\'ancienne fiche v77)');
  console.log('   ' + etat1 + ' | ' + res.replace(/\s+/g, ' ').slice(0, 220));
  await rt.fill('.rt-rech-q', 'R1'); ok(/REPRISE Yvette/.test(await rt.textContent('.rt-rech-res')), 'RT recherche par n° de dossier');
  await rt.fill('.rt-rech-q', 'zoe'); ok(/ZETA Zoé/.test(await rt.textContent('.rt-rech-res')) && /Sans suite/.test(await rt.textContent('.rt-rech-res')), 'RT recherche sans accent → fiche « sans suite » (consultation)');
  await rt.fill('.rt-rech-q', 'walter'); ok(/En cours/.test(await rt.textContent('.rt-rech-res')), 'RT recherche → fiche en cours');
  await rt.fill('.rt-rech-q', 'yvette');
  const urls = await rt.evaluate(() => { const u = []; window.open = x => { u.push(x); return null; }; document.querySelector('.rt-rech-pat .btn-primary').click(); return u; });
  ok(urls.length === 1 && /0__FORMULAIRE\.html\?reprise=fin%20de%20ttt%20faite%2FFiche_R1_REPRISE_Yvette\.html&reprise=fin%20de%20ttt%20faite%2FFiche_R1_REPRISE_Yvette_40\.html$/.test(urls[0]), 'RT « Nouveau traitement pour ce patient » → ' + urls[0].replace(/^.*\//, ''));
  const idx = JSON.parse((await C.lireM(rt, '_rt/index.json')).texte);
  ok(Object.keys(idx.recherche || {}).length === 4, 'index de recherche gardé dans _rt/index.json (' + Object.keys(idx.recherche || {}).length + ' fiches)');
  await rt.click('.rt-fermer'); await rt.click('text=🔎 Patient déjà traité'); await rt.waitForFunction(() => !document.querySelector('.rt-rech-q').disabled);
  ok(!/lu\(s\)/.test(await rt.textContent('.rt-rech-etat')), 'seconde recherche : aucune fiche relue (' + await rt.textContent('.rt-rech-etat') + ')');
  await rt.click('.rt-fermer');
  // Formulaire : reprise depuis M:
  const f = await ctx.newPage(); C.suivre(f, errs, 'F');
  await f.goto(versHttp(urls[0])); await f.waitForFunction(() => document.getElementById('nom').value, null, { timeout: 8000 }); await f.waitForTimeout(300);
  const r = await f.evaluate(() => ({ nom: nom.value, dossier: dossier.value, ddn: ddn.value, sexe: sexe.value, atcd: document.getElementById('atcd-rth').value,
    reirr: document.getElementById('flag-rerth').checked, lab: document.getElementById('reirr-ant-label').value, fx: document.getElementById('reirr-ant-fx').value, lien: !!M.lien, url: location.search }));
  ok(r.nom === 'REPRISE Yvette' && r.dossier === 'R1' && r.ddn === '1950-05-05' && r.sexe === 'F', 'Formulaire : identité reprise');
  ok(r.atcd === 'Sein G, 50 Gy/25 fractions du 06/01/2020 au 14/02/2020\nRachis D8, 8 Gy/1 fraction du 04/03/2024 au 04/03/2024', 'Formulaire : antécédents (2 lignes, du plus ancien au plus récent)');
  ok(r.reirr && r.lab === '2024' && r.fx === '1', 'Formulaire : ré-irradiation cochée, bloc EQD2 pré-rempli (dernier traitement)');
  const cl = await f.evaluate(() => ({ path: pathologie.value, histo: histologie.value, meta: metaIsOui(), locs: getMetaLocations().join('|'), cim: getCim(),
    atcd: document.getElementById('crc-atcd').value, hist: document.getElementById('crc-histoire').value }));
  ok(cl.path === 'Sein' && cl.histo === 'carcinome canalaire', 'Formulaire : pathologie et histologie de la fiche la plus récente');
  ok(cl.meta && cl.locs === 'Hépatique|Osseuse|Locus inconnu', 'Formulaire : métastases reprises, valeur inconnue dans « Autre » (' + cl.locs + ')');
  ok(cl.cim.length === 2 && cl.cim[1].c === 'C79.5' && cl.cim.every(x => !x.cible), 'Formulaire : codage CIM-10 repris, code cible à choisir');
  ok(cl.atcd === 'HTA, diabète' && cl.hist === 'Histoire 2024', 'Formulaire : courrier initial — antécédents (seule fiche qui les a) et histoire la plus récente');
  const v96 = await f.evaluate(() => ({ cn: document.getElementById('corresp-nom').value, ci: document.getElementById('corresp-inst').value,
    co: document.getElementById('corresp-inst-autre').value, coVu: getComputedStyle(document.getElementById('corresp-inst-autre')).display !== 'none',
    taille: document.getElementById('crc-taille').value, poids: document.getElementById('crc-poids').value, imc: document.getElementById('crc-imc').value,
    pm: document.getElementById('pm-present').checked, pmd: document.getElementById('mosaic-pm-detail').value,
    al: document.getElementById('flag-allergie').checked, ald: document.getElementById('allergie-detail').value,
    alVu: getComputedStyle(document.getElementById('allergie-detail')).display !== 'none' }));
  ok(v96.cn === 'Dr RECENT' && v96.ci === 'Autre' && v96.co === 'Clinique Lointaine' && v96.coVu, 'Formulaire v96 : correspondant le plus récent, hôpital inconnu de la liste mis dans « Autre » (' + JSON.stringify([v96.cn, v96.ci, v96.co]) + ')');
  ok(v96.taille === '163' && v96.poids === '58.5' && v96.imc === '22,0', 'Formulaire v96 : taille et poids les plus récents (poids du CR en cours), IMC recalculé (' + [v96.taille, v96.poids, v96.imc].join(' / ') + ')');
  ok(v96.pm && v96.pmd === 'pacemaker posé en 2019', 'Formulaire v96 : pacemaker / défibrillateur repris (noté dans l\'ancienne fiche v77) avec ses précisions');
  ok(v96.al && v96.ald === 'iode' && v96.alVu, 'Formulaire v96 : allergie reprise, ligne affichée');
  ok((f._dialogs || []).some(d => /Correspondant, taille, poids, pacemaker, allergies : correspondant, taille, poids, pacemaker \/ défibrillateur, allergies repris \(taille et poids à vérifier\)/.test(d)), 'Formulaire v96 : message de reprise');
  ok((f._dialogs || []).some(d => /Indication : pathologie, histologie, statut métastatique .*codage CIM-10/.test(d) && /Courrier initial : antécédents et histoire de la maladie repris/.test(d)), 'Formulaire : message de reprise complet');
  ok(!r.lien && r.url === '', 'Formulaire : pas encore enregistré, adresse nettoyée (recharger ne refait pas la reprise)');
  ok((f._dialogs || []).some(d => /Complétez le nouveau traitement/.test(d)), 'Formulaire : message final');
  await f.click('#m-barre .m-bt.prim'); await f.waitForTimeout(500);
  const liste = await C.listerM(f);
  ok(liste.includes('en cours/Fiche_R1_REPRISE_Yvette.html'), 'nouvelle fiche enregistrée dans « en cours »');
  const apres = { a: await C.lireM(f, 'fin de ttt faite/Fiche_R1_REPRISE_Yvette_40.html'), b: await C.lireM(f, 'fin de ttt faite/Fiche_R1_REPRISE_Yvette.html') };
  ok(apres.a.texte === avant.a.texte && apres.a.mtime === avant.a.mtime && apres.b.texte === avant.b.texte && apres.b.mtime === avant.b.mtime, 'les fiches reprises ne sont pas modifiées');
  // Identité différente entre fiches : alerte, refus → rien n'est repris
  const m = await ctx.newPage(); C.suivre(m, errs, 'mix'); m._refuse = /IDENTITÉ DIFFÉRENTE/;
  await m.goto(base + '0__FORMULAIRE.html?reprise=' + encodeURIComponent('sans ttt/Fiche_Z5_ZETA_Zoe.html') + '&reprise=' + encodeURIComponent('fin de ttt faite/Fiche_R1_REPRISE_Yvette.html'));
  await m.waitForTimeout(1200);
  ok((m._dialogs || []).some(d => /IDENTITÉ DIFFÉRENTE/.test(d)) && await m.inputValue('#nom') === '', 'fiches de deux patients différents : alerte, rien repris après refus');
  // Edge redémarré : autorisation demandée
  const a = await ctx.newPage(); C.suivre(a, errs, 'aut');
  await a.addInitScript(() => { let ok = false; FileSystemHandle.prototype.queryPermission = async () => ok ? 'granted' : 'prompt'; FileSystemHandle.prototype.requestPermission = async () => { ok = true; return 'granted'; }; });
  await a.goto(versHttp(urls[0])); await a.waitForTimeout(800);
  const voile = await a.textContent('#m-voile-texte');
  await a.click('#m-voile-boutons button'); await a.waitForFunction(() => document.getElementById('nom').value, null, { timeout: 5000 });
  ok(/Autoriser/.test(voile) && await a.inputValue('#nom') === 'REPRISE Yvette', 'autorisation demandée puis reprise faite');
  // RT : le nouveau traitement apparaît aussi dans la recherche
  await rt.click('text=🔎 Patient déjà traité'); await rt.waitForFunction(() => !document.querySelector('.rt-rech-q').disabled);
  await rt.fill('.rt-rech-q', 'yvette');
  ok(((await rt.textContent('.rt-rech-res')).match(/📄 Ouvrir/g) || []).length === 3 && /^REPRISE Yvette.*?pour ce patientEn cours/.test((await rt.textContent('.rt-rech-res')).replace(/\s+/g, ' ').trim()), 'RT : la nouvelle fiche apparaît (« En cours ») avec les 2 traitements classés');
  await rt.screenshot({ path: C.OUT + '/recherche.png' });
  console.log('\nERREURS JS :', errs.filter(e => !/net::/.test(e)));
  await b.close(); srv.close();
})();
