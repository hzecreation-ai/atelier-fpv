# 010 — Règles batteries (pures)

- Taille : S — Écran : non
- US : BAT-2, BAT-3, BAT-4, BAT-5 (partie logique). Dépend de : 001. Parallèle avec 002 à 009.
- Branche : `feature/010-regles-batteries`
- Statut : **terminé** (revue + QA verte le 2026-12-25), fusionné dans `develop` en local ; CI à venir avec le dépôt distant
- Démarré en local sans dépôt distant, sur décision du porteur du 2026-12-25 ; CI non exécutée.

## But

Écrire et tester, sans téléphone, les règles des batteries : contenu et code du QR, comptage des cycles avec annulation, états, échéances du rappel de stockage. Les écrans (024 à 029) et le dépôt de données (009) s'appuieront dessus.

## Critères d'acceptation

1. Types `Batterie`, `Cycle`, `EtatBatterie` avec les noms de champs de l'architecture §4.
2. Contenu `AFPV:B:<code>` : construit, relu, et tout autre contenu refusé sans exception. Code de 8 caractères sans 0/O ni 1/I ; aléa passé en paramètre ; collision avec un code existant gérée.
3. Cycles : seuls les non annulés comptent ; « -1 » annule le dernier sans l'effacer.
4. États : gonflée et retirée absentes des choix par défaut et mises en évidence.
5. Rappels : `chargee_depuis` + X jours (2 par défaut, réglable de 1 à 7), une notification par jour et par type (stockage, gonflée), relance quotidienne, 7 jours planifiés au plus ; heure courante en paramètre ; fuseau, changement d'heure et échéance passée traités ; pas de rappel pour une batterie retirée.
6. Textes `bat.*` des besoins §6.6 mot pour mot dans `fr.json`, sous un seul bloc `bat`.
7. Tests en tableaux (nominal, limites, donnée manquante) ; couverture de `src/domaine` ≥ 95 %.
8. `src/domaine` sans React ni Expo ; aucune nouvelle dépendance.
9. Réponses du PO du 2026-12-25 (plus bas) appliquées, avec les cas de test qu'elles citent.

## Réalisation (2026-12-25)

### Fichiers
| Fichier | Contenu |
|---|---|
| `src/domaine/modele/batterie.ts` | types `Batterie`, `Cycle`, `EvenementBatterie`, `EtatBatterie`, liste `ETATS_BATTERIE` |
| `src/domaine/batteries/code.ts` | `genererCode`, `estCodeBatterie`, alphabet |
| `src/domaine/batteries/cycles.ts` | `compterCycles`, `dernierCycle`, `annulerDernierCycle` |
| `src/domaine/batteries/charge.ts` | `chargeeDepuis` : marque « chargée » déduite des événements et des cycles |
| `src/domaine/batteries/numeros.ts` | `numeroterSerie`, `verifierNumero` |
| `src/domaine/batteries/etats.ts` | `estProposable`, `batteriesProposees`, `badgeEtat` |
| `src/domaine/batteries/rappels.ts` | `planifierRappels`, `joursAvantRappelValides` |
| `src/domaine/batteries/fuseau.ts` | passage instant / heure locale, injectable pour les tests |
| `src/qr/contenu.ts` | `construireContenuQr`, `lireContenuQr` (dans `src/qr`, comme le prévoit l'architecture §2) |
| `src/domaine/parametres.ts` | section « Batteries » à la fin |
| `src/i18n/fr.json` | bloc `bat` (24 textes) |

Chaque module a son test à côté ; `src/i18n/batteries.test.ts` vérifie les textes.

### Choix faits
- **Une seule notification par jour et par type** (stockage, gonflée), avec toutes les batteries échues. Quand les durées diffèrent, `{jours}` est la plus courte : la phrase reste vraie pour toutes.
- **Heure** : 18 h locale, ou l'heure exacte de l'échéance entre 18 h et 21 h compris ; après 21 h, lendemain 18 h. Jamais avant X jours complets.
- **Échéance passée** : prochain créneau de 18 h, jamais dans le passé, et pas de notification immédiate à chaque ouverture de l'appli.
- **7 jours** comptés à partir du premier rappel, pas d'aujourd'hui : sinon un délai réglé à 7 jours ne laisserait presque aucune relance sans rouvrir l'appli.
- **Jours du calendrier local**, pas 24 h : l'heure ne bouge pas au changement d'heure.
- Délai réglable de 1 à 7 jours ; une valeur hors limites ou absente redonne 2.
- **« +1 » et « -1 »** : une seule fonction, `chargeeDepuis`, à recalculer après chaque cycle ou marquage. Cycle daté exactement comme la charge : la batterie reste chargée.
- **Numéros** : « B-01 » (2 chiffres) quand aucun numéro de la même forme n'existe, sinon le nombre de chiffres déjà utilisé. Le numéro libre proposé est le premier trou à partir de 1, retirées exclues ; « Bleue », sans chiffre, donne « Bleue 2 ».
- État inconnu : non proposé par défaut. Date `chargee_depuis` illisible : pas de rappel (à refuser à l'import, ticket 011).
- `fr.json` : `bat.etat.gonflee` est à la fois un texte et le début de `bat.etat.gonflee.badge`, impossible en JSON imbriqué. Les sous-clés sont écrites à plat (`"gonflee.badge"`) ; i18next et le typage acceptent les clés exactes du PO.
- `{n}` et `{jours}` deviennent `{{n}}` et `{{jours}}` (syntaxe i18next).

### Comment tester
`npx jest src/domaine/batteries src/qr src/i18n`, puis `npm run verifier` et `npm run test:couverture`.

### Résultats (Windows, Node 24.24.0)
- Types : 0 erreur. Lint : 0 erreur, 0 avertissement.
- Tests : **13 suites, 179 tests, tous verts**.
- Couverture `src/domaine` et `src/qr` : 100 % (lignes et branches).
- Tests des batteries rejoués avec la machine réglée sur UTC, Los Angeles et Auckland : verts.
- Textes comparés par script au tableau §6.6 : 24 clés, 0 écart.
- **`npm run verifier` finit en échec sur expo-doctor (19/20)** : 5 paquets Expo ont une version corrective plus récente (`expo`, `expo-linking`, `expo-router`, `expo-splash-screen`, `jest-expo`). Sans lien avec ce ticket (`package.json` et `package-lock.json` identiques à `develop`), non corrigé ici.

### Conditions de vérification
Pas d'écran : thème, police et petit écran sans objet. Rien n'utilise le réseau. Non vérifié sur appareil : fuseau du téléphone et envoi réel des notifications, à essayer au ticket 027.

### Points ouverts
Questions posées au PO, toutes tranchées (réponses ci-dessous) :
1. **Batterie gonflée et chargée** : la fiche ne tranche pas ; le rappel est gardé. Mais le texte ne parle que de stockage : faut-il un texte dédié ?
2. **« 1 jours »** : avec un délai de 1 jour, les textes validés donnent « depuis 1 jours ». Fournir une variante au singulier, ou un délai minimal de 2 jours.
3. **Heure du rappel (18 h) et délai maximal (30 jours)** : valeurs [P] choisies ici, à valider.
4. **« +1 cycle » après le vol** : la fiche ne dit pas s'il retire la marque « chargée ». Sans cela, une batterie vidée en vol continue de déclencher des rappels. À trancher avant 026 et 027.
5. **`glossaire.tension_stockage` et `glossaire.batterie_gonflee`** (§6.6) non ajoutés : leur clé est hors du bloc `bat` et aucun ticket ne porte le glossaire. `bat.tension.basse` non ajouté non plus (proposition non validée).

### Réponses du PO (2026-12-25)

Textes exacts dans `docs/besoins.md` §6.6, règles dans BAT-3 et BAT-5, valeurs dans `docs/sources.md`.

1. **Gonflée et chargée** : exclue du rappel de stockage, y compris du nombre `{n}`. Elle déclenche un rappel dédié, `bat.gonflee.notif.titre` / `.une` / `.plusieurs`, sans mention de stockage. Mêmes échéances, même heure, même relance (changé par le BUG-040 : chaque jour dès le prochain 18 h, sans fin) ; il s'arrête quand la batterie passe en « Retirée ». S'il y a les deux cas le même jour : deux notifications séparées.
   À tester : une bonne et une gonflée chargées le même jour → un rappel de stockage avec n = 1 et un rappel gonflée ; gonflée seule → aucun rappel de stockage.
   Pour 026 et 027 : sur une batterie gonflée ou retirée, ni « Marquer chargée » ni « Mise en stockage ».
2. **« 1 jours »** : le délai de 1 jour est gardé, avec des variantes au singulier : `bat.stockage.notif.une_un_jour` et `bat.stockage.notif.plusieurs_un_jour`, utilisées quand `jours` = 1.
3. **Heure et délai** [P] :
   - 18 h locale : validé, ainsi que l'heure exacte de l'échéance entre 18 h et 21 h (21 h compris) ;
   - corrigé : échéance après 21 h → la batterie compte à partir du lendemain 18 h. Exemple : chargée le lundi à 23 h 50, délai 2 jours → rappel le jeudi à 18 h, « depuis 3 jours » ;
   - corrigé : délai réglable de **1 à 7 jours**, et non 30. Une valeur hors limites redonne 2.
4. **« +1 cycle » retire la marque « chargée »**, et « -1 » la remet avec sa date d'origine si ce cycle l'avait retirée. Règle unique, sans nouveau champ : on prend le dernier événement de type `chargee` ou `stockage` ; si c'est `chargee` et qu'aucun cycle non annulé n'est daté après, `chargee_depuis` = sa date ; sinon vide. Pour que « -1 » fonctionne, « +1 » n'écrit pas d'événement `stockage`.
   À tester : chargée puis +1 → vide ; puis -1 → date d'origine ; chargée, +1, rechargée, -1 → date de la recharge ; chargée, +1, stockage, -1 → vide ; chargée, +1, +1, -1 → vide.
   La fonction pure est à ajouter dans ce ticket ; 009 et 026 l'utilisent. Confirmation à l'écran (026) : `bat.fiche.cycle_note_plus_chargee`.
5. **Glossaire** : `glossaire.batterie_gonflee` va au ticket **024** (choix de l'état) et `glossaire.tension_stockage` au ticket **027** (réglage du rappel), affichés comme aide à cet endroit, sous un bloc `glossaire` de `fr.json`. Pas d'écran glossaire complet au MVP : aucune user story ne le demande. `docs/decoupage.md` est à compléter en ce sens. `bat.tension.basse` reste en attente du porteur.
6. **Deux batteries avec le même `numero`** (question du ticket 009) : **l'appli avertit et laisse faire** [P]. Pas de contrainte d'unicité en base sur `numero` ; seul `code` est unique.
   - Saisie ou modification à la main : `bat.numero.deja_pris` sous le champ, avec le premier numéro libre ; si seules des batteries retirées portent ce numéro, `bat.numero.deja_pris_retiree`. L'enregistrement reste possible. Comparaison sans tenir compte des majuscules ni des espaces autour.
   - Ajout en série : jamais de doublon créé par l'appli. La numérotation continue après le plus grand numéro existant de la même forme, batteries retirées comprises. Exemple : B-01 à B-06 et B-07 retirée → la série commence à B-08.
   - Import : les numéros sont gardés tels quels, jamais refusés ni renumérotés, car ils sont collés sur les batteries.
   - Le scan passe toujours par `code` : un doublon de numéro n'ouvre jamais la mauvaise fiche.
7. **Rappel pour le ticket 009** : `poussee_saisie_g` est la poussée d'**un seul** moteur (réponse 1 du ticket 002) ; la règle `chargee_depuis` ci-dessus s'applique aussi à la base, dans la même transaction que le cycle ajouté ou annulé.

Relevé pendant la relecture, à trancher par le porteur : `bat.etat.a_surveiller.aide` laisse recharger une batterie légèrement gonflée, ce que nos autres textes interdisent. Texte corrigé proposé sous le tableau du §6.6 ; ne rien changer dans `fr.json` avant sa réponse.

### Vérification avec les tables du 009 (commit 555d55a, lecture seule)
La règle « chargée » est faisable sans changer la migration : `evenement_batterie` et `cycle` ont tout ce qu'il faut, et `numero` n'a pas de contrainte d'unicité. Il reste à faire **dans les dépôts du 009** :
- `cycles.ajouter` et `cycles.annulerDernier` ne touchent pas `chargee_depuis` : le recalculer avec `chargeeDepuis` dans la même transaction (`ajouter` n'en ouvre pas aujourd'hui) ;
- `listerEvenements` rend le plus récent d'abord, alors que `chargeeDepuis` attend l'ordre d'enregistrement pour départager deux dates égales : inverser la liste. Même remarque pour `cycles.lister` avec `dernierCycle` ;
- `marquerChargee(id, depuis)` écrit `chargee_depuis` directement : avec une date passée, antérieure à un cycle ou à une mise en stockage, la valeur contredit la règle. La recalculer aussi, ou refuser cette date.

Pour les autres tickets :
- 009 : `nom`, `c`, `marque`, `date_achat`, `prix_centimes`, `poids_g` peuvent être `null` ; `s`, `capacite_mah`, `numero` et `code` sont obligatoires ; `annule` vaut 0 ou 1 comme en base. À aligner avec la migration.
- 024 : pour un ajout en série, ajouter chaque code tiré à `codesExistants` avant le suivant.
- 024 à 028 : placer les nouveaux textes sans réécrire les sous-clés à plat de `bat.etat`.
- 026 : dans `bat.fiche.cycle_note_plus_chargee`, `{n}` est le nombre de cycles après le « +1 » (`compterCycles`).

## Revue + QA (2026-12-25)

**Verdict : vert.** Aucun point bloquant, aucune correction exigée avant la fusion. Relu : `feature/010-regles-batteries` (d76d456), passe faite sur `qa/010-regles-batteries`. Code de production non modifié.

### Commandes (Windows)
- Types : 0 erreur. Lint : 0 erreur, 0 avertissement.
- Tests : **14 suites, 219 tests verts** (179 du développeur, 40 ajoutés en QA).
- Couverture `src/domaine` et `src/qr` : 100 % (lignes et branches).
- Tests des batteries, du QR et des textes rejoués avec la machine sur UTC, Paris, Los Angeles, Auckland et Lord Howe : verts, décalage horaire contrôlé dans Jest.
- `expo-doctor` : 19/20, seule cause : les 5 versions correctives d'Expo déjà connues (`package.json` et `package-lock.json` identiques à `develop`).

### Critères d'acceptation
1. [x] Types : champs de `batterie`, `cycle` et `evenement_batterie` comparés un à un à l'architecture §4.
2. [x] QR : 19 contenus refusés sans exception (tronqués, préfixe doublé, pleine chasse, émojis, caractère invisible, octet nul, 100 000 caractères). Alphabet de 32 caractères sans 0/O ni 1/I ; chaque caractère sort 8 fois sur les 256 octets, donc sans biais. Collisions : nouveau tirage, erreur au bout de 100.
3. [x] Cycles : « -1 » annule sans effacer, ne fait rien à zéro. `chargeeDepuis` comparée à un simple compteur sur les 16 384 suites possibles de 7 actions : aucun écart. Dates égales testées.
4. [x] États : gonflée et retirée non proposées, badge pour chacune. L'affichage est au ticket 024.
5. [x] Rappels : délais de 1 et 7 jours, 21 h pile et juste après (y compris les veilles de changement d'heure de mars et d'octobre), minuit, échéance passée, durées différentes, 7 rappels au plus par type. Règles revérifiées sur 1 050 parcs tirés au hasard dans 7 fuseaux (de UTC-11 à UTC+14).
6. [x] Textes : 24 clés identiques mot pour mot à §6.6, vérifié désormais par un test permanent. Singulier et pluriel corrects ; avec 0 batterie, aucun rappel.
7. [x] Tests en tableaux, couverture au-dessus de 95 %.
8. [x] Aucun import React ou Expo dans `src/domaine` (lint), aucune dépendance ajoutée.
9. [x] Réponses du PO appliquées, cas cités présents dans les tests.

Sécurité : sur les 64 compositions d'un parc de 3 batteries chargées, aucun texte de stockage ne vise une gonflée, et une retirée n'apparaît dans aucun rappel.

### Contre-épreuves
14 modifications du code ou des textes, une par une : chacune fait échouer au moins un test, puis est annulée (`git diff` vide).

| Modification | Tests en échec |
|---|---|
| 21 h pile exclue | 5 |
| gonflée comptée dans le stockage | 13 |
| retirée comptée dans le stockage | 10 |
| rappels passés gardés | 9 |
| durée la plus longue affichée | 8 |
| 24 h au lieu de jours locaux | 4 |
| 8 jours planifiés | 32 |
| cycle annulé compté | 6 |
| cycle à la date de la charge retire la marque | 1 |
| égalité de dates entre cycles inversée | 1 |
| tirage biaisé (modulo 31) | 2 |
| zéros en tête perdus | 3 |
| code du QR non contrôlé | 12 |
| texte de sécurité modifié | 1 |

### Remarques
**Bloquant** : aucune.

**Important, non bloquant** :
- `planifierRappels` classe un état **inconnu** dans le rappel de **stockage** (essayé avec « Gonflée » au lieu de `gonflee`), alors que `estProposable` l'écarte. Le typage l'empêche dans l'appli, mais pas une donnée importée ou une base abîmée. Correction proposée : filtrer avec `estProposable(etat)`, plus un test ; à défaut, refuser tout état inconnu à la lecture (011 et 035).

**Mineur** :
- Numéros de plus de 9 chiffres ignorés : avec `B-999999999` et `B-1000000000`, la série propose `B-1000000000`, déjà pris ; même effet possible sur le numéro libre. Cas très improbable, le code du QR reste unique.
- ADR 0008 et architecture §9 disent « au plus 7 jours d'avance » ; le code planifie 7 jours à partir du premier rappel, donc jusqu'à environ deux semaines d'avance avec un délai de 7 jours. Choix justifié plus haut, à confirmer par l'architecte et à écrire dans l'ADR.
- `B-1` et `B-01` ne sont pas signalés comme doublons : conforme à la réponse 6 du PO, à savoir pour 024.
- Sous Git Bash, `TZ=... npx jest` est **sans effet** sur ce poste : fixer `TZ` depuis Node (voir `docs/tests.md`).

Aucun secret ni mention d'IA dans le diff et les messages de commit.

### Non vérifié
- **Non vérifié sur appareil** : fuseau du téléphone, envoi réel des notifications (027), scan (026).
- `expo export` non lancé (aucun écran n'utilise encore ce code) ; `expo-doctor` non rejoué sur `develop` ; CI non exécutée (pas de dépôt distant).
- Hors périmètre : raccord avec les dépôts du 009 (035), texte « À surveiller » (en attente du porteur).
