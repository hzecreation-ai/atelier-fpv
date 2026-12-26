# BUG-031 — Barre d'onglets : « Batteries » et « Atelier » coupés en police × 2

- Trouvé le 2026-12-26 en revue du 032. **Ancien** : présent depuis le 012, noté sans fiche aux 015, 026, 031c et BUG-012.
- Gravité : mineure, à confirmer sur appareil.
- Statut : à vérifier sur le Galaxy S25 Ultra.

## Reproduire
Navigateur, 320 de large, police × 2 : « Batt… » et « Ateli… ». À 412, « Batteries » seul.

## Cause probable
`src/ui/BarreOnglets.tsx` demande au téléphone de réduire le mot (`adjustsFontSizeToFit`). Le navigateur ne le fait pas : le défaut peut ne pas exister sur un téléphone.

## Critères
- [ ] Galaxy, police et affichage au maximum : les quatre mots se lisent en entier. Si oui, fermer sans correction.
- [ ] Sinon, corriger sans réduire la zone tactile, et vérifier à 320 et 412.
