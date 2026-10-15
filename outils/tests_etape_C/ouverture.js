// RT.html : ouverture de M:\patients quand quelque chose ne va pas (15/10/2026)
// 1. un fichier de la racine impossible à ouvrir ne bloque plus la lecture des autres fiches ;
// 2. dossier mémorisé introuvable : message clair et bouton « Choisir un autre dossier… » ;
// 3. Edge refuse le choix du dossier : le motif est affiché (plus de retour silencieux).
const C = require('./commun.js');
const PORT = 8781, base = 'http://127.0.0.1:' + PORT + '/patients/';
const ok = (c, m) => console.log((c ? '✅ ' : '❌ ') + m);
(async () => {
  const srv = C.serveur(PORT), { b, ctx } = await C.navigateur(), errs = [];
  const g = await ctx.newPage(); C.suivre(g, errs, 'gen');
  await g.goto(base + '0__FORMULAIRE.html'); await C.preparerM(g); await g.reload();
  const fiche = async P => g.evaluate(P => { Object.keys(P).forEach(k => { const el = document.getElementById(k); if (el) el.value = P[k]; }); return ficheV2(serialiserDonnees(null)); }, P);
  await C.ecrireM(g, 'Fiche_O1_OUVERT_Olga.html', await fiche({ nom: 'OUVERT Olga', dossier: 'O1', 'loc-hr': 'Poumon', 'dose-tot': '54', 'nb-seances': '3', 'date-consult': '2026-10-01' }));
  await g.reload();
  await C.ecrireM(g, 'Fiche_O2_BLOQUE_Basile.html', await fiche({ nom: 'BLOQUE Basile', dossier: 'O2', 'loc-hr': 'Foie', 'dose-tot': '45', 'nb-seances': '3', 'date-consult': '2026-10-02' }));

  // 1. Fichier impossible à ouvrir (simulé : getFile échoue pour cette fiche)
  const p = await ctx.newPage(); C.suivre(p, errs, 'RT1');
  await p.addInitScript(() => {
    const orig = FileSystemFileHandle.prototype.getFile;
    FileSystemFileHandle.prototype.getFile = function() {
      if (this.name === 'Fiche_O2_BLOQUE_Basile.html') return Promise.reject(new DOMException('A requested file or directory could not be found', 'NotFoundError'));
      return orig.call(this);
    };
  });
  await p.goto(base + 'RT.html'); await p.waitForTimeout(2000);
  const boot1 = await p.evaluate(() => !document.getElementById('rt-boot').classList.contains('cache'));
  const txt1 = await p.textContent('body');
  ok(!boot1 && /OUVERT Olga/.test(txt1), 'fichier impossible à ouvrir : le Récap s\'ouvre quand même avec les autres fiches');
  const statut = await p.textContent('#rt-statut');
  ok(/détails/.test(statut), 'le statut signale un problème (' + statut.trim() + ')');
  await p.click('#rt-statut'); await p.waitForTimeout(200);
  ok((p._dialogs || []).some(d => /Fichiers illisibles[\s\S]*Fiche_O2_BLOQUE_Basile\.html : fichier impossible à ouvrir/.test(d)), 'le fichier en cause est nommé dans les détails de la lecture');
  await p.close();

  // 2. Dossier mémorisé introuvable
  const q = await ctx.newPage(); C.suivre(q, errs, 'RT2');
  await q.goto(base + 'RT.html'); await q.waitForTimeout(300);
  await q.evaluate(async () => {   // le dossier mémorisé disparaît (déplacé, renommé…)
    const root = await navigator.storage.getDirectory();
    const tmp = await root.getDirectoryHandle('ailleurs', { create: true });
    await new Promise(res => { const r = indexedDB.open('rt-recap', 1); r.onsuccess = () => { const tx = r.result.transaction('h', 'readwrite'); tx.objectStore('h').put(tmp, 'dossier'); tx.oncomplete = res; }; });
    await root.removeEntry('ailleurs', { recursive: true });
  });
  await q.reload(); await q.waitForTimeout(1500);
  const msg2 = await q.textContent('#rt-boot-msg'), b2 = await q.evaluate(() => [1, 2].map(i => { const e = document.getElementById(i === 1 ? 'rt-boot-btn' : 'rt-boot-btn2'); return e.style.display !== 'none' ? e.textContent : ''; }));
  ok(/mémorisé par Edge est introuvable/.test(msg2) && b2[0] === 'Réessayer' && b2[1] === 'Choisir un autre dossier…', 'dossier introuvable : message clair, « Réessayer » et « Choisir un autre dossier… »');
  console.log('   ' + msg2.replace(/\n/g, ' | '));
  // Choisir un autre dossier → le vrai dossier « patients » (sélecteur simulé)
  await q.evaluate(() => { window.showDirectoryPicker = async () => (await navigator.storage.getDirectory()).getDirectoryHandle('patients'); });
  await q.click('#rt-boot-btn2'); await q.waitForTimeout(1500);
  ok(/OUVERT Olga/.test(await q.textContent('body')) && await q.evaluate(() => document.getElementById('rt-boot').classList.contains('cache')), '« Choisir un autre dossier… » → le Récap s\'ouvre');

  // 3. Edge refuse le sélecteur de dossier
  await q.evaluate(async () => {
    await new Promise(res => { const r = indexedDB.open('rt-recap', 1); r.onsuccess = () => { const tx = r.result.transaction('h', 'readwrite'); tx.objectStore('h').delete('dossier'); tx.oncomplete = res; }; });
  });
  await q.addInitScript(() => { window.showDirectoryPicker = async () => { throw new DOMException('Access to the file system is blocked by policy', 'SecurityError'); }; });
  await q.reload(); await q.waitForTimeout(800);
  await q.click('#rt-boot-btn'); await q.waitForTimeout(500);
  const msg3 = await q.textContent('#rt-boot-msg');
  ok(/Edge refuse l'accès au dossier : SecurityError/.test(msg3), 'refus d\'Edge : le motif est affiché (' + msg3.split('\n')[0] + ')');

  console.log('\nERREURS JS :', errs.filter(e => !/net::/.test(e)));
  await b.close(); srv.close();
})();
