# Projet à long terme — fonctionnement pratique

*À engager seulement si `test_acces_dossier.html` est entièrement vert sur un poste de l'hôpital.*

## Principe

**M:\patients devient la seule source de vérité, et une seule application la lit et l'écrit directement.**
Il n'y a plus de téléchargement, plus d'import manuel et plus de données dans le navigateur. Le Récap, la Fiche patient et les Transmissions ne sont plus des outils séparés. Ce sont des **vues** calculées à partir des fiches.

## Organisation du dossier M:

```
M:\patients\
├── RT.html                     ← l'application (un seul fichier, ouvert dans Edge)
├── config\
│   ├── templates.json          ← bibliothèque de templates UNIQUE (plus une copie par fiche)
│   ├── referentiels.json       ← contraintes OAR datées/versionnées (QUANTEC, HyTEC, PENTEC…)
│   └── reglages.json           ← médecins, correspondants, chemins, préférences
├── fiches\
│   └── D1234_DUPONT-Jean\
│       ├── 2026-09-01_sein.json        ← 1 fichier par traitement (données seules, ~20 Ko)
│       ├── 2026-09-01_sein_img\        ← captures IRM / dosimétrie
│       └── patient.json                ← suivi au long cours (ex-« Fiche patient »)
├── recap.json                  ← ce qui est propre au Récap : médecin référent, alertes, notes manuelles
├── exports\                    ← CSV stats, .ics, transmissions à remettre
├── sauvegardes\                ← copies automatiques horodatées (restauration en 1 clic)
└── archives_html\              ← anciennes Fiche_*.html, toujours lisibles par l'application
```

## Une journée type

| Moment | Aujourd'hui | Demain |
|---|---|---|
| **Ouverture** | Ouvrir recap-v7, puis importer les fiches | Double-clic sur `RT.html`, puis **1 clic « Autoriser »**. Le Récap s'affiche, construit à partir des fiches (quelques secondes) |
| **Nouveau patient** | Formulaire vierge, saisie, Sauvegarder, fichier dans Téléchargements, déplacement vers M: | Bouton **« + Nouveau traitement »**. Le dossier `fiches\<dossier>_<nom>\` est créé. **Enregistrement automatique** à chaque changement d'onglet et toutes les 30 s |
| **Patient connu, nouveau traitement** | Nouvelle fiche, puis import manuel dans la Fiche patient | Depuis la carte patient : **« + Traitement »**. L'identité est reprise, pas ressaisie. Les traitements antérieurs (et leurs OAR, pour la ré-irradiation) sont visibles d'emblée |
| **Pendant le traitement** | Rouvrir `Fiche_…_40.html`, puis resauvegarder `Fiche_…_60.html` | Ouvrir la fiche depuis le Récap. **Un seul fichier par traitement**, avec l'historique des toxicités à l'intérieur |
| **Courriers, Mosaic, CR** | Copier-coller vers les logiciels professionnels | **Inchangé** |
| **Fin de traitement** | Déplacer vers « fin de ttt faite », puis importer dans la Fiche patient | Bouton **« Clore le traitement »**. Le statut change, et l'entrée J0 du suivi est créée automatiquement dans `patient.json` |
| **Consultation de suivi** | Ouvrir `PATIENT_….html`, saisir, sauvegarder, déplacer | Carte patient, **« + Consultation »** |
| **Avant des vacances** | Outil Transmissions séparé, puis import | Récap filtré (« en cours + à venir »), puis **« Exporter les transmissions »** : page en lecture seule dans `exports\`, avec le **minimum de données** nécessaires |
| **Statistiques** | Outil séparé, sélection des fichiers | Bouton **« Statistiques »**, qui lit toutes les fiches directement |

## Ce que cela règle

- **Plus aucune donnée hors de M:** : ni Téléchargements, ni stockage interne d'Edge.
- **Une seule version par traitement.** Fini `Fiche_X_20` / `Fiche_X_40` / `Fiche_X_60`.
- **Plus de ré-import**, donc plus de saisie écrasée ni d'ancienne version affichée par erreur.
- **Identitovigilance à la source.** Un traitement est créé *dans* un dossier patient, pas rattaché après coup.
- **Une correction du code profite à toutes les fiches**, y compris les anciennes. Les données sont séparées du code.
- **Templates et référentiels uniques.** Chaque fiche note la version des référentiels utilisés pour ses calculs.
- **Sauvegardes automatiques** : une erreur de manipulation se rattrape.

## Ce qui ne change pas

Edge, le fonctionnement hors ligne sans serveur ni installation, les onglets du formulaire, les calculs, les courriers et le copier-coller vers les logiciels professionnels.

## Mise en place progressive

Chaque étape est utilisable seule, et on peut s'arrêter à n'importe laquelle.

1. **Récap automatique en lecture seule.** L'application lit les `Fiche_*.html` actuelles et affiche le Récap. **Aucune fiche n'est modifiée** : risque nul, et on valide la vitesse en conditions réelles. L'ancien Récap reste disponible en parallèle.
2. **Enregistrement direct dans M:.** Le Formulaire écrit le fichier du traitement, avec sauvegarde automatique. Les anciennes fiches HTML restent lisibles.
3. **Fiche patient automatique.** Les traitements sont regroupés par patient, et les consultations de suivi s'y ajoutent.
4. **Transmissions et Statistiques** deviennent des boutons de l'application.
5. **Templates et référentiels partagés**, avec des **tests automatiques des calculs** (EQD2, PENTEC, conformité) sur des cas de référence.

## Limites à connaître

- **Un clic « Autoriser » à chaque ouverture d'Edge.** C'est une protection voulue par le navigateur, pas un défaut.
- **Si M: est inaccessible** (panne réseau), l'application ne peut rien lire. C'est déjà le cas aujourd'hui pour les fiches.
- **Edge ou Chrome uniquement.** Firefox ne permet pas cet accès.
- **Un seul utilisateur.** M: vous est réservé, ce qui simplifie tout : pas de gestion d'accès simultanés. Un simple verrou empêche seulement d'ouvrir la même fiche dans deux onglets.
- **Si le service informatique bloque cette fonction plus tard**, l'application garde un mode de secours : enregistrer ou ouvrir un fichier comme aujourd'hui.
