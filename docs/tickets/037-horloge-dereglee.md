# 037 — Marque « chargée » et horloge du téléphone déréglée

- Taille : S — Écran : non — US : BAT-3, BAT-5
- Dépend de : 010 et 035. **À passer avant 026 et 027.**
- Branche : `feature/037-horloge-dereglee`
- Statut : **terminé** (revue + QA verte le 2026-12-25), fusionné dans `develop` en local ; CI à venir avec le dépôt distant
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
Utilisés dès qu'une batterie du rappel n'a pas de date fiable. Depuis le 2026-12-26, ils disent aussi « si elle n'est pas gonflée » (D37) : le texte en vigueur est au §6.6.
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

## Décision du PO (2026-12-25) : limite connue et acceptée
La règle codée est gardée, avec le seuil de 24 h [P].

« Quand une date de charge fausse repasse sous 24 h dans le futur, les rappels s'arrêtent jusqu'à l'échéance normale, puis reprennent chaque jour. » Pause de moins de 4 jours avec le réglage à 2 jours, de moins de 9 jours avec 7.

Raison : le pilote a déjà été prévenu au moins une fois, et traiter toute date future comme échue donnerait de fausses alertes avec une horloge légèrement en avance.

Mesures et nuance sur cette raison : voir la revue ci-dessous.

## Revue + QA (2026-12-25)

**Verdict : vert.** Aucun point bloquant. Relu : 844cfed (`develop` à jour), passe faite sur `qa/037-horloge-dereglee`. Code de production non modifié.

### Commandes (Windows)
- Types et lint : 0 erreur. `expo-doctor` : 20/20. Export Android et iOS : réussi, dossier supprimé.
- Tests : **39 suites, 956 tests verts, 7 désactivés** ; 948 verts avant la passe, 8 ajoutés, 1 désactivé ajouté (BUG-005).
- Couverture : 100 % des lignes et des branches de `src/domaine/batteries` et de `depots/charge.ts`, `cycles.ts`, `batteries.ts`.

### Critères d'acceptation
1. [x] Charge en 2027 puis heure corrigée, « stockage », « +1 », « -1 », stockage de 2027 puis charge, horloge en retard : `charge-robustesse.test.ts` et `charge.test.ts`, de la base au rappel.
2. [x] Ouverture quotidienne : rappel non repoussé (30 jours simulés).
3. [x] Migration 001, `package.json` et `package-lock.json` absents du diff. Rien hors périmètre.
4. [x] Textes : `fr.json` identique aux besoins (test mot pour mot) ; singulier, pluriel, et mélange avec et sans date fiable.
5. [x] Gonflée : mêmes échéances, ses propres textes. Retirée ou état inconnu : aucun rappel.

### Propriété principale : délai borné
600 suites tirées au hasard (graine fixe, environ 5 s) : actions, sauts d'heure de 1 ms à 5 ans dans les deux sens, 5 fuseaux, réglages 1, 2 et 7. Après la dernière correction de l'heure **et l'ouverture de l'appli**, le rappel part toujours en moins de (réglage + 2) jours. Dans le même tirage, « -1 » rend la date d'origine exacte et aucune date passée n'est réécrite.

| Réglage | Plus long délai trouvé au hasard (chaque jour et une seule ouverture : même valeur) | Plus longue pause (toutes les avances de 0 à 4 jours) | Plus grand écart entre deux notifications |
|---|---|---|---|
| 1 jour | 63 h 21 | 68 h 59 | 72 h, soit 2 jours sans rappel |
| 2 jours | 80 h 19 | 92 h 59 | 96 h, soit 3 jours sans rappel |
| 7 jours | 207 h 55 | 212 h 59 | 216 h, soit 8 jours sans rappel |

- **Pause** : comptée depuis l'ouverture qui arrête les rappels. Elle respecte les bornes du PO. D'une notification à la suivante, l'écart atteint 4 et 9 jours **pile**.
- **Nuance sur la raison du PO** : « déjà prévenu au moins une fois » n'est pas toujours vrai. Heure corrigée lundi à 18 h 01, date de charge mardi à 22 h, appli rouverte mardi à 10 h : le premier rappel n'arrive que vendredi à 18 h, soit 95 h 59 après la correction. La borne de 4 jours tient (test ajouté).
- **Risque réel** : faible avec 1 ou 2 jours, au plus un jour de plus qu'une échéance normale tombant après 21 h. Avec 7 jours, le retard vient surtout du réglage choisi.

### Attendus modifiés
- **035, même milliseconde (2 cas)** : justifié. La règle du PO dit que la dernière action l'emporte ; l'ancien attendu laissait chargée une batterie qui venait de voler.
- **BUG-002 (3 cas)** : justifié. Le rappel arrive plus tôt (21 décembre au lieu du 23), aucune protection n'est perdue.
- **Date 4 jours dans le futur (`rappels.test.ts`)** : cas remplacé par « 24 h pile » ; les dates plus lointaines sont couvertes par le bloc « date de charge non fiable ».

### Contre-épreuves
**15 sur 15 détectées**, une par une, puis code restauré (`git diff` vide) : tolérance retirée, mise à 0 ou à 48 h, limite incluse, date illisible sans rappel, date ramenée à maintenant, « +1 » et marquages à l'heure du téléphone, sans « + 1 ms », cycles ou marquages ignorés, retirée rappelée, gonflée dans le stockage, durée citée dans un mélange, texte modifié.

### Remarques
**Bloquant** : aucune.

**Important, non bloquant** :
- **027 — heure corrigée sans rouvrir l'appli : aucun délai garanti.** Charge notée avec un téléphone en 2030 : les notifications sont planifiées pour janvier 2030. Une fois l'heure corrigée, rien ne part avant la prochaine ouverture. Les fonctions de ce ticket n'y peuvent rien : à écrire comme limite connue dans le 027, et à essayer sur l'appareil.
- **Question au PO — batterie durablement marquée par une date lointaine.** Après une action en 2030, chaque nouvelle charge est datée de 2030 : elle est rappelée **le jour même à 18 h**, à chaque fois, jusqu'en 2030 (vérifié en 2026, 2027 et 2028). C'est la règle à la lettre, et le côté prudent, mais le pilote risque de ne plus lire ces rappels. Proposition : garder la règle, et traiter ce cas à part s'il se présente.

**Mineur** :
- **BUG-005** (existait avant) : horloge en retard à la charge, le rappel dit « chargée depuis 2546 jours ».

### Non vérifié
- **Non vérifié sur appareil** : changement réel de l'heure du téléphone, notifications réelles (027), adaptateur expo-sqlite réel. CI non exécutée (pas de dépôt distant).
- Changement d'heure été/hiver combiné à une date fausse : non testé ; un écart d'une heure est possible sur les durées ci-dessus.
- Thème, police, petit écran : sans objet (aucun écran).

## Autre limite connue et acceptée (PO, 2026-12-25)
Après une action datée loin dans le futur, chaque nouvelle charge de cette batterie est rappelée au prochain créneau de 18 h, jusqu'à cette date. Le rappel arrive trop tôt, jamais trop tard. Ouvrir un ticket si le cas arrive en vrai.
