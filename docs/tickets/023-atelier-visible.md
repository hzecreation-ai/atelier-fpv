# 023 — Rendre visible l'atelier

- Taille : S — Écran : oui — US : QUAD-1, QUAD-2, QUAD-3
- Dépend de : 019, 020, 021, 022.
- Branche : `feature/019-calculateur-visible`, commune aux 019, 023 et 030 (une seule QA)
- Statut : **terminé** (2026-12-26), revue + QA verte, fusionné dans `develop` en local — **Non vérifié sur appareil** : critères du Galaxy encore ouverts

## But
Dans une version diffusée, le pilote valide un build en quad, puis tient sa fiche à jour : pièces, poids pesé, photo, notes, historique.

Dans Expo Go, rien ne change : toutes les fonctions y restent visibles (ADR 0010).

## Avant toute diffusion réelle
Les quatre fonctions seront diffusées ensemble (chef de projet, 2026-12-26, fiche 019). `sauvegarde` reste cachée ici : les textes « sans sauvegarde » restent nécessaires.

## Critères d'acceptation

### Vérifiés par des tests
- [x] Version diffusée : `calculateur` et `atelier` visibles. Onglets Builds, Atelier et Plus tant que les batteries sont cachées.
- [x] Parcours complet : atelier vide, build validé, pièce manquante ajoutée, moteurs remplacés, « Annuler », moteurs remplacés de nouveau, poids pesé et écart, photo, notes, relance, suppression, nouvelle relance. Avec les batteries cachées, puis visibles.
- [x] Le build d'origine ne change jamais, même après la suppression du quad.
- [x] Batteries cachées : ni section « Mes batteries pour ce quad », ni ses écrans, ni leur mention à la suppression.
- [x] Sauvegarde cachée : l'aide de la photo n'en parle pas.

### À essayer sur le Galaxy S25 Ultra
Chaque écran a ses essais dans sa fiche, « Vérifiés sur le Galaxy S25 Ultra » : **020** (validation, liste, notes), **021** (pesée, photo, autorisations), **022** (remplacement, historique). S'y ajoute :
- [ ] D'une traite, en mode avion : valider un build, compléter la fiche, remplacer les moteurs, peser, ajouter une photo et une note, fermer complètement l'appli, la rouvrir. Tout est là.
- [ ] Version installable : l'autorisation des photos n'est demandée qu'à l'appui sur « Choisir une photo », au nom de l'appli.

## Réalisation (2026-12-26)
- `src/fonctions.ts` : `atelier: true`. Aucun autre code ni texte changé : la section des batteries, seule fuite de l'atelier, est corrigée au 019.
- `tests/ui/parcours-atelier.test.tsx` (nouveau) : `__DEV__` faux et vrai interrupteur de l'atelier.
- `tests/ui/version-diffusee.test.tsx` : liste des textes de l'atelier qui parlent des batteries ou de la sauvegarde, chacun caché ou remplacé.

### Comment tester
`npx jest tests/ui/parcours-atelier tests/ui/version-diffusee src/fonctions`.

Contre-épreuve : dix défauts introduits un par un, neuf détectés par ces fichiers (photo ou note non enregistrée, « Annuler » ou suppression sans effet, interrupteurs, textes). Le dixième, un seul moteur noté au lieu de quatre, l'est par les tests du 022.

Suite complète non lancée (QA).

## Revue + QA (2026-12-26)
**Verdict : vert.** Passe commune aux 019, 023 et 030 : détail et remarques dans la fiche 019.

Pour l'atelier : quad validé depuis les résultats, le retour de sa fiche mène à l'atelier et non au build ; batterie associée, puis retour à la fiche ; quad présent après la relance. La photo n'est jamais demandée au lancement.

**Non vérifié** : essai sur appareil.
