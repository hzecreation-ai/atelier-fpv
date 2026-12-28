# 024 — Mes batteries : enregistrer, série, états, tri

> **Validé par le porteur le 2026-12-25** : maquette (`docs/design/maquettes-024-028.md`).

- Taille : **plus de M**, à faire en deux sous-tickets — Écran : oui — US : BAT-1, BAT-4, BAT-7 (parent P3)
- Dépend de : 009, 010, 012, 035, 037, **047** (colonne `batterie.chimie`). À passer avant 025 à 028.
- Statut : 024a et 024b (avec BUG-020, i1 et m1) **terminé** (2026-12-26), revue + QA verte, fusion acceptée par le porteur — **Résultat de l'essai sur Galaxy S25 non précisé** : critères d'appareil encore ouverts

| Sous-ticket | Contenu | Taille |
|---|---|---|
| 024a | Liste, tri, ajout d'une batterie ou d'une série, type de batterie | M |
| 024b | Fiche, choix de l'état, modifier, supprimer. Dépend de 024a | M |

## But
Enregistrer dix batteries sans dix saisies, et repérer tout de suite celle qu'il ne faut plus utiliser.

Références : maquette §2, §3 et §8 ; planche, partie « Mes batteries » ; `docs/besoins.md` §6.4 et §6.6 ; `identite.md` §4 et §5.3 ; fiches 010, 035 et 037.

## Règles
- **Textes de sécurité** : ceux de `docs/besoins.md` §6.6, mot pour mot, en entier, jamais repliés.
- **Liste** : une ligne par batterie, `bat.avertissement.general` à la fin. Tri par état au départ ; le dernier tri est gardé.
- **État illisible** : la batterie est en tête de liste dans tous les tris, avec `bat.illisible.texte`. Elle n'est jamais présentée comme bonne. Sa fiche n'offre que le choix de l'état.
- **Charge** : `bat.liste.chargee_*` selon le tableau du §2 de la maquette. Une gonflée ou une retirée chargée garde la mention.
- **Ajout** : obligatoires, nombre d'éléments, capacité et numéro. De 1 à 20 batteries [P]. Une série est enregistrée en entier ou pas du tout.
- **Numéro proposé** : la suite du plus grand numéro de même début, retirées comprises. Début : celui de la dernière batterie ajoutée, « B- » s'il n'y en a pas [P]. Un doublon est signalé, jamais refusé.
- **Type de batterie** : facultatif, « Je ne sais pas » au départ (`NULL`), jamais deviné d'après le nom, la capacité ou le C. Une série a un seul type. Batteries déjà enregistrées : « Je ne sais pas », sans question ni alerte. Aucun rappel ni délai n'en dépend.
- **État** : l'appui enregistre aussitôt. « Gonflée » affiche `bat.etat.gonflee.alerte` en entier, « Retirée » affiche `bat.scan.retiree.resume`.
- **Redevenir « Bonne » ou « À surveiller »** demande confirmation depuis « Gonflée » [P], et aussi depuis « Retirée » ou un état illisible si l'historique contient « Gonflée » [P]. Le bouton principal garde l'état actuel.
- **Rien de perdu en silence** : saisie retrouvée après une fermeture ; nom déjà tapé signalé quand on passe à une série, et rendu si on revient à 1 ; en cas d'échec, l'ancien état reste affiché avec `bat.etat.echec_gonflee`, `.echec` ou `.echec_illisible`.
- **Supprimer** : refusé s'il y a des cycles, même annulés, ou des mesures.
- Après un changement d'état ou une suppression, appeler `replanifierRappels` (027a) s'il est fusionné ; sinon, le 027b le fait.

## Textes
§8.1 à §8.3 de la maquette, partie 024, mot pour mot ; `glossaire.batterie_gonflee` (besoins §6.6). Les sous-clés à plat de `bat.etat` ne sont pas réécrites. Textes de sécurité : aussi dans le tableau du §6.6 (voir la liste sous ce tableau), les autres dans la liste `TEXTES_D_ECRAN` de `textes-batteries.test.ts`.

## Critères d'acceptation

### 024a, vérifiés par des tests
- [x] B-01 à B-06, et B-07 retirée : une série de 10 annonce « B-08 à B-17 » avant l'enregistrement et crée exactement ces numéros, avec 10 codes différents.
- [x] Le compteur s'arrête à 1 et à 20.
- [x] Panne au milieu d'une série : aucune batterie créée, la saisie reste, `commun.erreur_enregistrement`.
- [x] Numéro déjà pris : `bat.numero.deja_pris` ou `bat.numero.deja_pris_retiree`, et l'enregistrement marche.
- [x] S ou capacité vide, 0, « abc » ou 5,5 : `bat.ajout.entier_invalide`, rien d'enregistré. Numéro vide : `bat.ajout.numero_manquant`.
- [x] Date d'achat : aujourd'hui acceptée, demain refusée avec `bat.ajout.achat_futur`.
- [x] Prix 0 accepté ; prix et poids enregistrés pour une seule batterie.
- [x] Sans toucher au type : `NULL` en base, « Je ne sais pas » à l'écran. Li-ion choisi pour une série de 6 : `li_ion` pour les 6. Un type choisi peut revenir à « Je ne sais pas ».
- [x] Une batterie nommée « Li-ion 6S » sans type choisi reste à `NULL`.
- [x] Nom tapé, puis nombre à 3 : `bat.ajout.nom_serie` ; retour à 1 : le nom est là.
- [x] Appli fermée pendant la saisie : elle est retrouvée, avec `perso.brouillon`.
- [x] Tri par état : illisible, gonflée, à surveiller, bonne, retirée ; à état égal, le plus de cycles. Par date d'achat : la plus ancienne d'abord, sans date à la fin. Le tri survit à un redémarrage.
- [x] Batterie illisible visible dans les trois tris, comptée ni bonne ni gonflée.
- [x] Charge du jour, d'hier, de 60 jours, de 61 jours, de demain, illisible : « Chargée aujourd'hui », « depuis 1 jour », « depuis 60 jours », puis trois fois « Chargée, date à vérifier ».
- [x] Gonflée et chargée : le badge et la mention.
- [x] Liste vide, erreur de lecture : écrans de la maquette.

### 024b, vérifiés par des tests
- [x] Choisir « Gonflée » : le texte exact du §6.6 est affiché en entier, sans autre appui.
- [x] Choisir « Retirée » : `bat.scan.retiree.resume` en entier.
- [x] Gonflée vers « Bonne » : confirmation ; « Garder « Gonflée » » ne change rien en base.
- [x] Gonflée, puis « Retirée », puis « Bonne » : `bat.etat.a_ete_gonflee`. Retirée jamais gonflée, puis « Bonne » : aucune question.
- [x] État illisible, historique avec « Gonflée », puis « Bonne » : `bat.etat.a_ete_gonflee`.
- [x] Choisir un état répare une batterie illisible ; avant, ni Modifier ni Supprimer ni autre action.
- [x] Échec de l'enregistrement d'un état : l'ancien reste affiché, avec un message.
- [x] Renuméroter : `bat.modifier.numero_aide`, et le code du QR ne change pas.
- [x] Type modifiable depuis « Caractéristiques » ; connu, il est aussi en tête de fiche.
- [x] Supprimer une gonflée sans historique : `bat.supprimer.question_gonflee`. Avec des cycles : refus et « Passer en « Retirée » ». Déjà retirée : refus seul.
- [x] Ligne « Résistance interne » et bouton de charge absents tant que 028 et 027 ne sont pas faits.

### Les deux
- [x] Lecteur d'écran : l'état est annoncé avec chaque batterie ; dans la fiche d'une gonflée, avant son numéro.
- [x] Aucun texte en dur ; zones tactiles ≥ 48 × 48 ; `npm run verifier` et l'export Android + iOS passent.

### Vérifiés sur le Galaxy S25 Ultra, avant la PR
- [ ] Série de 10 au clavier numérique, bouton visible clavier ouvert.
- [ ] 320 de large et police au maximum : « Gonflée : ne plus utiliser » se lit en entier (en navigateur si le téléphone ne permet pas cette largeur).
- [ ] Appli fermée de force pendant la saisie : rien de perdu.
- [ ] Captures nuit et terrain jointes pour le porteur : liste, série, état gonflé, état illisible, type de batterie.

## Hors périmètre
« Scanner » et « +1 cycle » (026), planche (025), charge, stockage et rappels (027), résistance interne (028), batteries d'un quad (029), création depuis une pièce du catalogue, modification de plusieurs batteries à la fois.

## Réalisation du 024a (2026-12-25)

### Ce qui est fait
- **Liste** (`app/(onglets)/batteries.tsx`, `src/ui/batteries/`) : trois tris, dernier tri gardé (`batteries.tri`, préférence du téléphone), illisibles en tête, badge et mention de charge, écrans vide et erreur. Relue à chaque retour sur l'écran et au premier plan : « Chargée aujourd'hui » ne reste pas affiché le lendemain.
- **Ajout** (`app/batteries/ajouter.tsx`) : un seul formulaire, de 1 à 20 batteries. La saisie est lue et contrôlée sans écran dans `src/ui/batteries/saisie.ts` ; l'enregistrement est dans `src/batteries/ajout.ts`. Brouillon : `brouillon.batterie.ajout`.
- **Domaine** : `trierBatteries` et `dureeDeCharge` (`src/domaine/batteries/liste.ts`), `debutPropose` (`numeros.ts`), deux valeurs [P] dans `parametres.ts`.
- **Base** : `batteries.lister()` rend aussi le numéro, le code, la charge et les cycles des batteries illisibles. Leur numéro et leur code ne sont jamais repris.
- **Composants** : `Compteur` et `ChampDate` nouveaux ; `RangFerme` sorti du formulaire des pièces, sans changement ; `Rang` accepte un rang de plusieurs lignes ; `confirmer` accepte une action sans « Annuler ».
- **Texte de sécurité** `bat.illisible.texte` : ajouté au tableau du §6.6 et à `fr.json`.
- **Bibliothèque ajoutée** : `@react-native-community/datetimepicker` 9.2.1, par `npx expo install`, incluse dans Expo Go. Elle ajoute une ligne à `app.json`.

### Pas affiché, faute d'écran d'arrivée
| Élément de la maquette | Ticket |
|---|---|
| Appui sur une ligne, choix de l'état | 024b |
| « Créer la planche », « Plus tard » et la phrase sur le QR code après une série | 025 |
| « Scanner », en bas de la liste et de la liste vide | 026 |
| Menu « … » | 025 et 027 |

Après une série, l'appli revient donc à la liste avec « 10 batteries ajoutées ». Les textes `bat.ajout.serie_suite`, `.creer_planche` et `.plus_tard`, et `bat.liste.menu.a11y`, ne sont pas encore dans `fr.json`.

### Points d'attention pour la revue
- **024a seul ne suffit pas à la sécurité** : `bat.illisible.texte` demande de choisir l'état, ce qui n'est possible qu'au 024b, comme noter une batterie gonflée. L'onglet reste caché en version diffusée.
- Tri par cycles ou par date : une gonflée n'est plus en tête, seul son badge la signale (règle de la maquette). Une illisible y reste.
- Une ligne illisible n'affiche ni caractéristiques ni cycles, comme la planche.
- S, capacité, C, prix et poids au-delà de 1 000 000 : refusés avec `perso.valeur.hors_limites`, comme pour les pièces.
- Une série peut avoir un début de numéro vide : c'est le cas de batteries numérotées « 1 », « 2 ».
- iPhone : le calendrier s'ouvre sur aujourd'hui sans l'enregistrer ; pour choisir aujourd'hui, il faudra peut-être toucher un autre jour d'abord. À essayer.

### Réponses du PO (2026-12-26), appliquées
Choix [P]. Textes exacts : maquette §8.3.
1. **Enlever une date d'achat** : oui. « Effacer la date » (`bat.ajout.achat_effacer`) sous la ligne, seulement si une date est choisie, même refusée. Vide la date sans confirmation, pour toute la série ; le brouillon suit. Le 024b reprend `ChampDate` tel quel.
2. **Après une série** : retour à la liste avec `bat.ajout.serie_faite`, jusqu'au 025. L'écran prévu ensuite est inscrit dans la fiche 025.
3. **Lecteur d'écran** : ce qui est affiché est dit. Ordre : numéro, état, charge, nom, caractéristiques, cycles. Les parties présentes sont assemblées ; un nom contenant des virgules n'est plus modifié.
4. **Illisible encore chargée** : la mention de charge est affichée et lue, entre l'état et `bat.illisible.texte`. Même règle de date que les autres lignes. Non chargée : rien. Ses cycles ne sont plus lus, car pas affichés.

Critères vérifiés par des tests :
- [x] Date effacée : « Ajouter » revient, le message disparaît, `NULL` pour toute la série, et elle ne revient pas après une fermeture.
- [x] Les quatre lectures du PO mot pour mot ; nom long lu en entier.
- [x] Illisible chargée depuis 4 jours, à une date illisible, future ou de plus de 60 jours ; illisible non chargée.

### Rendu
Vu dans un navigateur, en nuit et en terrain, à 412, 360 et 320, et avec police × 2 à 412 et 320. Captures remises à part, **à valider par le porteur**. Compléments du 2026-12-26 (« Effacer la date », illisible encore chargée) vus à 412 en nuit seulement ; ils s'écartent un peu de la maquette validée.

### Résultats
98 suites, 4 626 tests réussis (`--maxWorkers=2`) ; types et lint verts au 2026-12-26 ; expo-doctor (20/20) et export Android + iOS verts au 2026-12-25, pas relancés pour les compléments. Version diffusée, essayée sur l'export web : `/batteries` et `/batteries/ajouter` mènent à « Plus ».

Défauts trouvés sur les captures et corrigés : le texte d'une confirmation sans « Annuler » n'était pas centré ; un trait touchait le champ ouvert ou le message au-dessus.

### Non vérifié sur appareil
À regarder sur le S25 Ultra :
- série de 10 au clavier numérique, bouton « Enregistrer » visible clavier ouvert ;
- calendrier d'Android : choisir, annuler, couleurs en nuit et en terrain ;
- appli fermée de force pendant la saisie ;
- bouton retour du téléphone, avec et sans saisie ;
- police au maximum ; TalkBack sur la liste et le compteur ;
- TalkBack dit « 1 300 » « mille trois cents » ; sinon, lui donner le nombre sans espace.

Non vérifié sur iPhone.

## Revue + QA du 024a (2026-12-26)

**Verdict : vert.** Chaque critère du 024a et chaque réponse du PO est vérifié. Code relu : 7ddc4a5, puis le complément (7d0be25), sur `qa/024a-batteries`. Restent la validation du rendu par le porteur et l'essai sur appareil.

### Bloquant
Aucun.

### Important, corrigé dans la passe
- **i1 : un test des rappels (027a) échouait sur la branche réunie.** `replanifierRappels` rend les batteries illisibles de `batteries.lister()`, qui portent maintenant leur numéro, leur code, leur charge et leurs cycles. Le test exigeait l'ancienne forme exacte. L'appli n'est pas en cause : deux attentes adaptées, le nombre de batteries illisibles reste contrôlé.

### Mineur
- **m1, corrigé** : `LigneBatterie.tsx` évitait une forme de pluriel « many » à 1 000 000. C'était inutile, i18next se rabat sur « other ». Protection et commentaire retirés, lecture inchangée.

### Question au PO, pour le 024b
- **Nombre d'éléments : « 1300 » est accepté sans rien dire**, par exemple une capacité tapée dans le mauvais champ. Le formulaire des pièces, lui, avertit d'une valeur inhabituelle. Défaut proposé : le même avertissement ici, sans bloquer, pour les éléments et la capacité.

### Vérifié
- **« Effacer la date »** : absente sans date, présente même si la date est refusée, message retiré, `NULL` pour toute la série, brouillon à jour, zone d'appui de 48 au moins, lue comme un bouton.
- **Lecteur d'écran** : les quatre lectures du PO mot pour mot, « Gonflée : ne plus utiliser », nom long et nom contenant « , , » lus en entier.
- **Illisible encore chargée** : mention affichée et lue entre l'état et la consigne, quatre dates essayées, aucun bouton ; non chargée, rien.
- **Après une série** : retour à la liste avec la confirmation ; la suite est inscrite dans la fiche 025.
- **Numéros** : 40 000 parcs tirés au hasard, aucun numéro proposé en double ni déjà pris.
- **Version diffusée** : onglet et formulaire cachés.
- **Contre-épreuves** : 26 modifications du code, 25 détectées. La 26e est la protection inutile de m1. Code restauré.
- **Résultats, après les corrections** : 117 suites, 5 196 tests réussis (`--maxWorkers=2`) ; types, lint sans cache, expo-doctor (20/20) et export Android + iOS verts.

### Non vérifié
- Appareil : toute la liste « Non vérifié sur appareil » ci-dessus, dont le calendrier d'Android et TalkBack. iPhone : rien.
- Captures des compléments : pas relues dans cette passe.

## Réalisation du 024b (2026-12-26)

### Ce qui est fait
- **Fiche** (`app/batteries/[id]/index.tsx`) : numéro, nom en entier, caractéristiques et type s'il est connu, état, charge, cycles, puis « Cette batterie ». Un appui sur une ligne de la liste l'ouvre. Gonflée ou retirée : bloc plein (`BlocEtat`) **avant** le numéro, compteur réduit ; « Que faire de cette batterie ? » mène au choix de l'état, où la consigne est affichée en entier.
- **Choix de l'état** (`app/batteries/[id]/etat.tsx`) : l'appui enregistre, la consigne s'affiche dessous et est lue par le lecteur d'écran. La règle des confirmations est dans le domaine (`confirmationEtat`, `etats.ts`).
- **État illisible** : la ligne de la liste ouvre directement le choix de l'état ; les adresses de la fiche et de « Modifier » y mènent aussi.
- **Modifier** (`app/batteries/[id]/modifier.tsx`) : le formulaire du 024a, sans le nombre de batteries. Brouillon par batterie, `brouillon.batterie.<id>`. « Effacer la date » vient de `ChampDate`.
- **Menu « … »** (`MenuBatterie`) : Modifier, Supprimer. Question, puis refus s'il y a un historique, dans la même fenêtre.
- **Rappels** : `replanifierRappels` est appelé après chaque changement d'état et chaque suppression, sans attendre. Un échec n'est pas dit à l'écran avant le 027b.

### Composants partagés touchés
- `Dialogue.tsx` : la fenêtre **défile** si elle dépasse l'écran. À 320 et police × 2, les boutons d'une longue question auraient été hors d'atteinte. `Question` accepte une suite en plus petit.
- `Menu.tsx` : sorti de `MenuBuild`, sans changement pour les builds.
- `LigneChoix` : icône et couleur d'état ; `Lien` : version posée sur un aplat.

### Choix faits, acceptés par le PO le 2026-12-26
1. **« Caractéristiques » et « Modifier » ouvrent le même écran**, titré « Caractéristiques » : la maquette n'a pas d'écran de lecture seule, et les textes n'ont pas de titre « Modifier la batterie ».
2. **Le compteur de cycles est affiché dès maintenant**, sans « +1 cycle » (la fiche 026 le cite aussi). Dès 1 000 cycles il est plus petit : coupé, il donnerait un nombre faux.
3. **Texte ajouté** : `bat.fiche.menu.a11y`, « Autres actions sur cette batterie », pour le lecteur d'écran. Il manquait au §8.3.
4. Supprimer : aucune confirmation après coup, faute de texte ; la batterie disparaît de la liste.

### Question au PO : nombre d'éléments ou capacité inhabituels
Répondue le 2026-12-26 : avertir sans bloquer, voir le complément ci-dessous.

### Pas affiché, faute d'écran d'arrivée
« +1 cycle », « -1 », « Noter un vol déjà fait », dernier cycle (026) ; bouton de charge (027) ; résistance interne (028).

### Tests
`tests/ui/fiche-batterie.test.tsx`, `src/domaine/batteries/etats.test.ts`, `src/ui/batteries/question.test.ts`, textes comparés mot pour mot aux documents. Résultats : 139 suites, 6 068 tests réussis (`--maxWorkers=2`) ; types, lint sans cache, expo-doctor et export Android + iOS verts.

### Rendu
Vu dans un navigateur, en nuit et en terrain, à 412, 360 et 320, et en police × 2 à 412 et 320. Planches remises à part, **à valider par le porteur**. À 320 et police × 2, « Caractéristiques » se coupe avant le « s » dans la fiche.

### Non vérifié sur appareil
Rien n'a été essayé sur le S25 Ultra ni sur iPhone. À regarder : consigne lue par TalkBack après le choix, fenêtre qui défile en police maximale, bouton retour du téléphone depuis chaque écran, appli fermée de force pendant « Modifier ».

## Revue + QA du 024b (2026-12-26)

**Verdict : rouge**, levé par la relecture en fin de fiche. Les écrans sont conformes et chaque critère du 024b est rempli. Mais après un import, une batterie qui a été gonflée peut redevenir « Bonne » sans la question. Code relu : c9e9601, réuni avec 016, 024a et 031d (3e7dd84), sur `qa/024b-fiche-batterie`. Code de production non modifié.

### Bloquant
- **b1, corrigé (BUG-020) : l'import efface la trace « Gonflée »**, voir `BUG-020-import-oublie-gonflee.md`. Le défaut est dans l'import (031b), mais il annule la protection ajoutée ici.

### Important
- **i1, corrigé avec le BUG-020 : les brouillons de batterie ne sont pas effacés avec la batterie, ni à l'import.** `effacerBrouillonsDePiece` ne vise que `brouillon.piece.`, alors que l'ADR 0013 demande de tous les effacer. Une sauvegarde qui ramène la batterie ramène aussi l'ancienne saisie ; `perso.brouillon` le dit, et rien n'est enregistré sans le pilote. À faire : effacer `brouillon.batterie.<id>` après une suppression réussie, et tout `brouillon.` après un import réussi. Deux tests prêts en `it.failing`. **Question au PO** : avant l'import, `sauvegarde.perte.brouillon` n'annonce que « Ta saisie de pièce en cours ».

### Mineur
- **m1, corrigé avec le BUG-020 : la question se décide d'après l'état affiché** (`choisir`, `etat.tsx`), pas d'après la base. Un écart ne peut durer que quelques millisecondes, si l'appli revient au premier plan pendant l'écriture ; non reproduit. Lire l'état avec l'historique fermerait la porte.

### Vérifié
- **Gonflée vers « Bonne » ou « À surveiller »** : question depuis Gonflée, Retirée et état illisible. Appuis rapides : un seul changement, aucun sans réponse.
- **Textes de sécurité** : identiques au §6.6 et à `identite.md` §8, jamais coupés sur les planches, police × 2 à 320 comprise. Les questions sont en deux blocs, titre et suite, sans mot perdu.
- **Pannes** : à l'ouverture de la base ou au milieu de l'écriture, l'état affiché reste celui de la base, sans événement ni rappel.
- **Suppression** : refusée avec un cycle, même annulé, ou une mesure ; double appui compris.
- **Code du QR** : inchangé après « Modifier », que le dépôt empêche aussi de changer.
- **Rappels** : refaits après un état et une suppression. Pas après « Modifier », et c'est juste : ils ne dépendent que de l'état et de la charge, absents de ce formulaire.
- **Brouillon** : un par batterie ; seul ce qui a été touché est repris.
- **Composants partagés** : `Menu` est le code de `MenuBuild` déplacé ; `Ligne` et `Lien` ne changent que si la nouvelle option est donnée ; aucune fenêtre qui défile ne contient de champ. Tests du 016, du 031d et des builds verts.
- **Contre-épreuves** : 19 modifications du code, 17 détectées d'abord. Deux tests renforcés (adresse d'une batterie illisible, fenêtre qui défile), puis 19 sur 19. Code restauré.
- **Tests ajoutés** : 7 sur la fiche, 1 sur l'import, 6 sur l'historique après import ; 6 d'entre eux sont en `it.failing`, pour b1 et i1.
- **Résultats, branche réunie** : 149 suites, 6 390 tests réussis (`--maxWorkers=2`) ; types, lint sans cache, expo-doctor (20/20) et export Android + iOS verts.

### Non vérifié
- Appareil : rien sur le S25 Ultra ni sur iPhone. Liste au paragraphe « Non vérifié sur appareil » du 024b.
- Rendu du 016 et du 031d après la réunion : tests seulement, pas de nouvelles captures.
- Question ouverte chez le PO, non comptée : le texte d'échec parle de « saisies » sur le choix de l'état.

## Complément du 024b : réponses du PO (2026-12-26)

Choix [P]. Textes exacts : maquette §8.3, `besoins.md` §6.6 et `identite.md` §8.

1. **Éléments ou capacité inhabituels : avertir sans bloquer.** `bat.ajout.valeur_inhabituelle`, sous le champ, par `estPeuPlausible` (1 à 8 éléments, 150 à 16 000 mAh ; bornes non recopiées). Une batterie 12S est signalée, jamais refusée.
2. **« Caractéristiques » et « Modifier » ouvrent le même écran** : gardé.
3. **`bat.fiche.menu.a11y`** : accepté.
4. **Compteur sans « +1 cycle »** : gardé, car l'onglet est caché en version diffusée. **Il doit le rester au moins jusqu'à la fusion du 026.**
5. **Panne d'écriture** : le message dit l'état qui reste noté. Pour « Gonflée », la consigne de sécurité est donnée même si rien n'est enregistré. « Modifier » garde `commun.erreur_enregistrement`.
6. **Sécurité** : gonflée encore chargée, pas de chargeur, même pour le stockage ; suppression refusée d'une gonflée, « Retirée » seulement quand elle n'est plus là ; retirée, ne plus la recharger non plus.

### Critères, vérifiés par des tests
- [x] 1 et 8 éléments, 150 et 16 000 mAh : rien. 9, 12, 1300, 149 et 16 001 : avertissement, une fois la saisie finie, annoncé par le lecteur d'écran.
- [x] L'enregistrement marche sans question de plus : une batterie, une série, « Modifier ».
- [x] 0, « abc », 5,5 ou plus de 1 000 000 : seulement l'erreur.
- [x] 1300 éléments déjà enregistrés : avertissement dès l'ouverture de « Modifier ».
- [x] Ouvrir « Caractéristiques » puis quitter : ni question, ni brouillon, ni écriture.
- [x] Onglet et adresses cachés en version diffusée.
- [x] « Gonflée » en panne, depuis « Bonne » et depuis un état illisible, à la lecture de l'historique comme à l'écriture : la coche ne bouge pas, `bat.etat.echec_gonflee` est affiché et lu, `bat.etat.gonflee.alerte` ne l'est pas. Nouvel essai réussi : le message disparaît, la consigne s'affiche.
- [x] « Passer en « Retirée » » en panne depuis la fiche : `bat.etat.echec`. Suppression en panne : `bat.supprimer.echec`.
- [x] `bat.fiche.charge_gonflee.aide` : gonflée et chargée, quelle que soit la date ; absente dans les autres cas.
- [x] Suppression refusée : texte propre à une gonflée, texte actuel pour une bonne ou une à surveiller, « Annuler » en principal.
- [x] À 320 et police × 2, vus dans un navigateur : textes entiers, quatre choix accessibles.

### Comment c'est fait
- Dans le choix de l'état, le message d'échec est **sous la ligne touchée**, plus en bas de l'écran : fixe, il aurait pris plus de la moitié d'un écran de 320 en police × 2. S'il dépasse le bord, l'écran défile jusqu'à lui ; sinon rien ne bouge sous le doigt.
- Un appui ignoré pendant une écriture ne change pas le message : il parle toujours du choix qui a échoué.

### À relire par le pilote expérimenté avant la publication
`bat.etat.echec_gonflee`, `bat.fiche.charge_gonflee.aide`, `bat.supprimer.refusee_aide_gonflee`, `bat.scan.retiree.resume`. Question à lui poser : comment décharger une batterie gonflée encore chargée ? L'appli ne le dit pas, faute de source.

**2026-12-28 (067)** : le porteur, pilote, accepte que l'appli ne le dise pas. Les quatre textes ci-dessus restent à relire.

**2026-12-28 (068)** : il accepte le principe « pas de chargeur, même pour la mettre en stockage ». Les quatre textes, non présentés mot pour mot, attendent le troisième lot.

**2026-12-28 (069)** : `bat.etat.echec_gonflee`, `bat.fiche.charge_gonflee.aide` et `bat.supprimer.refusee_aide_gonflee` acceptés mot pour mot. `bat.scan.retiree.resume`, hors du §6.6, reste à relire. **2026-12-28 (070)** : ce texte est accepté.

### Résultats
149 suites, 6 422 tests réussis (`--maxWorkers=2`), avec les `it.failing` de b1 et i1 toujours en place ; types, lint sans cache et export Android + iOS verts. Expo-doctor pas relancé : aucune dépendance changée.

### Rendu
Nuit et terrain, à 412, et à 320 en police × 2 : fiche gonflée et chargée, fiche retirée, panne sur « Gonflée », refus de supprimer une gonflée, suppression en panne, valeur inhabituelle. Planches remises à part, **à valider par le porteur**.

### Non vérifié sur appareil
Rien sur le S25 Ultra ni sur iPhone. À regarder en plus : TalkBack ne doit pas lire deux fois le message d'échec (il est annoncé et affiché dans une zone lue d'office) ; défilement jusqu'au message en police maximale.

## Relecture du complément (2026-12-26)

**Verdict : vert.** b1, i1 et m1 sont corrigés, les réponses du PO appliquées. Code relu : 3019afd et 0358655, réunis dans 4cc5611. Code de production non modifié. Restent la validation du rendu par le porteur et l'essai sur appareil.

### Réunion des deux branches dans `etat.tsx`
| Cas | Résultat |
|---|---|
| Écrit, puis relecture en panne | Jamais « n'est pas enregistré » : la relecture ne lève pas d'erreur. L'écran dit que les batteries ne se lisent pas ; « Réessayer » montre le nouvel état et sa consigne |
| État changé pendant la question | L'autre question est posée, rien n'est écrit avant sa réponse |
| Panne après la confirmation | `bat.etat.echec`, la batterie reste « Gonflée » à l'écran et en base |
| Échec encore affiché quand une question s'ouvre | Il disparaît, et ne revient pas après « Garder » |

### Vérifié
- **Textes** : les 13 textes nouveaux ou changés comparés aux réponses du PO, mot pour mot.
- **Message d'échec** : sous la ligne touchée, entier à 320 et police × 2.
- **Avertissement** : jamais bloquant, absent si la valeur est refusée.
- **Import et saisies (BUG-020, i1)** : voir la fiche BUG-020.
- **Contre-épreuves** : 21 modifications du code, 21 détectées. Code restauré.
- **Tests ajoutés** : relecture en panne après l'écriture, échec suivi d'une question, deux téléphones au hasard.
- **Résultats, branche réunie** : 149 suites, 6 451 tests réussis (`--maxWorkers=2`) ; types, lint sans cache et export Android + iOS verts. Expo-doctor pas relancé, aucune dépendance changée.

### Non vérifié
Rien sur le S25 Ultra ni sur iPhone. En priorité : TalkBack, qui pourrait lire deux fois le message d'échec, et le défilement jusqu'à ce message en police maximale.
