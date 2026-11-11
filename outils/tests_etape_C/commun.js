// Outils communs des tests C1 : serveur http, navigateur, dossier M: simulé (OPFS « patients »)
// Lancer depuis la racine du dépôt :  NODE_PATH=<dossier contenant playwright-core>/node_modules node outils/tests_etape_C/<test>.js
// Les outils du dépôt sont copiés dans un dossier temporaire servi en http (127.0.0.1) ; M:\patients est
// simulé par un dossier « patients » du navigateur (OPFS). Patients FICTIFS uniquement.
const { chromium } = require('playwright-core');
const http = require('http'), fs = require('fs'), path = require('path'), os = require('os');
const DEPOT = path.resolve(__dirname, '..', '..');
const TMP = process.env.TESTS_C_DIR || path.join(os.tmpdir(), 'tests_etape_C');
const SRV = path.join(TMP, 'srv'), OUT = path.join(TMP, 'out');
(function preparer() {
  fs.mkdirSync(path.join(SRV, 'patients', 'anciennes'), { recursive: true }); fs.mkdirSync(OUT, { recursive: true });
  ['0__FORMULAIRE.html', 'RT.html', 'FICHE_PATIENT_v7.html', 'extraire_stats.html'].forEach(f => fs.copyFileSync(path.join(DEPOT, f), path.join(SRV, 'patients', f)));
  fs.readdirSync(path.join(DEPOT, 'anciennes_versions')).filter(f => /\.html$/.test(f))
    .forEach(f => fs.copyFileSync(path.join(DEPOT, 'anciennes_versions', f), path.join(SRV, 'patients', 'anciennes', f)));
})();
function serveur(port) {
  return http.createServer((q, r) => {
    const f = path.join(SRV, decodeURIComponent(q.url.split('?')[0]));
    fs.readFile(f, (e, d) => { if (e) { r.writeHead(404); r.end(); } else { r.writeHead(200, { 'content-type': 'text/html; charset=utf-8' }); r.end(d); } });
  }).listen(port);
}
// Navigateur : CHROME_PATH, sinon l'ancien Chromium du bac à sable s'il est encore là, sinon celui de Playwright.
function executable() {
  return [process.env.CHROME_PATH, '/opt/pw-browsers/chromium-1194/chrome-linux/chrome'].filter(Boolean).find(c => fs.existsSync(c));
}
// Certains Chromium récents (153 dans le bac à sable de novembre 2026) PLANTENT en relisant dans IndexedDB
// le « lien » vers un dossier OPFS — ce que font RT.html et le Formulaire pour retrouver M:\patients.
// Ce n'est pas un défaut des outils (Edge 119 et le vrai lecteur M: ne sont pas concernés).
// On essaie donc une fois ; si le navigateur plante, la base « rt-recap » est remplacée, dans les tests
// seulement, par une imitation qui garde le chemin du dossier OPFS au lieu du lien lui-même.
async function idbPlante(opts) {
  const srv = http.createServer((q, r) => { r.writeHead(200, { 'content-type': 'text/html' }); r.end('<p>essai'); });
  await new Promise(res => srv.listen(0, '127.0.0.1', res));
  const b = await chromium.launch(opts);
  try {
    const p = await b.newPage();
    await p.goto('http://127.0.0.1:' + srv.address().port + '/');
    await p.evaluate(async () => {
      const d = await (await navigator.storage.getDirectory()).getDirectoryHandle('essai-idb', { create: true });
      await new Promise(res => { const r = indexedDB.open('essai-idb', 1); r.onupgradeneeded = () => r.result.createObjectStore('h');
        r.onsuccess = () => { const tx = r.result.transaction('h', 'readwrite'); tx.objectStore('h').put(d, 'dossier'); tx.oncomplete = res; }; });
      return new Promise(res => { const r = indexedDB.open('essai-idb', 1);
        r.onsuccess = () => { const q = r.result.transaction('h').objectStore('h').get('dossier'); q.onsuccess = () => res(q.result.name); }; });
    });
    return false;
  } catch (e) { return true; }
  finally { await b.close().catch(() => {}); srv.close(); }
}
const FAUX_IDB = () => {
  const vraiOpen = IDBFactory.prototype.open, PRE = 'faux-idb:';
  const racine = () => navigator.storage.getDirectory();
  async function relire(cle) {
    const brut = localStorage.getItem(PRE + cle); if (brut == null) return undefined;
    const v = JSON.parse(brut); if (!v.opfs) return v.val;
    let d = await racine();
    for (const nom of v.opfs) {
      try { d = await d.getDirectoryHandle(nom); }
      // dossier supprimé depuis : on rend un lien « mort », comme le ferait IndexedDB
      catch (e) { const parent = d; d = await parent.getDirectoryHandle(nom, { create: true }); await parent.removeEntry(nom, { recursive: true }); return d; }
    }
    return d;
  }
  async function ranger(val, cle) {
    if (val && typeof val === 'object' && typeof val.queryPermission === 'function')
      localStorage.setItem(PRE + cle, JSON.stringify({ opfs: (await (await racine()).resolve(val)) || [val.name] }));
    else localStorage.setItem(PRE + cle, JSON.stringify({ val: val }));
  }
  IDBFactory.prototype.open = function(nom) {
    if (nom !== 'rt-recap') return vraiOpen.apply(this, arguments);
    const req = {}, plusTard = (o) => setTimeout(() => { if (o.onsuccess) o.onsuccess({ target: o }); }, 0);
    const db = { createObjectStore() {}, close() {},
      transaction() {
        const tx = {}, ops = [];
        tx.objectStore = () => ({
          get(cle) { const q = {}; ops.push(relire(cle).then(v => { q.result = v; plusTard(q); })); return q; },
          put(val, cle) { const q = {}; ops.push(ranger(val, cle).then(() => plusTard(q))); return q; },
          delete(cle) { const q = {}; localStorage.removeItem(PRE + cle); plusTard(q); return q; }
        });
        setTimeout(() => Promise.all(ops).then(() => { if (tx.oncomplete) tx.oncomplete({ target: tx }); },
          e => { tx.error = e; if (tx.onerror) tx.onerror({ target: tx }); }), 0);
        return tx;
      } };
    setTimeout(() => {
      req.result = db;
      if (!localStorage.getItem(PRE + 'base')) { localStorage.setItem(PRE + 'base', '1'); if (req.onupgradeneeded) req.onupgradeneeded({ target: req }); }
      if (req.onsuccess) req.onsuccess({ target: req });
    }, 0);
    return req;
  };
};
async function navigateur() {
  const opts = { executablePath: executable() };
  const faux = await idbPlante(opts);
  if (faux) console.log('(navigateur de test : lien vers le dossier imité, voir commun.js)');
  const b = await chromium.launch(opts);
  if (faux) {
    // tous les contextes du test (y compris ceux qu'il crée lui-même) reçoivent l'imitation
    const nc = b.newContext.bind(b);
    b.newContext = async (o) => { const c = await nc(o); await c.addInitScript(FAUX_IDB); return c; };
    b.newPage = async (o) => (await b.newContext(o)).newPage();
  }
  const ctx = await b.newContext({ acceptDownloads: true });
  return { b, ctx };
}
function suivre(p, errs, nom) {
  p.on('pageerror', e => errs.push((nom || '') + ' ' + e.message));
  p.on('dialog', d => { (p._dialogs = p._dialogs || []).push(d.type() + ': ' + d.message()); (p._refuse && p._refuse.test(d.message())) ? d.dismiss() : d.accept(); });
}
// M: simulé : dossier OPFS « patients », mémorisé comme le fait RT.html
async function preparerM(p) {
  await p.evaluate(async () => {
    const root = await navigator.storage.getDirectory();
    try { await root.removeEntry('patients', { recursive: true }); } catch (e) {}
    const d = await root.getDirectoryHandle('patients', { create: true });
    await new Promise((res) => { const r = indexedDB.open('rt-recap', 1); r.onupgradeneeded = () => r.result.createObjectStore('h');
      r.onsuccess = () => { const tx = r.result.transaction('h', 'readwrite'); tx.objectStore('h').put(d, 'dossier'); tx.oncomplete = res; }; });
  });
}
async function ecrireM(p, chemin, texte) {
  await p.evaluate(async ({ chemin, texte }) => {
    let d = await (await navigator.storage.getDirectory()).getDirectoryHandle('patients');
    const parts = chemin.split('/');
    for (let i = 0; i < parts.length - 1; i++) d = await d.getDirectoryHandle(parts[i], { create: true });
    const fh = await d.getFileHandle(parts[parts.length - 1], { create: true });
    const w = await fh.createWritable(); await w.write(texte); await w.close();
  }, { chemin, texte });
}
async function lireM(p, chemin) {
  return p.evaluate(async (chemin) => {
    let d = await (await navigator.storage.getDirectory()).getDirectoryHandle('patients');
    const parts = chemin.split('/');
    try {
      for (let i = 0; i < parts.length - 1; i++) d = await d.getDirectoryHandle(parts[i]);
      const f = await (await d.getFileHandle(parts[parts.length - 1])).getFile();
      return { texte: await f.text(), mtime: f.lastModified };
    } catch (e) { return null; }
  }, chemin);
}
async function listerM(p, chemin) {
  return p.evaluate(async (chemin) => {
    let d = await (await navigator.storage.getDirectory()).getDirectoryHandle('patients');
    const out = [];
    async function tour(dir, pre) { for await (const e of dir.values()) { if (e.kind === 'directory') await tour(e, pre + e.name + '/'); else out.push(pre + e.name); } }
    await tour(d, ''); return out.sort();
  }, chemin);
}
// État de tous les champs (pour comparer deux ouvertures)
const SNAP = () => {
  const out = {};
  document.querySelectorAll('input,select,textarea').forEach(el => {
    const t = (el.getAttribute('type') || '').toLowerCase();
    if (/^(file|button|submit|reset)$/.test(t)) return;
    const k = el.id || ((t === 'checkbox' || t === 'radio') ? 'sans-id:' + (el.getAttribute('name') || '') + '|' + (el.getAttribute('class') || '') + '|' + el.getAttribute('value') : null);
    if (!k) return;
    let v = (t === 'checkbox' || t === 'radio') ? el.checked : el.value;
    if (typeof v === 'string' && v.length > 300) v = v.length + ' car. ' + v.slice(0, 60) + '…' + v.slice(-30);
    if (k in out && out[k] !== v) out[k] = out[k] + ' ¦ ' + v; else out[k] = v;
  });
  return out;
};
function comparer(a, b, ignorer) {
  const d = [];
  new Set(Object.keys(a).concat(Object.keys(b))).forEach(k => {
    if (ignorer && ignorer.test(k)) return;
    if (JSON.stringify(a[k]) !== JSON.stringify(b[k])) d.push(k + ' : ' + JSON.stringify(a[k]) + '  →  ' + JSON.stringify(b[k]));
  });
  return d;
}
async function ouvrirFiche(ctx, base, chemin, errs) {
  const p = await ctx.newPage(); suivre(p, errs, chemin);
  await p.goto(base + '0__FORMULAIRE.html?fiche=' + encodeURIComponent(chemin));
  await p.waitForFunction(() => document.getElementById('m-voile').style.display === 'none' && (M.lien || document.readyState === 'complete'), null, { timeout: 10000 });
  await p.waitForTimeout(1800);
  return p;
}
module.exports = { serveur, navigateur, suivre, preparerM, ecrireM, lireM, listerM, SNAP, comparer, ouvrirFiche, SRV, OUT };
