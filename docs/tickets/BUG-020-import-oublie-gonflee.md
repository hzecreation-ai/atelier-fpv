# BUG-020 — Après un import, l'appli oublie qu'une batterie a été gonflée

- Trouvé le 2026-12-26 pendant la revue du 024b. Défaut de l'import (031b), pas des écrans du 024b.
- Gravité : **bloquant** pour le 024b (sécurité). Rare : il faut un import, puis un choix « Bonne » du pilote.
- Statut : à faire

## Constat
Pour quitter « Retirée », la question « B-03 a déjà été notée gonflée » dépend de l'historique (`confirmationEtat`). L'import garde l'état le plus prudent, mais remplace l'historique par celui du fichier. Si le fichier ne dit pas que la batterie a gonflé, la trace est perdue : « Bonne » est alors enregistrée sans question.

## Reproduire
1. Exporter avec B-03 « Bonne ».
2. Noter B-03 « Gonflée », puis « Retirée ».
3. Importer le fichier : B-03 reste « Retirée », comme prévu.
4. Choisir « Bonne » : aucune question.

| Ici, avant l'import | Fichier | Ensuite | Question pour « Bonne » |
|---|---|---|---|
| gonflée puis retirée | bonne | | **aucune** |
| gonflée puis retirée | retirée, jamais gonflée | | **aucune** |
| gonflée | retirée, jamais gonflée | | **aucune** |
| indifférent | gonflée, historique abîmé | retirée | **aucune** |
| gonflée | bonne | retirée | posée |

Tests : `tests/sauvegarde/historique-gonflee.test.ts`, quatre `it.failing` « BUG-020 ».

## Attendu
- [ ] Batterie gonflée un jour, ici ou dans le fichier : la question est posée après l'import, dans les quatre cas.
- [ ] Batterie jamais gonflée : toujours aucune question.
- [ ] Même batterie reconnue par son identifiant ou par le code de son QR, comme au 031b.
- [ ] Les `it.failing` deviennent des `it`.

## Piste, à confirmer par l'architecte
À l'import, dans la même transaction : si la batterie est ou a été gonflée ici, ou est gonflée dans le fichier, et que l'historique importé ne le dit pas, y ajouter un événement `etat` « gonflee » à sa date d'origine. Le format ne change pas. `etats-prudents.test.ts` attend aujourd'hui un seul événement ajouté, ou aucun : à adapter.
