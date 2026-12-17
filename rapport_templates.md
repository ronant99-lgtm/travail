# Rapport de vérification des templates

*Généré le 17/12/2026 11:15:58 — templates_bibliotheque.json sur 0__FORMULAIRE.html. Patient **fictif** pour les aperçus.*

**52 templates · 10 familles** — 0 erreur(s) ❌, 2 point(s) d'attention ⚠️, 32 remarque(s) ℹ️.

Légende : ❌ empêche le template de fonctionner correctement · ⚠️ à vérifier · ℹ️ pour information.

## Synthèse

| Famille | Template | Schéma | Technique | Région OAR (mode, nb OAR) | ❌ | ⚠️ | ℹ️ |
|---|---|---|---|---|---|---|---|
| Primitifs — Os | [POAN](#poan) | 7 Gy / 1 fx | VMAT | pelvis (timmerman, 19) |  | 2 | 2 |
| Primitifs — Neuro | [GBM — Stupp 60 Gy / 30 fr](#gbm--stupp-60-gy--30-fr) | 60 Gy / 30 fx | VMAT | encephale (quantec, 17) |  |  |  |
| Primitifs — Neuro | [GBM sujet âgé — 40 Gy / 15 fr](#gbm-sujet-âgé--40-gy--15-fr) | 40 Gy / 15 fx | VMAT | encephale (quantec, 17) |  |  |  |
| Métastases — Cérébrales / IET | [Méta cérébrale — SRS 18 Gy / 1 fr](#méta-cérébrale--srs-18-gy--1-fr) | 18 Gy / 1 fx | Stéréotaxie CyberKnife | encephale (timmerman, 15) |  |  |  |
| Métastases — Cérébrales / IET | [Méta cérébrale — SRT 27 Gy / 3 fr](#méta-cérébrale--srt-27-gy--3-fr) | 27 Gy / 3 fx | Stéréotaxie CyberKnife | encephale (timmerman, 19) |  |  |  |
| Métastases — Cérébrales / IET | [Méta cérébrale — SRT 30 Gy / 5 fr](#méta-cérébrale--srt-30-gy--5-fr) | 30 Gy / 5 fx | Stéréotaxie CyberKnife | encephale (timmerman, 19) |  |  |  |
| Métastases — Rachis | [Méta rachis — palliatif 8 Gy / 1 fr](#méta-rachis--palliatif-8-gy--1-fr) | 8 Gy / 1 fx | VMAT | rachis (timmerman, 11) |  |  |  |
| Métastases — Rachis | [Méta rachis compliquée — palliatif 8 Gy / 1 fr](#méta-rachis-compliquée--palliatif-8-gy--1-fr) | 8 Gy / 1 fx | VMAT | rachis (timmerman, 11) |  |  |  |
| Métastases — Rachis | [Méta rachis — compression 30 Gy / 10 fr](#méta-rachis--compression-30-gy--10-fr) | 30 Gy / 10 fx | VMAT | rachis (quantec, 7) |  |  |  |
| Métastases — Rachis | [Méta rachis SBRT — DOSIS 48,5/30 Gy / 10 fr (SIB)](#méta-rachis-sbrt--dosis-48530-gy--10-fr-sib) | 48.5 Gy / 10 fx | VMAT | rachis (quantec, 14) |  |  |  |
| Métastases — Rachis | [Méta rachis SBRT — SC24 24 Gy / 2 fr](#méta-rachis-sbrt--sc24-24-gy--2-fr) | 24 Gy / 2 fx | Stéréotaxie CyberKnife | rachis (timmerman, 11) |  |  |  |
| Métastases — Rachis | [Méta rachis SBRT — 35 Gy / 5 fr (CyberKnife)](#méta-rachis-sbrt--35-gy--5-fr-cyberknife) | 35 Gy / 5 fx | Stéréotaxie CyberKnife | rachis (timmerman, 11) |  |  |  |
| Métastases — Os (hors rachis) | [Méta osseuse (hors rachis) — palliatif 8 Gy / 1 fr](#méta-osseuse-hors-rachis--palliatif-8-gy--1-fr) | 8 Gy / 1 fx | VMAT | rachis (timmerman, 11) |  |  |  |
| Métastases — Os (hors rachis) | [Méta osseuse — prophylactique / post-op 30 Gy / 10 fr](#méta-osseuse--prophylactique--post-op-30-gy--10-fr) | 30 Gy / 10 fx | VMAT | rachis (quantec, 7) |  |  |  |
| Métastases — Os (hors rachis) | [Méta osseuse — SBRT 27 Gy / 3 fr](#méta-osseuse--sbrt-27-gy--3-fr) | 27 Gy / 3 fx | Stéréotaxie CyberKnife | rachis (timmerman, 11) |  |  |  |
| Métastases — Os (hors rachis) | [Méta osseuse — SBRT 30 Gy / 5 fr](#méta-osseuse--sbrt-30-gy--5-fr) | 30 Gy / 5 fx | Stéréotaxie CyberKnife | rachis (timmerman, 11) |  |  |  |
| Métastases — Ganglionnaire | [Méta ganglionnaire pelvienne — SBRT 35 Gy / 5 fr](#méta-ganglionnaire-pelvienne--sbrt-35-gy--5-fr) | 35 Gy / 5 fx | Stéréotaxie CyberKnife | pelvis (timmerman, 21) |  |  |  |
| Métastases — Surrénale | [Méta surrénalienne — SBRT 50 Gy / 5 fr](#méta-surrénalienne--sbrt-50-gy--5-fr) | 50 Gy / 5 fx | Stéréotaxie CyberKnife | abdomen (timmerman, 16) |  |  |  |
| Métastases — Cérébrales / IET | [Méta cérébrales — IET 30 Gy / 10 fr](#méta-cérébrales--iet-30-gy--10-fr) | 30 Gy / 10 fx | VMAT | encephale (quantec, 17) |  |  |  |
| Métastases — Pulmonaire | [Méta pulmonaire — SBRT 30 Gy / 1 fr](#méta-pulmonaire--sbrt-30-gy--1-fr) | 30 Gy / 1 fx | Stéréotaxie CyberKnife | thorax (timmerman, 35) |  |  |  |
| Métastases — Pulmonaire | [Méta pulmonaire — SBRT 49,5 Gy / 3 fr](#méta-pulmonaire--sbrt-495-gy--3-fr) | 49.5 Gy / 3 fx | Stéréotaxie CyberKnife | thorax (timmerman, 38) |  |  |  |
| Métastases — Pulmonaire | [Méta pulmonaire — SBRT 50 Gy / 5 fr](#méta-pulmonaire--sbrt-50-gy--5-fr) | 50 Gy / 5 fx | Stéréotaxie CyberKnife | thorax (timmerman, 38) |  |  |  |
| Primitifs — Neuro | [Gliome adulte grade 1 — 54 Gy / 30 fr](#gliome-adulte-grade-1--54-gy--30-fr) | 54 Gy / 30 fx | VMAT | encephale (quantec, 17) |  |  |  |
| Primitifs — Neuro | [Gliome adulte grade 2 — 54 Gy / 30 fr](#gliome-adulte-grade-2--54-gy--30-fr) | 54 Gy / 30 fx | VMAT | encephale (quantec, 17) |  |  |  |
| Primitifs — Neuro | [Gliome adulte grade 3 — 59,4 Gy / 33 fr](#gliome-adulte-grade-3--594-gy--33-fr) | 59.4 Gy / 33 fx | VMAT | encephale (quantec, 17) |  |  |  |
| Primitifs — Neuro | [Astrocytome pilocytique / LGG enfant — 50,4 Gy / 28 fr](#astrocytome-pilocytique--lgg-enfant--504-gy--28-fr) | 50.4 Gy / 28 fx | VMAT | encephale (quantec, 17) |  |  |  |
| Primitifs — Neuro | [HGG enfant — 54 Gy / 30 fr](#hgg-enfant--54-gy--30-fr) | 54 Gy / 30 fx | VMAT | encephale (quantec, 17) |  |  |  |
| Primitifs — Neuro | [DIPG — 54 Gy / 30 fr](#dipg--54-gy--30-fr) | 54 Gy / 30 fx | VMAT | encephale (quantec, 17) |  |  |  |
| Primitifs — Neuro | [Craniopharyngiome — 54 Gy / 30 fr](#craniopharyngiome--54-gy--30-fr) | 54 Gy / 30 fx | Protonthérapie | encephale (quantec, 17) |  |  |  |
| Primitifs — Neuro | [Médulloblastome risque standard — ICS 23,4 Gy / 13 fr (+ boost à ajouter)](#médulloblastome-risque-standard--ics-234-gy--13-fr--boost-à-ajouter) | 23.4 Gy / 13 fx | VMAT | medullo (quantec, 77) |  |  | 8 |
| Primitifs — Neuro | [Médulloblastome haut risque — ICS 36 Gy / 20 fr (+ boost à ajouter)](#médulloblastome-haut-risque--ics-36-gy--20-fr--boost-à-ajouter) | 36 Gy / 20 fx | VMAT | medullo (quantec, 77) |  |  | 8 |
| Primitifs — Poumon | [NSCLC stade I — SBRT 30 Gy / 1 fr](#nsclc-stade-i--sbrt-30-gy--1-fr) | 30 Gy / 1 fx | Stéréotaxie CyberKnife | thorax (timmerman, 35) |  |  |  |
| Primitifs — Poumon | [NSCLC stade I — SBRT 54 Gy / 3 fr](#nsclc-stade-i--sbrt-54-gy--3-fr) | 54 Gy / 3 fx | Stéréotaxie CyberKnife | thorax (timmerman, 38) |  |  |  |
| Primitifs — Poumon | [NSCLC stade I — SBRT 50 Gy / 5 fr](#nsclc-stade-i--sbrt-50-gy--5-fr) | 50 Gy / 5 fx | Stéréotaxie CyberKnife | thorax (timmerman, 38) |  |  |  |
| Primitifs — Poumon | [NSCLC central — SBRT 5 fr](#nsclc-central--sbrt-5-fr) | 50 Gy / 5 fx | Stéréotaxie CyberKnife | thorax (timmerman, 38) |  |  |  |
| Primitifs — Poumon | [NSCLC ultra-central — 15 fr (VMAT)](#nsclc-ultra-central--15-fr-vmat) | 60 Gy / 15 fx | VMAT | thorax (quantec, 18) |  |  |  |
| Primitifs — Poumon | [NSCLC LA — RCC + durvalumab (PACIFIC) 60 Gy / 30 fr](#nsclc-la--rcc--durvalumab-pacific-60-gy--30-fr) | 60 Gy / 30 fx | VMAT | thorax (quantec, 7) |  |  |  |
| Primitifs — Poumon | [NSCLC LA — RCC concomitante 60 Gy / 30 fr](#nsclc-la--rcc-concomitante-60-gy--30-fr) | 60 Gy / 30 fx | VMAT | thorax (quantec, 7) |  |  |  |
| Primitifs — Poumon | [NSCLC LA — RCC séquentielle + durvalumab (PACIFIC-6) 60 Gy / 30 fr](#nsclc-la--rcc-séquentielle--durvalumab-pacific-6-60-gy--30-fr) | 60 Gy / 30 fx | VMAT | thorax (quantec, 7) |  |  |  |
| Primitifs — Poumon | [NSCLC LA — RT exclusive 60 Gy / 15 fr](#nsclc-la--rt-exclusive-60-gy--15-fr) | 60 Gy / 15 fx | VMAT | thorax (quantec, 18) |  |  |  |
| Primitifs — Poumon | [NSCLC LA — RT exclusive 60 Gy / 30 fr](#nsclc-la--rt-exclusive-60-gy--30-fr) | 60 Gy / 30 fx | VMAT | thorax (quantec, 7) |  |  |  |
| Primitifs — Poumon | [NSCLC LA — adjuvant (PORT) 54 Gy / 30 fr](#nsclc-la--adjuvant-port-54-gy--30-fr) | 54 Gy / 30 fx | VMAT | thorax (quantec, 7) |  |  |  |
| Primitifs — Poumon | [SCLC LA — RCC bifractionnée 45 Gy / 30 fr (BID) + durvalumab (ADRIATIC)](#sclc-la--rcc-bifractionnée-45-gy--30-fr-bid--durvalumab-adriatic) | 45 Gy / 30 fx | VMAT | thorax (quantec, 13) |  |  |  |
| Primitifs — Poumon | [SCLC LA — RCC concomitante 60 Gy / 30 fr + durvalumab (ADRIATIC)](#sclc-la--rcc-concomitante-60-gy--30-fr--durvalumab-adriatic) | 60 Gy / 30 fx | VMAT | thorax (quantec, 7) |  |  |  |
| Primitifs — Neuro | [Méningiome G1](#méningiome-g1) | 54 Gy / 30 fx | VMAT | encephale (quantec, 17) |  |  |  |
| Primitifs — Neuro | [Méningiome G2](#méningiome-g2) | 60 Gy / 30 fx | VMAT | encephale (quantec, 17) |  |  | 2 |
| Primitifs — Neuro | [Méningiome G3](#méningiome-g3) | 60 Gy / 30 fx | VMAT | encephale (quantec, 17) |  |  |  |
| Primitifs — Neuro | [Gliome de haut grade médullaire — 50,4 Gy / 28 fr](#gliome-de-haut-grade-médullaire--504-gy--28-fr) | 50.4 Gy / 28 fx | VMAT | rachis (quantec, 7) |  |  | 3 |
| Métastases — Pulmonaire | [Cancer bronchique oligopersistant — SBRT pulmonaire (1 à 5 fractions)](#cancer-bronchique-oligopersistant--sbrt-pulmonaire-1-à-5-fractions) | 30 Gy / 1 fx | Stéréotaxie CyberKnife | thorax (timmerman, 35) |  |  |  |
| Métastases — Pulmonaire | [Cancer bronchique oligoprogressif — SBRT pulmonaire (1 à 5 fractions)](#cancer-bronchique-oligoprogressif--sbrt-pulmonaire-1-à-5-fractions) | 30 Gy / 1 fx | Stéréotaxie CyberKnife | thorax (timmerman, 35) |  |  |  |
| Primitifs — Neuro | [Épendymome intracrânien de l'enfant — adjuvant 59,4 Gy / 33 fr](#épendymome-intracrânien-de-lenfant--adjuvant-594-gy--33-fr) | 59.4 Gy / 33 fx | VMAT | medullo (quantec, 77) |  |  | 5 |
| Bénin — Cardiaque | [Radioablation d'une tachycardie ventriculaire réfractaire — 25 Gy / 1 fr](#radioablation-dune-tachycardie-ventriculaire-réfractaire--25-gy--1-fr) | 25 Gy / 1 fx | Stéréotaxie CyberKnife | star (timmerman, 67) |  |  | 4 |

## Détail par template

### POAN

Famille : Primitifs — Os · contexte : primitif · pathologie : POAN · identifiant : `poan`

- ⚠️ Justification : « DOI » sans numéro
- ⚠️ Justification : texte de travail resté (« selon PubMed », TODO, ???…)
- ℹ️ Justification : ligne 3 commence par une minuscule (« la revue systématique de l'ASTRO (selon … »)
- ℹ️ Tolérance : ligne 2 commence par une minuscule (« retard de cicatrisation / pseudarthrose … »)

<details><summary>Aperçu du courrier généré</summary>

```text
Je vois ce jour le patient en consultation pour [indication du patient].

Ce jour, le patient se présente avec : [OMS, poids].

Je reprends avec lui ses antécédents et l'histoire de la maladie.

Pas de pacemaker / défibrillateur

Pas d'allergie connue

Je reprends ces éléments avec lui.
À l'aide du PPS remis en main propre ce jour, nous discutons d'une indication de [indication du patient] à une dose de 7 Gy en 1 fraction (7 Gy/fraction) en VMAT
avec comme objectif :
Selon consensus S2e de la DEGRO, « Radiotherapy of benign diseases – Part IV: Symptomatic functional disorders » (Reinartz, Eich, Pohl, Strahlenther Onkol 2015 ; doi:10.1007/s00066-014-0789-8) (niveau de preuve LoE 1-2 et le grade de recommandation A-B).
Elle retient la fraction unique et un schéma fractionné 5×3,5 Gy réservé aux très hauts risques.
la revue systématique de l'ASTRO (selon PubMed : Bang et al., Pract Radiat Oncol 2025;15(3):228-247 ; DOI): bénéfice cliniquement pertinent mais non statistiquement significatif.
, comme résultats attendus :
DEGRO : prévention efficace chez 85-95 % des patients à haut risque, en pré- comme en postopératoire, avec réduction surtout des grades élevés (Brooker III-IV).
ASTRO : réduction d'environ un facteur 2 du risque d'OH au suivi, preuve statistique fragile.
Déterminant majeur d'efficacité : le timing (fenêtre <24 h préop ou <72 h postop).
et éléments de surveillance de la toxicité :
PRO : aucun sur-risque documenté dans les essais poolés. C'est l'argument de sécurité central.
retard de cicatrisation / pseudarthrose trochantérienne (non augmentés dans les séries à fraction unique).
Et le sarcome radio-induit : risque théorique, incidence rapportée de l'ordre de 0,06 % (série ORIF de Mourad, ~1724 patients à 7 Gy, un seul cas d'ostéosarcome décrit) surtout pertinent chez le sujet jeune.
Ceux-ci feront l'objet d'une analyse dosimétrique pour évaluer les éléments de surveillance spécifiques.

Pour la suite de sa prise en charge, nous prévoyons un scanner pour un traitement dans les prochaines semaines.

Par ailleurs, en termes de surveillance, nous discuterons de :
Ni DEGRO ni PRO n'imposent de suivi RT-spécifique lourd (dose faible, monofraction). Surveillance à 1 an en radiothérapie.
```

</details>

### GBM — Stupp 60 Gy / 30 fr

Famille : Primitifs — Neuro · contexte : primitif · pathologie : GBM · identifiant : `gbm_6030`

- ✅ aucun problème détecté

<details><summary>Aperçu du courrier généré</summary>

```text
Je vois ce jour le patient en consultation pour [indication du patient].

Ce jour, le patient se présente avec : [OMS, poids].

Je reprends avec lui ses antécédents et l'histoire de la maladie.

Pas de pacemaker / défibrillateur

Pas d'allergie connue

Je reprends ces éléments avec lui.
À l'aide du PPS remis en main propre ce jour, nous discutons d'une indication de [indication du patient] à une dose de 60 Gy en 30 fractions (2 Gy/fraction) en VMAT
avec comme objectif :
Glioblastome IDH-wildtype, radiothérapie 60 Gy en 30 fractions de 2 Gy avec témozolomide concomitant puis adjuvant selon le protocole Stupp, conformément au référentiel RecoRad 2025 / ANOCEF. Volumes définis sur IRM post-opératoire fusionnée au scanner dosimétrique selon référentiel ESTRO-EANO 2023.
, comme résultats attendus :
Survie globale médiane ≈ >16 mois avec RT-TMZ vs ≈ 12 mois avec RT seule. SSP médiane ≈ 7 mois. (Stupp et al., NEJM 2005 ; bénéfice majoré si MGMT méthylé.)
et éléments de surveillance de la toxicité :
Précoce : asthénie, alopécie, érythème/épidermite cutanée, céphalées, nausées transitoires et récidive des troubles neurologiques (œdème). Risque hématologique lié au témozolomide (lymphopénie, thrombopénie — surveillance NFS hebdomadaire). À long terme : troubles cognitifs, radionécrose tardive rare, alopécie définitive rare.
Ceux-ci feront l'objet d'une analyse dosimétrique pour évaluer les éléments de surveillance spécifiques.

Pour la suite de sa prise en charge, nous prévoyons un scanner pour un traitement dans les prochaines semaines.

Par ailleurs, en termes de surveillance, nous discuterons de :
1 mois : IRM + consultation oncologue (attention pseudo-progression).
Tous les 3 mois : IRM + consultation oncologue pendant le TMZ adjuvant.
```

</details>

### GBM sujet âgé — 40 Gy / 15 fr

Famille : Primitifs — Neuro · contexte : primitif · pathologie : GBM · identifiant : `gbm_4015`

- ✅ aucun problème détecté

<details><summary>Aperçu du courrier généré</summary>

```text
Je vois ce jour le patient en consultation pour [indication du patient].

Ce jour, le patient se présente avec : [OMS, poids].

Je reprends avec lui ses antécédents et l'histoire de la maladie.

Pas de pacemaker / défibrillateur

Pas d'allergie connue

Je reprends ces éléments avec lui.
À l'aide du PPS remis en main propre ce jour, nous discutons d'une indication de [indication du patient] à une dose de 40 Gy en 15 fractions (2,67 Gy/fraction) en VMAT
avec comme objectif :
Schéma hypofractionné 40 Gy / 15 fractions, non inférieur à 60/30 chez le sujet âgé (Roa 2004), associé au témozolomide concomitant et adjuvant selon Perry (NEJM 2017) si état général compatible, conformément au référentiel RecoRad 2025. Volumes définis sur IRM post-opératoire fusionnée au scanner dosimétrique selon référentiel ESTRO-EANO 2023.
, comme résultats attendus :
Survie médiane ≈ 9 mois avec RT-TMZ vs ≈ 7,5 mois RT seule (Perry 2017). Bénéfice net si MGMT méthylé.
et éléments de surveillance de la toxicité :
Précoce : asthénie, alopécie, érythème/épidermite cutanée, céphalées, nausées transitoires et récidive des troubles neurologiques (œdème). Risque hématologique lié au témozolomide (lymphopénie, thrombopénie — surveillance NFS hebdomadaire). À long terme : troubles cognitifs, radionécrose tardive rare, alopécie définitive rare.
Ceux-ci feront l'objet d'une analyse dosimétrique pour évaluer les éléments de surveillance spécifiques.

Pour la suite de sa prise en charge, nous prévoyons un scanner pour un traitement dans les prochaines semaines.

Par ailleurs, en termes de surveillance, nous discuterons de :
Identique au schéma 60/30 : IRM + consultation à 1 mois, puis tous les 2–3 mois.
```

</details>

### Méta cérébrale — SRS 18 Gy / 1 fr

Famille : Métastases — Cérébrales / IET · contexte : meta · localisation : Cérébrale · identifiant : `meta_cer_srs_18`

- ✅ aucun problème détecté

<details><summary>Aperçu du courrier généré</summary>

```text
Je vois ce jour le patient en consultation pour [indication du patient].

Ce jour, le patient se présente avec : [OMS, poids].

Je reprends avec lui ses antécédents et l'histoire de la maladie.

Pas de pacemaker / défibrillateur

Pas d'allergie connue

Je reprends ces éléments avec lui.
À l'aide du PPS remis en main propre ce jour, nous discutons d'une indication de [indication du patient] à une dose de 18 Gy en 1 fraction (18 Gy/fraction) en stéréotaxie (CyberKnife)
avec comme objectif :
Métastase cérébrale unique ou en nombre limité, radiochirurgie en dose unique adaptée au diamètre selon RTOG 90-05 et selon RecoRad 2025. Radiothérapie stéréotaxique préférée à l'irradiation encéphalique totale pour préserver la fonction cognitive (Brown, JAMA 2016). Validation de ces données de qualité de vie et fonctions cognitives en cas de localisations multiples dans l'essai CCTG-CE.7.
, comme résultats attendus :
Contrôle local ≈ 80–90 % à 1 an. Récidive intracrânienne à distance ≈ 50 % à 1 an → surveillance IRM rapprochée.
et éléments de surveillance de la toxicité :
Précoce : céphalées, nausées, œdème transitoire (corticothérapie courte si besoin), épilepsie en fonction de la localisation. Tardive : radionécrose symptomatique ≈ 5–10 % — risque évalué en dosimétrie. Alopécie localisée rare.
Ceux-ci feront l'objet d'une analyse dosimétrique pour évaluer les éléments de surveillance spécifiques.

Pour la suite de sa prise en charge, nous prévoyons un scanner pour un traitement dans les prochaines semaines.

Par ailleurs, en termes de surveillance, nous discuterons de :
6–8 semaines : IRM + consultation.
Tous les 3 mois : IRM + consultation.
```

</details>

### Méta cérébrale — SRT 27 Gy / 3 fr

Famille : Métastases — Cérébrales / IET · contexte : meta · localisation : Cérébrale · identifiant : `meta_cer_srt_27`

- ✅ aucun problème détecté

<details><summary>Aperçu du courrier généré</summary>

```text
Je vois ce jour le patient en consultation pour [indication du patient].

Ce jour, le patient se présente avec : [OMS, poids].

Je reprends avec lui ses antécédents et l'histoire de la maladie.

Pas de pacemaker / défibrillateur

Pas d'allergie connue

Je reprends ces éléments avec lui.
À l'aide du PPS remis en main propre ce jour, nous discutons d'une indication de [indication du patient] à une dose de 27 Gy en 3 fractions (9 Gy/fraction) en stéréotaxie (CyberKnife)
avec comme objectif :
Radiothérapie stéréotaxique hypofractionnée (27 Gy / 3 fr) pour lésion volumineuse ou à proximité d'un OAR critique, ou en situation de cavité post-opératoire — fractionnement réduisant le risque de radionécrose à volume traité plus élevé. Métastase cérébrale unique ou en nombre limité, adaptée au diamètre de la lésion selon RTOG 90-05 et selon RecoRad 2025. Radiothérapie stéréotaxique préférée à l'irradiation encéphalique totale pour préserver la fonction cognitive (Brown, JAMA 2016). Validation de ces données de qualité de vie et fonctions cognitives en cas de localisations multiples dans l'essai CCTG-CE.7.
, comme résultats attendus :
Contrôle local ≈ 80–90 % à 1 an. Récidive intracrânienne à distance ≈ 50 % à 1 an → surveillance IRM rapprochée.
et éléments de surveillance de la toxicité :
Précoce : céphalées, nausées, œdème transitoire (corticothérapie courte si besoin), épilepsie en fonction de la localisation. Tardive : radionécrose symptomatique ≈ 5–10 % — risque évalué en dosimétrie. Alopécie localisée rare.
Ceux-ci feront l'objet d'une analyse dosimétrique pour évaluer les éléments de surveillance spécifiques.

Pour la suite de sa prise en charge, nous prévoyons un scanner pour un traitement dans les prochaines semaines.

Par ailleurs, en termes de surveillance, nous discuterons de :
6–8 semaines : IRM + consultation.
Tous les 3 mois : IRM + consultation.
```

</details>

### Méta cérébrale — SRT 30 Gy / 5 fr

Famille : Métastases — Cérébrales / IET · contexte : meta · localisation : Cérébrale · identifiant : `meta_cer_srt_30`

- ✅ aucun problème détecté

<details><summary>Aperçu du courrier généré</summary>

```text
Je vois ce jour le patient en consultation pour [indication du patient].

Ce jour, le patient se présente avec : [OMS, poids].

Je reprends avec lui ses antécédents et l'histoire de la maladie.

Pas de pacemaker / défibrillateur

Pas d'allergie connue

Je reprends ces éléments avec lui.
À l'aide du PPS remis en main propre ce jour, nous discutons d'une indication de [indication du patient] à une dose de 30 Gy en 5 fractions (6 Gy/fraction) en stéréotaxie (CyberKnife)
avec comme objectif :
Radiothérapie stéréotaxique hypofractionnée (30 Gy / 5 fr) pour très gros volume ou OAR très contraignant, ou en situation de cavité post-opératoire — fractionnement réduisant le risque de radionécrose à volume traité plus élevé. Métastase cérébrale unique ou en nombre limité, adaptée au diamètre de la lésion selon RTOG 90-05 et selon RecoRad 2025. Radiothérapie stéréotaxique préférée à l'irradiation encéphalique totale pour préserver la fonction cognitive (Brown, JAMA 2016). Validation de ces données de qualité de vie et fonctions cognitives en cas de localisations multiples dans l'essai CCTG-CE.7.
, comme résultats attendus :
Contrôle local ≈ 80–90 % à 1 an. Récidive intracrânienne à distance ≈ 50 % à 1 an → surveillance IRM rapprochée.
et éléments de surveillance de la toxicité :
Précoce : céphalées, nausées, œdème transitoire (corticothérapie courte si besoin), épilepsie en fonction de la localisation. Tardive : radionécrose symptomatique ≈ 5–10 % — risque évalué en dosimétrie. Alopécie localisée rare.
Ceux-ci feront l'objet d'une analyse dosimétrique pour évaluer les éléments de surveillance spécifiques.

Pour la suite de sa prise en charge, nous prévoyons un scanner pour un traitement dans les prochaines semaines.

Par ailleurs, en termes de surveillance, nous discuterons de :
6–8 semaines : IRM + consultation.
Tous les 3 mois : IRM + consultation.
```

</details>

### Méta rachis — palliatif 8 Gy / 1 fr

Famille : Métastases — Rachis · contexte : meta · localisation : Osseuse · identifiant : `m01_rachis_pall_8_1`

- ✅ aucun problème détecté

<details><summary>Aperçu du courrier généré</summary>

```text
Je vois ce jour le patient en consultation pour [indication du patient].

Ce jour, le patient se présente avec : [OMS, poids].

Je reprends avec lui ses antécédents et l'histoire de la maladie.

Pas de pacemaker / défibrillateur

Pas d'allergie connue

Je reprends ces éléments avec lui.
À l'aide du PPS remis en main propre ce jour, nous discutons d'une indication de [indication du patient] à une dose de 8 Gy en 1 fraction (8 Gy/fraction) en VMAT
avec comme objectif :
Métastase rachidienne non compliquée (pas de compression médullaire, pas d'instabilité, pas d'atteinte des parties molles), à visée antalgique : 8 Gy en fraction unique, équivalent aux schémas multifractionnés pour le contrôle de la douleur, conformément aux recommandations ASTRO 2024 et à la revue systématique ESTRO 2022.
, comme résultats attendus :
Réponse antalgique globale ≈ 60-70 % des patients. Nécessité de retraitement plus fréquente qu'après schéma multifractionné (≈ 20 % vs ≈ 8 %).
et éléments de surveillance de la toxicité :
Précoce : recrudescence douloureuse transitoire (pain flare, prévention par corticoïdes courts), selon le site nausées/œsophagite/diarrhée de faible grade. Tardive : rare aux doses palliatives.
Ceux-ci feront l'objet d'une analyse dosimétrique pour évaluer les éléments de surveillance spécifiques.

Pour la suite de sa prise en charge, nous prévoyons un scanner pour un traitement dans les prochaines semaines.

Par ailleurs, en termes de surveillance, nous discuterons de :
Évaluation clinique de la réponse antalgique à 4–6 semaines ; imagerie à la demande selon symptômes.
```

</details>

### Méta rachis compliquée — palliatif 8 Gy / 1 fr

Famille : Métastases — Rachis · contexte : meta · localisation : Osseuse · identifiant : `m02_rachis_pall_compl_8_1`

- ✅ aucun problème détecté

<details><summary>Aperçu du courrier généré</summary>

```text
Je vois ce jour le patient en consultation pour [indication du patient].

Ce jour, le patient se présente avec : [OMS, poids].

Je reprends avec lui ses antécédents et l'histoire de la maladie.

Pas de pacemaker / défibrillateur

Pas d'allergie connue

Je reprends ces éléments avec lui.
À l'aide du PPS remis en main propre ce jour, nous discutons d'une indication de [indication du patient] à une dose de 8 Gy en 1 fraction (8 Gy/fraction) en VMAT
avec comme objectif :
Métastase rachidienne compliquée (extension aux parties molles, fracture menaçante, ré-irradiation ou pronostic limité), visée antalgique en fraction unique 8 Gy. La fraction unique reste une option validée dans ce contexte selon ASTRO 2024 et la revue ESTRO 2022, au prix d'un retraitement plus fréquent.
, comme résultats attendus :
Réponse antalgique globale ≈ 60-70 % des patients. Nécessité de retraitement plus fréquente qu'après schéma multifractionné (≈ 20 % vs ≈ 8 %).
et éléments de surveillance de la toxicité :
Précoce : pain flare, selon le site nausées/œsophagite/diarrhée de faible grade. Attention au risque de fracture sur lésion lytique volumineuse. Tardive : rare aux doses palliatives.
Ceux-ci feront l'objet d'une analyse dosimétrique pour évaluer les éléments de surveillance spécifiques.

Pour la suite de sa prise en charge, nous prévoyons un scanner pour un traitement dans les prochaines semaines.

Par ailleurs, en termes de surveillance, nous discuterons de :
Évaluation clinique de la réponse antalgique à 4–6 semaines ; imagerie à la demande selon symptômes.
```

</details>

### Méta rachis — compression 30 Gy / 10 fr

Famille : Métastases — Rachis · contexte : meta · localisation : Osseuse · identifiant : `m03_rachis_compression_30_10`

- ✅ aucun problème détecté

<details><summary>Aperçu du courrier généré</summary>

```text
Je vois ce jour le patient en consultation pour [indication du patient].

Ce jour, le patient se présente avec : [OMS, poids].

Je reprends avec lui ses antécédents et l'histoire de la maladie.

Pas de pacemaker / défibrillateur

Pas d'allergie connue

Je reprends ces éléments avec lui.
À l'aide du PPS remis en main propre ce jour, nous discutons d'une indication de [indication du patient] à une dose de 30 Gy en 10 fractions (3 Gy/fraction) en VMAT
avec comme objectif :
Compression médullaire métastatique (MSCC) chez un patient de bon pronostic, schéma long-cours 30 Gy / 10 fr privilégié à la fraction unique pour maximiser le contrôle local et la récupération neurologique, selon ASTRO 2024 (Alcorn) et Loblaw 2012.
, comme résultats attendus :
Maintien de la marche ≈ 70 % si traitement précoce (statut ambulatoire initial déterminant, Patchell 2005). Contrôle local rachidien supérieur à la fraction unique chez les patients de bon pronostic (Rades 2022).
et éléments de surveillance de la toxicité :
Précoce : œsophagite/nausées/diarrhée selon le niveau, asthénie, pain flare. Tardive : myélopathie radique < 1 %.
Ceux-ci feront l'objet d'une analyse dosimétrique pour évaluer les éléments de surveillance spécifiques.

Pour la suite de sa prise en charge, nous prévoyons un scanner pour un traitement dans les prochaines semaines.

Par ailleurs, en termes de surveillance, nous discuterons de :
Consultation + évaluation neurologique à 1 mois, puis selon évolution ; IRM en cas de signe neurologique nouveau.
```

</details>

### Méta rachis SBRT — DOSIS 48,5/30 Gy / 10 fr (SIB)

Famille : Métastases — Rachis · contexte : meta · localisation : Osseuse · identifiant : `m04_rachis_dosis_485_10`

- ✅ aucun problème détecté

<details><summary>Aperçu du courrier généré</summary>

```text
Je vois ce jour le patient en consultation pour [indication du patient].

Ce jour, le patient se présente avec : [OMS, poids].

Je reprends avec lui ses antécédents et l'histoire de la maladie.

Pas de pacemaker / défibrillateur

Pas d'allergie connue

Je reprends ces éléments avec lui.
À l'aide du PPS remis en main propre ce jour, nous discutons d'une indication de [indication du patient] à une dose de 48,5 Gy en 10 fractions (4,85 Gy/fraction) en VMAT
avec comme objectif :
Radiothérapie stéréotaxique rachidienne avec boost intégré (CTV_HR 48,5 Gy / CTV_BR 30 Gy en 10 fr), schéma évalué dans l'essai DOSIS (Guckenberger 2025), visant un contrôle local durable sur lésion sans compression médullaire.
, comme résultats attendus :
Contrôle local > 95 % à 1 an. Amélioration significative des douleurs (> 50 %) à 1 an.
et éléments de surveillance de la toxicité :
Précoce : pain flare, œsophagite selon niveau. Tardive : fracture vertébrale radique (surveillance) < 5 % à 1 an et < 10 % à 2 ans ; risque théorique de myélopathie rare.
Ceux-ci feront l'objet d'une analyse dosimétrique pour évaluer les éléments de surveillance spécifiques.

Pour la suite de sa prise en charge, nous prévoyons un scanner pour un traitement dans les prochaines semaines.

Par ailleurs, en termes de surveillance, nous discuterons de :
IRM rachidienne + consultation à 3 mois, puis /3–4 mois la 1re année.
```

</details>

### Méta rachis SBRT — SC24 24 Gy / 2 fr

Famille : Métastases — Rachis · contexte : meta · localisation : Osseuse · identifiant : `m05_rachis_sc24_24_2`

- ✅ aucun problème détecté

<details><summary>Aperçu du courrier généré</summary>

```text
Je vois ce jour le patient en consultation pour [indication du patient].

Ce jour, le patient se présente avec : [OMS, poids].

Je reprends avec lui ses antécédents et l'histoire de la maladie.

Pas de pacemaker / défibrillateur

Pas d'allergie connue

Je reprends ces éléments avec lui.
À l'aide du PPS remis en main propre ce jour, nous discutons d'une indication de [indication du patient] à une dose de 24 Gy en 2 fractions (12 Gy/fraction) en stéréotaxie (CyberKnife)
avec comme objectif :
Radiothérapie stéréotaxique rachidienne 24 Gy / 2 fr, supérieure au fractionnement conventionnel pour la réponse antalgique complète chez des patients sélectionnés (rachis stable, sans compression), selon l'essai SC24 (Sahgal, Lancet Oncol 2021) et le consensus ASTRO 2024.
, comme résultats attendus :
Réponse antalgique complète à 6 mois supérieure au conventionnel (≈ 35 % vs ≈ 14 %). Contrôle local > 80 % à 2 ans.
et éléments de surveillance de la toxicité :
Précoce : pain flare (prophylaxie à discuter). Tardive : fracture vertébrale radique (surveillance), myélopathie rare.
Ceux-ci feront l'objet d'une analyse dosimétrique pour évaluer les éléments de surveillance spécifiques.

Pour la suite de sa prise en charge, nous prévoyons un scanner pour un traitement dans les prochaines semaines.

Par ailleurs, en termes de surveillance, nous discuterons de :
IRM + consultation à 3 mois, puis /3 mois la 1re année.
```

</details>

### Méta rachis SBRT — 35 Gy / 5 fr (CyberKnife)

Famille : Métastases — Rachis · contexte : meta · localisation : Osseuse · identifiant : `m06_rachis_sbrt_35_5`

- ✅ aucun problème détecté

<details><summary>Aperçu du courrier généré</summary>

```text
Je vois ce jour le patient en consultation pour [indication du patient].

Ce jour, le patient se présente avec : [OMS, poids].

Je reprends avec lui ses antécédents et l'histoire de la maladie.

Pas de pacemaker / défibrillateur

Pas d'allergie connue

Je reprends ces éléments avec lui.
À l'aide du PPS remis en main propre ce jour, nous discutons d'une indication de [indication du patient] à une dose de 35 Gy en 5 fractions (7 Gy/fraction) en stéréotaxie (CyberKnife)
avec comme objectif :
Schéma stéréotaxique fractionné en 5 séances, réservé aux situations à risque médullaire (lésion épidurale/au contact de la moelle, ré-irradiation), le fractionnement abaissant le risque de myélopathie, selon le consensus ESTRO 2024.
, comme résultats attendus :
Contrôle local élevé > 80 % à 2 ans ; alternative aux schémas 1–2 fr quand les contraintes moelle l'imposent.
et éléments de surveillance de la toxicité :
Précoce : pain flare, œsophagite selon niveau. Tardive : fracture vertébrale radique (10-15 %), myélopathie rare.
Ceux-ci feront l'objet d'une analyse dosimétrique pour évaluer les éléments de surveillance spécifiques.

Pour la suite de sa prise en charge, nous prévoyons un scanner pour un traitement dans les prochaines semaines.

Par ailleurs, en termes de surveillance, nous discuterons de :
IRM + consultation à 3 mois, puis /3–4 mois.
```

</details>

### Méta osseuse (hors rachis) — palliatif 8 Gy / 1 fr

Famille : Métastases — Os (hors rachis) · contexte : meta · localisation : Osseuse · identifiant : `m07_os_pall_8_1`

- ✅ aucun problème détecté

<details><summary>Aperçu du courrier généré</summary>

```text
Je vois ce jour le patient en consultation pour [indication du patient].

Ce jour, le patient se présente avec : [OMS, poids].

Je reprends avec lui ses antécédents et l'histoire de la maladie.

Pas de pacemaker / défibrillateur

Pas d'allergie connue

Je reprends ces éléments avec lui.
À l'aide du PPS remis en main propre ce jour, nous discutons d'une indication de [indication du patient] à une dose de 8 Gy en 1 fraction (8 Gy/fraction) en VMAT
avec comme objectif :
Métastase osseuse extra-rachidienne à visée antalgique, 8 Gy en fraction unique, standard palliatif selon RecoRad 2025.
, comme résultats attendus :
Réponse antalgique globale ≈ 60-70 % ; retraitement plus fréquent qu'après multifractionné.
et éléments de surveillance de la toxicité :
Précoce : pain flare, réaction locale de faible grade. Tardive : rare.
Ceux-ci feront l'objet d'une analyse dosimétrique pour évaluer les éléments de surveillance spécifiques.

Pour la suite de sa prise en charge, nous prévoyons un scanner pour un traitement dans les prochaines semaines.

Par ailleurs, en termes de surveillance, nous discuterons de :
Évaluation antalgique à 4–6 semaines ; imagerie à la demande.
```

</details>

### Méta osseuse — prophylactique / post-op 30 Gy / 10 fr

Famille : Métastases — Os (hors rachis) · contexte : meta · localisation : Osseuse · identifiant : `m08_os_postop_30_10`

- ✅ aucun problème détecté

<details><summary>Aperçu du courrier généré</summary>

```text
Je vois ce jour le patient en consultation pour [indication du patient].

Ce jour, le patient se présente avec : [OMS, poids].

Je reprends avec lui ses antécédents et l'histoire de la maladie.

Pas de pacemaker / défibrillateur

Pas d'allergie connue

Je reprends ces éléments avec lui.
À l'aide du PPS remis en main propre ce jour, nous discutons d'une indication de [indication du patient] à une dose de 30 Gy en 10 fractions (3 Gy/fraction) en VMAT
avec comme objectif :
Irradiation 30 Gy / 10 fr d'une lésion osseuse à risque fracturaire ou en post-opératoire (après ostéosynthèse/prothèse), visant la consolidation et le contrôle local, selon RecoRad 2025 et Willeumier 2016.
, comme résultats attendus :
Amélioration du contrôle local, du statut fonctionnel et de la reminéralisation. Réduction du risque d'événement osseux ultérieur en contexte prophylactique/post-op.
et éléments de surveillance de la toxicité :
Précoce : réaction locale, selon site nausées/diarrhée de faible grade, pain flare. Tardive : rare.
Ceux-ci feront l'objet d'une analyse dosimétrique pour évaluer les éléments de surveillance spécifiques.

Pour la suite de sa prise en charge, nous prévoyons un scanner pour un traitement dans les prochaines semaines.

Par ailleurs, en termes de surveillance, nous discuterons de :
Consultation à 1 mois ; imagerie de contrôle selon site et symptômes.
```

</details>

### Méta osseuse — SBRT 27 Gy / 3 fr

Famille : Métastases — Os (hors rachis) · contexte : meta · localisation : Osseuse · identifiant : `m09_os_sbrt_27_3`

- ✅ aucun problème détecté

<details><summary>Aperçu du courrier généré</summary>

```text
Je vois ce jour le patient en consultation pour [indication du patient].

Ce jour, le patient se présente avec : [OMS, poids].

Je reprends avec lui ses antécédents et l'histoire de la maladie.

Pas de pacemaker / défibrillateur

Pas d'allergie connue

Je reprends ces éléments avec lui.
À l'aide du PPS remis en main propre ce jour, nous discutons d'une indication de [indication du patient] à une dose de 27 Gy en 3 fractions (9 Gy/fraction) en stéréotaxie (CyberKnife)
avec comme objectif :
Radiothérapie stéréotaxique osseuse 27 Gy / 3 fr en situation oligométastatique ou de contrôle local durable, selon le guideline ISRS 2025.
, comme résultats attendus :
Contrôle local > 90 % à 1 an. Contrôle des douleurs amélioré à partir du 3e mois par rapport à un traitement conventionnel.
et éléments de surveillance de la toxicité :
Précoce : pain flare, réaction locale. Tardive : fracture radique < 10 % selon site et volume, toxicité d'OAR de voisinage.
Ceux-ci feront l'objet d'une analyse dosimétrique pour évaluer les éléments de surveillance spécifiques.

Pour la suite de sa prise en charge, nous prévoyons un scanner pour un traitement dans les prochaines semaines.

Par ailleurs, en termes de surveillance, nous discuterons de :
Imagerie + consultation à 3 mois, puis /3–4 mois la 1re année.
```

</details>

### Méta osseuse — SBRT 30 Gy / 5 fr

Famille : Métastases — Os (hors rachis) · contexte : meta · localisation : Osseuse · identifiant : `m10_os_sbrt_30_5`

- ✅ aucun problème détecté

<details><summary>Aperçu du courrier généré</summary>

```text
Je vois ce jour le patient en consultation pour [indication du patient].

Ce jour, le patient se présente avec : [OMS, poids].

Je reprends avec lui ses antécédents et l'histoire de la maladie.

Pas de pacemaker / défibrillateur

Pas d'allergie connue

Je reprends ces éléments avec lui.
À l'aide du PPS remis en main propre ce jour, nous discutons d'une indication de [indication du patient] à une dose de 30 Gy en 5 fractions (6 Gy/fraction) en stéréotaxie (CyberKnife)
avec comme objectif :
Schéma stéréotaxique osseux en 5 fractions pour lésion volumineuse ou proche d'un OAR critique, le fractionnement sécurisant les OAR de voisinage, selon ISRS 2025.
, comme résultats attendus :
Contrôle local > 90 % à 1 an. Contrôle des douleurs amélioré à partir du 3e mois par rapport à un traitement conventionnel.
et éléments de surveillance de la toxicité :
Précoce : pain flare, réaction locale. Tardive : fracture radique < 10 % selon site et volume, toxicité d'OAR de voisinage.
Ceux-ci feront l'objet d'une analyse dosimétrique pour évaluer les éléments de surveillance spécifiques.

Pour la suite de sa prise en charge, nous prévoyons un scanner pour un traitement dans les prochaines semaines.

Par ailleurs, en termes de surveillance, nous discuterons de :
Imagerie + consultation à 3 mois, puis /3–4 mois la 1re année.
```

</details>

### Méta ganglionnaire pelvienne — SBRT 35 Gy / 5 fr

Famille : Métastases — Ganglionnaire · contexte : meta · localisation : Ganglionnaire · identifiant : `m11_gg_pelv_35_5`

- ✅ aucun problème détecté

<details><summary>Aperçu du courrier généré</summary>

```text
Je vois ce jour le patient en consultation pour [indication du patient].

Ce jour, le patient se présente avec : [OMS, poids].

Je reprends avec lui ses antécédents et l'histoire de la maladie.

Pas de pacemaker / défibrillateur

Pas d'allergie connue

Je reprends ces éléments avec lui.
À l'aide du PPS remis en main propre ce jour, nous discutons d'une indication de [indication du patient] à une dose de 35 Gy en 5 fractions (7 Gy/fraction) en stéréotaxie (CyberKnife)
avec comme objectif :
Traitement stéréotaxique d'une adénopathie pelvienne oligométastatique (fréquemment d'origine prostatique), visant à retarder le traitement systémique et prolonger la survie sans progression, selon les essais STOMP (Ost 2018) et ORIOLE (Phillips 2020), l'essai RADIOSA (association à l'hormonothérapie) et les recommandations EAU-ESTRO 2026.
, comme résultats attendus :
Allongement de la survie sans progression et de l'intervalle sans traitement systémique (STOMP, ORIOLE). Bénéfice renforcé en association à l'hormonothérapie (RADIOSA).
et éléments de surveillance de la toxicité :
Précoce : troubles digestifs/urinaires de faible grade selon topographie. Tardive : toxicité digestive/urinaire tardive rare si contraintes respectées.
Ceux-ci feront l'objet d'une analyse dosimétrique pour évaluer les éléments de surveillance spécifiques.

Pour la suite de sa prise en charge, nous prévoyons un scanner pour un traitement dans les prochaines semaines.

Par ailleurs, en termes de surveillance, nous discuterons de :
Imagerie (TEP/TDM selon primitif) + PSA si prostate, consultation à 3 mois, puis /3–6 mois.
```

</details>

### Méta surrénalienne — SBRT 50 Gy / 5 fr

Famille : Métastases — Surrénale · contexte : meta · localisation : Surrénalienne · identifiant : `m12_surrenale_50_5`

- ✅ aucun problème détecté

<details><summary>Aperçu du courrier généré</summary>

```text
Je vois ce jour le patient en consultation pour [indication du patient].

Ce jour, le patient se présente avec : [OMS, poids].

Je reprends avec lui ses antécédents et l'histoire de la maladie.

Pas de pacemaker / défibrillateur

Pas d'allergie connue

Je reprends ces éléments avec lui.
À l'aide du PPS remis en main propre ce jour, nous discutons d'une indication de [indication du patient] à une dose de 50 Gy en 5 fractions (10 Gy/fraction) en stéréotaxie (CyberKnife)
avec comme objectif :
Radiothérapie stéréotaxique d'une métastase surrénalienne en situation oligométastatique, schéma 50 Gy / 5 fr à visée de contrôle local ablatif, selon le guideline ISRS 2025.
, comme résultats attendus :
Contrôle local élevé : > 80 % à 1 an et > 70 % à 2 ans.
et éléments de surveillance de la toxicité :
Précoce : nausées, asthénie, gastrite/douleur épigastrique. Tardive : ulcération gastro-duodénale, atteinte rénale — contraintes digestives et rénales déterminantes. Absence de toxicité de grade 3-4 décrite dans la littérature.
Ceux-ci feront l'objet d'une analyse dosimétrique pour évaluer les éléments de surveillance spécifiques.

Pour la suite de sa prise en charge, nous prévoyons un scanner pour un traitement dans les prochaines semaines.

Par ailleurs, en termes de surveillance, nous discuterons de :
Imagerie + consultation à 3 mois, puis /3–4 mois.
```

</details>

### Méta cérébrales — IET 30 Gy / 10 fr

Famille : Métastases — Cérébrales / IET · contexte : meta · localisation : Cérébrale · identifiant : `m13_iet_30_10`

- ✅ aucun problème détecté

<details><summary>Aperçu du courrier généré</summary>

```text
Je vois ce jour le patient en consultation pour [indication du patient].

Ce jour, le patient se présente avec : [OMS, poids].

Je reprends avec lui ses antécédents et l'histoire de la maladie.

Pas de pacemaker / défibrillateur

Pas d'allergie connue

Je reprends ces éléments avec lui.
À l'aide du PPS remis en main propre ce jour, nous discutons d'une indication de [indication du patient] à une dose de 30 Gy en 10 fractions (3 Gy/fraction) en VMAT
avec comme objectif :
Irradiation encéphalique totale 30 Gy / 10 fr pour métastases cérébrales multiples non accessibles à la radiochirurgie, ou en situation palliative, selon RecoRad 2025. Discuter la préservation hippocampique ± mémantine selon le pronostic ; en cas de pronostic très défavorable, la question du bénéfice de l'IET vs soins de support se pose.
, comme résultats attendus :
Contrôle symptomatique et amélioration de la qualité de vie ; contrôle intracrânien dépendant du type histologique à moyen terme.
et éléments de surveillance de la toxicité :
Précoce : asthénie, alopécie, céphalées/nausées (œdème — corticoïdes), otite séreuse. Tardive : troubles cognitifs / mnésiques, alopécie définitive possible.
Ceux-ci feront l'objet d'une analyse dosimétrique pour évaluer les éléments de surveillance spécifiques.

Pour la suite de sa prise en charge, nous prévoyons un scanner pour un traitement dans les prochaines semaines.

Par ailleurs, en termes de surveillance, nous discuterons de :
Consultation à 1 mois ; IRM encéphalique selon évolution clinique.
```

</details>

### Méta pulmonaire — SBRT 30 Gy / 1 fr

Famille : Métastases — Pulmonaire · contexte : meta · localisation : Pulmonaire · identifiant : `m14_pulm_30_1`

- ✅ aucun problème détecté

<details><summary>Aperçu du courrier généré</summary>

```text
Je vois ce jour le patient en consultation pour [indication du patient].

Ce jour, le patient se présente avec : [OMS, poids].

Je reprends avec lui ses antécédents et l'histoire de la maladie.

Pas de pacemaker / défibrillateur

Pas d'allergie connue

Je reprends ces éléments avec lui.
À l'aide du PPS remis en main propre ce jour, nous discutons d'une indication de [indication du patient] à une dose de 30 Gy en 1 fraction (30 Gy/fraction) en stéréotaxie (CyberKnife)
avec comme objectif :
Radiothérapie stéréotaxique en dose unique de 30 Gy d'une métastase pulmonaire périphérique oligométastatique. La dose unique est non inférieure au schéma multifractionné pour le contrôle local (28 Gy en 1 fraction : SAFRON II, Siva et al., 2021), conformément à RecoRad 2025.
, comme résultats attendus :
Contrôle local ≈ 90 % à 1 an.
et éléments de surveillance de la toxicité :
Précoce : asthénie, toux, pneumopathie radique de faible grade. Tardive : fibrose localisée ; réserver aux lésions périphériques (risque majoré en central/ultra-central).
Ceux-ci feront l'objet d'une analyse dosimétrique pour évaluer les éléments de surveillance spécifiques.

Pour la suite de sa prise en charge, nous prévoyons un scanner pour un traitement dans les prochaines semaines.

Par ailleurs, en termes de surveillance, nous discuterons de :
TDM thoracique + consultation à 3 mois, puis /3–6 mois.
```

</details>

### Méta pulmonaire — SBRT 49,5 Gy / 3 fr

Famille : Métastases — Pulmonaire · contexte : meta · localisation : Pulmonaire · identifiant : `m15_pulm_495_3`

- ✅ aucun problème détecté

<details><summary>Aperçu du courrier généré</summary>

```text
Je vois ce jour le patient en consultation pour [indication du patient].

Ce jour, le patient se présente avec : [OMS, poids].

Je reprends avec lui ses antécédents et l'histoire de la maladie.

Pas de pacemaker / défibrillateur

Pas d'allergie connue

Je reprends ces éléments avec lui.
À l'aide du PPS remis en main propre ce jour, nous discutons d'une indication de [indication du patient] à une dose de 49,5 Gy en 3 fractions (16,5 Gy/fraction) en stéréotaxie (CyberKnife)
avec comme objectif :
Schéma stéréotaxique 49,5 Gy / 3 fr pour métastase pulmonaire périphérique, standard de dose ablative selon les recommandations ESTRO-ACROP 2017 et RecoRad 2025.
, comme résultats attendus :
Contrôle local ≈ 90 % à 1 an.
et éléments de surveillance de la toxicité :
Précoce : asthénie, toux, pneumopathie radique de faible grade. Tardive : fibrose localisée ; réserver aux lésions périphériques (risque majoré en central/ultra-central).
Ceux-ci feront l'objet d'une analyse dosimétrique pour évaluer les éléments de surveillance spécifiques.

Pour la suite de sa prise en charge, nous prévoyons un scanner pour un traitement dans les prochaines semaines.

Par ailleurs, en termes de surveillance, nous discuterons de :
TDM thoracique + consultation à 3 mois, puis /3–6 mois.
```

</details>

### Méta pulmonaire — SBRT 50 Gy / 5 fr

Famille : Métastases — Pulmonaire · contexte : meta · localisation : Pulmonaire · identifiant : `m16_pulm_50_5`

- ✅ aucun problème détecté

<details><summary>Aperçu du courrier généré</summary>

```text
Je vois ce jour le patient en consultation pour [indication du patient].

Ce jour, le patient se présente avec : [OMS, poids].

Je reprends avec lui ses antécédents et l'histoire de la maladie.

Pas de pacemaker / défibrillateur

Pas d'allergie connue

Je reprends ces éléments avec lui.
À l'aide du PPS remis en main propre ce jour, nous discutons d'une indication de [indication du patient] à une dose de 50 Gy en 5 fractions (10 Gy/fraction) en stéréotaxie (CyberKnife)
avec comme objectif :
Schéma stéréotaxique en 5 fractions pour lésion centrale ou proche d'un OAR critique (paroi, bronche, œsophage, plexus), le fractionnement sécurisant les OAR, préféré en situation centrale, selon ESTRO-ACROP 2017 et RecoRad 2025.
, comme résultats attendus :
Contrôle local ≈ 90 % à 1 an.
et éléments de surveillance de la toxicité :
Précoce : asthénie, toux, pneumopathie radique de faible grade. Tardive : fibrose localisée ; réserver aux lésions périphériques (risque majoré en central/ultra-central).
Ceux-ci feront l'objet d'une analyse dosimétrique pour évaluer les éléments de surveillance spécifiques.

Pour la suite de sa prise en charge, nous prévoyons un scanner pour un traitement dans les prochaines semaines.

Par ailleurs, en termes de surveillance, nous discuterons de :
TDM thoracique + consultation à 3 mois, puis /3–6 mois.
```

</details>

### Gliome adulte grade 1 — 54 Gy / 30 fr

Famille : Primitifs — Neuro · contexte : primitif · pathologie : LGG · identifiant : `p01_gliome_g1_54_30`

- ✅ aucun problème détecté

<details><summary>Aperçu du courrier généré</summary>

```text
Je vois ce jour le patient en consultation pour [indication du patient].

Ce jour, le patient se présente avec : [OMS, poids].

Je reprends avec lui ses antécédents et l'histoire de la maladie.

Pas de pacemaker / défibrillateur

Pas d'allergie connue

Je reprends ces éléments avec lui.
À l'aide du PPS remis en main propre ce jour, nous discutons d'une indication de [indication du patient] à une dose de 54 Gy en 30 fractions (1,8 Gy/fraction) en VMAT
avec comme objectif :
Tumeur gliale de bas grade circonscrite (grade 1) de l'adulte, radiothérapie 54 Gy / 30 fr en cas de résidu évolutif ou de forme non résécable, selon le guideline EANO-EURACAN-SNO 2022 (Rudà).
, comme résultats attendus :
Contrôle local > 70 % après chirurgie non complète.
et éléments de surveillance de la toxicité :
Précoce : asthénie, alopécie en regard, céphalées/nausées transitoires. Tardive : troubles cognitifs, troubles endocriniens selon topographie, radionécrose rare, alopécie définitive rare.
Ceux-ci feront l'objet d'une analyse dosimétrique pour évaluer les éléments de surveillance spécifiques.

Pour la suite de sa prise en charge, nous prévoyons un scanner pour un traitement dans les prochaines semaines.

Par ailleurs, en termes de surveillance, nous discuterons de :
IRM + consultation à 3 mois, puis /6 mois selon évolution.
```

</details>

### Gliome adulte grade 2 — 54 Gy / 30 fr

Famille : Primitifs — Neuro · contexte : primitif · pathologie : LGG · identifiant : `p02_gliome_g2_54_30`

- ✅ aucun problème détecté

<details><summary>Aperçu du courrier généré</summary>

```text
Je vois ce jour le patient en consultation pour [indication du patient].

Ce jour, le patient se présente avec : [OMS, poids].

Je reprends avec lui ses antécédents et l'histoire de la maladie.

Pas de pacemaker / défibrillateur

Pas d'allergie connue

Je reprends ces éléments avec lui.
À l'aide du PPS remis en main propre ce jour, nous discutons d'une indication de [indication du patient] à une dose de 54 Gy en 30 fractions (1,8 Gy/fraction) en VMAT
avec comme objectif :
Gliome diffus de l'adulte grade 2, radiothérapie 54 Gy / 30 fr (± chimiothérapie selon statut moléculaire IDH/1p19q), selon le guideline EANO 2021 (Weller) ; contourage selon consensus ESTRO-EANO (Baumert).
, comme résultats attendus :
Allongement de la survie sans progression ; pronostic fortement dépendant du statut moléculaire (IDH muté / codélétion 1p19q plus favorables).
et éléments de surveillance de la toxicité :
Précoce : asthénie, alopécie, céphalées/nausées transitoires ; hématotoxicité si chimiothérapie associée. Tardive : troubles cognitifs, radionécrose rare.
Ceux-ci feront l'objet d'une analyse dosimétrique pour évaluer les éléments de surveillance spécifiques.

Pour la suite de sa prise en charge, nous prévoyons un scanner pour un traitement dans les prochaines semaines.

Par ailleurs, en termes de surveillance, nous discuterons de :
IRM + consultation à 3 mois, puis /3–6 mois.
```

</details>

### Gliome adulte grade 3 — 59,4 Gy / 33 fr

Famille : Primitifs — Neuro · contexte : primitif · pathologie : HGG · identifiant : `p02b_gliome_g3_594_33`

- ✅ aucun problème détecté

<details><summary>Aperçu du courrier généré</summary>

```text
Je vois ce jour le patient en consultation pour [indication du patient].

Ce jour, le patient se présente avec : [OMS, poids].

Je reprends avec lui ses antécédents et l'histoire de la maladie.

Pas de pacemaker / défibrillateur

Pas d'allergie connue

Je reprends ces éléments avec lui.
À l'aide du PPS remis en main propre ce jour, nous discutons d'une indication de [indication du patient] à une dose de 59,4 Gy en 33 fractions (1,8 Gy/fraction) en VMAT
avec comme objectif :
Gliome diffus de l'adulte grade 3, radiothérapie 59,4 Gy / 33 fr (± chimiothérapie selon statut moléculaire IDH/1p19q), selon le guideline EANO 2021 (Weller) ; contourage selon consensus ESTRO-EANO (Baumert).
, comme résultats attendus :
Allongement de la survie sans progression ; pronostic fortement dépendant du statut moléculaire (IDH muté / codélétion 1p19q plus favorables).
et éléments de surveillance de la toxicité :
Précoce : asthénie, alopécie, céphalées/nausées transitoires ; hématotoxicité si chimiothérapie associée. Tardive : troubles cognitifs, radionécrose rare.
Ceux-ci feront l'objet d'une analyse dosimétrique pour évaluer les éléments de surveillance spécifiques.

Pour la suite de sa prise en charge, nous prévoyons un scanner pour un traitement dans les prochaines semaines.

Par ailleurs, en termes de surveillance, nous discuterons de :
IRM + consultation à 3 mois, puis /3–6 mois.
```

</details>

### Astrocytome pilocytique / LGG enfant — 50,4 Gy / 28 fr

Famille : Primitifs — Neuro · contexte : primitif · pathologie : LGG · pédiatrique · identifiant : `p03_lgg_enfant_504_28`

- ✅ aucun problème détecté

<details><summary>Aperçu du courrier généré</summary>

```text
Je vois ce jour le patient en consultation pour [indication du patient].

Ce jour, le patient se présente avec : [OMS, poids].

Je reprends avec lui ses antécédents et l'histoire de la maladie.

Pas de pacemaker / défibrillateur

Pas d'allergie connue

Je reprends ces éléments avec lui.
À l'aide du PPS remis en main propre ce jour, nous discutons d'une indication de [indication du patient] à une dose de 50,4 Gy en 28 fractions (1,8 Gy/fraction) en VMAT
avec comme objectif :
Gliome de bas grade de l’enfant (astrocytome pilocytique, OMS grade 1), progressif ou symptomatique, non résécable sans séquelle, après échec ou intolérance des traitements médicaux, conformément aux recommandations SIOP-E-BTG / GPOH (Gnekow et al., 2019) et après discussion en RCP de neuro-oncologie pédiatrique.
Dose de 50,4 Gy en 28 fractions de 1,8 Gy : dans l’étude prospective HIT-LGG 1996, une dose supérieure à 50,4 Gy n’améliorait pas la survie sans progression des astrocytomes pilocytiques (Müller et al., 2013). La dose de référence des essais nord-américains reste 54 Gy (Merchant, J Clin Oncol 2009 ; ACNS0221).
Protonthérapie à discuter pour réduire la dose à l’encéphale en développement, à l’hypothalamus, aux voies optiques et au polygone de Willis.
, comme résultats attendus :
Pour les astrocytomes pilocytiques irradiés dans HIT-LGG 1996 : survie sans progression à 10 ans de 70 % et survie globale à 10 ans de 97 % (Müller 2013).
Série prospective de St Jude (54 Gy, CTV 10 mm) : survie sans événement à 10 ans de 74 % et survie globale à 10 ans de 96 % (Merchant et al., 2009).
La réponse est lente : stabilisation ou diminution progressive sur plusieurs mois à plusieurs années.
et éléments de surveillance de la toxicité :
Précoce : asthénie, alopécie en regard des faisceaux, érythème cutané, céphalées et nausées transitoires (œdème).
Pseudo-progression fréquente dans la première année (augmentation transitoire de volume ou de la composante kystique, environ 1 cas sur 3, plus fréquente après protonthérapie : Ludmir et al.,2019).
Tardive : déficits hypothalamo-hypophysaires (déficit en hormone de croissance chez plus d’un tiers des enfants, puberté précoce ; risque accru si dose moyenne à l’hypothalamus ≥ 36 Gy : van Iersel et al.,2020), troubles neurocognitifs et des apprentissages, atteinte visuelle selon la topographie.
Vasculopathie (syndrome de moyamoya) : environ 5 % à 6 ans, risque plus élevé avant 5 ans, en cas de NF1 et pour les tumeurs proches du polygone de Willis (Merchant 2009 ; Ullrich et al., 2007).
Rares : radionécrose, second cancer radio-induit, transformation maligne exceptionnelle.
Ceux-ci feront l'objet d'une analyse dosimétrique pour évaluer les éléments de surveillance spécifiques.

Pour la suite de sa prise en charge, nous prévoyons un scanner pour un traitement dans les prochaines semaines.

Par ailleurs, en termes de surveillance, nous discuterons de :
IRM cérébrale et consultation à 3 mois, puis tous les 3 à 6 mois pendant 2 ans, puis tous les 6 à 12 mois (pseudo-progression possible dans la première année).
Bilan endocrinien annuel (croissance, puberté, axes thyréotrope et corticotrope), examen ophtalmologique (acuité et champ visuels) si tumeur des voies optiques, évaluation neuropsychologique.
Surveillance vasculaire : ARM en cas de symptôme neurologique ou de tumeur proche du polygone de Willis. Suivi à long terme dans une consultation de suivi des survivants (recommandations COG).
```

</details>

### HGG enfant — 54 Gy / 30 fr

Famille : Primitifs — Neuro · contexte : primitif · pathologie : HGG · pédiatrique · identifiant : `p04_hgg_enfant_54_30`

- ✅ aucun problème détecté

<details><summary>Aperçu du courrier généré</summary>

```text
Je vois ce jour le patient en consultation pour [indication du patient].

Ce jour, le patient se présente avec : [OMS, poids].

Je reprends avec lui ses antécédents et l'histoire de la maladie.

Pas de pacemaker / défibrillateur

Pas d'allergie connue

Je reprends ces éléments avec lui.
À l'aide du PPS remis en main propre ce jour, nous discutons d'une indication de [indication du patient] à une dose de 54 Gy en 30 fractions (1,8 Gy/fraction) en VMAT
avec comme objectif :
Gliome de haut grade de l'enfant, radiothérapie 54 Gy / 30 fr sur lit tumoral, selon le guideline SIOPE 2025.
, comme résultats attendus :
Pronostic réservé ; la radiothérapie prolonge le contrôle local et la survie sans être curative dans la majorité des cas.
et éléments de surveillance de la toxicité :
Précoce : asthénie, alopécie, céphalées/nausées transitoires. Tardive : troubles cognitifs et endocriniens, radionécrose rare.
Ceux-ci feront l'objet d'une analyse dosimétrique pour évaluer les éléments de surveillance spécifiques.

Pour la suite de sa prise en charge, nous prévoyons un scanner pour un traitement dans les prochaines semaines.

Par ailleurs, en termes de surveillance, nous discuterons de :
IRM + consultation à 1–3 mois (attention pseudo-progression), puis /2–3 mois.
```

</details>

### DIPG — 54 Gy / 30 fr

Famille : Primitifs — Neuro · contexte : primitif · pathologie : DIPG · pédiatrique · identifiant : `p05_dipg_54_30`

- ✅ aucun problème détecté

<details><summary>Aperçu du courrier généré</summary>

```text
Je vois ce jour le patient en consultation pour [indication du patient].

Ce jour, le patient se présente avec : [OMS, poids].

Je reprends avec lui ses antécédents et l'histoire de la maladie.

Pas de pacemaker / défibrillateur

Pas d'allergie connue

Je reprends ces éléments avec lui.
À l'aide du PPS remis en main propre ce jour, nous discutons d'une indication de [indication du patient] à une dose de 54 Gy en 30 fractions (1,8 Gy/fraction) en VMAT
avec comme objectif :
Gliome infiltrant du tronc cérébral (DIPG), radiothérapie 54 Gy / 30 fr — traitement de référence à visée de contrôle symptomatique, selon le protocole BIOMEDE 2.
, comme résultats attendus :
Amélioration symptomatique chez la majorité des enfants ; survie globale médiane ≈ 10–12 mois — pronostic très défavorable.
et éléments de surveillance de la toxicité :
Précoce : asthénie, alopécie, aggravation transitoire possible (œdème — corticoïdes). Tardive : peu documentée du fait du pronostic.
Ceux-ci feront l'objet d'une analyse dosimétrique pour évaluer les éléments de surveillance spécifiques.

Pour la suite de sa prise en charge, nous prévoyons un scanner pour un traitement dans les prochaines semaines.

Par ailleurs, en termes de surveillance, nous discuterons de :
IRM + consultation à 1 mois (attention pseudo-progression), puis rapproché selon clinique.
```

</details>

### Craniopharyngiome — 54 Gy / 30 fr

Famille : Primitifs — Neuro · contexte : primitif · pathologie : Craniopharyngiome · identifiant : `p06_craniopharyngiome_54_30`

- ✅ aucun problème détecté

<details><summary>Aperçu du courrier généré</summary>

```text
Je vois ce jour le patient en consultation pour [indication du patient].

Ce jour, le patient se présente avec : [OMS, poids].

Je reprends avec lui ses antécédents et l'histoire de la maladie.

Pas de pacemaker / défibrillateur

Pas d'allergie connue

Je reprends ces éléments avec lui.
À l'aide du PPS remis en main propre ce jour, nous discutons d'une indication de [indication du patient] à une dose de 54 Gy en 30 fractions (1,8 Gy/fraction) en protonthérapie
avec comme objectif :
Craniopharyngiome (adulte ou enfant), radiothérapie 54 Gy / 30 fr après chirurgie (résiduel ou récidive), selon les recommandations SFCE 2024 et, chez l'enfant, le guideline UK (Gan 2023). Protonthérapie privilégiée chez l'enfant pour l'épargne hypothalamo-hypophysaire, optique et des lobes temporaux (séquelles cognitives).
, comme résultats attendus :
Contrôle local excellent (≈ 90 % et plus à long terme).
et éléments de surveillance de la toxicité :
Précoce : asthénie, céphalées, pseudo-progression jusqu'à un an après le traitement. Tardive : troubles endocriniens (panhypopituitarisme), troubles visuels, atteinte hypothalamique (troubles pondéraux/comportementaux), troubles cognitifs, atteinte vasculaire.
Ceux-ci feront l'objet d'une analyse dosimétrique pour évaluer les éléments de surveillance spécifiques.

Pour la suite de sa prise en charge, nous prévoyons un scanner pour un traitement dans les prochaines semaines.

Par ailleurs, en termes de surveillance, nous discuterons de :
IRM + consultation à 3 mois, puis /6–12 mois ; suivi endocrinien et ophtalmologique au long cours.
```

</details>

### Médulloblastome risque standard — ICS 23,4 Gy / 13 fr (+ boost à ajouter)

Famille : Primitifs — Neuro · contexte : primitif · pathologie : Médulloblastome · pédiatrique · identifiant : `p07_medullo_ics_234`

- ℹ️ Tolérance : ligne 3 commence par une minuscule (« ophtalmologique : cataracte précoce ;… »)
- ℹ️ Tolérance : ligne 4 commence par une minuscule (« cognitive : troubles d’apprentissage, pl… »)
- ℹ️ Tolérance : ligne 5 commence par une minuscule (« déficits hormonaux (hormone de croissanc… »)
- ℹ️ Tolérance : ligne 6 commence par une minuscule (« troubles de croissance : taille adulte i… »)
- ℹ️ Tolérance : ligne 7 commence par une minuscule (« auditive, avec appareillage pouvant être… »)
- ℹ️ Tolérance : ligne 8 commence par une minuscule (« atteintes gonadique et cardiaque ;… »)
- ℹ️ Tolérance : ligne 9 commence par une minuscule (« vasculaire : risque d’accident vasculair… »)
- ℹ️ Tolérance : ligne 10 commence par une minuscule (« second cancer radio-induit, notamment mé… »)

<details><summary>Aperçu du courrier généré</summary>

```text
Je vois ce jour le patient en consultation pour [indication du patient].

Ce jour, le patient se présente avec : [OMS, poids].

Je reprends avec lui ses antécédents et l'histoire de la maladie.

Pas de pacemaker / défibrillateur

Pas d'allergie connue

Je reprends ces éléments avec lui.
À l'aide du PPS remis en main propre ce jour, nous discutons d'une indication de [indication du patient] à une dose de 23,4 Gy en 13 fractions (1,8 Gy/fraction) en VMAT
avec comme objectif :
Médulloblastome de l’enfant de plus de 3 ans à risque standard, en association à la chimiothérapie selon le protocole retenu en RCP de neuro-oncologie pédiatrique, conformément aux recommandations SIOP-Europe (Bailey et al., 2025).
Irradiation cranio-spinale (ICS) de 23,4 Gy en 13 fractions de 1,8 Gy, suivie d’un boost du lit tumoral jusqu’à 54 Gy (le boost limité au lit tumoral n’est pas inférieur au boost de toute la fosse postérieure : Michalski et al., 2021).
Volumes de l’ICS selon le consensus SIOPE (Ajithkumar et al., 2018).
Radiothérapie à débuter dans les 28 jours suivant la chirurgie, au plus tard à 40 jours (SFCE 2026) ; un délai de plus de 7 semaines aggrave le pronostic (Lannering et al., 2012).
, comme résultats attendus :
HIT-SIOP PNET 4 : survie sans événement à 5 ans de 77 % et survie globale à 5 ans de 87 % (Lannering et al., 2012).
COG A9961 (23,4 Gy) : survie sans événement à 5 ans de 81 % et survie globale à 5 ans de 86 % (Packer et al., 2006).
ACNS0331 : survie sans événement à 5 ans de 82,5 % avec boost du lit tumoral (Michalski et al., 2021).
et éléments de surveillance de la toxicité :
Précoce : asthénie, alopécie, nausées et vomissements, érythème cutané, œsophagite selon le niveau rachidien, toxicité hématologique (majorée par la chimiothérapie).
Tardive :
ophtalmologique : cataracte précoce ;
cognitive : troubles d’apprentissage, plus marqués chez les plus jeunes (Ris et al., 2013 ; Michalski et al., 2021) ;
déficits hormonaux (hormone de croissance, thyroïde) ;
troubles de croissance : taille adulte inférieure à la taille attendue ;
auditive, avec appareillage pouvant être nécessaire (cisplatine et dose aux cochlées) ;
atteintes gonadique et cardiaque ;
vasculaire : risque d’accident vasculaire augmenté par rapport à la population générale, nécessitant un contrôle des facteurs de risque (tabac, HTA) ;
second cancer radio-induit, notamment méningiomes.
Ceux-ci feront l'objet d'une analyse dosimétrique pour évaluer les éléments de surveillance spécifiques.

Pour la suite de sa prise en charge, nous prévoyons un scanner pour un traitement dans les prochaines semaines.

Par ailleurs, en termes de surveillance, nous discuterons de :
IRM cérébrale et médullaire et consultation à 3 mois, puis tous les 3 à 4 mois les 2 premières années, puis tous les 6 mois jusqu’à 5 ans, puis annuelle.
Audiogramme, bilan endocrinien et suivi de croissance annuels, évaluation neuropsychologique et soutien scolaire.
Suivi à long terme (recommandations COG).
```

</details>

### Médulloblastome haut risque — ICS 36 Gy / 20 fr (+ boost à ajouter)

Famille : Primitifs — Neuro · contexte : primitif · pathologie : Médulloblastome · pédiatrique · identifiant : `p08_medullo_ics_36`

- ℹ️ Tolérance : ligne 3 commence par une minuscule (« ophtalmologique : cataracte précoce ;… »)
- ℹ️ Tolérance : ligne 4 commence par une minuscule (« cognitive : troubles d’apprentissage, pl… »)
- ℹ️ Tolérance : ligne 5 commence par une minuscule (« déficits hormonaux (hormone de croissanc… »)
- ℹ️ Tolérance : ligne 6 commence par une minuscule (« troubles de croissance : taille adulte i… »)
- ℹ️ Tolérance : ligne 7 commence par une minuscule (« auditive, avec appareillage pouvant être… »)
- ℹ️ Tolérance : ligne 8 commence par une minuscule (« atteintes gonadique et cardiaque ;… »)
- ℹ️ Tolérance : ligne 9 commence par une minuscule (« vasculaire : risque d’accident vasculair… »)
- ℹ️ Tolérance : ligne 10 commence par une minuscule (« second cancer radio-induit, notamment mé… »)

<details><summary>Aperçu du courrier généré</summary>

```text
Je vois ce jour le patient en consultation pour [indication du patient].

Ce jour, le patient se présente avec : [OMS, poids].

Je reprends avec lui ses antécédents et l'histoire de la maladie.

Pas de pacemaker / défibrillateur

Pas d'allergie connue

Je reprends ces éléments avec lui.
À l'aide du PPS remis en main propre ce jour, nous discutons d'une indication de [indication du patient] à une dose de 36 Gy en 20 fractions (1,8 Gy/fraction) en VMAT
avec comme objectif :
Médulloblastome de l’enfant de plus de 3 ans à haut risque, en association à une chimiothérapie intensive selon le protocole retenu en RCP de neuro-oncologie pédiatrique, conformément aux recommandations SIOP-Europe (Bailey et al., 2025).
ICS de 36 Gy en 20 fractions de 1,8 Gy, suivie d’un boost du lit tumoral jusqu’à 54 Gy, et des sites résiduels et métastatiques selon la SFCE 2026 : résidu 59,4 Gy ; métastases rachidiennes au-dessus du cône médullaire 39,6 Gy ; métastases sus-tentorielles ou sous le cône 54 Gy.
, comme résultats attendus :
COG ACNS0332 (ICS 36 Gy) : survie sans événement à 5 ans de 63 % et survie globale à 5 ans de 73 %.
et éléments de surveillance de la toxicité :
Précoce : asthénie, alopécie, nausées et vomissements, érythème cutané, œsophagite selon le niveau rachidien, toxicité hématologique (majorée par la chimiothérapie).
Tardive :
ophtalmologique : cataracte précoce ;
cognitive : troubles d’apprentissage, plus marqués chez les plus jeunes (Ris et al., 2013 ; Michalski et al., 2021) ;
déficits hormonaux (hormone de croissance, thyroïde) ;
troubles de croissance : taille adulte inférieure à la taille attendue ;
auditive, avec appareillage pouvant être nécessaire (cisplatine et dose aux cochlées) ;
atteintes gonadique et cardiaque ;
vasculaire : risque d’accident vasculaire augmenté par rapport à la population générale, nécessitant un contrôle des facteurs de risque (tabac, HTA) ;
second cancer radio-induit, notamment méningiomes.
Ceux-ci feront l'objet d'une analyse dosimétrique pour évaluer les éléments de surveillance spécifiques.

Pour la suite de sa prise en charge, nous prévoyons un scanner pour un traitement dans les prochaines semaines.

Par ailleurs, en termes de surveillance, nous discuterons de :
IRM cérébrale et médullaire et consultation à 3 mois, puis tous les 3 à 4 mois les 2 premières années, puis tous les 6 mois jusqu’à 5 ans, puis annuelle.
Audiogramme, bilan endocrinien et suivi de croissance annuels, évaluation neuropsychologique et soutien scolaire.
Suivi à long terme (recommandations COG).
```

</details>

### NSCLC stade I — SBRT 30 Gy / 1 fr

Famille : Primitifs — Poumon · contexte : primitif · pathologie : NSCLC · identifiant : `p09_nsclc_i_30_1`

- ✅ aucun problème détecté

<details><summary>Aperçu du courrier généré</summary>

```text
Je vois ce jour le patient en consultation pour [indication du patient].

Ce jour, le patient se présente avec : [OMS, poids].

Je reprends avec lui ses antécédents et l'histoire de la maladie.

Pas de pacemaker / défibrillateur

Pas d'allergie connue

Je reprends ces éléments avec lui.
À l'aide du PPS remis en main propre ce jour, nous discutons d'une indication de [indication du patient] à une dose de 30 Gy en 1 fraction (30 Gy/fraction) en stéréotaxie (CyberKnife)
avec comme objectif :
NSCLC de stade précoce périphérique, inopérable ou refus chirurgical, radiothérapie stéréotaxique en dose unique 30 Gy, selon RTOG 0915 (Videtic 2019) et les recommandations ESTRO-ACROP 2017.
, comme résultats attendus :
Contrôle local ≈ 90 % à 1–3 ans sur lésion périphérique.
et éléments de surveillance de la toxicité :
Précoce : asthénie, toux, pneumopathie radique de faible grade. Tardive : fibrose localisée, fracture costale/douleur pariétale ; réserver aux lésions périphériques.
Ceux-ci feront l'objet d'une analyse dosimétrique pour évaluer les éléments de surveillance spécifiques.

Pour la suite de sa prise en charge, nous prévoyons un scanner pour un traitement dans les prochaines semaines.

Par ailleurs, en termes de surveillance, nous discuterons de :
TDM thoracique + consultation à 3 mois, puis /3–6 mois.
```

</details>

### NSCLC stade I — SBRT 54 Gy / 3 fr

Famille : Primitifs — Poumon · contexte : primitif · pathologie : NSCLC · identifiant : `p10_nsclc_i_54_3`

- ✅ aucun problème détecté

<details><summary>Aperçu du courrier généré</summary>

```text
Je vois ce jour le patient en consultation pour [indication du patient].

Ce jour, le patient se présente avec : [OMS, poids].

Je reprends avec lui ses antécédents et l'histoire de la maladie.

Pas de pacemaker / défibrillateur

Pas d'allergie connue

Je reprends ces éléments avec lui.
À l'aide du PPS remis en main propre ce jour, nous discutons d'une indication de [indication du patient] à une dose de 54 Gy en 3 fractions (18 Gy/fraction) en stéréotaxie (CyberKnife)
avec comme objectif :
NSCLC de stade précoce périphérique, schéma ablatif 54 Gy / 3 fr (BED élevée), standard pour lésion périphérique éloignée de la paroi et des OAR centraux, selon ESTRO-ACROP 2017.
, comme résultats attendus :
Contrôle local ≈ 90 % à 1–3 ans sur lésion périphérique.
et éléments de surveillance de la toxicité :
Précoce : asthénie, toux, pneumopathie radique de faible grade. Tardive : fibrose localisée, fracture costale/douleur pariétale ; réserver aux lésions périphériques.
Ceux-ci feront l'objet d'une analyse dosimétrique pour évaluer les éléments de surveillance spécifiques.

Pour la suite de sa prise en charge, nous prévoyons un scanner pour un traitement dans les prochaines semaines.

Par ailleurs, en termes de surveillance, nous discuterons de :
TDM thoracique + consultation à 3 mois, puis /3–6 mois.
```

</details>

### NSCLC stade I — SBRT 50 Gy / 5 fr

Famille : Primitifs — Poumon · contexte : primitif · pathologie : NSCLC · identifiant : `p11_nsclc_i_50_5`

- ✅ aucun problème détecté

<details><summary>Aperçu du courrier généré</summary>

```text
Je vois ce jour le patient en consultation pour [indication du patient].

Ce jour, le patient se présente avec : [OMS, poids].

Je reprends avec lui ses antécédents et l'histoire de la maladie.

Pas de pacemaker / défibrillateur

Pas d'allergie connue

Je reprends ces éléments avec lui.
À l'aide du PPS remis en main propre ce jour, nous discutons d'une indication de [indication du patient] à une dose de 50 Gy en 5 fractions (10 Gy/fraction) en stéréotaxie (CyberKnife)
avec comme objectif :
NSCLC de stade précoce, schéma 50 Gy / 5 fr adapté aux lésions proches de la paroi ou modérément centrales, selon ESTRO-ACROP 2017.
, comme résultats attendus :
Contrôle local ≈ 90 % à 1–3 ans sur lésion périphérique.
et éléments de surveillance de la toxicité :
Précoce : asthénie, toux, pneumopathie radique de faible grade. Tardive : fibrose localisée, fracture costale/douleur pariétale ; réserver aux lésions périphériques.
Ceux-ci feront l'objet d'une analyse dosimétrique pour évaluer les éléments de surveillance spécifiques.

Pour la suite de sa prise en charge, nous prévoyons un scanner pour un traitement dans les prochaines semaines.

Par ailleurs, en termes de surveillance, nous discuterons de :
TDM thoracique + consultation à 3 mois, puis /3–6 mois.
```

</details>

### NSCLC central — SBRT 5 fr

Famille : Primitifs — Poumon · contexte : primitif · pathologie : NSCLC · identifiant : `p12_nsclc_central_50_5`

- ✅ aucun problème détecté

<details><summary>Aperçu du courrier généré</summary>

```text
Je vois ce jour le patient en consultation pour [indication du patient].

Ce jour, le patient se présente avec : [OMS, poids].

Je reprends avec lui ses antécédents et l'histoire de la maladie.

Pas de pacemaker / défibrillateur

Pas d'allergie connue

Je reprends ces éléments avec lui.
À l'aide du PPS remis en main propre ce jour, nous discutons d'une indication de [indication du patient] à une dose de 50 Gy en 5 fractions (10 Gy/fraction) en stéréotaxie (CyberKnife)
avec comme objectif :
NSCLC de stade précoce central, schéma stéréotaxique en 5 fractions (fractionnement de sécurité pour bronche/œsophage/gros vaisseaux), selon ESTRO-ACROP 2017.
, comme résultats attendus :
Contrôle local élevé.
et éléments de surveillance de la toxicité :
Vigilance toxicité centrale (hémoptysie, sténose bronchique, œsophagite) — contraintes des structures centrales déterminantes.
Ceux-ci feront l'objet d'une analyse dosimétrique pour évaluer les éléments de surveillance spécifiques.

Pour la suite de sa prise en charge, nous prévoyons un scanner pour un traitement dans les prochaines semaines.

Par ailleurs, en termes de surveillance, nous discuterons de :
TDM + consultation à 3 mois, puis /3–6 mois.
```

</details>

### NSCLC ultra-central — 15 fr (VMAT)

Famille : Primitifs — Poumon · contexte : primitif · pathologie : NSCLC · identifiant : `p13_nsclc_ultracentral_60_15`

- ✅ aucun problème détecté

<details><summary>Aperçu du courrier généré</summary>

```text
Je vois ce jour le patient en consultation pour [indication du patient].

Ce jour, le patient se présente avec : [OMS, poids].

Je reprends avec lui ses antécédents et l'histoire de la maladie.

Pas de pacemaker / défibrillateur

Pas d'allergie connue

Je reprends ces éléments avec lui.
À l'aide du PPS remis en main propre ce jour, nous discutons d'une indication de [indication du patient] à une dose de 60 Gy en 15 fractions (4 Gy/fraction) en VMAT
avec comme objectif :
NSCLC ultra-central (au contact de l'arbre bronchique proximal/œsophage), schéma hypofractionné modéré en 15 fractions privilégié à la stéréotaxie hypofractionnée pour limiter la toxicité sévère, selon l'essai LUSTRE (JAMA Oncol 2024).
, comme résultats attendus :
Contrôle local > 80 % à 3 ans avec profil de toxicité amélioré en ultra-central vs SBRT (LUSTRE).
et éléments de surveillance de la toxicité :
Précoce : œsophagite, toux, pneumopathie radique ; toux grade 1-2 : 20 % ; dyspnée grade 1-2 : 20 % ; fatigue grade 1-2 : 11 % ; pas de toxicité de grade 3. Tardive : sténose bronchique, hémoptysie (moindre qu'en SBRT ultra-central).
Ceux-ci feront l'objet d'une analyse dosimétrique pour évaluer les éléments de surveillance spécifiques.

Pour la suite de sa prise en charge, nous prévoyons un scanner pour un traitement dans les prochaines semaines.

Par ailleurs, en termes de surveillance, nous discuterons de :
TDM + consultation à 3 mois, puis /3–6 mois.
```

</details>

### NSCLC LA — RCC + durvalumab (PACIFIC) 60 Gy / 30 fr

Famille : Primitifs — Poumon · contexte : primitif · pathologie : NSCLC · identifiant : `p14_nsclc_la_pacific_60_30`

- ✅ aucun problème détecté

<details><summary>Aperçu du courrier généré</summary>

```text
Je vois ce jour le patient en consultation pour [indication du patient].

Ce jour, le patient se présente avec : [OMS, poids].

Je reprends avec lui ses antécédents et l'histoire de la maladie.

Pas de pacemaker / défibrillateur

Pas d'allergie connue

Je reprends ces éléments avec lui.
À l'aide du PPS remis en main propre ce jour, nous discutons d'une indication de [indication du patient] à une dose de 60 Gy en 30 fractions (2 Gy/fraction) en VMAT
avec comme objectif :
NSCLC localement avancé non résécable (stade III), radiochimiothérapie concomitante 60 Gy / 30 fr suivie de consolidation par durvalumab (immunothérapie), selon l'essai PACIFIC — standard actuel.
, comme résultats attendus :
Gain en survie sans progression et en survie globale apporté par le durvalumab en consolidation (PACIFIC) ; 42 % de survie à 5 ans.
et éléments de surveillance de la toxicité :
Précoce : œsophagite (souvent grade 2–3), pneumopathie radique, asthénie, hématotoxicité (chimio). Tardive/immuno : pneumopathie (radique + immuno-induite) 30 % de grade 1-2 (radiologique), 15 % de grade > 2 (clinique), toxicités immunes (thyroïde, etc.).
Ceux-ci feront l'objet d'une analyse dosimétrique pour évaluer les éléments de surveillance spécifiques.

Pour la suite de sa prise en charge, nous prévoyons un scanner pour un traitement dans les prochaines semaines.

Par ailleurs, en termes de surveillance, nous discuterons de :
TDM + consultation à 1–3 mois, puis /3 mois ; surveillance de la tolérance au durvalumab.
```

</details>

### NSCLC LA — RCC concomitante 60 Gy / 30 fr

Famille : Primitifs — Poumon · contexte : primitif · pathologie : NSCLC · identifiant : `p15_nsclc_la_rcc_60_30`

- ✅ aucun problème détecté

<details><summary>Aperçu du courrier généré</summary>

```text
Je vois ce jour le patient en consultation pour [indication du patient].

Ce jour, le patient se présente avec : [OMS, poids].

Je reprends avec lui ses antécédents et l'histoire de la maladie.

Pas de pacemaker / défibrillateur

Pas d'allergie connue

Je reprends ces éléments avec lui.
À l'aide du PPS remis en main propre ce jour, nous discutons d'une indication de [indication du patient] à une dose de 60 Gy en 30 fractions (2 Gy/fraction) en VMAT
avec comme objectif :
NSCLC localement avancé, radiochimiothérapie concomitante 60 Gy / 30 fr (sans immunothérapie de consolidation, si contre-indication/non-indication), la dose de 60 Gy restant le standard (pas de bénéfice de l'escalade à 74 Gy), selon RTOG 0617.
, comme résultats attendus 60 Gy = standard ; l'escalade de dose à 74 Gy n'améliore pas la survie (et l'aggrave) — RTOG 0617.
et éléments de surveillance de la toxicité :
Précoce : œsophagite (18 % grade 2-3), pneumopathie radique (< 10 %), asthénie, hématotoxicité. Tardive : fibrose, toxicité cardiaque.
Ceux-ci feront l'objet d'une analyse dosimétrique pour évaluer les éléments de surveillance spécifiques.

Pour la suite de sa prise en charge, nous prévoyons un scanner pour un traitement dans les prochaines semaines.

Par ailleurs, en termes de surveillance, nous discuterons de :
TDM + consultation à 1–3 mois, puis /3 mois.
```

</details>

### NSCLC LA — RCC séquentielle + durvalumab (PACIFIC-6) 60 Gy / 30 fr

Famille : Primitifs — Poumon · contexte : primitif · pathologie : NSCLC · identifiant : `p16_nsclc_la_pacific6_60_30`

- ✅ aucun problème détecté

<details><summary>Aperçu du courrier généré</summary>

```text
Je vois ce jour le patient en consultation pour [indication du patient].

Ce jour, le patient se présente avec : [OMS, poids].

Je reprends avec lui ses antécédents et l'histoire de la maladie.

Pas de pacemaker / défibrillateur

Pas d'allergie connue

Je reprends ces éléments avec lui.
À l'aide du PPS remis en main propre ce jour, nous discutons d'une indication de [indication du patient] à une dose de 60 Gy en 30 fractions (2 Gy/fraction) en VMAT
avec comme objectif :
NSCLC localement avancé non éligible à la concomitance, radiochimiothérapie séquentielle puis consolidation par durvalumab, selon l'essai PACIFIC-6.
, comme résultats attendus :
Consolidation par durvalumab faisable et active après RCC séquentielle (profil bénéfice/tolérance favorable — PACIFIC-6) ; 56 % de survie globale à 3 ans.
et éléments de surveillance de la toxicité :
Proche de la RCC concomitante ; pneumopathie (radique + immuno) 37 % tout grade et 5 % clinique ; toxicités immunes.
Ceux-ci feront l'objet d'une analyse dosimétrique pour évaluer les éléments de surveillance spécifiques.

Pour la suite de sa prise en charge, nous prévoyons un scanner pour un traitement dans les prochaines semaines.

Par ailleurs, en termes de surveillance, nous discuterons de :
TDM + consultation à 1–3 mois, puis /3 mois ; surveillance durvalumab.
```

</details>

### NSCLC LA — RT exclusive 60 Gy / 15 fr

Famille : Primitifs — Poumon · contexte : primitif · pathologie : NSCLC · identifiant : `p17_nsclc_la_excl_60_15`

- ✅ aucun problème détecté

<details><summary>Aperçu du courrier généré</summary>

```text
Je vois ce jour le patient en consultation pour [indication du patient].

Ce jour, le patient se présente avec : [OMS, poids].

Je reprends avec lui ses antécédents et l'histoire de la maladie.

Pas de pacemaker / défibrillateur

Pas d'allergie connue

Je reprends ces éléments avec lui.
À l'aide du PPS remis en main propre ce jour, nous discutons d'une indication de [indication du patient] à une dose de 60 Gy en 15 fractions (4 Gy/fraction) en VMAT
avec comme objectif :
NSCLC localement avancé chez un patient non candidat à une chimiothérapie, radiothérapie exclusive hypofractionnée 60 Gy / 15 fr, schéma raccourci à visée de contrôle local, selon Iyengar 2021.
, comme résultats attendus :
Contrôle local et survie acceptables en l'absence d'option de RCC ; schéma pragmatique.
et éléments de surveillance de la toxicité :
Précoce : œsophagite, pneumopathie radique, asthénie. Tardive : fibrose ; vigilance dose-volume accrue du fait de la dose/fraction élevée.
Ceux-ci feront l'objet d'une analyse dosimétrique pour évaluer les éléments de surveillance spécifiques.

Pour la suite de sa prise en charge, nous prévoyons un scanner pour un traitement dans les prochaines semaines.

Par ailleurs, en termes de surveillance, nous discuterons de :
TDM + consultation à 1–3 mois, puis /3 mois.
```

</details>

### NSCLC LA — RT exclusive 60 Gy / 30 fr

Famille : Primitifs — Poumon · contexte : primitif · pathologie : NSCLC · identifiant : `p18_nsclc_la_excl_60_30`

- ✅ aucun problème détecté

<details><summary>Aperçu du courrier généré</summary>

```text
Je vois ce jour le patient en consultation pour [indication du patient].

Ce jour, le patient se présente avec : [OMS, poids].

Je reprends avec lui ses antécédents et l'histoire de la maladie.

Pas de pacemaker / défibrillateur

Pas d'allergie connue

Je reprends ces éléments avec lui.
À l'aide du PPS remis en main propre ce jour, nous discutons d'une indication de [indication du patient] à une dose de 60 Gy en 30 fractions (2 Gy/fraction) en VMAT
avec comme objectif :
NSCLC localement avancé, radiothérapie exclusive normofractionnée 60 Gy / 30 fr quand la chimiothérapie n'est pas réalisable mais qu'un fractionnement standard est préféré, selon Iyengar 2021 et RTOG 0617 (60 Gy = dose de référence).
, comme résultats attendus :
Contrôle local et survie acceptables en l'absence d'option de RCC ; profil de tolérance de fractionnement standard.
et éléments de surveillance de la toxicité :
Précoce : œsophagite, pneumopathie radique, asthénie. Tardive : fibrose, toxicité cardiaque.
Ceux-ci feront l'objet d'une analyse dosimétrique pour évaluer les éléments de surveillance spécifiques.

Pour la suite de sa prise en charge, nous prévoyons un scanner pour un traitement dans les prochaines semaines.

Par ailleurs, en termes de surveillance, nous discuterons de :
TDM + consultation à 1–3 mois, puis /3 mois.
```

</details>

### NSCLC LA — adjuvant (PORT) 54 Gy / 30 fr

Famille : Primitifs — Poumon · contexte : primitif · pathologie : NSCLC · identifiant : `p19_nsclc_la_port_54_30`

- ✅ aucun problème détecté

<details><summary>Aperçu du courrier généré</summary>

```text
Je vois ce jour le patient en consultation pour [indication du patient].

Ce jour, le patient se présente avec : [OMS, poids].

Je reprends avec lui ses antécédents et l'histoire de la maladie.

Pas de pacemaker / défibrillateur

Pas d'allergie connue

Je reprends ces éléments avec lui.
À l'aide du PPS remis en main propre ce jour, nous discutons d'une indication de [indication du patient] à une dose de 54 Gy en 30 fractions (1,8 Gy/fraction) en VMAT
avec comme objectif :
Radiothérapie post-opératoire (PORT) 54 Gy / 30 fr pour NSCLC réséqué pN2, indication à poser au cas par cas : l'essai Lung ART n'a pas montré de bénéfice en survie sans maladie et impose une sélection prudente (rapport bénéfice/toxicité, notamment cardiaque).
, comme résultats attendus :
Pas de bénéfice démontré en survie sans maladie en pN2 tout-venant (Lung ART) → indication restreinte / discutée en RCP.
et éléments de surveillance de la toxicité :
Précoce : œsophagite, pneumopathie radique, asthénie. Tardive : toxicité cardiaque et pulmonaire.
Ceux-ci feront l'objet d'une analyse dosimétrique pour évaluer les éléments de surveillance spécifiques.

Pour la suite de sa prise en charge, nous prévoyons un scanner pour un traitement dans les prochaines semaines.

Par ailleurs, en termes de surveillance, nous discuterons de :
TDM + consultation à 3 mois, puis /3–6 mois.
```

</details>

### SCLC LA — RCC bifractionnée 45 Gy / 30 fr (BID) + durvalumab (ADRIATIC)

Famille : Primitifs — Poumon · contexte : primitif · pathologie : SCLC · identifiant : `p20_sclc_la_bifrac_45_30`

- ✅ aucun problème détecté

<details><summary>Aperçu du courrier généré</summary>

```text
Je vois ce jour le patient en consultation pour [indication du patient].

Ce jour, le patient se présente avec : [OMS, poids].

Je reprends avec lui ses antécédents et l'histoire de la maladie.

Pas de pacemaker / défibrillateur

Pas d'allergie connue

Je reprends ces éléments avec lui.
À l'aide du PPS remis en main propre ce jour, nous discutons d'une indication de [indication du patient] à une dose de 45 Gy en 30 fractions (1,5 Gy/fraction) en VMAT
avec comme objectif :
CBPC localisé (limited-stage), radiochimiothérapie concomitante bifractionnée 45 Gy / 30 fr (1,5 Gy × 2/j sur ~15 jours — schéma de Turrisi) suivie d'une consolidation par durvalumab, selon l'essai ADRIATIC ; contourage ESTRO-ACROP (Le Péchoux). NB : bifractionné (2 séances/j) — vérifier nb séances / EQD2 ; jeu de contraintes OAR dédié « SCLC bifrac » à charger.
, comme résultats attendus :
Gain de survie globale et sans progression, médiane de survie 56 mois, apporté par le durvalumab en consolidation (ADRIATIC).
et éléments de surveillance de la toxicité :
Précoce : œsophagite (souvent marquée en bifractionné), pneumopathie radique (3 % de grade 3-4 et 38 % tout grade), hématotoxicité, asthénie. Tardive/immuno : pneumopathie, toxicités immunes.
Ceux-ci feront l'objet d'une analyse dosimétrique pour évaluer les éléments de surveillance spécifiques.

Pour la suite de sa prise en charge, nous prévoyons un scanner pour un traitement dans les prochaines semaines.

Par ailleurs, en termes de surveillance, nous discuterons de :
TDM + consultation à 1–3 mois, puis /3 mois ; discuter ICP (irradiation cérébrale prophylactique) ; surveillance durvalumab.
```

</details>

### SCLC LA — RCC concomitante 60 Gy / 30 fr + durvalumab (ADRIATIC)

Famille : Primitifs — Poumon · contexte : primitif · pathologie : SCLC · identifiant : `p21_sclc_la_rcc_60_30`

- ✅ aucun problème détecté

<details><summary>Aperçu du courrier généré</summary>

```text
Je vois ce jour le patient en consultation pour [indication du patient].

Ce jour, le patient se présente avec : [OMS, poids].

Je reprends avec lui ses antécédents et l'histoire de la maladie.

Pas de pacemaker / défibrillateur

Pas d'allergie connue

Je reprends ces éléments avec lui.
À l'aide du PPS remis en main propre ce jour, nous discutons d'une indication de [indication du patient] à une dose de 60 Gy en 30 fractions (2 Gy/fraction) en VMAT
avec comme objectif :
CBPC localisé, radiochimiothérapie concomitante normofractionnée 60 Gy / 30 fr (alternative au bifractionné) suivie de consolidation par durvalumab, selon ADRIATIC ; contourage ESTRO-ACROP (Le Péchoux).
, comme résultats attendus :
Gain de survie globale et sans progression apporté par le durvalumab en consolidation (ADRIATIC).
et éléments de surveillance de la toxicité :
Précoce : œsophagite (en principe moindre qu'en bifractionné), pneumopathie radique, hématotoxicité, asthénie. Tardive/immuno : pneumopathie, toxicités immunes.
Ceux-ci feront l'objet d'une analyse dosimétrique pour évaluer les éléments de surveillance spécifiques.

Pour la suite de sa prise en charge, nous prévoyons un scanner pour un traitement dans les prochaines semaines.

Par ailleurs, en termes de surveillance, nous discuterons de :
TDM + consultation à 1–3 mois, puis /3 mois ; discuter ICP ; surveillance durvalumab.
```

</details>

### Méningiome G1

Famille : Primitifs — Neuro · contexte : primitif · pathologie : Méningiome · identifiant : `meningiome_g1`

- ✅ aucun problème détecté

<details><summary>Aperçu du courrier généré</summary>

```text
Je vois ce jour le patient en consultation pour [indication du patient].

Ce jour, le patient se présente avec : [OMS, poids].

Je reprends avec lui ses antécédents et l'histoire de la maladie.

Pas de pacemaker / défibrillateur

Pas d'allergie connue

Je reprends ces éléments avec lui.
À l'aide du PPS remis en main propre ce jour, nous discutons d'une indication de [indication du patient] à une dose de 54 Gy en 30 fractions (1,8 Gy/fraction) en VMAT
avec comme objectif :
Le méningiome G1 est bénin ; la stratégie est hiérarchisée (EANO 2021, NCCN).
Petite lésion asymptomatique (< 3 cm) → surveillance.
Après exérèse, la RT n'est pas systématique :
- le bras bas risque de RTOG 0539 (G1 réséqué, GTR ou STR) est observé sans RT.
- La RT (adjuvante ou exclusive) est retenue pour : lésion inopérable/symptomatique/évolutive (RT exclusive), résidu significatif ou lésion en site à risque, et récidive.
, comme résultats attendus :
Radiochirurgie (SRS) — schéma de réf. : 12-16 Gy en fraction unique (petite lésion, à distance des voies optiques).
Contrôle local 5 ans 86-100 %, 10 ans > 90 % ; série dédiée G1 : CL 5/10 ans 97 %/95 % (dose médiane 15 Gy).
RT fractionnée / SRT — schéma de réf. : 50,4-54 Gy en 28-30 fractions de 1,8 Gy (ESTRO-ACROP : 45-60 Gy / 25-33 fr). Contrôle local 5 ans 90-95 %. Préférée pour lésions volumineuses ou proches des voies optiques/tronc.
Option hypofractionnée SRT (ex. 25 Gy/5 fr) selon plateau.
Récidive G1 → RT 54 Gy/30 fr (bras intermédiaire RTOG 0539) : SSP 3 ans 96 %, échec local 2 %.
et éléments de surveillance de la toxicité :
SRS : œdème péritumoral radio-induit (≈ 20-25 %, le plus souvent transitoire/pauci-symptomatique, plus fréquent ≥ 14 Gy) ; radionécrose rare ; neuropathie crânienne selon site (voies optiques, sinus caverneux).

RT fractionnée (RTOG 0539, IMRT/3D 54 Gy) : effets grade 1-2, aucun grade 3 lié au protocole ; rares effets tardifs (ex. baisse auditive subjective).
Points de vigilance selon localisation : neuropathie optique (favorise le fractionnement en périoptique), hypopituitarisme (sellaire/parasellaire), audition.

Risques tardifs : compte tenu de la longue espérance de vie en pathologie bénigne, minimiser la dose intégrale (conformation, stéréotaxie) — risque faible mais non nul de neoplasie radio-induite et d'effets neurocognitifs.
Ceux-ci feront l'objet d'une analyse dosimétrique pour évaluer les éléments de surveillance spécifiques.

Pour la suite de sa prise en charge, nous prévoyons un scanner pour un traitement dans les prochaines semaines.

Par ailleurs, en termes de surveillance, nous discuterons de :
IRM : EANO — tous les 12 mois, puis après 5 ans tous les 2 ans ;
NCCN — à 3, 6, 12 mois, puis tous les 6-12 mois pendant 5 ans, puis tous les 1-3 ans.
Évaluation de réponse : critères RANO méningiome.
Surveillance RT-spécifique : œdème/radionécrose (IRM ± perfusion), bilan endocrinien si champ sellaire, ophtalmologique (acuité/champ visuel) si périoptique.
```

</details>

### Méningiome G2

Famille : Primitifs — Neuro · contexte : primitif · pathologie : Méningiome · identifiant : `meningiome_g2`

- ℹ️ Tolérance : ligne 2 commence par une minuscule (« toxicité tardive grade 3-4 ≈ 9-14 % (cri… »)
- ℹ️ Suivi : ligne 4 commence par une minuscule (« radionécrose/œdème, bilan visuel si péri… »)

<details><summary>Aperçu du courrier généré</summary>

```text
Je vois ce jour le patient en consultation pour [indication du patient].

Ce jour, le patient se présente avec : [OMS, poids].

Je reprends avec lui ses antécédents et l'histoire de la maladie.

Pas de pacemaker / défibrillateur

Pas d'allergie connue

Je reprends ces éléments avec lui.
À l'aide du PPS remis en main propre ce jour, nous discutons d'une indication de [indication du patient] à une dose de 60 Gy en 30 fractions (2 Gy/fraction) en VMAT
avec comme objectif :
Le G2 récidive dans ≈ 30-58 % à 5 ans après chirurgie seule (protocole ROAM).
Consensus EANO/NCCN : RT adjuvante recommandée après résection subtotale (STR) et pour toute récidive.
Après résection complète (GTR, Simpson I-III), la RT adjuvante reste débattue : EANO présente surveillance et RT comme deux options sans trancher pour le cas individuel.
, comme résultats attendus :
GTR + RT 54 Gy/30 fr (RTOG 0539, bras intermédiaire, IMRT/3D) : SSP 3 ans 96 %, échec local 2 %.
Résection complète + RT 60 Gy/30 fr (EORTC 22042) : SSP 3 ans 88,7 % (vs 70 % attendu → supériorité au contrôle historique) ; récidive 14,3 % à 3 ans.
Long terme (RTOG 0539, cohorte intermédiaire mixte G1réc/G2) : SSP 10 ans 72,2 %, SG 84,7 %.
Schéma RT de référence :
GTR → 54-60 Gy ;
STR → 60 Gy ; 30 fractions de 1,8-2 Gy.
Technique IMRT/VMAT (± SIB 60/54 Gy), 3D-CRT acceptable ; protons en option (base du crâne, sujet jeune) sans gain de contrôle démontré.
Signal vs preuve : bénéfice sur le contrôle local solide ; bénéfice de survie non démontré et gain après GTR non tranché (attente phases III).
et éléments de surveillance de la toxicité :
RT 60 Gy (EORTC 22042) :
toxicité tardive grade 3-4 ≈ 9-14 % (crise comitiale, névrite/rétinopathie optique, ischémie cérébrale)
RT 54 Gy (RTOG 0539) : effets grade 1-2, toxicité sévère minime
Points de vigilance : voies optiques, tronc, cognition (volume cérébral irradié).
Ceux-ci feront l'objet d'une analyse dosimétrique pour évaluer les éléments de surveillance spécifiques.

Pour la suite de sa prise en charge, nous prévoyons un scanner pour un traitement dans les prochaines semaines.

Par ailleurs, en termes de surveillance, nous discuterons de :
IRM : EANO — tous les 6 mois, après 5 ans tous les 12 mois / NCCN — à 3/6/12 mois puis tous les 6-12 mois (5 ans) puis 1-3 ans.
Réponse : critères RANO méningiome.
Surveillance RT-spécifique :
radionécrose/œdème, bilan visuel si périoptique, endocrinien si sellaire, neurocognitif si large volume.
```

</details>

### Méningiome G3

Famille : Primitifs — Neuro · contexte : primitif · pathologie : Méningiome · identifiant : `meningiome_g3`

- ✅ aucun problème détecté

<details><summary>Aperçu du courrier généré</summary>

```text
Je vois ce jour le patient en consultation pour [indication du patient].

Ce jour, le patient se présente avec : [OMS, poids].

Je reprends avec lui ses antécédents et l'histoire de la maladie.

Pas de pacemaker / défibrillateur

Pas d'allergie connue

Je reprends ces éléments avec lui.
À l'aide du PPS remis en main propre ce jour, nous discutons d'une indication de [indication du patient] à une dose de 60 Gy en 30 fractions (2 Gy/fraction) en VMAT
avec comme objectif :
Le G3 est malin, à fort risque de récidive locale et de décès.
Consensus EANO/NCCN : RT adjuvante recommandée pour tout G3, quelle que soit l'étendue de résection (GTR ou STR). C'est l'indication de RT la moins controversée des trois grades.
⚠️ Preuve = phase II (RTOG 0539 haut risque, EORTC 22042) et rétrospectives.
, comme résultats attendus :
RTOG 0539 haut risque (majorité G3 ± G2 STR/récidivant, RT 60 Gy/30 fr) : long terme SSP 10 ans 42,5 %, SG 51,1 % — traduit le pronostic sévère malgré la RT.
EORTC 22042 haut risque : IMRT SIB 60 Gy (haute dose) / 54 Gy (basse dose) en 30 fr ; strate G3 de moins bon pronostic que G2.
Schéma RT de référence : 59,4-60 Gy en 30-33 fractions de 1,8-2 Gy, marges CTV plus larges qu'en bas grade (risque infiltrant).
IMRT/VMAT ± SIB ; protons en option. RT précoce postopératoire.
Signal vs preuve : RT = standard de fait, mais contrôle et survie restent limités ; pas de bénéfice de survie établi par essai randomisé.
et éléments de surveillance de la toxicité :
RT haute dose (60 Gy) : toxicité tardive grade 3-4 ≈ 9-14 % (EORTC 22042 : névrite/rétinopathie optique, comitialité, ischémie), majorée par volumes larges et OAR proches.
Ceux-ci feront l'objet d'une analyse dosimétrique pour évaluer les éléments de surveillance spécifiques.

Pour la suite de sa prise en charge, nous prévoyons un scanner pour un traitement dans les prochaines semaines.

Par ailleurs, en termes de surveillance, nous discuterons de :
IRM rapprochée : EANO — rythme selon l'évolution clinique (soutenu) ; NCCN — tous les 2-4 mois les 3 premières années, puis tous les 3-6 mois.
Surveillance RT-spécifique : radionécrose vs récidive (IRM multimodale, ± TEP-DOTATOC), toxicité visuelle/endocrinienne/cognitive selon site.
```

</details>

### Gliome de haut grade médullaire — 50,4 Gy / 28 fr

Famille : Primitifs — Neuro · contexte : primitif · pathologie : HGG · identifiant : `p22_hgg_medullaire_504_28`

- ℹ️ Tolérance : ligne 3 commence par une minuscule (« myélopathie radique, rare à cette dose (… »)
- ℹ️ Tolérance : ligne 4 commence par une minuscule (« chez l’enfant : troubles de croissance r… »)
- ℹ️ Tolérance : ligne 5 commence par une minuscule (« second cancer radio-induit.… »)

<details><summary>Aperçu du courrier généré</summary>

```text
Je vois ce jour le patient en consultation pour [indication du patient].

Ce jour, le patient se présente avec : [OMS, poids].

Je reprends avec lui ses antécédents et l'histoire de la maladie.

Pas de pacemaker / défibrillateur

Pas d'allergie connue

Je reprends ces éléments avec lui.
À l'aide du PPS remis en main propre ce jour, nous discutons d'une indication de [indication du patient] à une dose de 50,4 Gy en 28 fractions (1,8 Gy/fraction) en VMAT
avec comme objectif :
Gliome de haut grade intramédullaire (astrocytome de grade 3 ou 4, gliome diffus de la ligne médiane H3 K27-altéré), après chirurgie d’exérèse maximale sans aggravation neurologique ou biopsie, sur décision de la RCP de neuro-oncologie.
Radiothérapie locale de 50,4 Gy en 28 fractions de 1,8 Gy, sur le volume tumoral avec une marge cranio-caudale pouvant aller jusqu’à 2 cm (Szychot et al., 2025). Pas de recommandation fondée sur un essai pour ces tumeurs rares.
Irradiation cranio-spinale (36 Gy, puis complément sur les métastases) réservée aux formes disséminées au diagnostic.
Chimiothérapie concomitante (témozolomide) à discuter en RCP, par extrapolation des gliomes cérébraux, sans bénéfice démontré dans cette localisation (Akinduro et al., 2021).
, comme résultats attendus :
Pronostic réservé, la radiothérapie visant le contrôle local et la stabilisation neurologique.
Enfant : survie globale médiane de 2,5 ans (HIT-GBM, Wolff et al., 2012), survie globale à 5 ans de 17 % (Nunna et al., 2021).
Adulte : survie globale médiane de 24 mois pour les glioblastomes médullaires (Haque et al., 2021).
Dissémination le long du névraxe fréquente, environ 45 % des grades 3 et 4 (Choi et al., 2019).
et éléments de surveillance de la toxicité :
Précoce : asthénie, érythème cutané, œsophagite ou nausées selon le niveau irradié, toxicité hématologique si chimiothérapie, aggravation neurologique transitoire possible (œdème, corticoïdes).
Tardive :
myélopathie radique, rare à cette dose (risque inférieur à 1 % à 54 Gy : Kirkpatrick et al., 2010) ;
chez l’enfant : troubles de croissance rachidienne, cyphose ou scoliose, atteinte thyroïdienne en cas d’irradiation cervicale ;
second cancer radio-induit.
Ceux-ci feront l'objet d'une analyse dosimétrique pour évaluer les éléments de surveillance spécifiques.

Pour la suite de sa prise en charge, nous prévoyons un scanner pour un traitement dans les prochaines semaines.

Par ailleurs, en termes de surveillance, nous discuterons de :
IRM de l’ensemble du névraxe (encéphale et moelle) et consultation 1 mois après la radiothérapie, puis tous les 2 à 3 mois.
Évaluation neurologique et fonctionnelle (motricité, sphincters), rééducation.
Chez l’enfant : suivi de croissance et orthopédique, bilan thyroïdien si irradiation cervicale.
```

</details>

### Cancer bronchique oligopersistant — SBRT pulmonaire (1 à 5 fractions)

Famille : Métastases — Pulmonaire · contexte : meta · pathologie : NSCLC · localisation : Pulmonaire · identifiant : `m17_pulm_nsclc_oligopersistant`

- ✅ aucun problème détecté

<details><summary>Aperçu du courrier généré</summary>

```text
Je vois ce jour le patient en consultation pour [indication du patient].

Ce jour, le patient se présente avec : [OMS, poids].

Je reprends avec lui ses antécédents et l'histoire de la maladie.

Pas de pacemaker / défibrillateur

Pas d'allergie connue

Je reprends ces éléments avec lui.
À l'aide du PPS remis en main propre ce jour, nous discutons d'une indication de [indication du patient] à une dose de 30 Gy en 1 fraction (30 Gy/fraction) en stéréotaxie (CyberKnife)
avec comme objectif :
Carcinome bronchique non à petites cellules métastatique, maladie oligopersistante (au plus 3 à 5 sites restant actifs sous traitement systémique, le reste de la maladie étant contrôlé : Guckenberger et al., 2020), sur décision de la RCP de cancérologie thoracique.
Radiothérapie stéréotaxique de consolidation des sites persistants, avec poursuite du traitement systémique.
Dose unique de 30 Gy pour une lésion périphérique (Singh et al., 2019 ; SAFRON II, Siva et al., 2021), ou 5 fractions (30 à 50 Gy) pour une lésion centrale ou proche d'un organe à risque.
Bénéfice démontré avec la chimiothérapie seule (Gomez et al., 2019 ; Iyengar et al., 2018) et dans les cancers mutés EGFR (SINDAS, Wang et al., 2023) ; non confirmé sous chimio-immunothérapie (NRG-LU002, Iyengar et al., 2026) : indication discutée au cas par cas.
, comme résultats attendus :
Contrôle local de la lésion irradiée d'environ 90 % à 1 an.
Après traitement local de consolidation : survie sans progression médiane de 14,2 mois contre 4,4 mois, survie globale médiane de 41,2 mois contre 17,0 mois (Gomez et al., 2019).
Sous chimio-immunothérapie : pas de gain démontré de survie sans progression ni de survie globale (NRG-LU002).
et éléments de surveillance de la toxicité :
Précoce : asthénie, toux, douleur thoracique, pneumopathie radique de faible grade.
Pneumopathie de grade 3 ou plus plus fréquente en association à l'immunothérapie (10 % contre 1 % dans NRG-LU002) : surveillance clinique rapprochée et information de l'oncologue.
Tardive : fibrose pulmonaire localisée ; douleur pariétale ou fracture de côte pour les lésions périphériques ; risque bronchique ou hémorragique pour les lésions centrales et ultra-centrales (Lindberg et al., 2021).
Ceux-ci feront l'objet d'une analyse dosimétrique pour évaluer les éléments de surveillance spécifiques.

Pour la suite de sa prise en charge, nous prévoyons un scanner pour un traitement dans les prochaines semaines.

Par ailleurs, en termes de surveillance, nous discuterons de :
Scanner thoracique et consultation à 3 mois, puis au rythme des évaluations du traitement systémique.
La fibrose radique peut simuler une récidive : TEP-scanner en cas de doute.
Poursuite du traitement systémique, en coordination avec l'oncologue.
```

</details>

### Cancer bronchique oligoprogressif — SBRT pulmonaire (1 à 5 fractions)

Famille : Métastases — Pulmonaire · contexte : meta · pathologie : NSCLC · localisation : Pulmonaire · identifiant : `m18_pulm_nsclc_oligoprogressif`

- ✅ aucun problème détecté

<details><summary>Aperçu du courrier généré</summary>

```text
Je vois ce jour le patient en consultation pour [indication du patient].

Ce jour, le patient se présente avec : [OMS, poids].

Je reprends avec lui ses antécédents et l'histoire de la maladie.

Pas de pacemaker / défibrillateur

Pas d'allergie connue

Je reprends ces éléments avec lui.
À l'aide du PPS remis en main propre ce jour, nous discutons d'une indication de [indication du patient] à une dose de 30 Gy en 1 fraction (30 Gy/fraction) en stéréotaxie (CyberKnife)
avec comme objectif :
Carcinome bronchique non à petites cellules métastatique, maladie oligoprogressive (au plus 5 lésions en progression sous traitement systémique, le reste de la maladie restant contrôlé : Guckenberger et al., 2020), sur décision de la RCP de cancérologie thoracique.
Radiothérapie stéréotaxique des sites en progression, avec poursuite du même traitement systémique, afin de prolonger la ligne en cours et de différer un changement de traitement.
Dose unique de 30 Gy pour une lésion périphérique (Singh et al., 2019 ; SAFRON II, Siva et al., 2021), ou 5 fractions (30 à 50 Gy) pour une lésion centrale ou proche d'un organe à risque.
Bénéfice sur la survie sans progression dans le cancer bronchique dans l'essai CURB (Tsai et al., 2024), non retrouvé dans l'essai STOP (Schellenberg et al., 2025). En cas d'addiction oncogénique (EGFR, ALK) : poursuite de l'inhibiteur de tyrosine kinase après le traitement local (Weickhardt et al., 2012).
, comme résultats attendus :
CURB, cancer bronchique : survie sans progression médiane de 10,0 mois contre 2,2 mois.
Contrôle des lésions irradiées de 70 % contre 38 % sans stéréotaxie (STOP).
Addiction oncogénique : environ 6 mois de contrôle supplémentaire sous le même inhibiteur (Weickhardt et al., 2012).
Pas de bénéfice démontré sur la survie globale.
et éléments de surveillance de la toxicité :
Précoce : asthénie, toux, douleur thoracique, pneumopathie radique de faible grade.
Pneumopathie de grade 3 ou plus plus fréquente en association à l'immunothérapie (10 % contre 1 % dans NRG-LU002) : surveillance clinique rapprochée et information de l'oncologue.
Tardive : fibrose pulmonaire localisée ; douleur pariétale ou fracture de côte pour les lésions périphériques ; risque bronchique ou hémorragique pour les lésions centrales et ultra-centrales (Lindberg et al., 2021).
Ceux-ci feront l'objet d'une analyse dosimétrique pour évaluer les éléments de surveillance spécifiques.

Pour la suite de sa prise en charge, nous prévoyons un scanner pour un traitement dans les prochaines semaines.

Par ailleurs, en termes de surveillance, nous discuterons de :
Scanner thoracique et consultation à 3 mois, avec réévaluation de l'ensemble de la maladie pour confirmer le caractère oligoprogressif, puis au rythme des évaluations du traitement systémique.
TEP-scanner en cas de doute entre fibrose radique et récidive.
```

</details>

### Épendymome intracrânien de l'enfant — adjuvant 59,4 Gy / 33 fr

Famille : Primitifs — Neuro · contexte : primitif · pathologie : Épendymome · pédiatrique · identifiant : `p23_ependymome_enfant_594_33`

- ℹ️ Tolérance : ligne 3 commence par une minuscule (« tronc cérébral : nécrose rare (toxicité … »)
- ℹ️ Tolérance : ligne 4 commence par une minuscule (« déficits hormonaux, surtout en hormone d… »)
- ℹ️ Tolérance : ligne 5 commence par une minuscule (« troubles auditifs, avec appareillage par… »)
- ℹ️ Tolérance : ligne 6 commence par une minuscule (« troubles neurocognitifs et des apprentis… »)
- ℹ️ Tolérance : ligne 7 commence par une minuscule (« second cancer radio-induit, dont des gli… »)

<details><summary>Aperçu du courrier généré</summary>

```text
Je vois ce jour le patient en consultation pour [indication du patient].

Ce jour, le patient se présente avec : [OMS, poids].

Je reprends avec lui ses antécédents et l'histoire de la maladie.

Pas de pacemaker / défibrillateur

Pas d'allergie connue

Je reprends ces éléments avec lui.
À l'aide du PPS remis en main propre ce jour, nous discutons d'une indication de [indication du patient] à une dose de 59,4 Gy en 33 fractions (1,8 Gy/fraction) en VMAT
avec comme objectif :
Épendymome intracrânien de l'enfant (OMS grade 2 ou 3), après chirurgie d'exérèse maximale, radiothérapie conformationnelle adjuvante du lit opératoire sur décision de la RCP de neuro-oncologie pédiatrique, selon le protocole SIOP Ependymoma II.
Dose de 59,4 Gy en 33 fractions de 1,8 Gy ; 54 Gy avant l'âge de 18 mois ou en cas de facteur de risque (plus de 2 chirurgies, état neurologique altéré). En cas de résidu mesurable inopérable : complément de 8 Gy en 2 fractions sur le résidu (Massimino et al., 2016).
Volumes : lit opératoire et résidu, marge de 5 mm limitée aux barrières anatomiques et réduite au contact du tronc cérébral. Radiothérapie à débuter dans les 6 semaines suivant la chirurgie.
Pas de chimiothérapie d'entretien après la radiothérapie (pas de bénéfice dans l'essai ACNS0831 : Smith et al., 2026). Protonthérapie à discuter pour réduire la dose à l'encéphale en développement.
, comme résultats attendus :
Contrôle local à 7 ans de 87 %, survie sans événement de 69 % et survie globale de 81 % après radiothérapie conformationnelle (Merchant et al., 2009).
Survie sans événement à 5 ans de 68,5 % après exérèse complète ou quasi complète puis radiothérapie (ACNS0121, Merchant et al., 2019), moins bonne en cas de résidu ou de gain du chromosome 1q.
Survie globale à 5 ans de l'ordre de 87 % (ACNS0831).
et éléments de surveillance de la toxicité :
Précoce : asthénie, alopécie en regard des faisceaux, érythème cutané, céphalées, nausées et vomissements.
Tardive :
tronc cérébral : nécrose rare (toxicité symptomatique de l'ordre de 4 %, plus fréquente au-delà de 54 Gy : Indelicato et al., 2021) ;
déficits hormonaux, surtout en hormone de croissance ;
troubles auditifs, avec appareillage parfois nécessaire ;
troubles neurocognitifs et des apprentissages, plus marqués chez les plus jeunes ;
second cancer radio-induit, dont des gliomes de haut grade (Howe et al., 2023).
Ceux-ci feront l'objet d'une analyse dosimétrique pour évaluer les éléments de surveillance spécifiques.

Pour la suite de sa prise en charge, nous prévoyons un scanner pour un traitement dans les prochaines semaines.

Par ailleurs, en termes de surveillance, nous discuterons de :
IRM cérébrale (et médullaire selon la situation) et consultation 1 à 3 mois après la radiothérapie, puis tous les 3 à 4 mois les 2 premières années, puis tous les 6 mois jusqu'à 5 ans, puis annuelle.
Audiogramme, bilan endocrinien et suivi de croissance annuels, évaluation neuropsychologique.
Suivi à long terme (recommandations COG).
```

</details>

### Radioablation d'une tachycardie ventriculaire réfractaire — 25 Gy / 1 fr

Famille : Bénin — Cardiaque · contexte : primitif · pathologie : Tachycardie ventriculaire · identifiant : `b01_ablation_tv_25_1`

- ℹ️ schéma 25|1|25 hors liste standard (ajouté à la volée)
- ℹ️ Tolérance : ligne 3 commence par une minuscule (« atteinte valvulaire (aggravation d'une i… »)
- ℹ️ Tolérance : ligne 4 commence par une minuscule (« fistule œso- ou gastro-péricardique, rar… »)
- ℹ️ Tolérance : ligne 5 commence par une minuscule (« dysfonctionnement du défibrillateur, à c… »)

<details><summary>Aperçu du courrier généré</summary>

```text
Je vois ce jour le patient en consultation pour [indication du patient].

Ce jour, le patient se présente avec : [OMS, poids].

Je reprends avec lui ses antécédents et l'histoire de la maladie.

Pas de pacemaker / défibrillateur

Pas d'allergie connue

Je reprends ces éléments avec lui.
À l'aide du PPS remis en main propre ce jour, nous discutons d'une indication de [indication du patient] à une dose de 25 Gy en 1 fraction (25 Gy/fraction) en stéréotaxie (CyberKnife)
avec comme objectif :
Tachycardie ventriculaire monomorphe récidivante sur cardiopathie structurelle, réfractaire au traitement antiarythmique à dose maximale, après échec ou contre-indication de l'ablation par cathéter, chez un patient porteur d'un défibrillateur implantable, sur décision d'une équipe pluridisciplinaire (rythmologue, radiothérapeute, spécialiste de l'insuffisance cardiaque, imagerie cardiaque), selon le consensus EHRA/HRS (Zeppenfeld et al., 2024).
Radioablation stéréotaxique de 25 Gy en une fraction sur le substrat arythmogène défini par la cartographie électro-anatomique et l'imagerie cardiaque (scanner, IRM), traitement CyberKnife avec la sonde du défibrillateur comme repère de suivi.
Contraintes de dose selon le protocole RAVENTA (Blanck et al., 2020), défibrillateur protégé du faisceau direct. Traitement à caractère encore expérimental, idéalement dans le cadre d'un essai ou d'un registre.
, comme résultats attendus :
Effet différé, après une période de 6 semaines.
ENCORE-VT : nombre médian d'épisodes de tachycardie ventriculaire passant de 119 à 3 sur 6 mois ; réduction chez 94 % des patients ; double traitement antiarythmique passant de 59 % à 12 % (Robinson et al., 2019).
STARNL-1 : réduction d'au moins 50 % des épisodes traités chez 4 patients sur 6 (van der Ree et al., 2023).
Mortalité élevée liée à la cardiopathie sous-jacente : environ 30 % à 1 an.
et éléments de surveillance de la toxicité :
Précoce : asthénie, nausées, péricardite ou épanchement péricardique, pneumopathie radique, œsophagite ; aggravation transitoire possible de l'insuffisance cardiaque ou du rythme.
Tardive :
atteinte valvulaire (aggravation d'une insuffisance mitrale chez environ 25 % des patients), coronaropathie radio-induite, péricardite constrictive ;
fistule œso- ou gastro-péricardique, rare mais grave ;
dysfonctionnement du défibrillateur, à contrôler après la séance.
Ceux-ci feront l'objet d'une analyse dosimétrique pour évaluer les éléments de surveillance spécifiques.

Pour la suite de sa prise en charge, nous prévoyons un scanner pour un traitement dans les prochaines semaines.

Par ailleurs, en termes de surveillance, nous discuterons de :
Contrôle du défibrillateur le jour même, puis télésurveillance.
Consultation de radiothérapie et de rythmologie à 6 semaines, puis à 3, 6 et 12 mois : électrocardiogramme et échocardiographie (fonction ventriculaire gauche et valves).
Scanner thoracique à 3 mois (pneumopathie, péricarde) ; recherche d'une ischémie si une coronaire est proche du volume traité.
```

</details>
