// RT.html : ouverture de M:\patients quand quelque chose ne va pas (15/10/2026)
// 1. un fichier de la racine impossible à ouvrir ne bloque plus la lecture des autres fiches ;
// 2. dossier mémorisé introuvable : message clair et bouton « Choisir un autre dossier… » ;
// 3. Edge refuse le choix du dossier : le motif est affiché (plus de retour silencieux).
// Depuis le 23/11/2026, le Récap ne reste plus figé sur « Démarrage… » :
// 4. mémoire d'Edge (IndexedDB) qui ne répond pas : message au bout de 5 s, et le dossier peut être choisi ;
// 5. vérification d'autorisation qui ne répond pas : message au bout de 10 s ;
// 6. erreur dans le programme avant le démarrage : l'erreur est affichée ;
// 7. démarrage jamais lancé : message au bout de 15 s.
const C = require('./commun.js'), fs = require('fs'), path = require('path');
const PORT = 8781, base = 'http://127.0.0.1:' + PORT + '/patients/';
let echecs = 0;
const ok = (c, m) => { if (!c) echecs++; console.log((c ? '✅ ' : '❌ ') + m); };
const boutons = pg => pg.evaluate(() => ['rt-boot-btn', 'rt-boot-btn2'].map(id => { const e = document.getElementById(id); return e.style.display !== 'none' ? e.textContent : ''; }));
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


  // 4. Mémoire d'Edge bloquée : indexedDB.open ne répond jamais (cas d'un poste, 23/11/2026)
  const m = await ctx.newPage(); C.suivre(m, errs, 'RT4');
  await m.addInitScript(() => {
    const vrai = IDBFactory.prototype.open;
    IDBFactory.prototype.open = function(nom) { return nom === 'rt-recap' ? {} : vrai.apply(this, arguments); };
    window.showDirectoryPicker = async () => (await navigator.storage.getDirectory()).getDirectoryHandle('patients');
  });
  await m.goto(base + 'RT.html'); await m.waitForTimeout(2000);
  ok(await m.textContent('#rt-boot-msg') === 'Démarrage…', 'mémoire bloquée : pendant les premières secondes, « Démarrage… »');
  await m.waitForTimeout(4000);
  const msg4 = await m.textContent('#rt-boot-msg'), b4 = await boutons(m);
  ok(/mémoire où il retient le dossier[\s\S]*Ctrl \+ Maj \+ I[\s\S]*Application[\s\S]*rt-recap[\s\S]*Supprimer la base de données[\s\S]*Ctrl \+ Maj \+ Suppr[\s\S]*rien n'est perdu/.test(msg4) && b4[0] === 'Choisir le dossier…' && b4[1] === 'Réessayer',
    'mémoire bloquée : message clair au bout de 5 s, « Choisir le dossier… » et « Réessayer »');
  console.log('   ' + msg4.replace(/\n/g, ' | '));
  await m.click('#rt-boot-btn'); await m.waitForTimeout(7500);
  ok(/OUVERT Olga/.test(await m.textContent('body')) && await m.evaluate(() => document.getElementById('rt-boot').classList.contains('cache')),
    'mémoire bloquée : « Choisir le dossier… » ouvre quand même le Récap');
  await m.close();

  // 5. Vérification de l'autorisation qui ne répond pas (lecteur réseau figé)
  const a = await ctx.newPage(); C.suivre(a, errs, 'RT5');
  await a.addInitScript(() => { FileSystemHandle.prototype.queryPermission = () => new Promise(() => {}); });
  await a.goto(base + 'RT.html'); await a.waitForTimeout(300);
  await a.evaluate(async () => {   // le test 3 a effacé le dossier mémorisé : le remettre
    const d = await (await navigator.storage.getDirectory()).getDirectoryHandle('patients');
    await new Promise(res => { const r = indexedDB.open('rt-recap', 1); r.onsuccess = () => { const tx = r.result.transaction('h', 'readwrite'); tx.objectStore('h').put(d, 'dossier'); tx.oncomplete = res; }; });
  });
  await a.reload(); await a.waitForTimeout(11500);
  const msg5 = await a.textContent('#rt-boot-msg'), b5 = await boutons(a);
  ok(/ne répond pas en vérifiant l'accès au dossier « patients »/.test(msg5) && b5[0] === 'Réessayer' && b5[1] === 'Choisir un autre dossier…',
    'autorisation sans réponse : message au bout de 10 s, « Réessayer » et « Choisir un autre dossier… »');
  if (!/ne répond pas en vérifiant/.test(msg5)) console.log('   ' + msg5 + ' ' + JSON.stringify(b5));
  await a.close();

  // 6 et 7. Copies abîmées de RT.html (servies seulement pour ce test)
  const rt = fs.readFileSync(path.join(C.SRV, 'patients', 'RT.html'), 'utf8');
  if (!/initTheme\(\);\ndemarrer\(\);/.test(rt)) { ok(false, 'appel de demarrer() introuvable dans RT.html'); }
  fs.writeFileSync(path.join(C.SRV, 'patients', 'RT_erreur.html'), rt.replace('initTheme();\ndemarrer();', 'fonctionInexistante();\ndemarrer();'));
  fs.writeFileSync(path.join(C.SRV, 'patients', 'RT_muet.html'), rt.replace('initTheme();\ndemarrer();', 'initTheme();'));
  const attendues = [];
  const e6 = await ctx.newPage(); e6.on('pageerror', e => attendues.push(e.message));
  await e6.goto(base + 'RT_erreur.html'); await e6.waitForTimeout(800);
  const msg6 = await e6.textContent('#rt-boot-msg');
  ok(/n'a pas pu démarrer[\s\S]*fonctionInexistante/.test(msg6), 'erreur avant le démarrage : affichée aussitôt (' + msg6.split('\n')[1] + ')');
  await e6.close();
  const e7 = await ctx.newPage(); C.suivre(e7, errs, 'RT7');
  await e7.goto(base + 'RT_muet.html'); await e7.waitForTimeout(16000);
  ok(/reste bloqué au démarrage[\s\S]*Supprimer la base de données[\s\S]*Ctrl \+ Maj \+ Suppr/.test(await e7.textContent('#rt-boot-msg')), 'démarrage jamais lancé : message au bout de 15 s');
  await e7.close();
  fs.unlinkSync(path.join(C.SRV, 'patients', 'RT_erreur.html')); fs.unlinkSync(path.join(C.SRV, 'patients', 'RT_muet.html'));

  // 8. Ouverture normale : la surveillance ne dit rien
  const n = await ctx.newPage(); C.suivre(n, errs, 'RT8');
  await n.addInitScript(() => { delete window.showDirectoryPicker; });
  await n.goto(base + 'RT.html'); await n.waitForTimeout(16000);
  ok(/Ce navigateur ne permet pas/.test(await n.textContent('#rt-boot-msg')), 'autre message de démarrage : jamais remplacé par la surveillance');
  await n.close();

  const vraies = errs.filter(e => !/net::/.test(e));
  console.log('\nERREURS JS :', vraies);
  console.log(echecs || vraies.length ? '\n❌ ' + echecs + ' échec(s)' : '\n✅ Tout est conforme');
  await b.close(); srv.close();
  process.exit(echecs || vraies.length ? 1 : 0);
})();
