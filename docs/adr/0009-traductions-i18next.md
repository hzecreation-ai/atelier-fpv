# ADR 0009 — Traductions par clés (i18next), français d'abord

Date : 2026-12-18 — État : proposé

## Contexte
Français d'abord, anglais prévu en V2 (D9).

## Décision
- `i18next` + `react-i18next`, langue du téléphone via `expo-localization`, repli sur le français.
- Tous les textes dans `src/i18n/fr.json` (clés hiérarchiques, pluriels i18next) ; le moteur de calcul renvoie des clés + paramètres, jamais du texte.
- Nombres et dates formatés avec `Intl` selon la langue.

## Conséquences
- Ajouter l'anglais = ajouter `en.json`.
- La revue vérifie l'absence de texte en dur.
