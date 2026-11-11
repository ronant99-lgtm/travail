# CLAUDE.md — outils de gestion des patients en radiothérapie

## Contexte
- Outils HTML **autonomes** (un fichier = un outil, sans serveur ni installation), utilisés par un radiothérapeute sous **Microsoft Edge 119**. Edge n'est pas mis à jour à l'hôpital : n'utiliser que des fonctions disponibles dans Chromium 119.
- Les vrais fichiers de travail sont sur **`M:\patients`**, un lecteur réseau personnel à accès exclusif. **Ce dépôt GitHub ne sert que de dépôt pour les outils** : l'utilisateur fusionne les PR, puis recopie lui-même les fichiers sur M:.
- Échanges **en français**, avec un médecin et non un développeur : expliquer simplement, sans jargon.
- La feuille de route, les décisions prises et l'organisation cible sont dans **`PROJET_LONG_TERME.md`**. Le lire avant toute évolution de fond, et le tenir à jour (étapes livrées et décisions).

## Les fichiers
| Fichier | Rôle |
|---|---|
| `0__FORMULAIRE.html` | Outil principal : saisie, courriers, Mosaic, contraintes OAR, CR. **Nom fixe depuis la v78** (version dans le `<title>` et `<meta name="formulaire-rt-version">`). Depuis l'étape C, chaque traitement = une fiche `Fiche_<dossier>_<Nom>.html` **au format 2** (données seules + lanceur), enregistrée directement dans `M:\patients\en cours` (v87 ; avant : à la racine) ; les anciennes fiches (copie complète d'un Formulaire v18 → v77) restent lisibles. Bouton « Reprendre un patient déjà traité » (`reprendrePatient`). |
| `RT.html` | Récap automatique. Lit les fiches de `M:\patients` via l'accès direct au dossier ; gère le cycle de vie (classer, sans suite, à revoir). |
| `FICHE_PATIENT_vN.html` | Suivi au long cours d'un patient (plusieurs traitements). |
| `recap-v7.html`, `transmissions-v8.html` | Anciens outils (stockage dans le navigateur, import manuel). `RT.html` remplace le Récap. |
| `extraire_stats.html` | Statistiques et export CSV à partir des fiches (v3, 16/10/2026 : plus les lignes de `post cslt.xlsx` collées depuis Excel, et thème « 0 — Bilan d'activité » ; v4, 17/10/2026 : « Valeurs trouvées » pour harmoniser l'Excel ; v5, 11/11/2026 : EQD2 forcé lu avec la virgule, comme le Formulaire v89). |
| `CTCAE_v6_cotation.html`, `CIM10_cotation.html` | Outils de cotation, liés depuis le Formulaire et la Fiche patient (chemins `file:///M:/patients/…`). |
| `gradient_sbrt_vN.html` | Gradient SBRT pulmonaire : RTOG/VALOR + référence interne du GI de Paddick (v4 : objectifs à partir du PTV, puis validation). Le Formulaire en a sa propre copie (bloc « Conformité / gradient » du tableau OAR, fonctions `conform…`) : la garder alignée. L'ancienne ligne `_conform: 'gi_rtog'` (v75 → v83) reste dans les données des fiches mais n'est plus affichée. |
| `COG_LTFU_RadiationLateEffects.html` | Recommandations COG de suivi à long terme (intégration à venir). |
| `templates_bibliotheque.json` | Bibliothèque de templates exportée du Formulaire. |
| `outils/radiosync/` | Tableau RadioSync (arrêt des traitements systémiques autour de la RT) : CSV source et `maj_radiosync.js`, qui le recopie dans le Formulaire (voir son `README.md`). |
| `outils/verifier_templates.js`, `rapport_templates.md` | Vérification des templates et rapport lisible sur GitHub. |
| `test_etape_C.html` | Test de faisabilité de l'étape C (validé le 11/10/2026 sous Edge 119). |
| `outils/tests_stats/excel.js` | Test des lignes Excel dans `extraire_stats.html` (faux patients). |
| `outils/tests_calculs/calculs.js` | Test des calculs du Formulaire sur des cas de référence, **à l'heure de Paris** (dates de suivi, EQD2 et son inverse, cumul de ré-irradiation, EQD2 forcé). Début de l'étape 6 : à compléter (PENTEC, conformité). |
| `outils/tests_etape_C/` | Tests automatiques de l'étape C : `fidelite.js`, `scenarios.js`, `anciennes.js`, `bibliotheque.js`, `reprise.js`, `ouverture.js`, `en_cours.js` (voir son `README.md`). |
| `anciennes_versions/` | Formulaires **vierges** des anciennes versions (v18 → v77), pour tester la lecture des anciennes fiches. Voir son `README.md` (champs apparus selon la version). Jamais pour créer une fiche. |

## Organisation de M:\patients
- **Racine** : les outils, plus les fiches en cours créées **avant la v87** (elles y restent jusqu'à leur classement).
- **`en cours\`** (créé par l'utilisateur le 05/11/2026 ; créé aussi par le Formulaire s'il manque) : **nouvelles fiches de traitement depuis la v87**. Nom sans accent.
- **`fin de ttt faite\`** : traitements clos. Contient aussi **`post cslt.xlsx`**, une ligne par traitement depuis 2013, colonnes A à V.
- **`sans ttt\`** : consultations sans traitement. Nom **sans accent**, volontairement.
- **`fiches patients\`** : fiches de suivi.
- **`transmissions\`** : transmissions de vacances.
- **`_rt\`** : fichiers de `RT.html` : `recap.json`, `index.json`, `sauvegardes\`, `exports\`, `corbeille\`. Le Formulaire y écrit `sauvegardes\fiches\AAAA-MM-JJ\` (copie du jour de chaque fiche modifiée, 30 jours) et `sauvegardes\conversions\` (originaux des anciennes fiches passées au format 2, jamais effacés).

## Règles impératives
- **Aucune donnée patient dans le dépôt.** Ne jamais committer une fiche remplie, un `recap.json` ou un Excel. Les tests utilisent des patients **fictifs**.
- **`RT.html` ne modifie jamais une fiche.** Il les lit, et les **déplace** seulement : copie vérifiée octet par octet, puis suppression de l'original. Garde-fous `isSameEntry` : un sous-dossier ne doit pas pouvoir être confondu avec la racine, ni la source avec la destination. Il n'efface jamais rien : « Supprimer » déplace dans `_rt\corbeille`.
- **Contrat implicite entre outils** : `RT.html`, la Fiche patient, `extraire_stats` et les Transmissions lisent les fiches par les **`id` HTML du Formulaire** (`nom`, `dossier`, `ddn`, `date-sd`, `date-debut`, `dose-tot`, `tox-history`, `cim10-data`…). Ne jamais renommer un `id` sans adapter tous les lecteurs.
- **Numéros de version** : nouvelle version = nouveau nom de fichier (`git mv` vNN → vNN+1) et mise à jour du `<title>`, **sauf pour le Formulaire** : nom fixe `0__FORMULAIRE.html` (les fiches au format 2 l'ouvrent par ce nom) ; sa version est dans le `<title>` « (vNN) » (lu par `extraire_stats`) et `<meta name="formulaire-rt-version">`. L'utilisateur peut demander de **ne pas changer la version** pour une petite évolution.
- **Ligne Excel** (Formulaire, onglet Export, et `RT.html` « Copier la ligne Excel ») : 23 colonnes A→W de `post cslt.xlsx` (W = « résumé indication », `#indication`, colonne ajoutée par l'utilisateur, v86), séparées par des tabulations ; indicateurs en 1/0 ; F = site métastatique traité (code CIM-10 cible ★ en C77–C79, mots des cases ; `excelLocM`, dupliquée dans `RT.html`, depuis la v86 ; sans ★ : cases cochées) ; G = hôpital du correspondant seul (`corresp-inst`, sans le nom du médecin, depuis la v85) ; N = scanner de centrage (`date-sd`) ; T, U, V vides à la clôture.
- **Images** : compressées à l'insertion (1600 px, JPEG 0,8) et stockées une seule fois dans la fiche.

## Contraintes encéphale en stéréotaxie (v88)
- Carte OAR, région encéphale, mode stéréotaxie : OAR Timmerman 2022 (`TIMMERMAN_DATA`, identiques au tableau OAR du MO neuro), puis `NEURO_BRAIN_CONSTRAINTS` en **1, 3 et 5 fx** (rien en 2 et 4 fx) : une section par situation (« lésion en place », « lésion en place et lit opératoire », « lit opératoire »), **toutes affichées** (décision de l'utilisateur). Source : « Critères dosimétriques » du MO neuro 2026 (dépôt `neuro`, version du 05/11/2026). Le nom de la ligne = la structure TPS de l'étude source (Encéphale − GTV, Encéphale + cible, GTV + 1 cm, PTV + 1 cm, Marge PTV − CTV).
- V18 3 fx « si possible » = 24 cc ; V12 1 fx « obligatoire » porte l'estimation HyTEC (`HYTEC_ATTACH`, plus de section HyTEC séparée en encéphale) ; pas de note de risque sous les lignes (décisions du 05/11/2026). Les libellés `V12 Gy (obligatoire)`, `V20 Gy (par patient)`, `V24 Gy (par patient)` sont lus par `HYTEC_ATTACH` : ne pas les modifier seuls. Les fiches déjà remplies gardent leurs anciennes lignes.

## Traitement oncologique et RadioSync (v82)
- Saisie, section 1 : card « Traitement oncologique en cours » (`#onco-data` = JSON `[{dci, nom}]`, `#onco-libre`), puis card « Interruption autour de la radiothérapie » : type de RT `#rs-type` (`auto` = déduit par `rsTypeDeduit` : stéréotaxie + encéphale → intracrânien, stéréotaxie → extracrânien, template ou indication palliatifs ou 8 Gy/1 fr → palliatif, sinon normofractionné ; corrigeable dans le menu, comme le mode des contraintes OAR).
- Délai RadioSync = arrêt **avant le début et après la fin** de la RT. Valeurs conditionnelles (« sauf… », « si… », avis d'expert) affichées en entier avec ⚠.
- Courrier initial : « Traitements en cours » (`#ttt-en-cours`, même `id`, déplacé de la Saisie, toujours repris dans le CR en cours), « Traitement oncologique en cours » (`oncoTexte`) après les antécédents, lignes RadioSync (`radioSyncLignes`) après « Suite de prise en charge ».
- Tableau `RADIOSYNC` entre les repères `RADIOSYNC-DEBUT` / `RADIOSYNC-FIN` : ne pas le modifier à la main, passer par `outils/radiosync/maj_radiosync.js`.

## Lignes de `post cslt.xlsx` dans `extraire_stats.html` (v3, v4)
- Collage depuis Excel (colonnes A → V, tabulations ; intitulés et lignes sans date en A ignorés). Rien n'est enregistré ni lu dans le `.xlsx` lui-même.
- Codes : I 1 = traité, 2 = non ; J, K, L : 1 = oui, 2 ou vide = non. Dates N et O souvent affichées sans année (« 13-janv. ») : `dateExcel` prend l'année la plus proche de la consultation (A).
- Un traitement présent en fiche et dans l'Excel est compté une fois (`fusionnerExcel` : n° de dossier, sinon nom, puis date de début ; sans début, date de consultation). Les lignes Excel ne passent pas par `dedupliquer` (fiches seulement).
- Type de traitement (`typeTraitement`) : case protons, sinon technique écrite (H vide en 2025 ; VMAT, SBRT ou proton en 2026), sinon déduit de la dose (> 5 Gy/fr → SBRT, sauf fraction unique ≤ 10 Gy). Pathologies : groupes de la colonne E ; celles des fiches y sont ramenées par `GROUPES_PATHO`.
- Année du bilan (`dateRef`) : date de début, ou de consultation si non traité (décision de l'utilisateur) ; le filtre « Début du / au » suit la même règle.
- Points à vérifier signalés sans rien corriger : date illisible, dose par fraction > 25 Gy, fin avant début, même traitement collé deux fois.
- **« Valeurs trouvées » (v4)** : chaque libellé des colonnes E à L des lignes collées (`_cases`), avec son nombre de lignes ; variantes probables (`variantes` : mêmes lettres sans majuscules, accents, espaces ni ponctuation ; l'un commence par l'autre, ≥ 4 lettres ; 1 lettre de différence dès 5 lettres, 2 dès 8) regroupées « À harmoniser » pour E, F, G, H. Sert au nettoyage de l'Excel par l'utilisateur ; ne change pas les comptages.
- **Données réelles** : l'utilisateur a montré un extrait sans nom ni n° de dossier pour régler la lecture ; il ne doit jamais être committé. Les tests utilisent de faux patients.

## Fiches au format 2 (étape C)
- Contenu : `<meta name="fiche-rt" content="2">`, `<div id="page-saisie" hidden>` (repère cherché par `RT.html` et `extraire_stats`), `<div id="fiche-donnees" hidden>` avec **tous les champs du Formulaire, mêmes `id` et mêmes attributs** que dans une ancienne fiche (`value`, `checked`, `<option selected>`, texte des `<textarea>` ; cases sans `id` avec `name`/`class`/`value`), puis un lanceur qui redirige vers `0__FORMULAIRE.html?fiche=<chemin depuis M:\patients>`. Les lecteurs n'ont donc pas à changer : **ne pas modifier ces conventions** sans adapter et retester tous les lecteurs.
- Ouverture (`mChargerFiche`) : valeurs (`appliquerDonnees`), puis `initFormulaire()`, puis bibliothèque de templates de la fiche, puis les listes restantes ; c'est l'ordre d'ouverture d'une ancienne fiche. Champs inconnus de la version actuelle : conservés tels quels.
- Écriture (`mEnregistrer`) : seulement si les champs **saisis** ont changé (`mSignature` ignore les zones en lecture seule : consulter ne réécrit jamais), toutes les 30 s, en quittant l'onglet, au bouton et avant « Nouvelle fiche ». Avant d'écrire : date puis contenu du fichier comparés (sinon conflit, rien n'est écrasé), identité comparée (`mIdentite`), copie du jour ou, pour une ancienne fiche, copie de l'original dans `conversions` (vérifiée octet par octet) et images recompressées.
- Accès au dossier : le même que `RT.html` (IndexedDB `rt-recap`, clé `dossier`).
- **Bibliothèque de templates commune (C2, v79)** : `_rt\templates.json` (`{ format, modifieLe, templates, groups }`, même forme que l'export de l'éditeur et que `templates_bibliotheque.json`). États `LIB.etat` : `M` (chargée), `absent` (pas encore créée : chaque fiche garde sa copie `#template-library`, comme en C1), `illisible` (jamais réécrite), `usine` (M: pas autorisé). Quand elle est chargée, `#template-library` n'est plus écrit dans les fiches (`mExclu`) et celui d'une fiche ouverte est ignoré. L'éditeur écrit le fichier aussitôt (`libApresModif` → `libEcrire`, copie préalable dans `_rt\sauvegardes\templates\`, conflit entre onglets détecté). Création unique : `libCreer` (regroupement des bibliothèques des fiches, famille « À trier »).
- Tests : `outils/tests_etape_C/` (à relancer après toute modification du Formulaire ou d'un lecteur).

## Points techniques de `RT.html`
- Les données manuelles du Récap sont dans `STORE`, écrit dans `_rt\recap.json`, avec une sauvegarde quotidienne. En cas de conflit (deux onglets) ou de fichier illisible, rien n'est écrasé.
- Fusion fiche ↔ saisie manuelle (`finishImportRT`) : `AUTO_FIELDS` avec un instantané `_auto`. Une modification manuelle n'est jamais écrasée tant que la fiche ne change pas ce champ. Les champs préfixés `_` (`_aRevoir`, `_clotureCourrier`…) sont propres à `RT.html` et conservés.
- **Toute modification de la lecture des fiches (`parseFicheRT`) impose d'incrémenter `RT_INDEX_VERSION`**, sinon l'index du jour garde l'ancienne lecture.
- Étapes : en attente scanner → scanner, contours et dosimétrie « Non fait » ; en dosimétrie → scanner « Fait », contours et dosimétrie validés au clic ; en cours ou terminé → tout « Fait ».
- **Recherche d'un patient déjà traité (C3)** : `ouvrirRecherche` / `rechIndexer` lit la racine, `fin de ttt faite` et `sans ttt` ; résumé de chaque fiche (`rechResume` : identité, dates, localisation, dose) gardé dans `INDEX.recherche` (relu si taille ou date change). « 📝 Nouveau traitement pour ce patient » ouvre `0__FORMULAIRE.html?reprise=<chemin>&reprise=<chemin>…` ; le Formulaire lit ces fiches (jamais modifiées), applique `repriseTraiter` (identitovigilance, identité, antécédents, ré-irradiation ; depuis la v83 aussi pathologie, histologie, statut métastatique, CIM-10 sans code cible ★, et `crc-atcd` / `crc-histoire` du courrier initial — fiche la plus récente qui les renseigne, champs vides seulement), puis efface `reprise` de l'adresse.
- **Fiches en cours = racine + `en cours\` (v87)** : `lireRacine` lit les deux (clé d'index et `_sourceFile` : `nom` à la racine, `en cours/nom` dans le dossier ; `estEnCours`). Classer, Sans suite, Supprimer passent par `deplacerEnCours` (dossier par dossier, mêmes garde-fous) ; Réactiver remet dans `en cours` (`dossierEnCours(true)`) ; la recherche parcourt aussi `en cours` ; « Copier la ligne Excel » lit par `lireFicheEnCours`. Dossier absent : la racine seule est lue, comme avant.
- **Ouverture robuste (15/10/2026)** : un fichier de la racine ou de `sans ttt` qu'Edge n'arrive pas à ouvrir est ignoré et nommé dans « ⚠ détails » (il ne bloque plus la lecture) ; dossier mémorisé introuvable → message clair et « Choisir un autre dossier… » ; refus d'Edge du sélecteur (`showDirectoryPicker`, autre que `AbortError`) → motif affiché.
- Groupe d'affichage **« En attente ttt »** (`groupeAffichage`) : patient en dosimétrie dont l'étape dosimétrie est validée. L'étape enregistrée reste `dosimetrie` ; seul l'affichage change (Récap, filtres, frise, export).

## Méthode de travail
- **Où en est-on ?** Lire d'abord `PROJET_LONG_TERME.md` : § 10 (étapes livrées, en cours, à venir), § 10 bis (étape C en détail), § 12 (décisions), § 14 (revue d'ensemble du 11/11/2026 et pistes pour la Fiche patient). État au 11/11/2026 : Formulaire **v89** (dates de suivi et EQD2 forcé corrigés), étape C terminée (C3 à tester sur M:) ; prochaine étape possible : 4 (vue patient).
- **Préparer les tests dans une nouvelle session** : Playwright et Chromium sont déjà installés dans le bac à sable ; rien à installer. Lancer depuis la racine du dépôt avec `NODE_PATH=/opt/node-tools/node_modules` (ou, à défaut, le dossier `node_modules` qui contient `playwright-core`). Exemples :
  - `NODE_PATH=/opt/node-tools/node_modules node outils/tests_etape_C/scenarios.js` (idem `fidelite.js`, `anciennes.js`, `bibliotheque.js`, `reprise.js`, `ouverture.js`, `en_cours.js`) ; `TESTS_C_DIR` choisit le dossier temporaire ; `anciennes.js` dure une dizaine de minutes ;
  - `NODE_PATH=/opt/node-tools/node_modules node outils/verifier_templates.js` ;
  - `NODE_PATH=/opt/node-tools/node_modules node outils/tests_stats/excel.js` (après toute modification d'`extraire_stats.html`) ;
  - `NODE_PATH=/opt/node-tools/node_modules node outils/tests_calculs/calculs.js` (après toute modification d'un calcul du Formulaire).
  Ne jamais lancer `playwright install`, et **ne pas installer un autre `playwright-core`** (`npm install`) : une version plus récente ne trouve pas le Chromium du bac à sable. Les scripts trouvent seuls le navigateur (`CHROME_PATH` pour en imposer un).
- **Pièges du bac à sable (11/11/2026)** :
  - son Chromium (153) **plante** en relisant dans IndexedDB le lien vers un dossier OPFS (ce que font `RT.html` et le Formulaire pour retrouver M:) : `commun.js` le détecte et imite alors la base `rt-recap` dans les tests. Ce n'est pas un défaut des outils ;
  - il est à l'**heure universelle**, alors que l'hôpital est à l'heure de Paris : tout test d'un calcul de date doit ouvrir le navigateur avec `timezoneId: 'Europe/Paris'` (c'est ainsi qu'a été trouvé le décalage d'un jour corrigé en v89). Ne jamais calculer une date avec `toISOString()`.
- Développer sur la branche indiquée par la session ; **une PR par lot de changements**, que l'utilisateur fusionne. Repartir de `origin/main` après chaque fusion.
- **Tester avant chaque PR**, dans Chromium headless (`playwright-core` dans le scratchpad, exécutable `/opt/pw-browsers/chromium-1194/chrome-linux/chrome`) :
  - générer de vraies fiches avec le Formulaire (remplir les champs, puis `sauvegarderFiche()` et récupérer le téléchargement) ;
  - pour tout ce qui lit les fiches (et l'étape C), tester aussi avec des fiches générées par les **anciennes versions** de `anciennes_versions/` ;
  - pour `RT.html` : servir les fichiers en `http://127.0.0.1`, et remplacer `showDirectoryPicker` par un dossier OPFS (`navigator.storage.getDirectory()`). **Attention** : dans ce bac à sable OPFS, un nom de dossier **accentué** renvoie le dossier parent. Tester avec des noms sans accent ;
  - vérifier l'absence d'erreur JavaScript et regarder une capture d'écran.
- **Créer ou modifier un template** : proposer d'abord le texte dans la conversation et attendre la **relecture et la validation** de l'utilisateur ; seulement ensuite l'écrire dans `templates_bibliotheque.json` (même identifiant pour un template revu), régénérer le rapport, puis pousser et ouvrir la PR (règle de l'organisation, 06/11/2026).
- **Templates** : `node outils/verifier_templates.js` (avec `NODE_PATH` vers `playwright-core`) régénère `rapport_templates.md` sur la dernière version du Formulaire.

## Idées en attente (voir aussi PROJET_LONG_TERME.md)
- **Étape 2 « C » (enregistrement direct dans M:)** : C0, C1, C2 validés ; C3 (« 🔎 Patient déjà traité » → « Nouveau traitement pour ce patient ») livré, à tester sur M:. Ensuite, selon la feuille de route : étape 4 (vue patient, `post cslt.xlsx`, OAR antérieurs, COG), étape 5 (Transmissions et Statistiques dans l'application). `PROJET_LONG_TERME.md`, § 10 et § 10 bis.
- Mise en page du courrier : « le patient » / « la patiente » selon le sexe saisi (reportée).
- Dose dans l'aperçu du CR en cours écrite avec un point (« 23.4 Gy ») : passage à la virgule proposé, non demandé.
- **Revue du 11/11/2026** (`PROJET_LONG_TERME.md`, § 14) : points relevés et non modifiés, en attente de décision — rendez-vous Outlook du Formulaire et de la Fiche patient (nom complet et indication, alors que `RT.html` n'écrit que le n° de dossier et les initiales) ; Fiche patient (enregistrement par téléchargement, traitements recopiés, multi-lésions non affichées, « + n mois » qui déborde en fin de mois).
- Template POAN : référence ASTRO restée en brouillon (DOI manquant), à corriger par l'utilisateur dans l'éditeur.
