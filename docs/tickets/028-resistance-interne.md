# 028 — Résistance interne

> **Validé par le porteur le 2026-12-25** : maquette (`docs/design/maquettes-024-028.md`).

- Taille : S — Écran : oui — US : BAT-6 (parent P3)
- Dépend de : 024. En parallèle avec 025 à 027.
- Statut : à faire

## But
Voir la valeur lue sur le chargeur évoluer au fil des mois, sans que l'appli juge la batterie.

Références : maquette §7 et §8 ; planche, partie « Résistance interne » ; `docs/besoins.md` BAT-6 ; `docs/sources.md`, « Sécurité des batteries ».

## Dans ce ticket
1. Ligne « Résistance interne » dans la fiche, avec la dernière valeur.
2. Historique et courbe à partir de 3 mesures.
3. Ajouter une mesure (total ou par élément), voir le détail, supprimer.

## Règles
- **Aucun jugement** [P] : ni seuil, ni couleur, ni flèche, ni mot qui qualifie une valeur.
- **Ne pas rassurer à tort** : `bat.ri.limite` est toujours visible sous la valeur.
- **Gonflée** : aucune nouvelle mesure, car il faudrait la brancher ; `bat.ri.arret_gonflee` à la place du bouton. **Retirée** : aucune nouvelle mesure. L'historique reste lisible. **État illisible** : choix de l'état d'abord.
- **Comparer** : `bat.ri.aide`. Niveau de charge et température [F] (CNHL, SkyRC) ; même chargeur [P].
- **Par élément** : autant de champs que d'éléments, tous obligatoires. Total = somme, arrondie au dixième. Le détail d'une ancienne mesure ne change pas si le nombre d'éléments est modifié plus tard.
- **Courbe** : axe vertical à zéro, abscisse selon les dates.
- **Rien de perdu en silence** : une mesure abîmée est comptée et signalée ; passer de « Par élément » à « Total » garde les valeurs tapées tant que l'écran est ouvert.

## Textes
§8.3 de la maquette, partie 028, mot pour mot ; `perso.valeur.invalide`. `bat.ri.aide`, `.limite` et `.arret_gonflee` vont aussi dans le tableau du §6.6.

## Critères d'acceptation

### Vérifiés par des tests
- [ ] « 3,4 » et « 3.4 » donnent la même valeur.
- [ ] 3,8 ; 3,7 ; 3,9 ; 3,8 ; 4,1 ; 3,8 : « Total : 23,1 mΩ », pendant la frappe puis en base, avec le détail.
- [ ] Batterie 4S : quatre champs. Un champ vide : `perso.valeur.invalide` dessous, rien d'enregistré.
- [ ] Vide, 0, négatif ou « abc » : refusé.
- [ ] Date du jour au départ ; hier acceptée, demain refusée avec `bat.ri.date_future`.
- [ ] 0 mesure : `bat.ri.vide`. 1 ou 2 : pas de courbe. 3 : courbe depuis zéro.
- [ ] Deux mesures le même jour : les deux sont affichées, la dernière saisie d'abord.
- [ ] Mesure supprimée puis « Annuler » : même date, même valeur, même détail.
- [ ] Une mesure abîmée : `bat.ri.illisible`, les autres restent affichées.
- [ ] `bat.ri.limite` visible dès la première mesure, sans dépliage.
- [ ] Gonflée : historique, `bat.ri.arret_gonflee`, aucun bouton d'ajout. Retirée : historique, aucun bouton.
- [ ] Deux historiques, l'un stable et l'autre qui double : mêmes couleurs, mêmes mots.
- [ ] Lecteur d'écran : chaque ligne lue avec `bat.ri.valeur.a11y`, courbe ignorée.
- [ ] Échec d'enregistrement : `commun.erreur_enregistrement`, la saisie reste.
- [ ] Aucun texte en dur ; zones tactiles ≥ 48 × 48 ; `npm run verifier` et l'export Android + iOS passent.

### Vérifiés sur le Galaxy S25 Ultra, avant la PR
- [ ] Six éléments saisis au clavier numérique, total et bouton visibles clavier ouvert.
- [ ] Police au maximum : un champ par ligne, rien de coupé.
- [ ] Captures nuit et terrain jointes pour le porteur : historique, saisie, gonflée.

## Hors périmètre
Seuil de remplacement, comparaison entre batteries, lecture automatique du chargeur (besoins §3), rappel de mesure, export de la courbe.
