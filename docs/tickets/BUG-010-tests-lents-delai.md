# BUG-010 — Suite complète parfois rouge : tests qui dépassent 5 s

- Trouvé le 2026-12-25 pendant la revue + QA du 041-4, hors de son périmètre.
- Gravité : faible pour le pilote (aucun effet dans l'appli), gênante pour l'équipe : une CI rouge sans vraie erreur.
- Statut : à faire

## Constat
Lancée seule, la suite complète échoue parfois sur « Exceeded timeout of 5000 ms », jamais au même endroit :

| Branche | Passes complètes | Rouges | Test |
|---|---|---|---|
| `qa/041-4-vtx` | 5 avec le nouveau test | 2 | `tests/domaine/robustesse-contre-verification.test.ts`, « import : ces lignes sont écartées… » (relevé une fois, nom non relevé la première) |
| `develop` (f19645c) | 3 | 1 | `tests/ui/appli.test.tsx`, « affiche les quatre onglets… » |

Rejoués seuls, ces fichiers passent. Dans le premier, « 4 000 tableaux abîmés au hasard » prend déjà 4,4 à 4,8 s seul, sur les deux branches : très près de la limite.

## Attendu
- [ ] Délai plus large pour ces tests, ou tirages moins nombreux, sans perdre les cas couverts.
- [ ] Dix passes complètes de suite sans dépassement.
