# 018 — Comparer deux builds

> **Validé par le porteur le 2026-12-25** : maquette, comparaison sans gagnant (D24).

- Taille : S — Écran : oui — US : CAL-6 (parent P1)
- Dépend de : 016. De préférence après 017 ; avant lui, la bande « Compatibilité » est absente et s'ajoute au 017.
- Statut : **terminé** (2026-12-26), revue + QA verte, fusion acceptée par le porteur — **Résultat de l'essai sur Galaxy S25 non précisé** : critères d'appareil encore ouverts

## But
Choisir entre deux builds en les lisant côte à côte, sur un écran étroit.

Références : `docs/design/maquettes-016-018.md` §2, §5, §6 et §8 ; planche, partie « Comparaison ».

## Dans ce ticket
1. « Comparer avec un autre build », depuis les résultats et le menu « … » du build.
2. Choix de l'autre build ; en changer depuis les noms en tête.
3. Bandes : poussée/poids, temps de vol, poids, prix, compatibilité.

## Règles
- **Mêmes valeurs que l'écran des résultats** : mêmes calculs, mêmes arrondis, mêmes mots. La qualité de l'estimation est écrite sous chaque valeur : un temps lu dans un tableau et un temps très approximatif ne se valent pas.
- **Même style de vol des deux côtés**, celui du premier build au départ. Le changer ici ne modifie aucun build.
- **Sans gagnant** : ni couleur, ni flèche, ni écart calculé, ni ordre selon le résultat.
- **Temps affiché, même d'un seul côté** : `cal.temps_vol.securite` sous la bande, sans dépliage.
- **Compatibilité** : niveau le plus grave et son nombre, puis le nombre de contrôles non vérifiés s'il y en a, quelle qu'en soit la cause. Jamais les seuls « contrôles OK » quand il reste du non vérifié.
- **Rien n'est enregistré**, sauf « Dupliquer ce build », qui suit la règle du 015.

## Textes
Ceux du §6 de la maquette, mot pour mot.

## Critères d'acceptation

### Vérifiés par des tests
- [x] Pour chaque build, les valeurs sont celles de son écran de résultats, au même style de vol.
- [x] Changer de style change les deux colonnes ; les deux builds gardent leur style en base.
- [x] Premier build sans style de vol : `cal.temps_vol.style_manquant`, puis le choix vaut pour les deux.
- [x] Un temps d'un côté, « Non calculé » de l'autre : la phrase de sécurité est là. Aucun temps : elle est absente.
- [x] Un build avec 1 alerte orange et 2 contrôles non vérifiés : « 1 à vérifier » et « 2 non vérifiés ». Un build sans alerte avec 2 non vérifiés : « 2 non vérifiés », en gris.
- [x] Build incomplet : proposé dans la liste, « Donnée manquante » dans sa colonne, « Voir ce build » ouvre ses résultats.
- [x] Un seul build : `build.comparer.vide` et « Dupliquer ce build ».
- [x] Le build de départ n'est pas proposé dans la liste. Build supprimé entre-temps : retour à la liste.
- [x] Aucun style ni texte ne distingue la meilleure valeur, y compris pour le lecteur d'écran.
- [x] Lecture par bande, puis par colonne, avec le nom du build et la qualité.
- [x] Pièces du pilote illisibles : erreur et « Réessayer », aucun chiffre.
- [x] Aucun texte en dur ; zones tactiles ≥ 48 × 48 ; `npm run verifier` et l'export Android + iOS passent.

### Vérifiés sur le Galaxy S25 Ultra, avant la PR
- [ ] Dupliquer un build, changer la batterie, comparer les deux.
- [ ] À 360 et à 320 de large, police normale : aucune valeur coupée ni superposée (en navigateur si le téléphone ne permet pas ces largeurs).
- [ ] Police au maximum : une colonne, chaque valeur porte le nom de son build.
- [ ] Les noms restent visibles en défilant, police normale.
- [ ] Captures nuit et terrain jointes pour le porteur.

## Hors périmètre
Plus de deux builds, comparer un quad ou deux pièces, écarts chiffrés, note ou classement, partage, enregistrement d'une comparaison.

## Réalisation (2026-12-26)

**Non vérifié sur appareil.** Essai sur le Galaxy S25 Ultra à faire avant la PR.

### Ce qui est fait
- « Comparer avec un autre build » en bas des résultats et dans le menu « … » du build ; choix de l'autre build ; comparaison en cinq bandes. Un appui sur un nom en change, à gauche comme à droite.
- Aucun calcul ni règle copiés : `calculerResultats` (016) et `preparerCompatibilite` (017) sont appelés avec le même style de vol des deux côtés. Aucune bibliothèque ajoutée.
- Rien n'est enregistré, sauf la copie. Écrans cachés en version diffusée par la garde du 015.

### Fichiers
- Écrans : `app/build/[id]/comparer/index.tsx` (choix) et `[autre].tsx` (comparaison).
- Interface : `src/ui/builds/comparaison.ts` (préparation), `BlocComparaison.tsx`, `navigation.ts`, `MenuBuild.tsx`.
- Extraits de fichiers existants, sans changer ce qu'ils montrent : `ChoixStyle` et `lectureTemps` (`BlocTemps`), `nombreSansPrix` (`BlocTotal`), `useBuilds` (liste des builds).
- `Ecran.tsx` : `fixe`, l'élément qui reste en haut pendant le défilement.
- `index.tsx` du build : « Builds » mène toujours à la liste.
- `resultats.tsx` : le bouton, et « Pièces » mène toujours aux pièces de ce build. Avant, depuis une comparaison, « Pièces » et « Choisir les pièces » y seraient revenus.
- Tests : `src/ui/builds/comparaison.test.ts`, `tests/ui/comparer.test.tsx`, `tests/i18n/textes-resultats.test.ts`.

### Comment tester
`npm run verifier`, puis dans l'appli : dupliquer un build, changer la batterie de la copie, menu « … », « Comparer avec un autre build ». Changer le style, puis chaque nom.

Types, lint, expo-doctor (20/20) et export Android + iOS verts. Avec le 017 corrigé et les réponses du PO : 154 suites, 6 596 tests réussis. Captures web nuit et terrain à 412, 360 et 320, police × 2 à 412 et 320 : aucun débordement.

Contre-épreuve : huit défauts introduits un par un, chacun fait échouer au moins un test, puis code rétabli. Style propre à chaque build, style du second à droite, style écrit dans le build, contrôles en attente tus, non vérifiés tus à côté d'une alerte, OK dits avec des non vérifiés, une valeur en vert, phrase de sécurité seulement avec deux temps. Puis six autres sur les réponses du PO : « Builds » en simple retour, « Builds » qui empile la liste, « À choisir » absent si tous les prix sont connus, présent sur un build complet, non lu, non écrit.

### Réponses du PO (2026-12-26)

| Sujet | Décision |
|---|---|
| Rôle vide non compté, sous le poids | gardé. **À montrer au porteur avec les captures** |
| Noms en tête en police agrandie | gardés, non fixes. **À montrer au porteur** |
| `build.comparer.changer.a11y` | « {nom}, changer de build » accepté |
| `cal.nav.retour` | « Retour » accepté |
| Rapport trop faible | étiquette neutre : « Insuffisant » est écrit et lu |
| Choix du style sans aucun temps | masqué ; affiché si le premier build n'a pas de style |
| « Builds » en haut des pièces | mène toujours à la liste ; le retour du téléphone revient à la comparaison |
| Prix d'un build incomplet | « À choisir : … » sous le prix, dans la comparaison seulement. **À montrer au porteur** |

Critères ajoutés, vérifiés par des tests :
- [x] Comparaison, « Voir ce build », « Pièces », « Builds » : la liste, et plus aucun build ouvert dessous. Retour du téléphone : la comparaison.
- [x] D'un build à l'autre plusieurs fois : le téléphone remonte les écrans dans l'ordre, sans boucle.
- [x] Quitter par « Builds » garde un nom en cours de saisie et efface un build neuf resté vide (tests du 015).
- [x] Rapport sous 2, puis sous 1 : « Insuffisant » écrit et lu.
- [x] Quatre rôles nommés, cinq comptés, toutes les pièces choisies avec un prix, rôle intégré, build complet, aucun prix ; lu avec le nom et le prix.
- [x] À 320 et 320 police × 2 : rien de coupé ni superposé (captures web).
- [ ] Défilement de la liste retrouvé après « Builds » : à voir sur le Galaxy.

### Points d'attention pour la revue
- `compterControles` : les contrôles en attente d'une pièce comptent parmi les non vérifiés.
- Le retour depuis la comparaison ne repasse pas par le choix (`dismissTo`).
- Le style choisi reste quand on change un nom ; sans choix, c'est celui du build de gauche.

## Revue + QA (2026-12-26)

**Verdict : rouge**, pour un seul défaut, important. Tout le reste est vert ; rien n'empêche un essai sur le téléphone. Relu : le 018 seul (f8a3a0f). Suite lancée sur la réunion avec la QA du 017 et `develop` (4378d36).

| Contrôle | Résultat |
|---|---|
| Tests | 158 suites, 6 795 tests verts, dont 5 ajoutés par la QA (`tests/ui/comparer-revue.test.tsx`) ; l'un est en `.failing` : il décrit le défaut |
| Types, lint, export Android + iOS | verts |

### À corriger
**Important : une poussée saisie pour d'autres pièces n'est pas signalée.** Les résultats écrivent « À vérifier. Tu as changé le moteur, l'hélice ou la tension depuis cette saisie… » sous le rapport ; la comparaison montre le même chiffre sans cette réserve, à l'écran comme au lecteur d'écran. Seul « estimation d'après ta saisie » reste. C'est le parcours que l'écran propose : dupliquer, puis changer une pièce ; la copie garde la poussée saisie. Exemple : build 5 pouces à 1 500 g saisis, copie avec un moteur F1404 : « 13,5:1, Très nerveux » face à « 11,3:1 ».

Proposition : sous la valeur, comme « À choisir » sous le prix, une courte réserve lue avec le nom du build. Texte, couleur (« ni couleur ») et place à fixer par le PO. `pret.pousseeAVerifier` donne déjà l'information. Le résumé sous les pièces (015/016) ne le dit pas non plus : à trancher en même temps. Une fois corrigé, retirer `.failing`.

**Mineur** : « Non comptés dans le poids… » se lit juste après le poids de sa colonne, mais sans le nom du build, contrairement à « À choisir ».

### Vérifié
- **40 paires de builds de vraies pièces au hasard** (trous, pièces introuvables, deux batteries, lest, prix, poussée saisie), comparées à ce qu'affiche l'écran des résultats au même style : rapport, étiquette, temps, poids, prix, qualités, rôles non comptés et comptes identiques. « Insuffisant », « Non calculé », un seul temps et non vérifiés rencontrés.
- Phrase de sécurité une fois dès qu'un temps est affiché, absente sinon.
- Base identique avant et après chaque comparaison, changement de style compris.
- Même build des deux côtés : jamais proposé, en changeant 12 fois de nom à gauche ou à droite ; un seul retour quitte ensuite la comparaison.
- Build modifié ou renommé entre-temps : colonne à jour au retour ; supprimé : la liste.
- Double appui sur un build proposé, « Pièces » et « Builds » : une seule navigation. Allers-retours et pile : tests du développeur relus.
- Morceaux extraits (`BlocTemps`, `BlocTotal`, `useBuilds`, `Ecran`) : code déplacé sans changement ; `fixe` absent ailleurs ; tests du 015 et du 016 verts.
- Sans gagnant : aucun mot, aucune couleur ; seule la bande Compatibilité garde ses couleurs d'état.
- Planches 412, 412 × 2, 360, 320, 320 × 2 et entrées : ni coupure ni superposition (360 et 412 × 2 vues en nuit, 320 × 2 en terrain).

**Contre-épreuves** : 5, chacune suivie d'un échec, code rétabli. Contrôles en attente tus, style propre à chaque build, même build proposé, sécurité seulement avec deux temps, comparaison empilée.

**Non vérifié** : essai sur le Galaxy S25 Ultra, TalkBack, défilement de la liste retrouvé après « Builds ».

## Correction après la QA (2026-12-26)

Décision du PO : la poussée saisie pour d'autres pièces est signalée dans la comparaison et dans le résumé sous les pièces, par `cal.poussee.saisie_a_verifier_court`. **Deux lignes de plus sur des écrans validés : à montrer au porteur.**

- `BlocComparaison.tsx` : réserve sous la qualité du rapport, selon `resultats.aVerifier`. `Cellule` lit désormais toute réserve, même quand `lecture` est fourni. « Non comptés dans le poids… » devient une réserve : lu avec le nom du build et son poids.
- `ResumeBuild.tsx` : même ligne sous la mention de qualité.
- `BlocTotal.tsx` : `texteNonComptes`, extrait de `NonComptes`.

Critères du PO :
- [x] Autre moteur, autre hélice ou autre S dans la copie : réserve dans sa colonne seulement. Autre batterie de même S : aucune.
- [x] « La garder », ou l'ancienne pièce remise : la réserve disparaît. Dans le résumé, le test remet l'ancienne pièce ; « La garder » y est lu de la même donnée.
- [x] Sans rapport affiché : aucune réserve.
- [x] Lecture : nom, rapport, étiquette, qualité, réserve, une seule fois ; « Non comptés… » une seule fois, avec le nom.
- [x] Résumé : apparaît au retour du choix d'un moteur, sans ouvrir les résultats.
- [x] Ni couleur ni icône.
- [x] À 320 et 320 police × 2 : rien de coupé ni superposé, comparaison et résumé (captures web).
- [x] Test de la QA actif, sans `.failing`.

Le test au hasard de la QA attend maintenant « Non comptés… » dans la lecture du poids.

158 suites, 6 804 tests réussis ; types, lint et export Android + iOS verts.

Contre-épreuve : neuf défauts, huit détectés, code rétabli. Réserve non lue, absente, toujours là ou orange dans la comparaison ; « Non comptés… » absent ; réserve absente, toujours là ou orange dans le résumé. Le neuvième, le résumé sans la condition « rapport affiché », ne change rien aujourd'hui : avec une poussée saisie, le rapport ne manque que si le poids manque, et tout le bloc est alors masqué. La condition reste, par prudence.

**À relire** : « Non comptés… » est 4 points plus près de la qualité qu'avant, comme « À choisir » sous le prix.

**Non vérifié sur appareil**, TalkBack compris.

## Relecture de la correction (2026-12-26)

**Verdict : vert.** Relu : `78e5517...3f65d43`. Suite lancée sur la réunion avec `develop` (catalogue .22). Les critères du PO sont tenus.

| Contrôle | Résultat |
|---|---|
| Tests | 160 suites, 6 879 tests verts, dont 1 ajouté |
| Types, lint, export Android + iOS | verts |

- **Réserve présente si et seulement si les résultats montrent leur avis à côté d'un rapport** : le tirage au hasard (40 paires) change maintenant une pièce après la saisie, et compare les résultats, la comparaison et le résumé sous les pièces.
- **« La garder »**, touché dans les résultats : la réserve quitte la comparaison, puis le résumé (test ajouté, il manquait).
- **Lecture** : la réserve et « Non comptés… » une seule fois, avec le nom du build.
- **Test au hasard** : attente du développeur plus stricte qu'avant, pas affaiblie.
- **Planches** 412 et 320 × 2, nuit et terrain : ni coupure ni superposition.
- **Contre-épreuves** : 3, chacune suivie d'un échec, code rétabli. Réserve absente de la comparaison, toujours là dans le résumé, écrite mais non lue.

**Corrigé dans la passe** (commit séparé) : quand le poids tombait entre deux dixièmes, l'écran montrait « 403 g » et le lecteur d'écran disait « 402,9 grammes ». Il lit maintenant le nombre affiché. Défaut du 018, manqué à la première passe.

**Non vérifié** : essai sur le Galaxy S25 Ultra, TalkBack, défilement de la liste retrouvé après « Builds ».
