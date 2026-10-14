// Met à jour le tableau RadioSync intégré au Formulaire (0__FORMULAIRE.html)
// à partir du fichier CSV exporté de radiosync.com.
//
//   node outils/radiosync/maj_radiosync.js [fichier.csv] [JJ/MM/AAAA]
//
// Sans argument : outils/radiosync/radiosync_2026-10-14.csv, version du 14/10/2026.
// Le tableau est écrit entre les repères RADIOSYNC-DEBUT et RADIOSYNC-FIN.
// Toute valeur de délai inconnue arrête le script : la traduire d'abord dans DELAIS.
'use strict';
const fs = require('fs');
const path = require('path');

const RACINE = path.resolve(__dirname, '..', '..');
const CSV = process.argv[2] || path.join(__dirname, 'radiosync_2026-10-14.csv');
const VERSION = process.argv[3] || '14/10/2026';
const FORMULAIRE = path.join(RACINE, '0__FORMULAIRE.html');

// Délais : traduction exacte de chaque valeur rencontrée dans le fichier
const DELAIS = {
  '0': 'pas d\'arrêt',
  '24h': '24 h',
  '48h': '48 h',
  '3 days': '3 jours',
  '4 days': '4 jours',
  '5 days': '5 jours',
  '7 days': '7 jours',
  '21 days': '21 jours',
  '0 (except abdomino pelvic)': 'pas d\'arrêt, sauf irradiation abdomino-pelvienne',
  '0 (except intrinsic radiosensitivity)': 'pas d\'arrêt, sauf radiosensibilité intrinsèque',
  '0 (except thoracic irradiation: 24h)': 'pas d\'arrêt, sauf irradiation thoracique : 24 h',
  '5 days, 2 weeks if IT': '5 jours, 2 semaines si intrathécal',
  '7 days (except concurrent chemoradiation 100mg/m2)': '7 jours, sauf radiochimiothérapie concomitante à 100 mg/m²',
  'No concomitant association: an expert opinion is required before irradiation':
    'pas d\'association concomitante : avis d\'expert nécessaire avant l\'irradiation'
};
const CATEGORIES = { chemotherapy: 'chimiothérapie', endocrine: 'hormonothérapie', targeted: 'thérapie ciblée', immunotherapy: 'immunothérapie' };
// Orthographe des DCI corrigée (pour que la recherche les trouve)
const DCI = { Triflurifine: 'Trifluridine', Leuproprelin: 'Leuprorelin', Ralitrexed: 'Raltitrexed', Trabectidine: 'Trabectedine' };

function lireCsv(texte) {
  const lignes = [];
  let ligne = [], champ = '', guillemets = false;
  texte = texte.replace(/^﻿/, '');
  for (let i = 0; i < texte.length; i++) {
    const c = texte[i];
    if (guillemets) {
      if (c === '"' && texte[i + 1] === '"') { champ += '"'; i++; }
      else if (c === '"') guillemets = false;
      else champ += c;
    } else if (c === '"') guillemets = true;
    else if (c === ',') { ligne.push(champ); champ = ''; }
    else if (c === '\n' || c === '\r') {
      if (c === '\r' && texte[i + 1] === '\n') i++;
      ligne.push(champ); champ = '';
      if (ligne.some(x => x !== '')) lignes.push(ligne);
      ligne = [];
    } else champ += c;
  }
  if (champ !== '' || ligne.length) { ligne.push(champ); lignes.push(ligne); }
  return lignes;
}

const lignes = lireCsv(fs.readFileSync(CSV, 'utf8'));
const entete = lignes.shift();
const attendu = ['Drug Name', 'Commercial Name', 'Administration', 'Class', 'Category', 'Half-life',
  'Normofractionated RT', 'Palliative RT', 'Stereotactic RT', 'Intracranial RT'];
attendu.forEach((nom, i) => { if (entete[i] !== nom) throw new Error('Colonne ' + (i + 1) + ' : « ' + entete[i] + ' » au lieu de « ' + nom + ' »'); });

const erreurs = [];
const donnees = lignes.map((l, n) => {
  const d = l.slice(6, 10).map(v => {
    if (!(v in DELAIS)) erreurs.push('ligne ' + (n + 2) + ' : délai inconnu « ' + v + ' »');
    return DELAIS[v];
  });
  if (!(l[4] in CATEGORIES)) erreurs.push('ligne ' + (n + 2) + ' : catégorie inconnue « ' + l[4] + ' »');
  return [DCI[l[0]] || l[0], l[1], CATEGORIES[l[4]], l[2]].concat(d);
});
if (erreurs.length) { console.error(erreurs.join('\n')); process.exit(1); }

const bloc = '// RADIOSYNC-DEBUT (généré par outils/radiosync/maj_radiosync.js : ne pas modifier à la main)\n'
  + 'var RADIOSYNC = {\n  version: ' + JSON.stringify(VERSION) + ',\n'
  + '  // [DCI, nom commercial, catégorie, administration, normofractionné, palliatif, stéréotaxie extracrânienne, stéréotaxie intracrânienne]\n'
  + '  d: [\n' + donnees.map(x => '    ' + JSON.stringify(x)).join(',\n') + '\n  ]\n};\n'
  + '// RADIOSYNC-FIN';

let html = fs.readFileSync(FORMULAIRE, 'utf8');
const re = /\/\/ RADIOSYNC-DEBUT[^\n]*\n[\s\S]*?\/\/ RADIOSYNC-FIN/;
if (!re.test(html)) throw new Error('Repères RADIOSYNC-DEBUT / RADIOSYNC-FIN introuvables dans le Formulaire');
const avant = html;
html = html.replace(re, () => bloc);
fs.writeFileSync(FORMULAIRE, html);
console.log(donnees.length + ' molécules, version du ' + VERSION + (html === avant ? ' (inchangé)' : ' : Formulaire mis à jour'));
