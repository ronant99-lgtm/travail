# Tests de l'étape C (Formulaire v78 et fiches au format 2)

Patients **fictifs** uniquement. Lancer depuis la racine du dépôt, avec `playwright-core` installé quelque part
(dans le bac à sable Claude : `NODE_PATH=/opt/node-tools/node_modules`, rien à installer) :

```
NODE_PATH=<…>/node_modules node outils/tests_etape_C/fidelite.js
NODE_PATH=<…>/node_modules node outils/tests_etape_C/scenarios.js
NODE_PATH=<…>/node_modules node outils/tests_etape_C/anciennes.js [filtre, ex. 'v7[0-7]']
NODE_PATH=<…>/node_modules node outils/tests_etape_C/bibliotheque.js
NODE_PATH=<…>/node_modules node outils/tests_etape_C/reprise.js
NODE_PATH=<…>/node_modules node outils/tests_etape_C/ouverture.js
NODE_PATH=<…>/node_modules node outils/tests_etape_C/en_cours.js
NODE_PATH=<…>/node_modules node outils/tests_etape_C/traitements.js
```

| Test | Ce qu'il vérifie |
|---|---|
| `fidelite.js` | Une fiche v77 « riche » (template, multi-lésions, ré-irradiation, métastases, image, courrier) ouverte à l'ancienne et ouverte par `0__FORMULAIRE.html?fiche=…` donne **exactement** les mêmes champs. Une simple consultation ne réécrit rien. Après modification : nouveau format, original gardé à l'identique, relecture identique. `RT.html`, la Fiche patient, les statistiques et la reprise lisent l'ancienne et la nouvelle fiche de la même façon. |
| `scenarios.js` | Création dans M:, enregistrement en quittant l'onglet, copie du jour, nom déjà pris (`_2`), double-clic sur une fiche d'un sous-dossier, conflit entre deux onglets, nom ou n° de dossier changé, « Nouvelle fiche », alerte à la fermeture, « Autoriser », fiche introuvable, lecture et ouverture depuis `RT.html`, image recompressée à la conversion. |
| `bibliotheque.js` | Étape C2 : création de `_rt\templates.json` à partir de fiches aux bibliothèques différentes (version la plus récente gardée, anciens templates « À trier », rapport), fiche ouverte non réécrite, fiches enregistrées sans copie, éditeur (écriture immédiate et copie de la version précédente), deux onglets, retour sur un onglet, template supprimé, fichier abîmé, poste sans accès à M:. |
| `en_cours.js` | Dossier `en cours` (v87, 05/11/2026) : sans le dossier, RT.html lit la racine comme avant ; nouvelle fiche créée dans `en cours` (nom pris à la racine → `_2`) ; RT.html lit racine + `en cours` ; ligne Excel, chemin copié, recherche ; Classer depuis `en cours`, depuis la racine et les deux pour un même patient (même nom → « (2) », sans écrasement) ; Sans suite, Réactiver (retour dans `en cours`), Supprimer. Depuis le 17/12/2026, deux fiches d'un même patient = deux cartes, classées une par une. |
| `traitements.js` | Une carte du Récap par traitement (17/12/2026) : patient « en attente ttt » + « Nouveau traitement pour ce patient » → deux cartes, la première garde son étape et ses notes ; pas de bascule quand une fiche est réenregistrée ; anciennes fiches recopiées (même date de consultation) = une carte ; Récap enregistré avant le changement rattaché sans doublon ; Sans suite, Réactiver, Classer, Supprimer ne touchent que le traitement concerné. |
| `ouverture.js` | `RT.html` quand l'ouverture de M:\patients se passe mal (15/10/2026) : fichier de la racine impossible à ouvrir (ignoré et signalé, les autres fiches sont lues), dossier mémorisé introuvable (message clair, « Choisir un autre dossier… »), refus d'Edge du sélecteur de dossier (motif affiché). Depuis le 23/11/2026 : mémoire d'Edge (IndexedDB) qui ne répond pas (message au bout de 5 s, dossier choisi quand même), autorisation sans réponse (10 s), erreur avant le démarrage (affichée), démarrage jamais lancé (message au bout de 15 s). |
| `reprise.js` | Étape C3 : « 🔎 Patient déjà traité » dans `RT.html` (recherche par nom, n° de dossier, sans accent ; fiches en cours, classées dont une ancienne v77, sans suite ; index gardé et non relu), « 📝 Nouveau traitement pour ce patient », reprise dans le Formulaire (identité, antécédents, ré-irradiation, adresse nettoyée), enregistrement de la nouvelle fiche, fiches reprises non modifiées, deux patients différents, autorisation. |
| `anciennes.js` | Pour chaque Formulaire de `anciennes_versions/` : fiche fictive créée avec cette version, reprise par le Formulaire actuel (comparaison champ par champ), passage au nouveau format, original gardé, relecture et lecture par `RT.html`. |

Résultat attendu (11/10/2026) : aucune différence pour v41 à v77. Pour v18 à v22, la « localisation » (une liste à l'époque, un champ calculé aujourd'hui) et la liste d'OAR qui en découle sont recalculées par le Formulaire actuel ; l'original reste dans `_rt\sauvegardes\conversions\`.

## Navigateur de test (11/11/2026)

`commun.js` choisit le navigateur : `CHROME_PATH` s'il est donné, sinon l'ancien Chromium du bac à sable s'il existe encore, sinon celui de Playwright.

Le Chromium 153 du bac à sable **plante** quand une page relit dans IndexedDB le « lien » vers un dossier OPFS — ce que font `RT.html` et le Formulaire pour retrouver `M:\patients`. Ce n'est pas un défaut des outils (Edge 119 et le vrai lecteur M: ne sont pas concernés). `commun.js` fait donc un essai au démarrage ; si le navigateur plante, il remplace la base `rt-recap`, **dans les tests seulement**, par une imitation qui garde le chemin du dossier au lieu du lien. Le test affiche alors « lien vers le dossier imité ».

Les calculs de dates se testent à l'heure de Paris : `outils/tests_calculs/calculs.js`.
