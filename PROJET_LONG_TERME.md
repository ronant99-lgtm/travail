# Projet à long terme — fonctionnement pratique

*Document de travail — version du 28/09/2026, mise à jour le 11/10/2026 (étape 2 « C » : C0, C1 et C2 validés, C3 livré — § 10 bis et § 6 bis) le 16/10/2026 (lignes de `post cslt.xlsx` dans les statistiques — § 4 et § 12) et le 11/11/2026 (revue d'ensemble, Formulaire v89, pistes pour la Fiche patient — § 14).*

## 0. Faisabilité : validée

Le test `test_acces_dossier.html` a été passé sur un poste de l'hôpital, sous Edge 119.

| Test | Résultat |
|---|---|
| Accès direct au dossier `M:\patients` | ✅ |
| Écriture, relecture et suppression d'un fichier dans M: | ✅ |
| Reconnexion après fermeture de l'onglet | ✅ un clic « Autoriser », sans re-choisir le dossier |
| Lecture de toutes les fiches de la racine | ✅ 34 fiches (27 Mo) en 1,8 s |

**Contrainte à respecter :** l'hôpital ne met pas Edge à jour (version 119, fin 2023). L'application devra n'utiliser que des fonctions disponibles dans cette version.

## 1. Principe

**M:\patients reste la seule source de vérité, et une seule application la lit et l'écrit directement.**
Il n'y a plus de téléchargement, plus d'import manuel et plus de données stockées dans le navigateur. Le Récap, la Fiche patient, les Transmissions et les Statistiques deviennent des **vues** calculées à partir des fiches.

**On garde l'organisation actuelle des dossiers.** Chaque dossier correspond à un statut, et chaque passage d'un dossier à l'autre traduit une vraie décision. L'application ne fait que lire ces dossiers ; c'est elle qui reconstitue la vue par patient.

## 2. Organisation du dossier M:

```
M:\patients\
├── RT.html                          ← l'application (un seul fichier, ouvert dans Edge)
├── Fiche_….html                     ← traitements EN COURS (consultation → fin de traitement)
├── sans ttt\                   ← consultations sans traitement (pour l'instant ou définitivement)
├── fin de ttt faite\                ← traitements CLOS (courrier de fin dicté + ligne Excel faite)
│   └── post cslt.xlsx               ← 1 ligne par traitement depuis 2013 (~3 500 lignes)
├── fiches patients\                 ← fiches de suivi (Suivi_<dossier>_<Nom>.html, écrites par FICHE_PATIENT.html)
├── transmissions\                   ← transmissions de vacances (2 anciennes + futurs exports)
├── images\                          ← vide, inutile avec le choix « image dans la fiche » (§ 6)
├── outils\                          ← PROPOSÉ : outils annexes et anciennes versions (voir ci-dessous)
└── _rt\                             ← fichiers techniques de l'application
    ├── index.json                   ← index des fiches déjà lues (vitesse)
    ├── recap.json                   ← propre au Récap : médecin référent, alertes, notes, « à revoir »
    ├── templates.json               ← bibliothèque de templates UNIQUE (plus une copie par fiche)
    ├── referentiels.json            ← contraintes OAR datées/versionnées (QUANTEC, HyTEC, PENTEC…)
    ├── reglages.json                ← médecins, correspondants, préférences
    └── sauvegardes\                 ← copies automatiques horodatées
```

**Outils à la racine.** Aujourd'hui, la racine mélange fiches patients et outils : trois versions du Formulaire (v68, v70, v71), `CIM10_cotation.html`, `CTCAE_v6_cotation.html`, `COG_LTFU_RadiationLateEffects.html`…
- L'application distingue sans problème une fiche d'un outil : une fiche a un nom de patient renseigné, un outil vierge n'en a pas.
- Mais **ouvrir par erreur une ancienne version du Formulaire (v68) pour créer une fiche** est un vrai risque, puisque ses bugs sont connus. Proposition : ne garder à la racine que la dernière version, et ranger les anciennes dans `outils\anciennes versions\`.
- Les liens internes vers `CTCAE_v6_cotation.html` et `CIM10_cotation.html` supposent qu'ils restent à la racine. On ne les déplace donc qu'au moment de passer à `RT.html`, en mettant les liens à jour en même temps.
- `COG_LTFU_RadiationLateEffects.html` (recommandations de suivi à long terme du COG) est maintenant dans le dépôt. Son intégration à la vue patient, pour les consultations de surveillance, est un projet plus lointain.

### Rôle de chaque dossier dans l'application

| Dossier | Contenu | Ce qu'en fait l'application |
|---|---|---|
| **Racine** | Traitements en cours | **Récap**, relu à chaque ouverture, avec les colonnes et étapes actuelles (suivi, scanner, dosimétrie, en cours, terminé) |
| **sans ttt** | Environ 10 fiches de consultation sans suite | Onglet **« Sans suite »**, hors du Récap, avec une date **« à revoir le »** (voir § 3 bis) et un bouton « Réactiver » |
| **fin de ttt faite** | 25 à 35 fiches closes en général, et `post cslt.xlsx` | **Archives** consultables et recherchables, jamais affichées dans le Récap |
| **fiches patients** | Fiches de suivi | **Vue patient** : le suivi et tous les traitements retrouvés dans les autres dossiers |
| **transmissions** | Anciennes transmissions de vacances | Destination de l'export **« Transmissions »** |

## 3. Cycle de vie d'un dossier

```
Consultation ──► RACINE (Récap : suivi → scanner → dosimétrie → en cours → terminé)
     │                                                              │
     └──► « Sans suite » ──(réactiver)──► RACINE                   ▼
                                               checklist de clôture :
                                               ☐ courrier de fin dicté
                                               ☐ ligne Excel faite (bouton « copier la ligne »)
                                                              │
                                                              ▼ « Classer »
                                                     FIN DE TTT FAITE
                                                              │
                              surveillance ──► FICHES PATIENTS (fiche de suivi)
```

- **La checklist de clôture** apparaît sur les cartes « terminé ». Elle reprend la règle actuelle : on ne classe qu'après le courrier et la ligne Excel. Une carte terminée depuis plus de X jours sans être classée est signalée.
- **Le bouton « Classer »** déplace la fiche. Edge 119 ne permet pas un vrai déplacement de fichier, donc l'application recopie la fiche dans le sous-dossier, vérifie que la copie est identique, puis supprime l'original. Au moindre doute, elle laisse l'original en place.
- **Les déplacements faits à la main** dans l'explorateur Windows restent possibles : ils sont simplement constatés à l'ouverture suivante.

## 3 bis. « À revoir le » et rappels

Un dossier « sans suite », ou toute carte du Récap, peut recevoir une date **« à revoir le »** avec un motif court.

- **Rappel dans l'application (toujours actif)** : à l'ouverture, un bandeau **« À revoir cette semaine »** liste les dossiers concernés, et ceux en retard apparaissent en rouge. Ce rappel ne crée aucune donnée hors de M:.
- **Rappel Outlook (en option, bouton « Ajouter à Outlook »)** : l'application crée un fichier de rendez-vous `.ics`, qu'un double-clic ajoute au calendrier Outlook. Le Formulaire et la Fiche patient savent déjà le faire.
- **Point de vigilance** : un rendez-vous Outlook est stocké sur le serveur de messagerie, et souvent synchronisé sur un téléphone. On y met donc le **minimum** : n° de dossier et initiales, par exemple « À revoir — D1234 J.D. », sans diagnostic ni nom complet. Le détail reste dans l'application.
- Le fichier `.ics` doit passer par Téléchargements pour être ouvert par Outlook. L'application pourra le supprimer ensuite, ou rappeler de le faire.

## 4. Le fichier Excel de suivi : `fin de ttt faite\post cslt.xlsx` (depuis 2013)

C'est la donnée la plus précieuse.

- **L'application n'écrit jamais dedans.** Écrire dans un .xlsx depuis une page web risque de casser la mise en forme ou les formules, ou d'entrer en conflit si Excel est ouvert. La ligne continue d'être collée à la main ; l'application fournit une ligne prête à coller, avec exactement les colonnes de l'Excel.
- **L'application peut en revanche le lire, en option :**
  1. **Vérification à la clôture** : la case « ligne Excel faite » se coche seule quand la ligne est trouvée (par n° de dossier et date de début).
  2. **Historique complet depuis 2013** : en cherchant un patient, on voit aussi les traitements antérieurs aux fiches HTML. C'est utile pour une ré-irradiation (dose et date d'un traitement ancien).
- **Premier usage, livré le 16/10/2026 (`extraire_stats.html` v3)** : pour les statistiques d'activité 2025-2026 (avant les fiches HTML), les lignes de l'Excel sont **copiées-collées** dans `extraire_stats.html`, qui les ajoute aux fiches (un traitement présent des deux côtés n'est compté qu'une fois) et affiche un **« Bilan d'activité »** : consultations, traités / non traités, type de traitement (VMAT, SBRT, protons), pathologie, par année et par mois. Pas de fiche préremplie (décision du 16/10/2026). **v6 (10/12/2026)** : rapprochement fiche ↔ Excel plus tolérant (n° de dossier écrit autrement, nom, date à 7 jours près ; cas incertains listés), tableau des différences, blancs des fiches complétés par l'Excel en option, et **suivi** (T, U, V, mis à jour dans l'Excel seulement) : thème « Suivi et survie » (décès précoces, survie de Kaplan-Meier). **v4 (17/10/2026)** : tableau « Valeurs trouvées » (libellés des colonnes E à L et variantes probables à harmoniser), pour nettoyer l'Excel avant l'analyse. La lecture directe du `.xlsx` (vérification à la clôture, historique dans la recherche) reste à faire, après un test sur le poste (comptages seulement).
- **Sauvegarde** : vérifier auprès du service informatique que M: est bien sauvegardé et combien de jours d'historique sont gardés. En complément, faire une copie datée de l'Excel une fois par mois.

### Correspondance entre les colonnes de l'Excel et la ligne produite par le Formulaire

Comparaison des 22 colonnes de `post cslt.xlsx` avec l'export « Copier la ligne » du Formulaire v71. **Tous les écarts sont corrigés dans le Formulaire v72** (voir la fin de cette section).

| Col. | Excel | Signification | Formulaire v71 aujourd'hui | État |
|---|---|---|---|---|
| A | date | date de la consultation | Date de consultation | ✅ |
| B | nouveau | nouveau patient : 1 = oui | 1 / 0 | ✅ |
| C | nom | nom, prénom | Nom · Prénom | ✅ |
| D | num | numéro de dossier | N° dossier | ✅ |
| E | pathos prim | pathologie : localisation du primitif | Pathologie | ✅ |
| F | loc M | pathologie : localisation des métastases | Localisations métastatiques ; **depuis la v86 : site métastatique traité** (code CIM-10 cible ★ en C77–C79, avec les mots des cases : Osseuse, Cérébrale…) ; code cible primitif → vide ; sans code cible → cases cochées | ✅ |
| G | corres | correspondant qui adresse le patient (**hôpital seul** dans l'Excel) | Correspondant — institution ; **depuis la v85 : institution seule** (le nom du médecin n'est plus exporté) | ✅ |
| H | ttt type | type de traitement prévu, technique | Technique | ✅ |
| I | Ttt fait | traitement fait : 1 = oui | 1 / 0 | ✅ |
| J | Pedia | pédiatrie : 1 = oui | **« Oui » / « Non »** | ❌ il faut 1 / 0 |
| K | proton | protonthérapie : 1 = oui | **« Oui » / « Non »** | ❌ il faut 1 / 0 |
| L | rerth | ré-irradiation : 1 = oui | **« Oui » / « Non »** | ❌ il faut 1 / 0 |
| M | IRM | date de l'IRM de fusion | Date IRM | ✅ |
| N | SD | date du **scanner de centrage** | **Date de l'imagerie de référence** (champ « Date scanner » de la section imagerie, qui peut être une TEP ou une IRM) | ❌ il faut « Scanner dosimétrique (SD) » |
| O | TTT deb | date de début du traitement | Début | ✅ |
| P | TTT fin | date de fin du traitement | Fin | ✅ |
| Q | Dose | dose totale | Dose totale | ✅ |
| R | Nbre | nombre de fractions | Nombre de séances | ✅ |
| S | suivi prévu | 1 = oui | vide | ⚠️ déductible : 1 si un suivi est planifié (section 6) |
| T | date suite | date du dernier suivi | **date du 1er suivi planifié** (S1) | ⚠️ sens différent : suivi prévu ≠ suivi fait |
| U | DC au suivi | décès à la date des dernières nouvelles : 1 = oui | vide | ✅ rempli plus tard |
| V | constat au suivi | constatation clinique au dernier suivi | **Notes libres du Formulaire** | ⚠️ sens différent |
| W | résumé indication | **colonne ajoutée par l'utilisateur (20/10/2026)** | Résumé indication (section 2 de la Saisie), sur une seule ligne — depuis la v86 | ✅ |

**Autres points :**
- **Collage dans Excel** : la ligne copiée est séparée par des « ; ». Collée directement, elle tient dans **une seule cellule**, sauf à passer par « Convertir ». Une ligne **séparée par des tabulations** se répartit seule sur les 22 colonnes. On garde les « ; » pour le fichier .csv téléchargé.
- **Colonnes S à V = le suivi.** Elles sont mises à jour après chaque consultation de surveillance. La vue patient (étape 4) pourra fournir ces 4 valeurs à jour, prêtes à coller dans la ligne existante, à partir de la dernière consultation enregistrée.
- **Corrigé dans le Formulaire v72** :
  - J-K-L en 1 / 0 ;
  - scanner de centrage (SD) en N ;
  - S calculé (1 si un suivi est planifié) ;
  - T, U et V laissés vides à la clôture ;
  - dose avec virgule décimale ;
  - copie séparée par des tabulations ;
  - aperçu colonne par colonne (lettre, intitulé Excel, valeur) avant de coller.
- **À vérifier dans l'Excel** : les lignes collées avant la v72 peuvent contenir « Oui » / « Non » en J-K-L et une date erronée en N (date de l'imagerie de référence au lieu du scanner de centrage).

## 5. Vitesse de chargement : l'index

- **Le Récap ne lit que la racine**, soit 1,8 s aujourd'hui pour 34 fiches.
- **`fin de ttt faite` n'est pas vidé** : il contient 25 à 35 fiches aujourd'hui, mais il va grossir. Sur la base de l'Excel (environ 3 500 traitements depuis 2013, soit environ 270 par an), il faut compter **environ 270 fiches de plus par an**. Au poids actuel, cela fait 200 Mo et une quinzaine de secondes de lecture par an d'archives. Avec les images compressées, ce serait beaucoup moins.
- L'**index** (`_rt\index.json`) reste donc nécessaire. La première lecture est longue une seule fois ; ensuite, seules les fiches nouvelles ou modifiées sont relues (repérées par leur date et leur taille).
- **Faut-il un jour vider ce dossier ?** Ce n'est pas nécessaire avec l'index. Si besoin, un rangement par année (`fin de ttt faite\2026\`) garderait le dossier lisible dans l'explorateur, et l'application lirait les sous-dossiers.
- Les recherches dans les archives, la vue patient et les statistiques utilisent cet index et restent instantanées.

## 6. Les images

**Constat (mesuré sur le Formulaire v71) :**
- L'image est **enregistrée deux fois** dans la fiche : une fois dans le champ caché qui la stocke, une fois dans la miniature affichée. Or la miniature est de toute façon reconstruite à l'ouverture.
- L'image est **stockée brute** (PNG), puis grossie d'un tiers par son codage dans le HTML.

**Gain mesuré** sur une capture de type dosimétrie (1920×1080, isodoses en couleur) :

| Format | Poids de l'image | Poids dans la fiche |
|---|---|---|
| PNG brut, en double (actuel) | 2,7 Mo | ≈ 7,4 Mo |
| JPEG, 1600 px, qualité 0,8 | 176 Ko | ≈ 235 Ko |
| WebP, 1600 px, qualité 0,8 | 133 Ko | ≈ 180 Ko |

**Décision proposée : compresser, et garder l'image dans la fiche.**
- « Un traitement = un fichier » : rien ne se perd lors d'un classement, et aucune image ne reste orpheline.
- Un sous-dossier d'images ne se justifie que s'il faut ouvrir les images en dehors des outils (explorateur, Word).
- **Toutes les images sont compressées** à l'insertion (1600 px, qualité 0,8), avec un indicateur du poids sous chaque image. **Décision validée :** pas de case « qualité originale », car les images de référence existent en double dans les logiciels dédiés (planification, PACS).
- Le dossier `images\` (vide) n'est pas nécessaire et peut être supprimé.

**Faisable dès maintenant dans le Formulaire actuel**, avant l'application : suppression du doublon et compression à l'insertion.
**Fiches existantes : pas de recompression en masse.** Le rapport bénéfice/risque est défavorable :
- **Bénéfice faible** : une soixantaine de fiches au total (racine et `fin de ttt faite`), soit quelques dizaines de Mo sur M:. La vitesse est déjà assurée par l'index.
- **Risque réel** : un outil qui réécrit des dossiers patients déjà clos, pour un gain de place seulement.
- **À la place**, les anciennes fiches sont allégées naturellement. Quand `RT.html` convertit une fiche au nouveau format (étape 2), ses images sont compressées au passage. Cela ne concerne que les fiches qu'on retravaille, pas les archives closes.
- **Limite** : une ancienne fiche ouverte directement exécute son propre code (v68, v70…). Elle ne profite donc pas des corrections tant qu'elle n'est pas reprise par `RT.html`.

Une fois les images allégées, c'est le **code du formulaire (≈ 450 Ko par fiche)** qui pèsera le plus. C'est l'argument principal pour séparer les données du code (étape 2 ci-dessous).

## 6 bis. Les templates : mise à jour et vérification

**Avant l'étape C2**, la bibliothèque existait dans le code du Formulaire (version « d'usine ») et en copie dans chaque fiche sauvegardée. La version de référence était celle de la dernière fiche sauvegardée.

**Depuis l'étape C2 (Formulaire v79)**, il n'y a plus qu'**un seul fichier, `M:\patients\_rt\templates.json`** :
- toutes les fiches l'utilisent, et elles n'en gardent plus de copie (une fiche sans image passe d'environ 65 Ko à environ 10 Ko) ;
- l'éditeur de templates l'écrit **aussitôt**, après une copie de la version précédente dans `_rt\sauvegardes\templates\` (100 copies gardées) ;
- un onglet resté ouvert se met à jour quand on revient dessus ; si deux onglets modifient la bibliothèque en même temps, le second n'écrase rien et recharge la version à jour ;
- si le fichier est abîmé, il n'est jamais réécrit automatiquement : le bandeau indique comment le remplacer par sa dernière copie ;
- sur un poste où M: n'est pas encore autorisé, le Formulaire utilise sa bibliothèque intégrée et propose « Charger la bibliothèque de M: ».

| Type de modification | Exemples | Qui la fait |
|---|---|---|
| **Contenu** | Textes des blocs du courrier, schéma, technique, région OAR, nouveau template, famille | Vous, avec l'éditeur |
| **Structure** | Nouveau bloc du courrier, nouveau champ, nouvelle région OAR, mise en page du courrier | Aller-retour avec Claude (le code change) |

**L'aller-retour :**
1. Déposer la bibliothèque dans le dépôt GitHub sous le nom `templates_bibliotheque.json` : soit le bouton « Exporter » de l'éditeur, soit une copie de `M:\patients\_rt\templates.json` renommée. Elle ne contient aucune donnée patient, et le vérificateur contrôle qu'aucune ne s'y est glissée.
2. **Vérification automatique** avec `outils/verifier_templates.js`. Chaque template est appliqué dans le vrai Formulaire avec un patient **fictif**, puis on contrôle :
   - la cohérence : schéma, technique, région OAR, pathologie, localisation, familles, doublons ;
   - la rédaction : parenthèses et guillemets non fermés, « DOI » sans numéro, texte de travail resté, dates ou civilités égarées ;
   - le résultat : courrier généré et tableau OAR chargé (région, mode, nombre d'OAR).
3. Le résultat est un **rapport lisible sur GitHub, `rapport_templates.md`** : une synthèse, puis le détail de chaque template avec l'aperçu de son courrier. Il est livré dans une PR avec les corrections éventuelles.
4. Vous relisez les aperçus, fusionnez la PR, puis remettez la bibliothèque corrigée dans M: avec le bouton « Importer » de l'éditeur (la version précédente est gardée dans `_rt\sauvegardes\templates\`).

**Garde-fous** :
- ✅ chaque fiche note l'identifiant du template utilisé, et chaque template enregistré par l'éditeur sa date de modification (`modifieLe`) ;
- ✅ un template supprimé reste lisible dans les fiches qui l'utilisaient (son nom reste affiché) ;
- à faire plus tard : aperçu du courrier dans l'éditeur avant d'enregistrer.

**Passage à `templates.json`** (une seule fois, bouton « Créer à partir des fiches de M: » du bandeau) : les bibliothèques des fiches de la racine, de `fin de ttt faite` et de `sans ttt` sont regroupées.
- Référence : la bibliothèque de la fiche la plus récente.
- Pour un même template, la version la plus récente est gardée ; les templates qui ont une autre version dans des fiches plus anciennes sont listés.
- Les templates présents seulement dans des fiches plus anciennes (supprimés depuis, ou créés dans une fiche isolée) sont ajoutés dans la famille **« À trier — repris de fiches plus anciennes »**, à garder ou supprimer dans l'éditeur.
- Un rapport s'affiche avant de créer le fichier ; les fiches ne sont pas modifiées.

## 7. Une journée type

| Moment | Aujourd'hui | Demain |
|---|---|---|
| **Ouverture** | Ouvrir recap-v7, puis importer les fiches | Double-clic sur `RT.html`, puis **un clic « Autoriser »**. Le Récap s'affiche, construit à partir de la racine |
| **Nouveau patient** | Formulaire vierge, Sauvegarder, Téléchargements, déplacement vers M: | **« + Nouveau traitement »** : la fiche est créée directement dans M: et **enregistrée automatiquement** (à chaque changement d'onglet et toutes les 30 s) |
| **Patient connu, nouveau traitement** | ✅ **Depuis la v80** : `RT.html`, **« 🔎 Patient déjà traité »**, puis **« 📝 Nouveau traitement pour ce patient »** : Formulaire vierge avec l'identité et les antécédents de radiothérapie repris de toutes ses fiches (encore possible à la main : « Reprendre un patient déjà traité » dans le Formulaire) | Recherche du patient. **Les traitements antérieurs** (fiches et lignes Excel depuis 2013) **et leurs OAR** (pour la ré-irradiation) sont visibles d'emblée. L'identité est reprise, pas ressaisie |
| **Pendant le traitement** | Rouvrir `Fiche_…_40.html`, puis resauvegarder en `Fiche_…_60.html` | Ouvrir la fiche depuis le Récap. **Un seul fichier par traitement**, avec l'historique des toxicités à l'intérieur |
| **Courriers, Mosaic, CR** | Copier-coller vers les logiciels professionnels | **Inchangé** |
| **Consultation sans traitement** | Déplacer la fiche vers « sans ttt » | Bouton **« Sans suite »**, avec une date « à revoir le » facultative |
| **Fin de traitement** | Courrier, ligne Excel, déplacement vers « fin de ttt faite » | Checklist de clôture sur la carte, puis **« Classer »** |
| **Consultation de surveillance** | Fiche patient : import, saisie, sauvegarde, déplacement | Vue patient, puis **« + Consultation »**. La fiche de suivi est créée ou complétée dans `fiches patients\` |
| **Avant des vacances** | Outil Transmissions séparé, puis import | Récap filtré, puis **« Exporter les transmissions »** : page en lecture seule, avec le **minimum de données** nécessaires |
| **Statistiques** | Outil séparé, sélection des fichiers | Bouton **« Statistiques »**, à partir de l'index |

## 8. Ce que cela règle

- **Plus aucune donnée hors de M:** : ni Téléchargements, ni stockage interne d'Edge.
- **Une seule version par traitement.** Fini `Fiche_X_20` / `Fiche_X_40` / `Fiche_X_60`.
- **Plus de ré-import**, donc plus de saisie écrasée ni d'ancienne version affichée par erreur.
- **Identitovigilance à la source.** Un nouveau traitement part d'un patient retrouvé, pas d'une identité ressaisie.
- **Une correction du code profite à toutes les fiches**, y compris les anciennes : les données sont séparées du code.
- **Templates et référentiels uniques.** Chaque fiche note la version des référentiels utilisés pour ses calculs.
- **Des fiches légères** (images compressées, code séparé) et un **historique consultable depuis 2013**.
- **Sauvegardes automatiques** : une erreur de manipulation se rattrape.

## 9. Ce qui ne change pas

Edge, le fonctionnement hors ligne sans serveur ni installation, l'organisation des dossiers, le fichier Excel et son remplissage manuel, les onglets du formulaire, les calculs, les courriers et le copier-coller vers les logiciels professionnels.

## 10. Mise en place progressive

Chaque étape est utilisable seule, et on peut s'arrêter à n'importe laquelle.

0. ✅ **Livré : Formulaire v73.** **Images, dans le Formulaire actuel** : supprimer le doublon et compresser toutes les images à l'insertion. Indépendant du reste, faisable tout de suite.
1. ✅ **Validé sur M: le 29/09/2026 (35 fiches lues et mises à jour) : `RT.html` v1.** **Récap automatique en lecture seule.** `RT.html` lit la racine et affiche le Récap (colonnes actuelles), avec l'index et `recap.json`. **Aucune fiche n'est modifiée.** L'ancien Récap reste utilisable en parallèle le temps de comparer ; ses données actuelles ne sont pas reprises.
2. **En cours : enregistrement direct dans M:.** Le Formulaire écrit la fiche du traitement, avec sauvegarde automatique, et sépare les données du code. Les anciennes fiches HTML restent lisibles. ✅ C0 validé sur un poste de l'hôpital, ✅ C1 validé sur M:, ✅ C2 en place sur M: (bibliothèque commune créée) le 11/10/2026 ; **C3 livré (Formulaire v80 et `RT.html` : recherche d'un patient déjà traité), à tester sur M:**. Détail : § 10 bis.
3. ✅ **Livré : `RT.html` v2, à tester sur M:.** **Cycle de vie** : onglet « Sans suite », « à revoir le » avec bandeau de rappel et export Outlook, checklist de clôture, bouton « Classer », archives recherchables.
4. **En cours : vue patient.** ✅ Lot S1 livré le 11/11/2026 (Fiche patient v8 : traitements de tous les dossiers lus en direct, consultations de suivi, compte rendu, liste des patients suivis), **à tester sur M:**. Restent : colonnes S à V de l'Excel, lecture de `post cslt.xlsx` (option), recommandations COG de suivi à long terme. Détail : § 14.
5. **Transmissions et Statistiques** deviennent des boutons de l'application. (L'ancien Récap `recap-v7.html` a été retiré du dépôt par l'utilisateur le 13/11/2026.)
6. **Templates et référentiels partagés**, avec des **tests automatiques des calculs** (EQD2, PENTEC, conformité) sur des cas de référence.

## 10 bis. Étape 2 (C) en pratique

### Ce qui change pour vous
- **Nouveau patient** : ouvrir le Formulaire (ou « + Nouveau traitement » dans `RT.html`), remplir au moins le nom et le n° de dossier, puis cliquer sur **« Enregistrer dans M: »**. La fiche est créée directement à la racine de `M:\patients`, sans passer par Téléchargements.
- **Ensuite, tout est enregistré automatiquement** : toutes les 30 secondes s'il y a eu une modification, et dès qu'on quitte l'onglet. L'heure du dernier enregistrement est affichée en haut du Formulaire.
- **Rouvrir une fiche** : double-clic sur la fiche, dans n'importe quel dossier, ou « Ouvrir » depuis `RT.html`. Elle s'ouvre dans le Formulaire actuel, et les modifications sont enregistrées **dans le même fichier**. Fini `Fiche_X_20` / `_40` / `_60` : un seul fichier par traitement.
- Le bouton actuel « Sauvegarder » (téléchargement) reste disponible, en secours.

### Ce que contient une fiche au nouveau format
- **Uniquement les données** (les mêmes champs, sous les mêmes noms), plus quelques lignes qui ouvrent le Formulaire au double-clic. Le code du Formulaire (≈ 450 Ko) n'est plus recopié : une fiche sans image pèse quelques dizaines de Ko.
- Les champs étant rangés comme aujourd'hui, **`RT.html`, la Fiche patient, les statistiques et la reprise d'un patient la lisent sans changement**. Les tests le vérifieront.
- **Une correction du Formulaire profite à toutes les fiches** au nouveau format, puisqu'elles s'ouvrent toutes dans le Formulaire actuel.

### Les anciennes fiches (Formulaire v18 à v77)
- **Aucune conversion en masse.** Elles restent lisibles par tous les outils.
- Ouvertes par double-clic, elles fonctionnent comme aujourd'hui, avec leur propre code.
- Ouvertes depuis `RT.html`, elles s'ouvrent dans le Formulaire actuel. **Elles ne sont réécrites au nouveau format que si l'on y modifie quelque chose.** L'original est alors d'abord copié dans `_rt\sauvegardes\conversions\` (copie vérifiée), et les images sont compressées au passage.
- **Une fiche simplement consultée n'est jamais réécrite**, en particulier dans `fin de ttt faite`.

### Sécurité
- Avant chaque enregistrement, le Formulaire vérifie que la fiche n'a pas été modifiée ailleurs depuis son ouverture (par exemple dans un autre onglet). Si c'est le cas, il n'écrase rien et prévient.
- **Copie de sauvegarde quotidienne** de chaque fiche modifiée dans `_rt\sauvegardes\fiches\` (30 jours).
- Rien n'est stocké dans le navigateur, sauf le « lien » vers `M:\patients`, déjà mémorisé par `RT.html`.
- Si l'accès direct est un jour bloqué par le service informatique, le téléchargement reste possible.
- **Le nom ou le n° de dossier change** sur une fiche déjà enregistrée : l'enregistrement est suspendu, et le Formulaire demande s'il s'agit d'une correction (même fiche) ou d'un autre patient (nouvelle fiche, l'ancienne reste intacte).
- **« Nouvelle fiche »** sur une fiche enregistrée : la fiche est enregistrée une dernière fois, puis le Formulaire s'en détache ; le patient suivant ne peut pas l'écraser.
- **Fermeture de l'onglet** avec des modifications pas encore enregistrées : Edge affiche une alerte, et l'enregistrement est lancé pendant ce temps. (Edge ne permet pas d'écrire pendant sa fermeture : test C0.)

### Découpage
| Étape | Contenu | État |
|---|---|---|
| **C0** | **Test sur un poste de l'hôpital** (`test_etape_C.html`) : le Formulaire retrouve-t-il le dossier M: mémorisé par `RT.html` ? Faut-il un clic « Autoriser » de plus ? Vitesse d'enregistrement, détection des modifications faites ailleurs, ouverture d'une fiche par double-clic, enregistrement en quittant l'onglet ou à la fermeture d'Edge | ✅ **11/10/2026, Edge 119** : dossier retrouvé ; aucun clic si `RT.html` est ouvert (un clic « Autoriser » après redémarrage d'Edge) ; 0,3 s par enregistrement (300 Ko), 0,5 s pour 3 Mo ; relecture, date, détection d'une modification extérieure, copie vérifiée et double-clic : OK ; enregistrement en quittant l'onglet : OK ; **pas d'enregistrement possible pendant la fermeture d'Edge** |
| **C1** | **Le Formulaire enregistre dans M:** : nouveau format, enregistrement automatique, ouverture par double-clic ou depuis `RT.html`, passage des anciennes fiches au nouveau format quand on les modifie. `RT.html` : « Ouvrir » et « 📝 Nouveau traitement ». Tests avec des fiches de toutes les anciennes versions | ✅ **Validé sur M: le 11/10/2026 (Formulaire v78)**. Tests (`outils/tests_etape_C/`) : une fiche v41 à v77 rouverte par le nouveau Formulaire est identique champ par champ ; les autres outils lisent l'ancienne et la nouvelle fiche à l'identique |
| **C2** | **Templates : un seul fichier `_rt\templates.json`**, écrit directement par l'éditeur, avec une sauvegarde datée. Regroupement des bibliothèques présentes dans les fiches (§ 6 bis) | ✅ **En place sur M: le 11/10/2026 (Formulaire v79, `_rt\templates.json` créé)**. Tests (`outils/tests_etape_C/bibliotheque.js`) : regroupement, fiches sans copie, éditeur, deux onglets, template supprimé, fichier abîmé |
| **C3** | **« + Nouveau traitement pour ce patient »** dans `RT.html` : recherche dans les archives, puis reprise de l'identité et des antécédents (décision du 09/10/2026) | ✅ **Livré le 11/10/2026 (Formulaire v80 et `RT.html`), à tester sur M:**. Bouton « 🔎 Patient déjà traité » : recherche par nom ou n° de dossier dans la racine, `fin de ttt faite` et `sans ttt` (index gardé dans `_rt\index.json`, seules les fiches nouvelles ou modifiées sont relues), traitements du patient avec dates, localisation et dose, « 📄 Ouvrir », « 📝 Nouveau traitement pour ce patient ». Reste pour l'étape 4 : lignes de `post cslt.xlsx` et OAR des traitements antérieurs. Tests : `outils/tests_etape_C/reprise.js` |

### Retours des premiers essais sur M:
- **14/11/2026, Formulaire v94 : CR de fin de traitement selon le modèle de l'utilisateur.** Titre « Compte rendu de fin de traitement de radiothérapie » et résumé d'indication ; **un chapitre par localisation traitée** (lésions du tableau multi-lésions, sinon localisation HR) : localisation avec l'imagerie de référence (« Pariétal D IRM 18/10/2026 Se4 Im125 »), ligne « IRM de fusion le … » si cochée, dates, interruption (> 3 jours, « non » par défaut, précision possible) et, en multi-lésions, dose reçue de la lésion ; dates, interruption et précision se corrigent dans un tableau de l'onglet « CR fin de traitement ». « Photons 6 MV » (au lieu de MeV), « Protons » en protonthérapie. Nouvelle case **« 1 jour/2 »** à côté de « Traité » (section 4) : non cochée = traitement quotidien, même en stéréotaxie ; une seule séance = « Fraction unique ». Dose reçue reprise du dernier CR en cours et placée après la phrase sur les histogrammes. « Traitement concomitant » = traitement oncologique de la Saisie. Tolérance : toxicités notables, puis paliers, puis CTCAE de fin. « À la dernière consultation » : OMS, poids, EVA, toxicité, remarques du dernier CR en cours. « Au total… » retiré. La Fiche patient lit les champs, pas le texte : inchangée (son test passe). Test : `outils/tests_courrier/cr_fin.js`.
- **29/11/2026, Formulaire v95 : pacemaker / défibrillateur et allergies dans la Saisie (section 1)**, sous les antécédents de radiothérapie (demande de l'utilisateur). **Pacemaker / défibrillateur** : case décochée par défaut = « Pas de pacemaker / défibrillateur » dans le courrier initial et « pas de pacemaker / défibrillateur » dans le mot Mosaic ; cochée = « Pacemaker / défibrillateur : présent », avec une ligne de précisions facultative. L'option a quitté l'onglet Mosaic (qui indique « Lu depuis la section 1 »). Le champ enregistré reste `mosaic-pm-check` (« Pas de PM ») et `mosaic-pm-detail` : la case affichée `pm-present` en est l'inverse, si bien que les fiches déjà remplies s'ouvrent avec la bonne valeur. **Allergies** (`flag-allergie`, `allergie-detail`) : case décochée = « Pas d'allergie connue » ; cochée = « Allergies : … » (repère « [type d'allergie] » si rien n'est écrit) ; dans le courrier initial juste après le pacemaker ; pas dans le mot Mosaic (ces deux choix — case décochée = « Pas d'allergie connue », allergies hors Mosaic — confirmés par l'utilisateur le 29/11/2026). Test : `outils/tests_courrier/courrier_initial.js`.
- **01/12/2026, Formulaire v96 : la reprise d'un patient déjà traité reprend aussi le correspondant, la taille, le poids, le pacemaker / défibrillateur et les allergies** (demande de l'utilisateur, qui corrigera taille et poids). Les deux voies (bouton « Reprendre un patient déjà traité » du Formulaire, « Nouveau traitement pour ce patient » du Récap) passent par `repriseTraiter`. Pour chaque élément, la fiche la plus récente qui le renseigne ; champs vides ou cases décochées seulement, comme le reste de la reprise. Poids : celui du dernier CR en cours, sinon du courrier initial ; l'IMC est recalculé. Hôpital du correspondant absent de la liste actuelle : mis dans « Autre ». Pacemaker : repris dès qu'une ancienne fiche en note un (case « Pas de PM » décochée), même si une fiche plus récente a gardé la case par défaut. Test : `outils/tests_etape_C/reprise.js`.
- **16/12/2026, Formulaire v97 : recherche d'une molécule RadioSync plus efficace.** Retour de l'utilisateur : en tapant « carbo », Edge ne proposait plus « Carboplatin » pendant la frappe. La liste du navigateur (`datalist`, dont Edge gère seul l'affichage, mêlée à l'historique de saisie) est remplacée par une liste de propositions propre au Formulaire, mise à jour à chaque lettre : sans accents ni majuscules, sur la DCI et le nom commercial ; d'abord les noms qui commencent par le texte tapé, puis un mot qui commence par ce texte, puis le texte n'importe où. Entrée ou clic ajoute la molécule, flèches pour choisir, Échap pour fermer ; molécule déjà ajoutée signalée. Rien ne change dans les données de la fiche. Test : `outils/radiosync/test_recherche.js`.
- **14/11/2026, Formulaire v93 : courrier initial selon le courrier type de l'utilisateur** (texte type fourni avec la source de chaque élément). Le courrier assemblé suit son ordre et ses phrases : « le patient » / « la patiente » et « il / elle », « lui / elle » selon le sexe (non précisé : masculin, avec un avertissement) ; « OMS, poids, taille, IMC, EVA » ; plainte symptomatique, examen clinique ; antécédents, antécédents de radiothérapie, **pacemaker / défibrillateur** (lu dans l'onglet Mosaic), traitement oncologique, traitements en cours, histoire ; phrase du PPS avec la dose et la **technique** (la localisation, doublon de l'indication, n'est plus écrite) ; « nous prévoyons un scanner (+ IRM ou TEP de fusion si cochée) pour un traitement dans les prochaines semaines » ; **rendez-vous déjà prévus = 1re ligne de l'organisation du suivi** (rendez-vous le plus proche, souvent l'oncologue, même pendant la radiothérapie) et le champ libre ; **surveillance = suivi proposé, puis les lignes suivantes**. Rubrique vide : absente ; phrase fixe sans donnée : repère « […] » à compléter. Test : `outils/tests_courrier/courrier_initial.js`.
- **14/11/2026, Formulaire v92 : « Nouveau traitement pour ce patient » reprend le traitement en cours actuel** (décision de l'utilisateur). Le champ « Traitements en cours » du courrier initial reçoit le traitement en cours actuel de la dernière consultation de suivi qui en note un (champ vide seulement ; le message de fin de reprise donne la date de cette consultation). **Le traitement oncologique n'est pas repris** (décision de l'utilisateur).
- **13/11/2026, Formulaire v91 : taille et IMC** (demande de l'utilisateur). Taille (cm) ajoutée sur la ligne « PS, Poids, EVA » du courrier initial, pour tous les patients ; IMC calculé sur la même ligne ; repris dans le courrier initial (« taille 172 cm, IMC 24,3 kg/m² ») et, avec le poids du jour, dans le CR en cours et le CR de fin de traitement (« poids 70 kg (IMC 23,7 kg/m²) »). Une taille saisie en mètres ne donne pas d'IMC (plutôt qu'un IMC faux).
- **11/11/2026, Formulaire v90 : rendez-vous Outlook réduits** (décision de l'utilisateur) : le titre ne contient plus que le n° de dossier et les initiales, la description ni le nom ni l'indication — comme `RT.html` (§ 3 bis).
- **11/11/2026, Fiche patient v8 (lot S1 de l'étape 4)** : voir § 14.
- **11/11/2026, Formulaire v89 : deux défauts trouvés à la revue d'ensemble (§ 14), corrigés.** (1) **Dates de suivi (section 6)** : la date « fin de traitement + n mois » était rendue **un jour trop tôt** quand la fin tombait en heure d'hiver et le suivi en heure d'été (fin le 10/02, suivi à 3 mois : 09/05 au lieu du 10/05) ; le calcul se fait maintenant sur le calendrier seul. Mois plus court : dernier jour du mois (31/08 + 6 mois → 28/02, au lieu du 03/03). Les dates déjà enregistrées dans les fiches ne sont pas modifiées. (2) **Ré-irradiation, EQD2 forcé** : une valeur saisie avec une virgule (« 45,5 ») était lue 45 ; elle est lue correctement (aussi dans les fiches déjà enregistrées, et dans `extraire_stats.html` v5), et une saisie illisible est refusée avec un message. Nouveau test : `outils/tests_calculs/calculs.js` (à l'heure de Paris).
- **12/10/2026, Formulaire v81 : collage de la session CIM-10 refusé** sur une nouvelle fiche (lecture du presse-papiers refusée par Edge, ou zone de collage manuel qui demandait un second clic). Corrigé : quand l'outil CIM-10 est ouvert par « ↗ Coder CIM-10 », « Copier la session » **envoie aussi directement** les codes au Formulaire (sans le presse-papiers ; ajoutés au retour sur l'onglet du Formulaire). Collage manuel (Ctrl+V) dans la zone : codes ajoutés aussitôt, sans second clic (idem zone CTCAE).
- **14/10/2026, Formulaire v82 : traitement oncologique et RadioSync** (demande de l'utilisateur). « Traitements en cours » (traitement habituel) passe dans le Courrier initial, après les antécédents, et reste repris dans le CR en cours. Nouvelle card « Traitement oncologique en cours » dans la Saisie (molécules du tableau RadioSync + précisions), reprise dans le courrier initial. Card « Interruption autour de la radiothérapie » : délai RadioSync (radiosync.com, libre de droit, 158 molécules, tableau du 14/10/2026) **avant le début et après la fin** de la radiothérapie, selon le type de radiothérapie déduit de la saisie et corrigeable dans un menu (comme le mode des contraintes OAR) ; repris dans le courrier après « Suite de prise en charge ». Mise à jour du tableau : `outils/radiosync/`.
- **05/11/2026, Formulaire v88 : contraintes encéphale en stéréotaxie (1, 3, 5 fx) alignées sur le MO neuro 2026** (fiche de modifications préparée dans le dépôt `neuro`, et MO du 05/11/2026, plus récent, qui fait foi). Structures corrigées (encéphale − GTV / + cible, GTV + 1 cm, PTV + 1 cm), Upadhyay 2024 (V20 et nouveau V23 < 15 cc), Andruska V30 < 10 cc ajouté, seuil interne V30 < 14 cc retiré, contraintes du lit opératoire ajoutées (Minniti 2026 et 2013, Tanenbaum 2020). Décisions de l'utilisateur : toutes les situations affichées sous des en-têtes (« lésion en place », « lésion en place et lit opératoire », « lit opératoire ») ; V18 3 fx « si possible » = 24 cc ; V12 1 fx fusionné avec l'estimation HyTEC ; pas de note de risque sous les lignes. OAR Timmerman inchangés (identiques au MO). Points restant ouverts dans le dépôt `neuro` : ancre HyTEC 30 cc → 20 % (V20 / V24) à confirmer sur le texte HyTEC.
- **05/11/2026, Formulaire v87 et `RT.html` : dossier `M:\patients\en cours`** (décision de l'utilisateur, qui l'a créé). Les **nouvelles fiches** y sont créées ; la racine ne garde plus que les outils, plus les fiches créées avant la v87, qui y restent jusqu'à leur classement (transition « au fil de l'eau », pas de déplacement en masse). `RT.html` lit les deux comme « en cours » ; Classer, Sans suite et Supprimer partent de l'un ou l'autre ; Réactiver remet dans `en cours`. Test : `outils/tests_etape_C/en_cours.js`. Nettoyage de `_rt\sauvegardes` : les `recap-AAAA-MM-JJ.json` (30 derniers jours d'utilisation gardés automatiquement) peuvent être supprimés à la main sans risque ; `conversions\` n'est jamais purgé (originaux des anciennes fiches).
- **20/10/2026, Formulaire v86 et `RT.html` : nouvelle colonne W** = « résumé indication » (texte libre de la section 2 de la Saisie, retours à la ligne remplacés par des espaces). La ligne Excel passe à **23 colonnes (A → W)** ; la colonne W est à créer dans `post cslt.xlsx`. `extraire_stats` ne lit toujours que A → V des lignes collées.
- **20/10/2026, Formulaire v86 et `RT.html` : colonne F (« loc M ») de la ligne Excel = site métastatique traité**, tiré du codage CIM-10 (code cible ★) au lieu de la liste de toutes les localisations cochées. Écrit avec les mots des cases (C79.5 → Osseuse, C79.3 → Cérébrale, C78.7 → Hépatique, C77 → Ganglionnaire…) ; autres sièges : précision saisie, sinon libellé CIM-10 raccourci. Code cible = primitif → F vide. Pas de code cible (fiches avant la v69, ★ non coché) → liste des cases cochées, comme avant.
- **17/10/2026, Formulaire v85 et `RT.html` : colonne G de la ligne Excel = hôpital du correspondant seul**, comme dans `post cslt.xlsx` (le nom du médecin y était ajouté : « Dr X — Hôpital »). Si l'institution est « Autre », c'est le texte précisé qui est exporté.
- **15/10/2026, `RT.html` chez un collègue : « NotFoundError » à l'ouverture de M:\patients**, sans autre choix que « Réessayer ». Deux défauts corrigés : un seul fichier de la racine impossible à ouvrir bloquait toute la lecture (il est maintenant ignoré et nommé dans « ⚠ détails ») ; l'écran d'erreur ne proposait pas de choisir un autre dossier (cas du dossier mémorisé par Edge déplacé ou supprimé : message clair et bouton « Choisir un autre dossier… »). Un refus d'Edge du sélecteur de dossier affiche aussi son motif au lieu de revenir en silence à l'écran de départ. Test : `outils/tests_etape_C/ouverture.js`.
- **14/10/2026, Formulaire v84 : bloc « Conformité / gradient » aligné sur `gradient_sbrt_v4.html`** (outil retravaillé par l'utilisateur dans une autre session ; calculs inchangés, présentation plus claire). Deux temps : **objectifs** avant dosimétrie, à partir du seul PTV (R100%, R50%, GI attendu RTOG/VALOR en fourchette selon R100% 1,2 à 1,0, référence interne du GI calculée sur le PTV), repris dans le Mosaic Contraintes OAR ; puis **validation** après dosimétrie (R100%, R50%, GI de Paddick comparé à la référence interne sur le V100). La ligne « GI attendu (RTOG/VALOR) » disparaît du tableau : ce seuil n'est plus qu'une note sous le R50% (redondant, même statut). Le GI calculé à partir de V50/V100 est repris dans l'onglet Dosimétrie et les CR même sans valeur TPS.
- **14/10/2026, Formulaire v83 : reprise enrichie** (demande de l'utilisateur). « Nouveau traitement pour ce patient » (et « Reprendre un patient déjà traité ») reprend aussi la **pathologie, l'histologie, le statut métastatique et le codage CIM-10** (pris ensemble dans la fiche la plus récente qui en renseigne un ; le code cible ★ est à rechoisir), ainsi que les **antécédents et l'histoire de la maladie** du courrier initial (fiche la plus récente qui les renseigne, à mettre à jour). Jamais un champ déjà rempli n'est écrasé.
- **12/10/2026, `RT.html` : bouton « ＋ Nouveau patient » retiré** (décision de l'utilisateur). Reste de l'ancien Récap : il ajoutait une ligne saisie à la main, sans fiche, et prêtait à confusion avec « 📝 Nouveau traitement ». La fenêtre de saisie reste pour « Modifier le patient » (clic sur une ligne), et les lignes manuelles déjà présentes dans `recap.json` sont conservées.

### Décisions (validées le 11/10/2026)
1. **Nom fixe du Formulaire : `0__FORMULAIRE.html`**, sans numéro ; la version reste affichée dans le titre de l'onglet, comme pour `RT.html`. La fiche doit en effet savoir quel fichier ouvrir, et un numéro qui change à chaque version l'en empêcherait.
2. **Une fiche ouverte depuis `RT.html` s'ouvre toujours dans le Formulaire actuel**, même ancienne (passage au nouveau format seulement si on la modifie).
3. **Nom d'une nouvelle fiche : `Fiche_<n° dossier>_<Nom_Prénom>.html`**, sans la dose ; `_2`, `_3`… si ce nom existe déjà dans le même dossier. Il ne change plus ensuite, même si l'identité est corrigée : les outils lisent l'identité dans la fiche, pas dans son nom.

### À savoir sur C1
- **Taille d'une fiche au nouveau format** : environ 65 Ko sans image, dont 57 Ko pour la copie de la bibliothèque de templates (au lieu d'environ 500 Ko). C2 la remplacera par `_rt\templates.json`.
- **Très anciennes fiches (v18 à v22)** : la « localisation » était alors une liste ; le Formulaire actuel la calcule autrement (pathologie, métastases) et recalcule la liste d'OAR avec ses tables. Cela ne joue que si la fiche est modifiée, et l'original reste dans `_rt\sauvegardes\conversions\`.
- **Les copies de secours** (« Télécharger ») restent au format complet, lisible partout, comme avant.
- **Premier essai conseillé** : ouvrir depuis `RT.html` une fiche en cours, la consulter sans rien modifier, puis fermer l'onglet : sa date de modification dans l'explorateur ne doit pas changer. La rouvrir, modifier un champ, vérifier le bandeau vert « Enregistrée à … », puis la rouvrir encore une fois. Enfin, créer une fiche fictive avec « 📝 Nouveau traitement » et la supprimer ensuite.

## 11. Limites à connaître

- **Un clic « Autoriser » à chaque ouverture d'Edge.** C'est une protection voulue par le navigateur.
- **Si M: est inaccessible** (panne réseau), l'application ne peut rien lire. C'est déjà le cas aujourd'hui pour les fiches.
- **Edge ou Chrome uniquement**, avec les fonctions disponibles dans Edge 119.
- **Un seul utilisateur.** M: est réservé, donc pas de gestion d'accès simultanés ; un simple verrou empêche d'ouvrir la même fiche dans deux onglets.
- **Si le service informatique bloque cette fonction plus tard**, l'application garde un mode de secours : enregistrer ou ouvrir un fichier comme aujourd'hui.

## 12. Décisions prises

| Sujet | Décision |
|---|---|
| Organisation des dossiers | Conservée telle quelle |
| Colonnes et étapes du Récap | Inchangées |
| Données actuelles du Récap | Non reprises (le Récap est très dynamique) |
| Fichier Excel | `fin de ttt faite\post cslt.xlsx`, jamais modifié par l'application |
| Clôture | Bouton « Classer », avec checklist |
| « À revoir le » | Oui, avec bandeau de rappel dans l'application et export Outlook en option (données minimales) |
| Images | Toutes compressées, conservées dans la fiche ; dossier `images\` inutile |
| Fiches existantes | Pas de recompression en masse ; allègement au fil des conversions |
| `fin de ttt faite` | Non vidé ; l'index est donc nécessaire |
| Colonnes Excel | Connues (22 colonnes, A à V) : voir § 4 |
| Outil COG | Ajouté au dépôt ; intégration à la vue patient plus tard |
| Colonnes T-U-V à la clôture | Laissées vides (elles concernent le suivi) |
| Anciennes versions du Formulaire sur M: | Supprimées de M: (une copie existe ailleurs) |
| « Supprimer » dans `RT.html` (Récap et « Sans suite ») | La fiche (et ses anciennes versions à la racine) est déplacée dans `_rt\corbeille`, récupérable ; un patient saisi à la main, sans fiche, est seulement retiré du Récap (11/10/2026) |

### Décisions du 04/10/2026 (templates et gradient)

| Sujet | Décision |
|---|---|
| Templates « Méta osseuse (hors rachis) » | La région OAR « rachis » est gardée ; elle est ajustée à la main au cas par cas |
| Template DOSIS (rachis SBRT, 10 fr) | Inchangé : il ouvre un tableau spécifique qui fonctionne bien |
| Mise en page du courrier (« le patient / la patiente », etc.) | À reprendre plus tard |
| Référence interne du GI de Paddick | Établie sur des plans DCAT, propre au service ; validité étendue au VMAT (Formulaire v76, gradient v3) |
| Calcul de la référence GI | Validation : exige le V100. **Depuis le 14/10/2026 (gradient v4, Formulaire v84)**, les **objectifs** donnés avant la dosimétrie situent le GI attendu sur le **volume PTV** (seule donnée disponible), présenté comme tel |

### Décisions du 06/11/2026 (gestion des templates)

| Sujet | Décision |
|---|---|
| Circuit d'un template (règle de l'organisation) | 1. Claude propose le texte dans la conversation (références vérifiées) ; 2. **relecture et validation du texte** par l'utilisateur ; 3. seulement ensuite : écriture dans le JSON, rapport régénéré, PR. Rien n'est poussé avant validation |
| Où créer et modifier les templates en session Claude | Directement dans `templates_bibliotheque.json` (même contenu que `_rt\templates.json`), une PR par lot, avec `rapport_templates.md` régénéré ; pas de dossier séparé (deux sources risqueraient de diverger). Retour sur M: par « Importer » dans l'éditeur |
| Identifiant d'un template revu | Conservé (les fiches notent l'identifiant du template utilisé) ; seuls le nom et les textes changent |
| Template `p03_lgg_enfant_504_28` | Refait : « Astrocytome pilocytique / LGG enfant — 50,4 Gy / 28 fr », références vérifiées sur PubMed (SIOP-E-BTG/GPOH 2019, HIT-LGG 1996, St Jude, ACNS0221, pseudo-progression, endocrinien, moyamoya). La référence « SIOPE 2024 (Roka) » de l'ancienne version, introuvable, est retirée |

### Décisions du 17/12/2026 (radioablation d'une tachycardie ventriculaire)

| Sujet | Décision |
|---|---|
| Tableau de contraintes | Tableau OAR propre « Cœur — radioablation TV (STAR) », ajouté sans modifier les tableaux existants (Formulaire v98) |
| Référence | RAVENTA (Blanck 2020) pour les limites évaluées ; colonne « tolérance » = écart mineur RAVENTA, gardée ; autres valeurs publiées (Timmerman 1 fx, ENCORE-VT) pour information |
| Organes absents de RAVENTA | Estomac et foie : Timmerman 2022 en 1 fraction ; coronaire droite et valves : ligne à relever, sans seuil |
| Technique | CyberKnife, sonde du défibrillateur comme repère ; défibrillateur traité comme un organe à risque (Dmax 0,5 Gy) |
| Template | Créé et validé par l'utilisateur le 17/12/2026 : `b01_ablation_tv_25_1`, « Radioablation d'une tachycardie ventriculaire réfractaire — 25 Gy / 1 fr » (CyberKnife, région OAR `star`) |
| Pathologie et famille | « Tachycardie ventriculaire » ajoutée à la liste des pathologies du Formulaire (comme POAN) ; nouvelle famille de templates « Bénin — Cardiaque » |

### Décisions du 16/10/2026 (statistiques d'activité à partir de `post cslt.xlsx`)

| Sujet | Décision |
|---|---|
| Récupérer 2025-2026 | Lignes de l'Excel collées dans `extraire_stats.html`, **pas de fiches préremplies** (volume, doublons, données partielles reprises ensuite par la reprise) |
| Colonnes | Une ligne = un nouveau patient. I : 1 = traité, 2 = non. L (réirradiation) : 1 = oui, 2 ou vide = non. H (technique) : effacée dans l'extrait de 2025 (contenu hétérogène) ; en 2026 : VMAT, SBRT ou proton |
| Type de traitement | Protons (K), sinon la technique écrite, sinon déduit de la dose : > 5 Gy/fr → SBRT (sauf fraction unique ≤ 10 Gy), sinon VMAT. Le nombre de types déduits est affiché |
| Année d'un traitement | Date de **début** ; date de consultation si non traité |
| Fiche ↔ Excel (10/12/2026) | La fiche l'emporte en cas de désaccord ; désaccords listés ; blancs de la fiche complétés par l'Excel seulement si l'option est cochée. **Le suivi (T date de suivi, U décès, V remarque) est mis à jour dans l'Excel, plus dans le Formulaire** : il est toujours pris dans l'Excel |

### Décision du 09/10/2026 (nouveau traitement d'un patient déjà traité)

| Sujet | Décision |
|---|---|
| Avant l'étape 2 (C) | Formulaire v77 : bouton « Reprendre un patient déjà traité ». Lit une ou plusieurs anciennes fiches sans les modifier ; reprend l'identité (nom, n° dossier, date de naissance, sexe ; un champ déjà rempli n'est jamais écrasé) et les antécédents de radiothérapie (une ligne par traitement, sans doublon) ; alerte si l'identité diffère ; propose de cocher « Ré-irradiation » et pré-remplit le bloc EQD2 (année et nombre de fractions du dernier traitement) |
| Après l'étape 2 (C) | ✅ Fait (C3, v80) : même reprise, lancée depuis `RT.html` (« 🔎 Patient déjà traité », puis « 📝 Nouveau traitement pour ce patient ») |

### Décision du 17/12/2026 (une carte du Récap par traitement)

| Sujet | Décision |
|---|---|
| Deux traitements en cours pour un même patient | Question de l'utilisateur : un patient « en attente ttt », et un nouveau traitement lancé par « Nouveau traitement pour ce patient ». Le Récap ne gardait qu'une carte par patient (la fiche enregistrée en dernier) : le traitement en attente disparaissait. Désormais **une carte par traitement** ; chaque traitement est classé, mis sans suite ou supprimé seul |
| Anciennes fiches recopiées (Formulaire v77 et avant) | Toujours regroupées : même patient et même date de consultation = versions d'un même traitement, une seule carte (la plus récente), classées ensemble |
| Reste à voir | La reprise (« Nouveau traitement pour ce patient ») recopie le traitement encore en attente dans « Antécédents de radiothérapie » du nouveau : à reformuler à la main (pas encore un antécédent) |

### Décision du 16/12/2026 (mise en page de la page principale de `RT.html`)

| Sujet | Décision |
|---|---|
| Lisibilité des étapes | « Variante B » de la maquette : la page est divisée en **trois blocs teintés**, un par phase : **Avant la dosimétrie** (gris ardoise : consultation, scanner), **Dosimétrie** (violet : contours, dosimétrie, validation, en attente de traitement), **Traitement** (bleu : en cours, terminé, clôture ; « terminé » en bleu plus clair) |
| Navigation | Bande collante en haut de la page avec les trois phases et leur nombre de patients ; un clic amène au bloc (et revient à « Tous » si un filtre est actif) |
| Bandeau | Bleu marine `#0D2137`, celui du Formulaire et de la Fiche patient ; polices inchangées (DM Serif Display, DM Sans, DM Mono, déjà communes aux trois outils) |
| Fonctions du Récap | Inchangées : étapes enregistrées, filtres, recherche, frise, clôture, export (l'export HTML reprend les blocs et la bande, sans les liens actifs) |

## 13. Questions en suspens

Après les essais de la Fiche patient v8 sur M: : la structure du compte rendu convient-elle ? Quel lot ensuite (§ 14) ?

## 14. Revue d'ensemble du 11/11/2026

### Ce qui a été vérifié
- **Tous les tests automatiques passent**, à l'heure universelle et à l'heure de Paris : étape C (fidélité, scénarios, bibliothèque, reprise, ouverture, `en cours`, anciennes versions v18 → v77), lignes Excel des statistiques, 47 templates (0 erreur), sans aucune erreur JavaScript.
- **Essais complémentaires** : texte avec guillemets, chevrons, balises et retours à la ligne (fiche relue à l'identique, rien d'injecté, nom de fichier valable sous Windows) ; les champs lus par `RT.html`, la Fiche patient et les statistiques existent tous dans le Formulaire actuel ; calculs EQD2 et leur inverse sur des cas de référence.
- **Deux défauts corrigés (Formulaire v89)** : dates de suivi décalées d'un jour, EQD2 forcé saisi avec une virgule (§ 10 bis).

### Points relevés, non modifiés (à décider)
| Point | Constat | Proposition |
|---|---|---|
| Rendez-vous Outlook du Formulaire et de la Fiche patient | Le titre contenait le **nom complet et le n° de dossier**, la description du Formulaire l'**indication**. `RT.html` n'écrit que le n° de dossier et les initiales (règle du § 3 bis) | ✅ Aligné le 11/11/2026 (Formulaire v90, Fiche patient v8) |
| Transmissions (`transmissions-v8.html`) | Dernier outil qui garde des données patients dans le stockage d'Edge, hors de M: | Étape 5 : export à partir de `RT.html` |
| « Copier la ligne » (Formulaire) | Aucun message si Edge refuse le presse-papiers | Message et copie de secours |
| Texte commençant par « = », « + » ou « - » dans la ligne Excel (résumé d'indication) | Excel peut l'interpréter comme une formule | Le faire précéder d'une apostrophe à la copie |
| Changer la date de fin de traitement | Recalcule les dates de suivi, même corrigées à la main | Ne recalculer que les dates encore vides, ou demander |
| Calculs | Seuls EQD2, ré-irradiation et dates ont des cas de référence | Étape 6 : PENTEC et conformité / gradient dans `outils/tests_calculs/` |
| `RT.html` figé sur « Démarrage… » sur un seul poste (signalé le 23/11/2026) | La mémoire d'Edge de ce poste (IndexedDB `rt-recap`, où Edge retient le dossier M:) ne répondait plus, sans erreur ; réglé par l'utilisateur en effaçant les données de navigation | ✅ 23/11/2026 : délai de 5 s puis message clair (comment effacer `rt-recap`, « Choisir le dossier… »), délai sur l'autorisation, erreurs de démarrage affichées |

### Fiche patient (v7) : état avant la v8
Outil d'avant l'étape C, alors en pause. Il fonctionnait (aucune erreur), mais :
- il s'enregistre par **téléchargement**, puis déplacement à la main dans `fiches patients\` — le circuit supprimé partout ailleurs ;
- les traitements y sont **importés à la main et recopiés** (OAR compris) : la copie ne suit pas une fiche corrigée ensuite, et le lien suppose `fin de ttt faite` ;
- un traitement **multi-lésions** n'affiche que la lésion principale ;
- les échéances restent dans chaque fichier : **aucune vue d'ensemble** de qui est à revoir, en retard ou perdu de vue ;
- rien n'en sort : ni courrier de consultation, ni les colonnes S à V de `post cslt.xlsx`, ni lien avec les recommandations COG ;
- « date + n mois » déborde en fin de mois (31/01 + 1 mois → 03/03).

### Fiche patient : décisions du 11/11/2026 (réponses de l'utilisateur)

| Sujet | Décision |
|---|---|
| Fiches patients existantes | 6 ou 7 seulement ; on pouvait repartir de zéro. Elles restent lisibles (ouvertes dans la nouvelle Fiche patient, converties à la première modification, original gardé) |
| Qui est suivi | 10 à 20 % des patients traités, de façon systématique : formes bénignes et pédiatriques surtout |
| Besoin, dans l'ordre | (a) **préparer la consultation** : antécédents, traitements en cours aux dernières nouvelles (fin de traitement), radiothérapies faites, « état » à la fin du traitement et à la dernière consultation de suivi ; (b) **pendant la consultation** : suivi, toxicité, efficacité, traitements en cours au jour de la consultation ; (c) **éditer le compte rendu**, avec les perspectives de suivi |
| Courrier de suivi | Oui, préparé par l'outil à partir de (a) et (b) |
| Rendez-vous Outlook | N° de dossier et initiales seulement, dans tous les outils |

### Fiche patient v8 : lot S1 livré le 11/11/2026, à tester sur M:

**Principe** : les traitements sont **lus en direct** dans les fiches (jamais recopiés à la main, jamais modifiés) ; seul le **suivi** est enregistré, dans un petit fichier par patient de `fiches patients\`, avec les mêmes sécurités que les fiches de traitement.

**En pratique**
- **Ouvrir** : dans `RT.html`, « 🔎 Patient déjà traité », puis **« 🩺 Suivi de ce patient »**. Ou « 🩺 Suivis » (liste des patients suivis, la prochaine échéance en premier, les dates dépassées en rouge). Ou double-clic sur le fichier de suivi.
- **Onglet « Préparation »** : identité et statut ; antécédents (repris une fois du courrier initial, puis tenus à jour ici) ; traitements en cours aux dernières nouvelles (dernière consultation, sinon fin de traitement, sinon consultation initiale) ; radiothérapies (dates, cibles et doses — toutes les lésions —, indication, état général et tolérance à la fin du traitement) ; dernière consultation de suivi ; suite prévue ; frise.
- **Onglet « Consultation et compte rendu »** : date, type, état général (avec le poids précédent), traitements en cours (repris, à mettre à jour), clinique et examens, toxicités CTCAE (dernier grade connu rappelé, session de l'outil CTCAE collable), efficacité, conclusion, suite de la prise en charge (radiothérapie + 3 autres, le délai calcule la date). Le **compte rendu** se rédige au fur et à mesure sous la saisie ; « Copier le texte » pour le logiciel de courrier.
- **Onglet « Traitements (détail) »** : indication, CIM-10, histoire de la maladie, **doses reçues par les organes à risque** (utile pour une ré-irradiation), lien vers la fiche.
- **Enregistrement** : automatique, dans `M:\patients\fiches patients\Suivi_<n° dossier>_<Nom>.html`, à partir de la première saisie. Ouvrir un suivi pour le lire ne crée ni ne réécrit rien.

**Choix faits par Claude, à confirmer ou corriger après essai**
- nom fixe `FICHE_PATIENT.html` (comme le Formulaire), puisque les fichiers de suivi l'ouvrent par ce nom ; l'ancien `FICHE_PATIENT_v7.html` peut être retiré de M: ;
- structure et formulations du compte rendu (inspirées du CR de fin de traitement) ;
- la suite prévue affichée est celle de la **dernière entrée qui en fixe une** ;
- le fichier de suivi garde une copie de la dernière lecture des traitements, pour rester lisible si une fiche disparaît.

**Tests** : `outils/tests_suivi/suivi.js` (38 vérifications, patient fictif, heure de Paris).

### Fiche patient v10 : suivi créé à la clôture, prochain RDV de radiothérapie (05/12/2026)

Demande de l'utilisateur : pouvoir créer la fiche de suivi de certains patients au moment de la fin de traitement, avant le classement ; voir le prochain RDV **de radiothérapie**, pas seulement le prochain RDV quel qu'il soit. Choix de l'utilisateur (05/12/2026) :

- **Récap, bloc « Clôture »** : bouton facultatif « 🩺 Créer le suivi » (entre « Copier la ligne Excel » et « Classer », sans bloquer le classement). Le fichier de suivi est **créé aussitôt** dans `fiches patients\`, avec les RDV de la section 6 : le patient apparaît dans la liste des suivis avant toute consultation. Le bouton devient ensuite « 🩺 Ouvrir le suivi ». Patient déjà suivi : son suivi est rouvert, pas de doublon.
- **Liste des suivis** : nouvelle colonne « Prochain RDV radiothérapie » à côté de « Prochaine échéance » (tout RDV) ; tri inchangé (prochaine échéance). Pas de RDV de radiothérapie : simple tiret, sans alerte.
- **Card « Suite prévue »** : ligne « Prochain RDV en radiothérapie : … » en tête, puis tous les RDV prévus.
- RDV de radiothérapie = interlocuteur « Radiothérapie » (section 6 du Formulaire, ou échéances d'une consultation de suivi).

### Fiche patient v9 : rubriques et courrier selon le courrier type de l'utilisateur (13/11/2026)

Retour de l'utilisateur après essai de la v8 sur M: : « les éléments fonctionnent bien ». Il a fourni un **courrier type de consultation de surveillance**, avec la source de chaque élément. La Fiche patient est réorganisée pour le suivre.

| Élément du courrier | Source | Où dans la Fiche patient |
|---|---|---|
| « Je vois ce jour le patient en consultation de surveillance à n mois du traitement par … » | n calculé depuis la fin du traitement ; résumé d'indication de la fiche ; « le patient / la patiente » selon le sexe | calculé |
| Antécédents | courrier initial | Préparation, modifiable |
| Antécédents de radiothérapie | fiches (antécédents notés + traitements précédents) | Préparation, modifiable |
| Traitement oncologique en cours | texte libre, repris de la consultation précédente ou de la fiche | Consultation |
| Histoire de la maladie | courrier initial | Préparation, modifiable |
| « Pour rappel, le traitement se déroulait du … au … et délivrait la dose de … » | dates de la fiche ; dose délivrée du CR de fin de traitement | calculé |
| « En fin d'irradiation, les symptômes étaient : … » | tolérance du CR de fin de traitement | calculé |
| « Ce jour, le patient se présente avec : » OMS, poids, symptômes, examen clinique | saisie | Consultation |
| « Je le vois avec une IRM du … qui retrouve : … » | saisie (type, date, texte ; plusieurs imageries possibles) | Consultation |
| « Pour la suite de sa prise en charge, nous prévoyons : » | saisie (délai ou date, interlocuteur, imagerie) | Consultation |

- Antécédents, antécédents de radiothérapie et histoire de la maladie **suivent les fiches tant qu'ils n'ont pas été modifiés dans la Fiche patient** ; modifiés ici, ils sont gardés d'une consultation à l'autre (« ↻ reprendre des fiches » pour revenir aux fiches).
- Plusieurs radiothérapies : le courrier parle de la plus récente (ou de celle choisie dans « Traitement concerné ») ; les autres passent en antécédents de radiothérapie.
- **Ajouts proposés par Claude, facultatifs** (n'apparaissent que s'ils sont saisis) : « Toxicités (CTCAE v6) : … » et « Au total : … ». À confirmer.
- Tests : `outils/tests_suivi/suivi.js` compare le courrier produit, ligne à ligne, au courrier type (54 vérifications, reprise par le Formulaire comprise).

**Réponses de l'utilisateur (13/11/2026) et suites données**

| Sujet | Décision | Fait |
|---|---|---|
| Résumé d'indication | Rédigé comme « radiothérapie antalgique D6D7 sur une évolution osseuse d'un carcinome bronchique » : la phrase « à n mois du traitement par … » se lit bien | Rien à changer |
| Traitements en cours | Deux chapitres avant le traitement oncologique : « en fin de radiothérapie » (repris du CR en cours / de fin de la fiche) puis « actuel », pour voir l'évolution | ✅ Fiche patient v9 |
| Taille et IMC | Taille pour tous (adultes compris), sur la ligne « PS, Poids, EVA » du courrier initial, IMC calculé, repris dans les CR | ✅ Formulaire v91 ; Fiche patient v9 (taille reprise d'office chez l'adulte, seulement rappelée avant 18 ans) |
| Toxicités | Pas de rubrique à part : cotations CTCAE et symptômes non cotés ensemble, dans « symptômes » | ✅ ligne « Cotation CTCAE v6 : … » à la suite des symptômes |
| « Au total » | Gardé | ✅ |
| Histoire de la maladie qui s'enrichit | D'accord sur le principe ; organisation proposée ci-dessous, acceptée (« ok pour le point 3 ») | ✅ Fiche patient v9 et Formulaire v91 |

**Histoire de la maladie au fil du suivi : organisation proposée**

Une seule histoire par patient, qui avance dans le temps, alimentée par ce que vous écrivez déjà :

1. **Point de départ** : l'histoire du courrier initial le plus récent (ou le texte que vous avez retouché dans la Fiche patient). Ce texte est « à jour à une date ».
2. **Pendant la surveillance** *(✅ fait, Fiche patient v9)* : à chaque consultation, la ligne « Au total » que vous rédigez s'ajoute d'elle-même à l'histoire dans les courriers suivants (« Consultation du 30/11/2026 : réponse partielle. Bon contrôle à 2 mois. »). Rien à recopier. Si vous retouchez le texte, il redevient le point de départ, à jour à cette date.
3. **Retour vers un nouveau traitement** *(✅ fait, Formulaire v91 — accord de l'utilisateur du 13/11/2026)* : « 📝 Nouveau traitement pour ce patient » lit la fiche de suivi du patient (sans la modifier) et remplit l'histoire de la maladie du nouveau courrier initial : texte de départ, puis, dans l'ordre des dates, une ligne « Radiothérapie : … » pour le traitement fait depuis et les « Au total » des consultations de suivi. Les antécédents retouchés pendant le suivi sont repris aussi. La radiothérapie précédente passe comme avant en « antécédents de radiothérapie ». Le médecin relit et ajuste ; le message de fin de reprise signale ce qui vient du suivi. Sans fiche de suivi, la reprise est inchangée.
4. La boucle se referme : le nouveau courrier initial devient le point de départ suivant.

**Lots suivants (à décider)**

| Lot | Contenu |
|---|---|
| **S2** | Rappels : bandeau des suivis à prévoir ou en retard directement dans `RT.html` (la liste existe déjà dans la Fiche patient) |
| **S3** | Colonnes S à V de `post cslt.xlsx` prêtes à coller (date et constat du dernier suivi, décès) ; modèles de compte rendu par pathologie |
| **S4** | Traitements d'avant les fiches : lecture de `post cslt.xlsx` (depuis 2013) |
| **S5** | Recommandations COG pour les patients traités enfants, selon les zones et les doses reçues |
