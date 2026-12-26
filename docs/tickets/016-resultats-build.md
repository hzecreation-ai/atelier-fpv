# 016 — Résultats du build

> **Validé par le porteur le 2026-12-25** : maquette, résultats sur un écran à part et résumé sous la liste des pièces (D23).

- Taille : M — Écran : oui — US : CAL-2, CAL-3, CAL-4 (parent P1)
- Dépend de : 015, **046** (contexte d'une poussée saisie), 002, 003, 038, 040. À passer avant 017 et 018.
- Statut : **terminé** (2026-12-26), revue + QA verte, fusion acceptée par le porteur — **Résultat de l'essai sur Galaxy S25 non précisé** : critères d'appareil encore ouverts

## But
Savoir vite si le build tient la route : poussée/poids, temps de vol, poids, prix, sans croire à un chiffre plus précis qu'il n'est.

Références : `docs/design/maquettes-016-018.md` §2, §3, §6 et §8 ; planche, partie « Résultats » ; `docs/besoins.md` §7 ; fiche 046.

## Dans ce ticket
1. Résumé en bas de l'écran du 015, et « Voir les résultats ».
2. Écran des résultats : rapport et graduation, temps de vol, style de vol, poids, prix.
3. Page « D'où viennent ces chiffres ? ».
4. Saisir, changer, retirer, garder une poussée.

**Arrivent plus tard** : rappel d'alerte et « Compatibilité » (017), « Comparer » (018), « Valider en quad » (020).

## Règles
- **Aucun calcul dans l'écran** : valeurs, qualités et textes viennent de `src/domaine`. L'écran lit `alerte` d'abord, `qualite` ensuite.
- **Temps de vol et sécurité** : `cal.temps_vol.securite` est visible sous chaque temps affiché, sans dépliage ni délai, en couleur `texte`. Il n'est masqué que si aucun temps n'est affiché.
- **Arrondi du temps** [P] : bas et haut aux 10 secondes **inférieures** ; sous 1 minute, à la seconde inférieure. Jamais vers le haut, sans perdre 10 secondes sur un bruit de calcul. Bornes égales : une seule valeur. La valeur centrale n'est pas affichée.
- **Rapport** : une décimale, deux si l'arrondi change l'étiquette. **Sous 1** (PO, 2026-12-26, [P]) : deux décimales, jamais plus de « 0,99:1 ».
- **Style de vol** : « Freestyle » écrit à la création d'un build [P], visible et modifiable ; enregistré à l'appui. Un build sans style affiche `cal.temps_vol.style_manquant`.
- **Donnée manquante** : jamais 0 ni tiret seul. La liste de ce qui manque n'apparaît qu'une fois.
- **Poussée saisie** : celle d'un seul moteur ; elle passe avant le tableau.
- **Saisir une poussée demande un moteur choisi** et retrouvé (PO, [P]). Sans lui, ni « Saisir la poussée » ni « Saisir ma propre poussée » : l'écran cite le moteur parmi ce qui manque. Hélice et batterie ne sont pas exigées.
- **Une valeur déjà saisie reste modifiable et retirable**, même si le moteur a été retiré depuis. Un build neuf vidé puis quitté est effacé, poussée comprise.
- **Poussée à vérifier** (règles et données : 046) : l'avis vient si le moteur, l'hélice ou le S a changé depuis la saisie, et le chiffre reste. Il part si l'ancienne pièce revient ou après « La garder ». Pas d'avis pour un rôle vide. Cet écran affiche seulement ce que le 046 lui dit.
- **Poussée peu plausible** [P] : `cal.poussee.douteuse`, sans bloquer, au-delà du double du tableau. Sans tableau : si le rapport dépasserait 15:1 (poids connu), ou au-delà de 4 000 g.
- **Valeurs du pilote** : celles de ses corrections (D18). Si elles ne peuvent pas être lues, aucun résultat n'est affiché : `perso.erreur` et « Réessayer ».
- **Prix** : seulement ceux entrés par le pilote.
- **Mise à jour immédiate** : tout est recalculé à chaque changement, sans indicateur de chargement.

## Textes
Ceux du §6 de la maquette, mot pour mot. `cal.temps_vol.tableau_incertain` change dans `fr.json` : son paramètre `repli_min` n'est plus affiché. Une poussée hors des limites d'enregistrement affiche `perso.valeur.hors_limites` (014).

## Critères d'acceptation

### Vérifiés par des tests
- [x] Choisir une autre batterie change le résumé dès le retour à la liste, sans autre appui. Le résumé n'affiche aucun temps de vol.
- [x] Les builds d'exemple du §8 de la maquette donnent, dans l'écran, les valeurs du moteur de calcul.
- [x] 3,52 à 6,11 min : « 3 min 30 à 6 min ». 1,98 à 5,93 min : « 1 min 50 à 5 min 50 ». 3,5 min exactement : « 3 min 30 ». 0,99 min : « 59 s ».
- [x] Sur une série de temps, la valeur affichée ne dépasse jamais la valeur calculée, au bruit de calcul près.
- [x] Rapport 1,96 : « 1,96:1 », « Insuffisant » ; 8,04 : « 8,04:1 », « Très nerveux… » ; 9,67 : « 9,7:1 ».
- [x] Chaque temps affiché, écran et page des explications, est suivi de `cal.temps_vol.securite`, dans les deux modes. Aucun temps : la phrase est absente.
- [x] Nouveau build : « Freestyle » choisi. « Vol calme », « Freestyle », « Course » : la fourchette baisse à chaque fois ; le style est retrouvé à la réouverture.
- [x] Un build créé puis quitté sans rien toucher est toujours effacé (015), malgré le style écrit d'office.
- [x] `ne_vole_pas`, `au_dela_tableau`, `non_calculable`, `plusieurs_batteries`, `style_manquant`, `correction_invalide` : le texte seul à la place du temps, sans « Donnée manquante » ni « Il manque : ». `courant_inconnu` : le texte, puis la donnée citée.
- [x] Build vide : `cal.vide`, ni groupe ni graduation. Une pièce manquante est citée une seule fois.
- [x] Récepteur absent : cité sous le poids, sans dépliage.
- [x] Aucun prix, build complet : `cal.prix.manquant` et `cal.prix.aide`. Un prix manquant : `cal.prix.sans_prix`.
- [x] Poussée inconnue : « Saisir la poussée ». 1650 saisi : « Soit 6 600 g pour les 4 moteurs. » avant validation, puis « estimation d'après ta saisie ».
- [x] Tableau à 1 685 g : 3 370 sans avertissement, 3 371 avec. Sans tableau, build de 700 g : 2 625 sans, 2 626 avec. Dans tous les cas, « Utiliser cette poussée » enregistre.
- [x] Vide, 0 ou « abc » : champ en erreur, rien d'enregistré.
- [x] Hélice changée après une saisie : « À vérifier », la valeur saisie, « La garder » et « La changer » ; le rapport reste affiché. Ancienne hélice reposée : l'avis part. « La garder » : il ne revient pas à la réouverture. Hélice retirée : pas d'avis.
- [x] « Retirer ma valeur » revient au tableau s'il existe.
- [x] `tableau_incertain` : le texte ne cite aucun temps, donc rien ne dépasse le haut affiché.
- [x] Pièces du pilote illisibles : erreur et « Réessayer », aucun chiffre.
- [x] Lecteur d'écran : `cal.rapport.a11y` et `cal.temps.a11y` lus avec leur qualité.
- [x] Build vide, ou avec un châssis seul : aucune saisie de poussée proposée.
- [x] Moteur sans tableau, sans hélice ni batterie : « Saisir la poussée » est proposé, et la valeur est retrouvée à la réouverture.
- [x] Poussée saisie puis moteur retiré, avec un châssis dans le build : la valeur reste, et peut être retirée.
- [x] Pièce introuvable : « caméra : pièce introuvable », sans deuxième phrase, une seule fois, avec « Choisir les pièces ». Dans la liste des pièces : « Pièce introuvable. Choisis-en une autre. » Rôle vide : « pièce non choisie ».
- [x] Le groupe des trois styles se nomme « Style de vol », même sans style choisi.
- [x] Moteur avec tableau, puis hélice que le tableau ne couvre pas : « Saisir la poussée » apparaît.
- [x] Rapport sous 1, au résumé, aux résultats, au lecteur d'écran et aux explications : 0,94 : « 0,94:1 » ; 0,996 : « 0,99:1 » ; 1 : « 1,0:1 ». Étiquette « Insuffisant ».
- [x] Poussée 799,6 g et poids 800 g : les deux masses du texte « ne pourrait pas décoller » sont différentes.
- [x] Aucun texte en dur ; zones tactiles ≥ 48 × 48 ; `npm run verifier` et l'export Android + iOS passent.

### Vérifiés sur le Galaxy S25 Ultra, avant la PR
- [ ] Composer un 5 pouces, changer de batterie trois fois : le résumé suit sans attente visible.
- [ ] La phrase de sécurité se lit sans dépliage, police normale et au maximum, nuit et terrain.
- [ ] Saisir une poussée : clavier numérique, total et bouton visibles clavier ouvert.
- [ ] Rapport lisible en plein soleil, en mode terrain.
- [ ] TalkBack : « Style de vol » est annoncé avec les trois choix.
- [ ] Police au maximum : le champ de la poussée reste lisible, unité « g » comprise.
- [ ] Captures nuit et terrain jointes pour le porteur : résultats complets, donnée manquante, poussée à vérifier, explications.

## Technique
- `tempsVol` ne rend pas l'explication du courant : la page des explications appelle aussi `courantStationnaire`.

## Hors périmètre
Enregistrement du contexte d'une poussée (046), alertes (017), comparaison (018), « Valider en quad » et fiche quad (020), correction d'après de vrais vols, plusieurs batteries, partage.

## Réalisation (2026-12-26)

**Non vérifié sur appareil.** Essai sur le Galaxy S25 Ultra à faire avant la PR.

### Ce qui est fait
- Résumé (poussée/poids et poids) et « Voir les résultats » sous la liste des pièces. En police agrandie, il passe en fin de liste.
- Écran des résultats, page « D'où viennent ces chiffres ? », écran de saisie de la poussée.
- « Freestyle » écrit à la création d'un build.
- Aucun calcul existant modifié. Un ajout dans le domaine : `estPousseeDouteuse` et ses seuils (`POUSSEE_DOUTEUSE`).
- Écrans cachés en version diffusée par la garde du 015. Aucune bibliothèque ajoutée.

### Fichiers
- Écrans : `app/build/[id]/` (`resultats`, `origine`, `poussee`, `index`, `_layout`).
- Interface : `src/ui/builds/` (`resultats.ts` prépare l'affichage ; `BlocRapport`, `BlocTemps`, `BlocTotal`, `Graduation`, `Manques`, `ResumeBuild`).
- Partagés touchés : `ControleSegmente` (aucun choix possible, nom du groupe), `nombres.ts`, `pieces/saisie.ts` (export), `jetons.ts`, `parametres.ts`, `fr.json`.
- Tests : `src/ui/builds/resultats.test.ts`, `src/domaine/calcul/poussee-douteuse.test.ts`, `tests/ui/resultats.test.tsx`, `tests/ui/bloc-temps.test.tsx`, `tests/i18n/textes-resultats.test.ts`.

### Comment tester
`npm run verifier`, puis dans l'appli : composer un build, changer la batterie, « Voir les résultats », changer le style. Avec un moteur sans tableau (XING2 2306 1755KV), saisir 1650, puis changer l'hélice.

Résultat, réponses du PO comprises : 120 suites, 5 157 tests réussis ; types et lint verts. Expo-doctor (20/20) et export Android + iOS verts avant ces réponses, pas relancés depuis. Pas de contre-épreuve faite.

### Réponses du PO (2026-12-26)

| Sujet | Décision |
|---|---|
| Pièce introuvable | texte court : `cal.manquant.piece_introuvable`. Le texte long reste dans la liste des pièces |
| Lecteur d'écran | le groupe des trois styles s'appelle « Style de vol » (`cal.style_vol.a11y`) |
| Moteur sans tableau et hélice ou batterie absente | accepté : « Saisir la poussée » en second bouton, sous « Choisir les pièces » |
| Moteur avec tableau et hélice ou batterie absente | accepté : la saisie n'est pas proposée ; elle l'est si le tableau ne couvre pas l'hélice choisie |
| Prix d'un build incomplet, sans aucun prix | accepté : « Donnée manquante » seul |
| Temps de moins d'une seconde | accepté : texte `non_calculable`, jamais « 0 s » |
| Choix du style | accepté : montré seulement avec un temps, ou s'il manque |
| Menu « … » | supprimé de cet écran, il est sur la liste des pièces. **À signaler au porteur avec les captures** : la maquette validée le montrait ; il est retiré de la planche `maquettes-016-018.html` |

### Retouche après la QA (2026-12-26)
- **Rapport sous 1** : règle du PO dans `texteRapport`, seul endroit où le rapport s'écrit (résumé, résultats, lecteur d'écran, titre de « D'où viennent ces chiffres ? »). `formaterRapport` est supprimé.
- **« Ne pourrait pas décoller »** : les deux masses gagnent des décimales jusqu'à différer (`decimalesDistinctes`, `courant.ts`, partagé avec les textes du tableau). Aucun calcul changé.
- **Limite connue** : le moteur arrondit le rapport au millionième. Une poussée inférieure au poids de moins d'un demi-millionième (0,0004 g pour 800 g) s'écrit encore « 1,0:1 ».
- 123 suites, 5 412 tests réussis ; types et lint verts.

### Points d'attention pour la revue
- `alerte` est lue avant `qualite` : `afficherTemps` dans `resultats.ts`.
- Un rapport gagne des décimales si l'arrondi change l'étiquette ou donne 0 (1,996 reste « 1,996 »).
- Les guillemets peuvent passer seuls à la ligne en police agrandie, comme dans toute l'appli (déjà noté au 015).
- La confirmation à la fermeture de « Divers », demandée par le PO le même jour, relève du 015 : pas faite ici.
- Captures dans un navigateur, nuit et terrain, à 412, 360 et 320, et en police × 2 à 412 et 320.

## Revue + QA (2026-12-26)

**Verdict : vert.** Relu : 721c7eb et les réponses du PO (5be809b), réunis avec `develop`, 046 et 047.

| Contrôle | Résultat |
|---|---|
| Tests | 123 suites, 5 395 tests verts, dont 23 ajoutés par la QA (`tests/ui/resultats-revue.test.tsx`) |
| Types, lint, export Android + iOS, `expo-doctor` | verts (20/20) |

**Chiffres recalculés hors du code de l'appli**, avec les seules données du catalogue et `docs/besoins.md` §7. Résumé, résultats et explications affichent ces valeurs :

| Build, sans divers | Rapport | Poids avec / sans batterie | Vol calme | Freestyle | Course |
|---|---|---|---|---|---|
| Whoop 65 mm, BetaFPV 0702 Racing 2026 (041-9) | 6,7:1 | 21,3 / 14,5 g | 3 min 10 à 9 min 40 | 1 min 50 à 5 min 40 | 1 min 10 à 3 min 50 |
| 3,5 pouces 4S, T-Motor F1404 2900KV | 6,2:1 | 225,7 / 165,7 g | 6 min à 10 min 20 | 3 min 30 à 6 min 10 | 2 min 20 à 4 min 10 |
| 5 pouces 6S, XING2 2207 1855KV | 12,7:1 | 532,2 / 329,2 g | 7 min 40 à 13 min 20 | 4 min 30 à 8 min | 3 min à 5 min 20 |

**Vérifié aussi**
- Moteur, hélice ou batterie introuvable ou absent, châssis absent : quatre fois « Donnée manquante », aucun chiffre, même avec une poussée saisie ; la pièce est citée une fois.
- Poussée saisie : virgule, point, espace, 0, négatif, texte, valeur énorme, total des quatre ; changement de moteur, d'hélice et de S ; même S avec une autre batterie, sans avis ; « La garder », « Retirer ma valeur ».
- Double appui et retour pendant une écriture : une seule fermeture, l'écran et la base disent le même style.
- Fichiers communs : `libelle` et `valeur` facultatifs dans `ControleSegmente`, seul autre usage (démonstration) inchangé ; `nombres.ts` garde ses formats, `saisie.ts` ne fait qu'exporter, `jetons.ts` et `parametres.ts` ne font qu'ajouter.
- Écrans cachés en version diffusée. Textes de sécurité et textes du PO mot pour mot.

**Contre-épreuves** : 11, toutes suivies d'un échec attendu, code rétabli. Arrondi du temps, sécurité retirée, décimales du rapport, total des moteurs, retour non gardé, seuil de l'avertissement, borne des explications, manques répétés, style non relu, garde de version diffusée, nom du groupe des styles. Une première tentative sur la garde visait la page de démonstration, sans effet ; refaite sur la bonne.

**Corrigé dans la passe** (commits séparés)
- `BlocRapport.tsx` écrivait lui-même la clé `cal.poussee.manquante`. Il affiche maintenant le texte rendu par le moteur : sinon, le texte du 048 sur les hélices de vol 3D ne serait jamais apparu sur cet écran.
- Menu « … » retiré des écrans de résultats de la planche.
- Section 016 ajoutée à `docs/tests.md`, elle manquait.

**Remarques** : aucune bloquante ni importante.
- Mineur, pour le PO : de 0,95 à moins de 1, le rapport s'écrit « 1,0:1 » alors que le texte du temps dit que le quad ne pourrait pas décoller. L'étiquette « Insuffisant » reste juste. Proposition : une décimale de plus sous 1, « 0,97:1 ».

**À vérifier à la fusion du 048** : hélice 3D et essai classique, l'écran doit montrer `cal.poussee.manquante_3d`. Aucun test ne le couvre ici, la clé n'existe pas encore sur cette branche.

**Non vérifié** : Galaxy S25 Ultra (tous les critères de la liste ci-dessus), TalkBack, clavier ouvert, plein soleil, CI. Captures : deux planches sur quatre regardées par la QA, avant les réponses du PO, sans défaut vu.

### Relecture de la retouche (2026-12-26)

**Verdict : vert.** Relu : 02ffa35, réuni avec `develop` (BUG-016 à 018 compris). 125 suites, 5 480 tests verts ; types, lint et export Android + iOS verts. `expo-doctor` pas relancé : aucune dépendance changée.
- La remarque mineure sur « 1,0:1 » est levée : sous 1, deux décimales, jamais plus de « 0,99:1 », aux quatre endroits.
- Les deux masses de « ne pourrait pas décoller » se distinguent toujours à l'écran ; les textes du tableau gardent la même règle, sans changement.
- `formaterRapport` n'est plus utilisé nulle part. Limite au millionième acceptée.
- Pas de nouvelle contre-épreuve. Rien d'autre à signaler ; « Non vérifié » ci-dessus reste valable.
