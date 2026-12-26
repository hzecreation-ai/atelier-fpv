# BUG-016 — Repère KV : une hélice de 35 mm écrite « 1.4 inch » est jugée comme une 36 mm

- Trouvé le 2026-12-25 pendant la revue + QA du 041-10. Antérieur à ce lot.
- Gravité : moyenne. Fausses alertes en 1S, et quelques faux « ok » en 2S. N'empêche jamais d'enregistrer.
- Statut : à faire, réponse du PO attendue sur la correction.

## Constat
Le contrôle KV arrondit le diamètre au millimètre entier, puis choisit la ligne : jusqu'à 35 mm, ou de 36 à 45 mm (ticket 004). Une page qui écrit « 1.4 inch (35mm) » est saisie 1,4 pouce : sous 3 pouces, `docs/catalogue.md` garde les pouces publiés. Or 1,4 pouce donne 35,56 mm, arrondi à 36. L'hélice passe dans la ligne des 40 mm, et l'écran écrit « 36 mm ».

Hélices touchées : Gemfan 35mm-3 et 35mm-4 (déjà au catalogue), HQProp 1.4x1x2, 1.4x0.9x3 et 1.4x1.1x3 (041-10). Les 35 mm saisies 1,38 pouce ne le sont pas.

Avec les 27 moteurs whoop du catalogue, pour chacune de ces hélices :

| Batterie | Affiché | Attendu pour 35 mm | Moteurs |
|---|---|---|---|
| 1S | orange | ok | 7, dont les 0702 de 27000 et 30000KV |
| 1S | rouge | orange | 1 (0702 Champion 2026, 36000KV) |
| 2S | rouge | non vérifié, aucun repère publié | 25 |
| 2S | **ok** | non vérifié | 2 (GTS V3 1002 14000KV et 1003 10000KV) |

## Attendu
- [ ] Une hélice publiée à 35 mm suit la ligne « jusqu'à 35 mm », quelle que soit l'écriture des pouces.
- [ ] La taille affichée est celle de la page (35 mm).
- [ ] Une hélice de 36 mm garde la ligne actuelle.

## Pistes, au choix du PO
1. Sous 3 pouces, quand la page donne aussi les millimètres, saisir les mm convertis (1,38). Ne change que cinq pièces ; le code ne bouge pas. Proposition.
2. Déplacer la borne du contrôle. À éviter : 1,42 pouce (36 mm) est testé de l'autre côté.

## Test reproducteur
`tests/domaine/catalogue-whoops-041-10.test.ts`, `it.failing` « BUG-016 ».
