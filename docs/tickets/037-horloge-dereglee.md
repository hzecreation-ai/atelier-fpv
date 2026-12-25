# 037 — Marque « chargée » et horloge du téléphone déréglée

- Taille : S — Écran : non — US : BAT-3, BAT-5
- Dépend de : 010 et 035. **À passer avant 026 et 027.**
- Branche : `feature/037-horloge-dereglee`
- Statut : **en revue**
- Réalisé en local sans dépôt distant, sur décision du porteur du 2026-12-25 ; CI non exécutée.

## But
Qu'une batterie chargée ne reste jamais sans rappel parce que l'horloge du téléphone a été fausse.

## Règle (PO, 2026-12-25) [P]
La dernière action du pilote l'emporte toujours.
- **Écriture** : « Marquer chargée », « Mise en stockage » et « +1 » faits maintenant prennent la plus tardive de ces deux dates : l'heure du téléphone, ou la dernière action de cette batterie + 1 ms. La dernière action est un marquage ou un cycle non annulé. Aucune date passée n'est réécrite.
- **Rappel** : si `chargee_depuis` est illisible ou à plus de 24 h dans le futur, la batterie est traitée comme échue : rappel au prochain créneau de 18 h, puis chaque jour. Jusqu'à 24 h dans le futur, calcul normal. Ne pas ramener la date à « maintenant » à chaque ouverture : le rappel serait repoussé sans fin.
- **Correction du 010** : une date illisible ne donne plus « pas de rappel ».
- **Batterie gonflée** : même règle, avec ses textes actuels. **Retirée** : toujours aucun rappel.

## Textes à ajouter (`docs/besoins.md` §6.6 et `fr.json`)
Utilisés dès qu'une batterie du rappel n'a pas de date fiable.
- `bat.stockage.notif.une_sans_date` : « 1 batterie est notée chargée : pense à la mettre en stockage (environ 3,8 V par élément pour une lipo, sinon la valeur indiquée par le fabricant). »
- `bat.stockage.notif.plusieurs_sans_date` : « {n} batteries sont notées chargées : pense à les mettre en stockage (environ 3,8 V par élément pour une lipo, sinon la valeur indiquée par le fabricant). »

## Critères d'acceptation
- [x] Charge en 2027, puis horloge corrigée : rappel au prochain créneau de 18 h.
- [x] Puis mise en stockage : marque vide.
- [x] Ou « +1 » : marque vide ; puis « -1 » : marque remise.
- [x] Stockage daté de 2027, puis charge aujourd'hui : chargée et rappelée.
- [x] Horloge en retard, puis charge : chargée.
- [x] Appli ouverte chaque jour : le rappel n'est pas repoussé.
- [x] Aucun changement de la migration 001.

## Réalisation (2026-12-25)

### Fichiers
- `src/domaine/batteries/charge.ts` : `dateNouvelleAction` (pure), la plus tardive de l'heure du téléphone et de la dernière action + 1 ms.
- `src/donnees/depots/charge.ts` : `daterAction`, appelée par `cycles.ts` et `batteries.ts` dans la transaction qui écrit l'action.
- `src/domaine/batteries/rappels.ts` et `parametres.ts` (`HEURES_FUTUR_TOLEREES` = 24) : date non fiable = batterie échue.
- `docs/besoins.md` §6.6 et `fr.json` : les deux textes, comparés mot pour mot par `tests/outillage/textes-batteries.test.ts`.

### Choix
- **Tests de BUG-002** : trois des quatre attendaient un rappel le 23 décembre (règle de la QA, dates ramenées à l'instant présent). Avec la règle du PO, la charge est datée 1 ms après l'action de 2030, donc non fiable : le rappel tombe **le jour même à 18 h**. L'attendu a été adapté ; le quatrième test est inchangé.
- **Même milliseconde** : « +1 » juste après « chargée » retire maintenant la marque (avant, la batterie restait chargée). Deux tests du 035 adaptés. `chargeeDepuis` n'a pas changé.
- **Texte sans date** : employé dès qu'une batterie du rappel n'a pas de date fiable ; `valeurs.jours` vaut alors `null`.
- **Date choisie** : `marquerChargee(id, depuis)` garde `depuis` telle quelle, même future. La règle ne vaut que pour une action faite maintenant.
- `modifie_le` garde l'heure du téléphone.

### Comment tester
`npx jest tests/donnees/charge src/domaine/batteries src/i18n tests/outillage`, puis `npm run verifier`.

### Résultats (Windows, `develop` à jour)
- `npm run verifier` : réussi. Types et lint : 0 erreur ; **38 suites, 948 tests verts**, 6 désactivés (BUG-003, hors de ce ticket) ; `expo-doctor` 20/20.
- Couverture : 100 % des lignes et des branches de `src/domaine/batteries` et de `depots/charge.ts`, `cycles.ts`, `batteries.ts`.
- 12 contre-épreuves, toutes détectées, code restauré. Migration 001 et dépendances inchangées.

### Points d'attention
- **Question au PO : passage sous les 24 h.** Quand une date très future n'est plus qu'à 24 h, le calcul normal reprend et les rappels quotidiens s'interrompent, puis reviennent. Avec le délai de 2 jours et l'appli ouverte chaque jour, l'écart entre deux rappels atteint **4 jours** au plus (test dédié) ; il grandit avec le délai réglé. Exemple : date 30 h en avance, rappel aujourd'hui, puis plus rien pendant deux jours. Le rappel n'est pas repoussé sans fin. Règle du PO appliquée à la lettre.
- **026** : pour « Marquer chargée », ne pas passer `depuis`, sinon la règle ne s'applique pas.
- **011 (import)** : une `chargee_depuis` illisible ou très future donne désormais un rappel immédiat au lieu d'aucun. Un marquage ou un cycle importé avec une date future repousse la date des actions suivantes de cette batterie, sans les masquer. Refuser les dates illisibles, et celles si lointaines que « + 1 ms » sort des dates admises par JavaScript (an 275760) : l'action échouerait.
- **027** : replanifier à chaque ouverture, en lisant l'heure du téléphone à ce moment-là.
- Architecture §9 ne mentionne pas encore cette règle : à compléter par l'architecte.

### Non vérifié
- **Non vérifié sur appareil** : changement réel de l'heure du téléphone, adaptateur expo-sqlite réel. Export Android et iOS non lancé. Thème, police, petit écran : sans objet (aucun écran).
