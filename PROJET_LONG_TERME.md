# Projet à long terme — fonctionnement pratique

*Document de travail — version du 27/09/2026. Rien n'est encore codé.*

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
├── gérés sans traitement\           ← consultations sans traitement (pour l'instant ou définitivement)
├── patients traités\                ← traitements CLOS (courrier de fin dicté + ligne Excel faite)
│   └── <fichier Excel de suivi>     ← 1 ligne par traitement depuis 2013 (~3 500 lignes)
├── patients\                        ← fiches de suivi (issues de la Fiche patient)
└── _rt\                             ← fichiers techniques de l'application (voir ci-dessous)
    ├── index.json                   ← index des fiches déjà lues (vitesse)
    ├── recap.json                   ← propre au Récap : médecin référent, alertes, notes manuelles
    ├── templates.json               ← bibliothèque de templates UNIQUE (plus une copie par fiche)
    ├── referentiels.json            ← contraintes OAR datées/versionnées (QUANTEC, HyTEC, PENTEC…)
    ├── reglages.json                ← médecins, correspondants, préférences
    └── sauvegardes\                 ← copies automatiques horodatées
```

### Rôle de chaque dossier dans l'application

| Dossier | Contenu | Ce qu'en fait l'application |
|---|---|---|
| **Racine** | Traitements en cours | **Récap**, relu à chaque ouverture, avec les colonnes et étapes actuelles (suivi, scanner, dosimétrie, en cours, terminé) |
| **gérés sans traitement** | Environ 10 fiches de consultation sans suite | Onglet **« Sans suite »**, hors du Récap, avec une date « à revoir le » facultative et un bouton « Réactiver » |
| **patients traités** | Fiches closes et fichier Excel | **Archives** consultables et recherchables, jamais affichées dans le Récap |
| **patients** | Fiches de suivi | **Vue patient** : le suivi et tous les traitements retrouvés dans les autres dossiers |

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
                                                     PATIENTS TRAITÉS
                                                              │
                                     surveillance ──► PATIENTS (fiche de suivi)
```

- **La checklist de clôture** apparaît sur les cartes « terminé ». Elle reprend la règle actuelle : on ne classe qu'après le courrier et la ligne Excel. Une carte terminée depuis plus de X jours sans être classée est signalée.
- **Le bouton « Classer »** déplace la fiche. Edge 119 ne permet pas un vrai déplacement de fichier, donc l'application recopie la fiche dans le sous-dossier, vérifie que la copie est identique, puis supprime l'original. Au moindre doute, elle laisse l'original en place.
- **Les déplacements faits à la main** dans l'explorateur Windows restent possibles : ils sont simplement constatés à l'ouverture suivante.

## 4. Le fichier Excel de suivi (depuis 2013)

C'est la donnée la plus précieuse.

- **L'application n'écrit jamais dedans.** Écrire dans un .xlsx depuis une page web risque de casser la mise en forme ou les formules, ou d'entrer en conflit si Excel est ouvert. La ligne continue d'être collée à la main ; l'application fournit une ligne prête à coller, avec exactement les colonnes de l'Excel.
- **L'application peut en revanche le lire, en option :**
  1. **Vérification à la clôture** : la case « ligne Excel faite » se coche seule quand la ligne est trouvée (par n° de dossier et date de début).
  2. **Historique complet depuis 2013** : en cherchant un patient, on voit aussi les traitements antérieurs aux fiches HTML. C'est utile pour une ré-irradiation (dose et date d'un traitement ancien).
- **Sauvegarde** : vérifier auprès du service informatique que M: est bien sauvegardé et combien de jours d'historique sont gardés. En complément, faire une copie datée de l'Excel une fois par mois.

## 5. Vitesse de chargement : l'index

- **Le Récap ne lit que la racine**, soit 1,8 s aujourd'hui pour 34 fiches.
- **Les sous-dossiers vont grossir**, en particulier `patients traités`. L'application tient donc un **index** dans `_rt\index.json`. La première lecture est longue une seule fois ; ensuite, seules les fiches nouvelles ou modifiées sont relues (repérées par leur date et leur taille).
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
- Compression automatique à l'insertion (1600 px, qualité 0,8), avec un indicateur du poids sous chaque image.
- Case « qualité originale » par image, pour les captures qui doivent rester nettes au pixel près (petits textes, valeurs lues sur l'image).
- Point clinique : l'image est un aide-mémoire. L'image de référence reste dans le logiciel de planification ou le PACS.

**Faisable dès maintenant dans le Formulaire actuel**, avant l'application : suppression du doublon et compression à l'insertion.
**Fiches existantes** : recompression possible plus tard avec un petit outil, après une copie de sauvegarde, et seulement si le gain de place importe.

Une fois les images allégées, c'est le **code du formulaire (≈ 450 Ko par fiche)** qui pèsera le plus. C'est l'argument principal pour séparer les données du code (étape 2 ci-dessous).

## 7. Une journée type

| Moment | Aujourd'hui | Demain |
|---|---|---|
| **Ouverture** | Ouvrir recap-v7, puis importer les fiches | Double-clic sur `RT.html`, puis **un clic « Autoriser »**. Le Récap s'affiche, construit à partir de la racine |
| **Nouveau patient** | Formulaire vierge, Sauvegarder, Téléchargements, déplacement vers M: | **« + Nouveau traitement »** : la fiche est créée directement dans M: et **enregistrée automatiquement** (à chaque changement d'onglet et toutes les 30 s) |
| **Patient connu, nouveau traitement** | Nouvelle fiche, puis import manuel dans la Fiche patient | Recherche du patient. **Les traitements antérieurs** (fiches et lignes Excel depuis 2013) **et leurs OAR** (pour la ré-irradiation) sont visibles d'emblée. L'identité est reprise, pas ressaisie |
| **Pendant le traitement** | Rouvrir `Fiche_…_40.html`, puis resauvegarder en `Fiche_…_60.html` | Ouvrir la fiche depuis le Récap. **Un seul fichier par traitement**, avec l'historique des toxicités à l'intérieur |
| **Courriers, Mosaic, CR** | Copier-coller vers les logiciels professionnels | **Inchangé** |
| **Consultation sans traitement** | Déplacer la fiche vers « gérés sans traitement » | Bouton **« Sans suite »**, avec une date « à revoir le » facultative |
| **Fin de traitement** | Courrier, ligne Excel, déplacement vers « patients traités » | Checklist de clôture sur la carte, puis **« Classer »** |
| **Consultation de surveillance** | Fiche patient : import, saisie, sauvegarde, déplacement | Vue patient, puis **« + Consultation »**. La fiche de suivi est créée ou complétée dans `patients\` |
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

0. **Images, dans le Formulaire actuel** : supprimer le doublon et compresser à l'insertion. Indépendant du reste, faisable tout de suite.
1. **Récap automatique en lecture seule.** `RT.html` lit la racine et affiche le Récap (colonnes actuelles), avec l'index et `recap.json`. **Aucune fiche n'est modifiée.** L'ancien Récap reste utilisable en parallèle le temps de comparer ; ses données actuelles ne sont pas reprises.
2. **Enregistrement direct dans M:.** Le Formulaire écrit la fiche du traitement, avec sauvegarde automatique, et sépare les données du code. Les anciennes fiches HTML restent lisibles.
3. **Cycle de vie** : onglet « Sans suite », checklist de clôture, bouton « Classer », archives recherchables.
4. **Vue patient** : regroupement des traitements de tous les dossiers, consultations de surveillance, lecture de l'Excel (option).
5. **Transmissions et Statistiques** deviennent des boutons de l'application.
6. **Templates et référentiels partagés**, avec des **tests automatiques des calculs** (EQD2, PENTEC, conformité) sur des cas de référence.

## 11. Limites à connaître

- **Un clic « Autoriser » à chaque ouverture d'Edge.** C'est une protection voulue par le navigateur.
- **Si M: est inaccessible** (panne réseau), l'application ne peut rien lire. C'est déjà le cas aujourd'hui pour les fiches.
- **Edge ou Chrome uniquement**, avec les fonctions disponibles dans Edge 119.
- **Un seul utilisateur.** M: est réservé, donc pas de gestion d'accès simultanés ; un simple verrou empêche d'ouvrir la même fiche dans deux onglets.
- **Si le service informatique bloque cette fonction plus tard**, l'application garde un mode de secours : enregistrer ou ouvrir un fichier comme aujourd'hui.

## 12. Questions en suspens

1. Combien de fiches HTML y a-t-il environ dans `patients traités` ?
2. Fichier Excel : nom exact et format (.xlsx, .xls, .xlsm) ? La ligne collée vient-elle de l'export CSV du Formulaire ? Y a-t-il des colonnes remplies plus tard (suivi) ?
3. Bouton « Classer », ou déplacement à la main dans l'explorateur ?
4. Date « à revoir le » pour les consultations sans suite : utile ?
5. Images : y a-t-il des captures qui doivent rester en qualité originale, et lesquelles ?
6. Faut-il recompresser les fiches existantes ?
