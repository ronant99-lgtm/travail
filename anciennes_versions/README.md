# Anciennes versions du Formulaire (vierges)

Formulaires **vierges** des versions qui ont servi à créer des fiches encore présentes sur `M:\patients`, notamment dans `fin de ttt faite`.
Ils servent uniquement à **tester la lecture des anciennes fiches** : on génère de fausses fiches avec chaque version, puis on vérifie qu'elles sont bien lues. C'est indispensable pour l'étape 2 (C) de `PROJET_LONG_TERME.md`.

- **Ne pas les utiliser pour créer une fiche** : la version à jour est à la racine du dépôt.
- **Aucune donnée patient.** Vérifié au dépôt (09/10/2026) : aucun champ rempli, aucune image.
- Versions présentes : `Formulaire_RT_v18` à `v20`, puis `0__FORMULAIRE_v21`, `v22`, `v41`, `v49` à `v51`, `v53` à `v55`, `v57` à `v77`. Manquantes : quelques versions intermédiaires (v23-v40, v42-v48, v52, v56).
- v71 à v73, v76 et v77 (dernière version au nom numéroté, avant `0__FORMULAIRE.html`) viennent de l'historique du dépôt ; les autres ont été déposées par l'utilisateur (v68 le 09/10/2026, vérifiée vierge elle aussi).

## Champs lus par les autres outils : présence selon la version

Les champs de base existent dans **toutes les versions**, depuis la v18 :
- nom, n° dossier, date de naissance ;
- dates de consultation, de scanner, de début et de fin ;
- dose totale, nombre de séances, dose par fraction, technique, localisation ;
- indication, pathologie, correspondant ;
- toxicités, contraintes OAR ;
- antécédent de radiothérapie et case « Ré-irradiation ».

Le tableau ne liste que les champs apparus plus tard. « — » = absent : il faut que les lecteurs tolèrent son absence.

| Champ (`id`) | Absent jusqu'à | Présent depuis |
|---|---|---|
| `loc-hr`, `histologie` | v22 | v41 |
| `lesions-data` (multi-lésions), `reirr-data`, `reirr-ant-fx` | v41 | v49 |
| `sexe` | v53 | v54 |
| `ec-ps` (CR en cours : PS, poids, EVA) | v55 | v57 |
| `<meta name="formulaire-rt-version">` | v55 | v57 (mais voir ci-dessous) |
| `ctcae-fin-data` | v66 | v67 |
| `cim10-data` | v67 | v69 |

**Attention au numéro de version intégré** (`formulaire-rt-version`) :

| Versions | Numéro inscrit dans la fiche |
|---|---|
| v18 à v55 | aucun |
| v57 à v70 | **toujours « 57 »** (jamais mis à jour) |
| depuis v71 | le vrai numéro |

On ne peut donc pas s'y fier seul. Pour une fiche ancienne, on se fonde sur les **champs présents** (tableau ci-dessus), qui suffisent pour la lire correctement.

## Reprise par le Formulaire actuel (étape C, v78)
Testé le 11/10/2026 avec `outils/tests_etape_C/anciennes.js` : une fiche créée avec chaque version est ouverte par `0__FORMULAIRE.html`, comparée champ par champ à son ouverture « à l'ancienne », passée au nouveau format puis relue.
- **v41 à v77 : aucune différence.**
- **v18 à v22** : la « localisation » était une liste ; le Formulaire actuel la calcule autrement et recalcule la liste d'OAR avec ses propres tables. L'original reste dans `_rt\sauvegardes\conversions\`.


## Ancienne Fiche patient (v7)
`FICHE_PATIENT_v7.html` est la Fiche patient d'avant le 11/11/2026 (enregistrement par téléchargement, traitements importés à la main). Elle sert seulement à fabriquer d'anciennes fiches patients fictives pour `outils/tests_suivi/suivi.js`, qui vérifie que `FICHE_PATIENT.html` (v8) les lit et les convertit sans rien perdre. Elle n'est pas un Formulaire : `anciennes.js` l'ignore.
