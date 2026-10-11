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
async function navigateur() {
  const b = await chromium.launch({ executablePath: process.env.CHROME_PATH || '/opt/pw-browsers/chromium-1194/chrome-linux/chrome' });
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
