# BUG-030 — Renommage du quad perdu si la base tombe en panne au retour dans l'appli

- Trouvé le 2026-12-26 en revue du 029 (point 1).
- Gravité : mineure. Rare : il faut une panne de la base au retour dans l'appli.
- Statut : en revue.

## Reproduire
Fiche d'un quad, « Renommer », taper un nom, passer à une autre appli, revenir alors que la base ne répond pas.

Attendu : le nom tapé reste. Obtenu : l'erreur remplace la fiche, le champ disparaît.

## Cause
Depuis le 029, `useLecture` relit aussi au retour dans l'appli. Une relecture en échec effaçait ce qui était affiché.

## Correction (2026-12-26)
- `src/ui/quads/useLecture.ts` : une relecture en échec garde ce qui était lu et rend `perime`. Première lecture en échec, ou lecture d'un autre quad : l'erreur, comme avant.
- **L'écran le dit** : en bas, « Cet écran n'est peut-être plus à jour. Réessaie. » et « Réessayer » (`PasAJour`, `ErreurLecture.tsx`). Sans cet avis, une batterie notée gonflée entre-temps pourrait encore s'afficher « Bonne ».

| Écran qui passe par `useLecture` | Même défaut | Maintenant |
|---|---|---|
| Fiche du quad | oui, nom en cours de saisie | gardé, avec l'avis |
| Liste, historique, toutes les batteries, choix des batteries | oui, sans saisie | gardé, avec l'avis |
| Choix d'une pièce (recherche), pièce montée (`EcranQuad`) | oui | gardé, **sans avis** : l'écran relit la base au moment d'agir |
| Note, poids pesé, divers, correction | non, première lecture déjà gardée | inchangé |

## « Annuler » d'un lot de batteries (027c)
**La fiche du quad doit suivre, c'est fait.** Un rappel de stockage ouvre le marquage par-dessus la fiche. Une fois le lot marqué, la fiche revient, et la confirmation y reste 6 s avec « Annuler ». Sans relecture, la batterie restait affichée « Chargée ». `useLecture` écoute donc aussi `prevenirBatteries`, par `ecouterBatteries` (`useBatteries.ts`).

## À valider par le PO
Le texte `quad.pas_a_jour`, écrit par le développeur et reporté au §7 de la maquette.

## Critères
- [x] Nom en cours de saisie, relecture en panne : gardé, puis enregistré une fois la base revenue.
- [x] Les cinq écrans avec avis : rien ne disparaît ; « Réessayer » relit, et l'avis part quand la lecture réussit.
- [x] Autre quad sur le même écran, lecture en échec : l'erreur, jamais le quad d'avant.
- [x] Lot marqué par-dessus la fiche, puis « Annuler » : la fiche est à jour.
- [ ] Suite complète et `npm run verifier` : à faire par la QA.

**Tests** : `tests/ui/quads-relecture.test.tsx` ; test de revue du 029 repassé de `it.failing` à `it`.

**Non vérifié sur appareil.**
