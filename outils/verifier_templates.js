// Vérification de la bibliothèque de templates du Formulaire RT.
//
// Usage (Node + playwright-core, Chromium) :
//   node outils/verifier_templates.js [templates_bibliotheque.json] [0__FORMULAIRE.html]
// Produit rapport_templates.md : contrôles de cohérence, contrôles de rédaction et,
// pour chaque template, le courrier généré avec un patient FICTIF.
//
// Le Formulaire est chargé tel quel : la bibliothèque y est injectée, chaque template
// est appliqué comme le ferait l'utilisateur (applyTemplate), puis le courrier est généré.

const fs = require('fs');
const path = require('path');
let chromium;
try { ({ chromium } = require('playwright-core')); } catch (e) { ({ chromium } = require('playwright')); }

const racine = path.resolve(__dirname, '..');
const fichierTemplates = path.resolve(racine, process.argv[2] || 'templates_bibliotheque.json');
const fichierFormulaire = path.resolve(racine, process.argv[3] || dernierFormulaire());
const sortie = path.resolve(racine, 'rapport_templates.md');

// Depuis la v78, le Formulaire a un nom fixe (0__FORMULAIRE.html) ; les anciens noms numérotés restent acceptés.
function dernierFormulaire() {
  if (fs.existsSync(path.join(racine, '0__FORMULAIRE.html'))) return '0__FORMULAIRE.html';
  const f = fs.readdirSync(racine).filter(n => /^0__FORMULAIRE_v\d+\.html$/.test(n))
    .sort((a, b) => parseInt(a.match(/\d+/)[0]) - parseInt(b.match(/\d+/)[0]));
  return f[f.length - 1];
}
function chrome() {
  const candidats = ['/opt/pw-browsers/chromium-1194/chrome-linux/chrome', process.env.CHROME_PATH].filter(Boolean);
  return candidats.find(c => fs.existsSync(c));
}

// Patient fictif utilisé pour les aperçus
const PATIENT_FICTIF = {
  nom: 'PATIENT Fictif', dossier: 'TEST-0001', 'date-consult': '2026-10-01',
  indication: '[indication du patient]', 'corresp-nom': 'Dr Correspondant',
  'date-scan': '2026-10-05'
};

// ── Contrôles de rédaction (texte libre des blocs du courrier) ──
const BLOCS = ['justification', 'efficacite', 'tolerance', 'suivi'];
const NOMS_BLOCS = { justification: 'Justification', efficacite: 'Efficacité', tolerance: 'Tolérance', suivi: 'Suivi' };
function controlesTexte(bloc, t) {
  const pb = [];
  if (!t || !t.trim()) { pb.push({ niv: 'info', msg: `bloc « ${NOMS_BLOCS[bloc]} » vide` }); return pb; }
  const paires = [['(', ')'], ['«', '»'], ['[', ']']];
  paires.forEach(([o, f]) => {
    const no = t.split(o).length - 1, nf = t.split(f).length - 1;
    if (no !== nf) pb.push({ niv: 'attention', msg: `${NOMS_BLOCS[bloc]} : « ${o} » et « ${f} » non appariés (${no}/${nf})` });
  });
  if (/ {2,}/.test(t)) pb.push({ niv: 'info', msg: `${NOMS_BLOCS[bloc]} : espaces doubles` });
  if (/\bDOI\s*\)|\bDOI\s*$|;\s*DOI\b(?!\s*:?\s*10\.)/i.test(t)) pb.push({ niv: 'attention', msg: `${NOMS_BLOCS[bloc]} : « DOI » sans numéro` });
  if (/selon PubMed|\bTODO\b|\bXXX\b|\?\?\?|\[à compléter\]/i.test(t)) pb.push({ niv: 'attention', msg: `${NOMS_BLOCS[bloc]} : texte de travail resté (« selon PubMed », TODO, ???…)` });
  t.split('\n').forEach((l, i) => {
    const s = l.trim();
    if (!s) return;
    if (i > 0 && /^[a-zéèêàâîôû]/.test(s) && !/^(et|ou|puis|soit)\b/.test(s)) pb.push({ niv: 'info', msg: `${NOMS_BLOCS[bloc]} : ligne ${i + 1} commence par une minuscule (« ${s.slice(0, 40)}… »)` });
  });
  // Données patient égarées (dates précises, civilités suivies d'un nom)
  if (/\b\d{2}\/\d{2}\/(19|20)\d{2}\b/.test(t)) pb.push({ niv: 'attention', msg: `${NOMS_BLOCS[bloc]} : date précise (jj/mm/aaaa) — donnée patient égarée ?` });
  if (/\b(M\.|Mme|Mlle|Monsieur|Madame)\s+[A-Z][a-zé]+/.test(t)) pb.push({ niv: 'attention', msg: `${NOMS_BLOCS[bloc]} : civilité + nom — donnée patient égarée ?` });
  return pb;
}

(async () => {
  const lib = JSON.parse(fs.readFileSync(fichierTemplates, 'utf8'));
  const browser = await chromium.launch({ executablePath: chrome() });
  const page = await browser.newPage();
  const erreursJS = [];
  page.on('pageerror', e => erreursJS.push(e.message));
  page.on('dialog', d => d.accept());
  await page.goto('file://' + fichierFormulaire);

  // Vocabulaire du Formulaire (listes déroulantes, schémas)
  const vocab = await page.evaluate(() => ({
    pathologies: Array.from(document.getElementById('pathologie').options).map(o => o.value).filter(Boolean),
    techniques: Array.from(document.getElementById('technique').options).map(o => o.value).filter(Boolean),
    regions: Array.from(document.getElementById('oar-region').options).map(o => o.value).filter(Boolean),
    metaLocs: Array.from(document.querySelectorAll('#meta-loc-list .meta-loc, .meta-loc')).map(c => c.value),
    schemas: DOSE_SCHEMAS.slice()
  }));

  // Contrôles de cohérence de la bibliothèque
  const ids = Object.keys(lib.templates);
  const dansGroupes = {};
  (lib.groups || []).forEach(g => g.ids.forEach(id => { (dansGroupes[id] = dansGroupes[id] || []).push(g.label); }));
  const problemesGlobaux = [];
  Object.keys(dansGroupes).forEach(id => { if (!lib.templates[id]) problemesGlobaux.push(`le groupe « ${dansGroupes[id].join(', ')} » référence un template inexistant : ${id}`); });
  const libelles = {};
  ids.forEach(id => { const l = (lib.templates[id].label || '').trim().toLowerCase(); (libelles[l] = libelles[l] || []).push(id); });
  Object.keys(libelles).forEach(l => { if (libelles[l].length > 1) problemesGlobaux.push(`libellé en double « ${l} » : ${libelles[l].join(', ')}`); });

  // Injection de la bibliothèque dans le Formulaire
  await page.evaluate(json => {
    document.getElementById('template-library').value = json;
    initTemplateLibrary(); populateTemplateSelect();
  }, JSON.stringify(lib));

  const resultats = [];
  for (const id of ids) {
    const t = lib.templates[id];
    const pb = [];
    if (!t.label) pb.push({ niv: 'erreur', msg: 'libellé manquant' });
    if (!dansGroupes[id]) pb.push({ niv: 'attention', msg: 'n\'appartient à aucune famille (n\'apparaît pas dans la liste)' });
    else if (dansGroupes[id].length > 1) pb.push({ niv: 'attention', msg: `présent dans plusieurs familles : ${dansGroupes[id].join(', ')}` });
    if (t.contexte !== 'primitif' && t.contexte !== 'meta') pb.push({ niv: 'erreur', msg: `contexte inconnu « ${t.contexte} »` });
    if (t.contexte === 'primitif') {
      if (!t.pathologie) pb.push({ niv: 'attention', msg: 'pathologie non renseignée' });
      else if (vocab.pathologies.indexOf(t.pathologie) < 0) pb.push({ niv: 'info', msg: `pathologie « ${t.pathologie} » absente de la liste standard (ajoutée à la volée)` });
    }
    if (t.contexte === 'meta' && t.metaLoc && vocab.metaLocs.indexOf(t.metaLoc) < 0) pb.push({ niv: 'erreur', msg: `localisation métastatique « ${t.metaLoc} » inconnue (rien ne sera coché)` });
    // Schéma « D|n|d »
    const sp = String(t.schema || '').split('|');
    if (sp.length !== 3) pb.push({ niv: 'erreur', msg: `schéma de dose illisible « ${t.schema} »` });
    else {
      const D = parseFloat(sp[0]), n = parseFloat(sp[1]), d = parseFloat(sp[2]);
      if (!(D > 0 && n > 0 && d > 0)) pb.push({ niv: 'erreur', msg: `schéma de dose invalide « ${t.schema} »` });
      else if (Math.abs(D / n - d) > 0.011) pb.push({ niv: 'erreur', msg: `schéma incohérent : ${D} Gy / ${n} fx = ${(D / n).toFixed(2)} Gy/fx, et non ${d}` });
      if (vocab.schemas.indexOf(t.schema) < 0) pb.push({ niv: 'info', msg: `schéma ${t.schema} hors liste standard (ajouté à la volée)` });
    }
    if (t.technique && vocab.techniques.indexOf(t.technique) < 0) pb.push({ niv: 'erreur', msg: `technique « ${t.technique} » inconnue du Formulaire (liste vide après application)` });
    if (!t.oarRegion) pb.push({ niv: 'info', msg: 'région OAR non fixée (détection automatique)' });
    else if (vocab.regions.indexOf(t.oarRegion) < 0) pb.push({ niv: 'erreur', msg: `région OAR « ${t.oarRegion} » inconnue` });
    const c = t.courrier || {};
    BLOCS.forEach(b => controlesTexte(b, c[b]).forEach(x => pb.push(x)));

    // Application réelle + génération du courrier avec le patient fictif
    const rendu = await page.evaluate(({ id, P }) => {
      document.querySelectorAll('input:not([type=checkbox]):not([type=radio]), textarea:not(#template-library)').forEach(el => { el.value = ''; });
      Object.keys(P).forEach(k => { const el = document.getElementById(k); if (el) el.value = P[k]; });
      document.getElementById('template-select').value = id;
      applyTemplate();
      genereCourrier(true);
      const oar = getOARData().filter(r => !r._sectionHeader && !r._conform);
      return {
        courrier: document.getElementById('crc-courrier').value,
        dose: document.getElementById('dose-tot').value + ' Gy / ' + document.getElementById('nb-seances').value + ' fx',
        technique: document.getElementById('technique').value,
        region: document.getElementById('oar-region').value,
        mode: typeof getEffectiveMode === 'function' ? getEffectiveMode() : '',
        nbOAR: oar.length
      };
    }, { id, P: PATIENT_FICTIF });
    if (t.technique && rendu.technique !== t.technique) pb.push({ niv: 'erreur', msg: `technique non appliquée (obtenu « ${rendu.technique} »)` });
    if (t.oarRegion && rendu.nbOAR === 0) pb.push({ niv: 'attention', msg: 'aucun OAR chargé après application' });
    resultats.push({ id, t, pb, rendu, familles: dansGroupes[id] || [] });
  }
  await browser.close();

  // ── Rapport Markdown ──
  const nb = { erreur: 0, attention: 0, info: 0 };
  resultats.forEach(r => r.pb.forEach(p => nb[p.niv]++));
  const ico = { erreur: '❌', attention: '⚠️', info: 'ℹ️' };
  const L = [];
  L.push('# Rapport de vérification des templates', '');
  L.push(`*Généré le ${new Date().toLocaleString('fr-FR')} — ${path.basename(fichierTemplates)} sur ${path.basename(fichierFormulaire)}. Patient **fictif** pour les aperçus.*`, '');
  L.push(`**${resultats.length} templates · ${(lib.groups || []).length} familles** — ${nb.erreur} erreur(s) ❌, ${nb.attention} point(s) d'attention ⚠️, ${nb.info} remarque(s) ℹ️.`, '');
  L.push('Légende : ❌ empêche le template de fonctionner correctement · ⚠️ à vérifier · ℹ️ pour information.', '');
  if (erreursJS.length) L.push('**Erreurs JavaScript pendant la vérification :** ' + erreursJS.join(' ; '), '');
  if (problemesGlobaux.length) { L.push('## Bibliothèque', ''); problemesGlobaux.forEach(p => L.push('- ⚠️ ' + p)); L.push(''); }
  L.push('## Synthèse', '', '| Famille | Template | Schéma | Technique | Région OAR (mode, nb OAR) | ❌ | ⚠️ | ℹ️ |', '|---|---|---|---|---|---|---|---|');
  resultats.forEach(r => {
    const c = k => r.pb.filter(p => p.niv === k).length || '';
    L.push(`| ${r.familles.join(', ') || '—'} | [${r.t.label}](#${ancre(r.t.label)}) | ${r.rendu.dose} | ${r.rendu.technique || '—'} | ${r.rendu.region || 'auto'} (${r.rendu.mode}, ${r.rendu.nbOAR}) | ${c('erreur')} | ${c('attention')} | ${c('info')} |`);
  });
  L.push('', '## Détail par template', '');
  resultats.forEach(r => {
    L.push(`### ${r.t.label}`, '');
    L.push(`Famille : ${r.familles.join(', ') || '—'} · contexte : ${r.t.contexte}${r.t.pathologie ? ' · pathologie : ' + r.t.pathologie : ''}${r.t.metaLoc ? ' · localisation : ' + r.t.metaLoc : ''}${r.t.pedia ? ' · pédiatrique' : ''} · identifiant : \`${r.id}\``, '');
    if (r.pb.length) r.pb.forEach(p => L.push(`- ${ico[p.niv]} ${p.msg}`)); else L.push('- ✅ aucun problème détecté');
    L.push('', '<details><summary>Aperçu du courrier généré</summary>', '', '```text', r.rendu.courrier, '```', '', '</details>', '');
  });
  fs.writeFileSync(sortie, L.join('\n'));
  console.log(`${resultats.length} templates — ${nb.erreur} erreur(s), ${nb.attention} attention(s), ${nb.info} info(s) → ${path.relative(racine, sortie)}`);
  if (erreursJS.length) console.log('Erreurs JS :', erreursJS);

  function ancre(s) {
    // Même règle que GitHub : minuscules, ponctuation retirée (lettres accentuées gardées), espace → tiret
    return s.trim().toLowerCase().replace(/[^\p{L}\p{N}\s_-]/gu, '').replace(/ /g, '-');
  }
})();
