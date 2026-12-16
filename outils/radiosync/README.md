# RadioSync dans le Formulaire

Le Formulaire (v82 et suivantes) contient le tableau **RadioSync** (radiosync.com, données libres de droit) : pour 158 traitements systémiques, la durée d'arrêt **avant le début et après la fin** de la radiothérapie, selon le type de radiothérapie (normofractionnée, palliative, stéréotaxie extracrânienne, stéréotaxie intracrânienne).

- `radiosync_2026-10-14.csv` : export de radiosync.com du 14/10/2026 (source, en anglais).
- `maj_radiosync.js` : traduit le CSV en français et le recopie dans `0__FORMULAIRE.html`, entre les repères `RADIOSYNC-DEBUT` et `RADIOSYNC-FIN`.

## Mettre à jour le tableau
1. Exporter le nouveau CSV depuis radiosync.com et le placer dans ce dossier (`radiosync_AAAA-MM-JJ.csv`).
2. `node outils/radiosync/maj_radiosync.js outils/radiosync/radiosync_AAAA-MM-JJ.csv JJ/MM/AAAA`
3. Si le script s'arrête sur un « délai inconnu », ajouter sa traduction dans `DELAIS` (même chose pour une nouvelle catégorie), puis relancer.
4. Relancer les tests de `outils/tests_etape_C/` et `outils/radiosync/test_recherche.js` (recherche d'une molécule pendant la frappe, Formulaire v97).

Le script corrige aussi l'orthographe de quatre DCI du fichier (`DCI`) pour que la recherche les trouve : Triflurifine → Trifluridine, Leuproprelin → Leuprorelin, Ralitrexed → Raltitrexed, Trabectidine → Trabectedine.
