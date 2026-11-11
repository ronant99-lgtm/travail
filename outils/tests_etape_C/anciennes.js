const C = require('./commun.js'), fs = require('fs'), path = require('path');
const PORT = 8775, base = 'http://127.0.0.1:' + PORT + '/patients/';
(async () => {
  const srv = C.serveur(PORT), { b, ctx } = await C.navigateur();
  const versions = fs.readdirSync(C.SRV + '/patients/anciennes').filter(n => /\.html$/.test(n) && /formulaire/i.test(n) && (!process.argv[2] || new RegExp(process.argv[2]).test(n)))
    .sort((x, y) => parseInt(x.match(/v(\d+)/)[1]) - parseInt(y.match(/v(\d+)/)[1]));
  const g = await ctx.newPage(); g.on('dialog', d => d.accept());
  await g.goto(base + '0__FORMULAIRE.html'); await C.preparerM(g);
  const bilan = [];
  for (const v of versions) {
    const errsNous = [], ligne = { v: v.replace(/\.html$/, '') };
    // Fiche fictive créée avec l'ancienne version
    const p = await ctx.newPage(); p.on('dialog', d => d.accept()); p.on('pageerror', () => {});
    await p.goto(base + 'anciennes/' + v);
    await p.evaluate(() => {
      const P = { nom: 'ANCIEN Test', dossier: 'A77', ddn: '1950-02-03', 'date-consult': '2019-01-10', 'date-sd': '2019-01-20', 'date-debut': '2019-02-01', 'date-fin': '2019-03-08',
        'dose-tot': '50', 'nb-seances': '25', 'loc-hr': 'Rectum', notes: 'Note ancienne', indication: 'Indication ancienne', toxicites: 'Rectite G1' };
      Object.keys(P).forEach(k => { const el = document.getElementById(k); if (el) el.value = P[k]; });
      const s = document.getElementById('sexe'); if (s) s.value = 'M';
      const t = document.getElementById('technique'); if (t && t.options.length > 2) t.selectedIndex = 2;
      const l = document.getElementById('localisation'); if (l && l.tagName === 'SELECT' && l.options.length > 3) l.selectedIndex = 3;
    });
    let dl;
    try { [dl] = await Promise.all([p.waitForEvent('download', { timeout: 5000 }), p.evaluate(() => sauvegarderFiche())]); }
    catch (e) { ligne.res = 'pas de téléchargement : ' + e.message.slice(0, 60); bilan.push(ligne); await p.close(); continue; }
    const fichier = path.join(C.OUT, 'anc_' + v); await dl.saveAs(fichier);
    const texte = fs.readFileSync(fichier, 'utf8');
    fs.writeFileSync(C.SRV + '/patients/anc_' + v, texte);
    await p.goto(base + 'anc_' + v); await p.waitForTimeout(400);
    const snapA = await p.evaluate(C.SNAP); await p.close();
    // Ouverture par le nouveau Formulaire
    const nom = 'anc_' + v;
    await C.ecrireM(g, nom, texte);
    const q = await C.ouvrirFiche(ctx, base, nom, errsNous);
    const snapB = await q.evaluate(C.SNAP);
    const communs = Object.keys(snapA).filter(k => k in snapB && !/^(m-|ed-|reprise|oarm-|reirrm-)/.test(k));
    const diffAB = communs.filter(k => JSON.stringify(snapA[k]) !== JSON.stringify(snapB[k])).map(k => k + ': ' + JSON.stringify(snapA[k]).slice(0, 40) + '→' + JSON.stringify(snapB[k]).slice(0, 40));
    // Modification → nouveau format, original gardé
    await q.fill('#notes', 'Note modifiée');
    await q.evaluate(() => mEnregistrer('test').then(() => M.chaine));
    const v2 = await C.lireM(q, nom);
    const conv = (await C.listerM(q)).filter(n => n.indexOf('conversions/') >= 0 && n.endsWith('__' + nom));
    const origOk = conv.length === 1 && (await C.lireM(q, conv[0])).texte === texte;
    const snapB2 = await q.evaluate(C.SNAP); await q.close();
    const r = await C.ouvrirFiche(ctx, base, nom, errsNous);
    const snapC = await r.evaluate(C.SNAP); await r.close();
    const diffBC = C.comparer(snapB2, snapC, /^(m-|ed-current-id$)/);
    // Lecture par RT.html : ancienne fiche vs nouveau format
    const rt = await ctx.newPage(); rt.on('pageerror', e => errsNous.push('RT ' + e.message));
    await rt.goto(base + 'RT.html'); await rt.waitForTimeout(300);
    const lect = await rt.evaluate(({ a, n }) => { const f = t => { const x = parseFicheRT(t, 'x.html'); return x && [x.nom, x.dossier, x.ddn, x.dateDebut, x.dateFin, x.doseTotale || x.dose || '', x.localisation].join('|'); }; return [f(a), f(n)]; },
      { a: texte.replace('Note ancienne', 'Note modifiée'), n: v2.texte });
    await rt.close();
    ligne.res = [diffAB.length ? 'A≠B ' + diffAB.length + ' : ' + diffAB.slice(0, 4).join(' ; ') : 'A=B',
      /fiche-donnees/.test(v2.texte) ? 'v2 ' + Math.round(v2.texte.length / 1024) + 'Ko' : 'PAS v2',
      origOk ? 'original gardé' : 'ORIGINAL ?', diffBC.length ? 'B≠C ' + diffBC.slice(0, 3).join(' ; ') : 'B=C',
      lect[0] === lect[1] ? 'RT identique' : 'RT ≠ ' + lect.join(' / '), errsNous.length ? 'ERREURS ' + errsNous.join(' ; ').slice(0, 150) : ''].join(' · ');
    bilan.push(ligne);
  }
  bilan.forEach(l => console.log(l.v.padEnd(22), l.res));
  await b.close(); srv.close();
})();
