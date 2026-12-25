# BUG-004 — Import : batterie en double avec deux états, identifiant `__proto__`

- Trouvé le 2026-12-25 pendant la revue + QA du ticket 011 (remarques I1 et M1), reproduit en test, non essayé sur appareil.
- Gravité : **importante (sécurité batterie)**, mais rare : il faut un fichier modifié à la main, mal fusionné ou piégé. Rien n'appelle encore l'import.
- Taille : S — Écran : non — US : SAV-2. Dépend de : 011. **À passer avant le 031.**
- Statut : à faire

## Constats
1. **Batterie en double (I1).** Même batterie deux fois, « bonne » puis « gonflée » : la première ligne est gardée, donc l'appli la montre « Bonne ». De même, un état illisible suivi d'un doublon « bonne » donne « Bonne ». Le pilote pourrait recharger une batterie gonflée.
2. **`__proto__` (M1).** Un quad avec cet identifiant est importé, puis toute sauvegarde avec sa photo échoue.

## Règle du PO (2026-12-25) [P]

### Batteries en double
- **Même batterie** : deux lignes avec le même identifiant valable **ou** le même code valable. Le lien se suit de proche en proche : si A et B ont le même identifiant, et B et C le même code, les trois vont ensemble.
- La comparaison porte sur les lignes **du fichier, avant tout tri** : une ligne « gonflée » compte même si elle doit être écartée pour une autre raison (capacité illisible, par exemple).
- **États tous lisibles et identiques** : règle actuelle, la première ligne valable est gardée, les autres sont écartées et notées.
- **Au moins deux états différents, ou au moins un état illisible ou absent** : **toutes** les lignes sont écartées, avec leur historique, et notées. L'ordre des lignes ne change jamais le résultat.
- On ne garde pas non plus l'état le plus grave : ce serait deviner. Le pilote est prévenu par `sauvegarde.manque.batterie`, qui lui demande de vérifier l'état avant de recréer la batterie.
- Manque : un par ligne écartée, `table` « batteries », `champ` « etat », `effet` « ligne_ecartee », avec le numéro de la ligne.
- Le reste du fichier est importé normalement. Même tri à l'export, où le cas ne peut pas se produire (la base refuse les doublons).
- Les autres tables ne changent pas : première ligne gardée.

### Identifiant `__proto__`
- Refusé comme identifiant : la ligne est écartée et notée, avec celles qui en dépendent. Dans un renvoi facultatif (quad d'un cycle), le champ est vidé.
- Dans le manque, `id` vaut `null`.
- `constructor`, `toString` et les autres noms de ce genre restent des identifiants ordinaires : l'aller-retour doit marcher, photo comprise.
- Pas de nouvelle version du format : l'appli ne crée que des UUID et aucun fichier n'est diffusé.

## Cas à tester
| Batteries du fichier | Attendu |
|---|---|
| même identifiant et même code, « bonne » puis « gonflee » | les deux écartées, 2 manques, cycles et événements écartés |
| le même, dans l'ordre inverse | identique |
| « Gonflée » (illisible) puis « bonne » | les deux écartées |
| « bonne » puis état absent | les deux écartées |
| « gonflee » et « retiree » | les deux écartées |
| identifiants différents, même code, « bonne » et « gonflee » | les deux écartées, avec l'historique des deux |
| même identifiant, codes différents, « bonne » et « a_surveiller » | les deux écartées |
| « gonflee » avec une capacité illisible, puis « bonne » valable | les deux écartées |
| A et B même identifiant, B et C même code ; A et B « bonne », C « gonflee » | les trois écartées |
| « bonne » et « bonne », même identifiant et même code | la première gardée avec son historique, 1 manque |
| « gonflee » et « gonflee » | la première gardée, « gonflee » |
| deux codes illisibles identiques, identifiants différents | pas liées ; chacune écartée pour son code |
| une autre batterie du fichier, sans doublon | intacte dans tous les cas |
| `derniere_sauvegarde`, dès qu'un doublon est trouvé | effacée, comme pour tout manque |
| quad `__proto__` avec pièces, historique et cycle | quad, pièces et historique écartés ; cycle gardé sans quad ; l'export suivant réussit |
| quad `constructor` avec photo | gardé, aller-retour identique |

## Critères d'acceptation
- [ ] Tous les cas ci-dessus en tests ; les 3 `it.failing` de `tests/sauvegarde/revue-robustesse.test.ts` deviennent des `it`.
- [ ] Les tests existants de `tests/sauvegarde` restent verts, `reference-v1.json` non modifié.
- [ ] `npm run verifier` passe.

## Textes
Aucun texte à ajouter dans ce ticket. Ceux de l'écran sont dans la fiche 011, « Pour le ticket 031 » : M4 y est tranché, et `sauvegarde.manque.batterie_double` y est ajouté pour un doublon sans conflit.

## Non vérifié
Non vérifié sur appareil : l'import n'est pas encore branché (031).
