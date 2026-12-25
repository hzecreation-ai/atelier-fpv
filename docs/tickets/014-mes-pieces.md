# 014 — Mes pièces : ajouter et corriger

> **Validé par le porteur le 2026-12-25** : la maquette et la portée d'une correction, tous les builds et jamais les fiches quad (M2, D18). Points de l'architecte réglés le même jour (section « Technique »).

- Taille : M — Écran : oui — US : CAT-2, CAT-3
- Dépend de : 013 et 042 (données des corrections).
- Statut : **terminé** (2026-12-25), revue + QA verte, captures validées par le porteur le 2026-12-25 — **Non vérifié sur appareil**, non vérifié sur iPhone ; défaut mineur 6 à corriger avant la première version diffusée

## But
Ajouter une pièce absente du catalogue en moins d'une minute, et faire passer ses propres valeurs (poids pesé, prix payé) avant celles du catalogue.

Références : `docs/design/maquettes-013-015.md` §1, §3 et §5.2 ; planche, partie « Mes pièces » ; ADR 0005 et 0011.

## Dans ce ticket
1. Liste « Mes pièces » : pièces ajoutées et pièces corrigées.
2. Ajouter, modifier, retirer une pièce à soi.
3. Corriger une pièce du catalogue, rétablir ses valeurs.
4. Dans le catalogue du 013 : pièces du pilote dans les listes, la recherche et les comptes ; actions « Ajouter cette pièce » et « Corriger cette pièce » ; textes d'écran vide complets.
5. Fiches d'une pièce ajoutée et d'une pièce corrigée : décrites au §2 de la maquette, non dessinées. Captures à valider par le porteur.

## Règles

### Pièce introuvable : ajout immédiat (D17)
- « Aucune pièce trouvée » : « Ajouter cette pièce » ouvre le formulaire en **un appui**, nom repris tel que tapé. Depuis une catégorie ou le choix d'une pièce de build, la catégorie est remplie aussi et le curseur est dans le poids. Depuis l'accueil, la catégorie reste à choisir.
- Des résultats, mais pas la bonne pièce : `cat.liste.ajouter`, en fin de liste, fait la même chose dès qu'un texte est cherché.
- Après l'enregistrement : la fiche de la nouvelle pièce s'ouvre ; depuis un build, la pièce est choisie aussitôt.
- Un brouillon d'ajout existe déjà : il s'ouvre d'abord, avec `perso.brouillon`. S'il est abandonné, le formulaire repart avec le nom cherché.
- La même pièce entre plus tard au catalogue : les deux restent, l'appli ne fusionne rien.

### Saisie
- **Obligatoires** : catégorie, nom, poids. Rien d'autre ne bloque l'enregistrement.
- Virgule et point acceptés. Poids > 0. **Prix de 0 accepté** : une pile FC + ESC achetée en lot se note sur une carte, avec 0 sur l'autre (ADR 0011).
- Valeur illisible, négative ou plage inversée dans un champ facultatif : message sous le champ, enregistrement refusé tant qu'elle n'est ni corrigée ni vidée. L'appli ne jette jamais une saisie en silence.
- **Valeur peu plausible** [P] : hors des bornes de `src/catalogue/verification.ts`. Simple avertissement.
- Champ laissé vide : donnée **absente**, jamais 0.
- Changer de catégorie efface les seules valeurs propres à l'ancienne ; nom, poids, marque et prix restent.
- Décocher « ESC » ou « Caméra » enlève aussi le courant ou le format lié.

### Correction (CAT-3)
- Une seule correction par pièce du catalogue. La rouvrir reprend les valeurs déjà corrigées.
- **Seules les valeurs changées par le pilote l'emportent** [P]. Les autres suivent le catalogue, même après une mise à jour de l'appli.
- Nom, catégorie, rôles intégrés et tableau de poussée ne se corrigent pas. Pour une carte différente : ajouter une pièce.
- **M2, par défaut** : la correction vaut pour tous les builds qui utilisent la pièce, déjà faits ou à venir. **Jamais** pour une fiche quad, qui garde son instantané.
- Tout rétablir et vider le prix supprime la correction ; les builds reprennent les valeurs du catalogue.

### Retirer
- La pièce quitte les listes et la recherche. Les builds et les quads qui l'utilisent la gardent, avec ses valeurs.
- « Annuler » pendant 6 s la remet telle quelle.

### Correction ignorée : réponse du PO (2026-12-25) [P]
Quand `caracteristiquesRefusees` est vrai (042), l'appli reprend les caractéristiques du catalogue et garde le poids et le prix du pilote. Il doit le savoir : s'il avait corrigé le courant d'un ESC, les contrôles utilisent celui du catalogue.
- `perso.mention.a_verifier` remplace « Corrigée par toi » dans les listes, « Mes pièces », les lignes d'un build et la fiche.
- `perso.correction_ignoree` : dans la fiche, sous la mention, avant les caractéristiques. `perso.correction_ignoree.aide` : en haut du formulaire, sous `perso.corriger.aide`.
- Pas de confirmation de plus à l'enregistrement. Quitter sans enregistrer n'efface rien. La mention disparaît après un enregistrement ou un rétablissement.

## Textes
Ceux du §5.2 de la maquette et les libellés `cat.champ.*`, mot pour mot.

## Critères d'acceptation

### Vérifiés par des tests
- [x] Une pièce s'enregistre avec les 3 champs obligatoires seuls, dans chacune des 9 catégories, puis s'affiche avec « Ma pièce ».
- [x] Recherche sans résultat dans Moteurs : un appui ouvre le formulaire avec le texte tapé comme nom et la catégorie Moteurs ; entrer le poids suffit pour enregistrer. Depuis l'accueil : seul le nom est repris.
- [x] Recherche avec résultats : `cat.liste.ajouter` est en fin de liste et reprend le texte tapé.
- [x] Chaque champ obligatoire vide montre son message ; l'écran remonte au premier champ en erreur.
- [x] Poids « 4,6 » et « 4.6 » : 4,6 g. Poids 0, -1 ou « abc » : `perso.poids.invalide`. Prix 0 : accepté ; prix -1 : `perso.prix.invalide`.
- [x] De 6S à 4S : `perso.plage.inversee`. Moteur de 325 g : avertissement, enregistrement possible.
- [x] Moteur et hélice : le libellé dit « un seul moteur » ou « une seule hélice », pour le poids et le prix.
- [x] AIO avec ESC, VTX et récepteur cochés : le moteur de calcul la compte une fois et ces trois rôles sont assurés. ESC coché sans courant : contrôle 4 « non vérifié », jamais « ok ».
- [x] Une pièce ajoutée s'affiche quel que soit le filtre de taille, et la recherche la trouve.
- [x] XING2 2306 corrigé à 33,1 g : une seule ligne dans la liste, avec « Corrigée par toi » ; la fiche montre 33,1 g et « Catalogue : 32,5 g ».
- [x] Deux builds utilisent ce moteur : leur poids suit la correction. Un quad déjà validé ne change pas.
- [x] Le catalogue change une valeur non corrigée : la pièce corrigée la reçoit ; le poids corrigé reste.
- [x] Correction aux caractéristiques refusées : mention « Correction à vérifier », textes dans la fiche et le formulaire ; une pièce dont **seules** les caractéristiques étaient corrigées reste dans « Mes pièces ».
- [x] Rétablir la dernière valeur, sans prix : la correction disparaît et les builds restent intacts.
- [x] Une valeur manquante complétée s'enregistre, avec « Rétablir » pour la vider.
- [x] Pièce retirée mais utilisée : absente des listes, présente dans le build. « Annuler » la remet.
- [x] « Annuler » avec des saisies demande confirmation ; sans saisie, il ferme.
- [x] Appli arrêtée en pleine saisie : le formulaire retrouve la saisie, avec `perso.brouillon`. Après enregistrement ou abandon, plus de brouillon.
- [x] Échec d'enregistrement : message, saisies toujours là.
- [x] Une pièce abîmée en base n'empêche pas d'afficher les autres ; `perso.illisible` donne leur nombre.
- [x] Sauvegarde puis restauration : pièces ajoutées et corrections identiques.
- [x] Aucun texte en dur ; `npm run verifier` et l'export Android + iOS passent.

### Vérifiés sur le Galaxy S25 Ultra, avant la PR
- [ ] Ajouter une AIO avec ses 3 cases en moins d'une minute.
- [ ] Clavier numérique avec virgule ; le champ en cours et le bouton restent accessibles clavier ouvert.
- [ ] Tuer l'appli en pleine saisie, rouvrir : la saisie est là.
- [ ] Captures nuit et terrain jointes, dont les deux fiches non dessinées.

## Technique (architecte, 2026-12-25)
1. **Où la correction s'applique** : à la lecture (ADR 0012), selon l'avis du PO et le choix M2 du porteur. Les builds gardent l'identifiant du catalogue ; les quads gardent leur instantané.
2. **Valeurs changées seulement** : même table, une donnée absente veut dire « non corrigée ». **Ni migration, ni nouvelle version de sauvegarde** ; `reference-v1.json` ne change pas.
3. **Ticket 042, sans écran, avant celui-ci** : fusion pure, enregistrement et effacement d'une correction, module `src/pieces` (listes, recherche, fiche, build résolu), assouplissement de `format.ts`. Le 015 s'en sert aussi. Ce ticket-ci garde les écrans, le formulaire et le brouillon.
4. **Brouillon** : stockage clé-valeur, une clé par formulaire (ADR 0013). Taille S, compris dans ce ticket.
5. **Plages et entraxes** : `s_min` et `s_max` se corrigent et se rétablissent ensemble, comme les deux tensions et comme les entraxes moteur d'un châssis. Une seule ligne à l'écran, un seul « Rétablir ».
6. **Champ vidé dans une correction** : il est rétabli, une valeur du catalogue ne peut pas être effacée. Exception : une seule borne d'une plage peut être laissée vide.
7. **Valeur peu plausible** : exposer les bornes de `verification.ts` par une fonction (catégorie, champ, valeur), sans les recopier.
8. **Pièce ajoutée** : ligne complète, contrôlée par `schemasCaracteristiques`. « Retirer » archive toujours, pour que « Annuler » la remette telle quelle.

## Hors périmètre
Saisie d'un tableau de poussée, photo d'une pièce, stock de pièces de rechange (V2), correction d'une pièce déjà montée sur un quad (022).

## Réalisation (2026-12-25)

### Ce qui est fait
- « Mes pièces » en tête du catalogue ; pièces du pilote et corrections dans les listes, la recherche, les comptes et les fiches.
- Un seul formulaire pour ajouter, modifier et corriger (`src/ui/pieces/Formulaire.tsx`), dans `app/catalogue/ajouter.tsx` et `app/catalogue/modifier/[id].tsx`. La logique est à part, sans écran : `src/ui/pieces/saisie.ts`.
- Les pièces sont partagées par tous les écrans (`usePieces`), relues à chaque ouverture d'écran et après chaque écriture. Le 015 s'en sert tel quel.
- Une correction transmet toujours toutes les valeurs voulues, une plage avec ses deux bornes.
- Brouillon : `brouillon.piece.ajout` et `brouillon.piece.<id>` (`src/ui/brouillon.ts`), écrits 300 ms après la dernière frappe et au passage en arrière-plan.
- Bornes peu plausibles : `estPeuPlausible(catégorie, champ, valeur, rôles)` dans `verification.ts`. `CHAMPS_PAR_CATEGORIE`, vide, attend les bornes propres à une catégorie (12S).
- Nombre de builds d'une pièce : `builds.compterAvecPiece`.
- **Plusieurs entraxes** : `ListeEntraxes`, pour le châssis et, depuis la fusion du 045, pour moteur, ESC, FC et VTX (`CHAMPS_ENTRAXE` dans `src/ui/catalogue/caracteristiques.ts`). `entraxe_mm` et `autres_entraxes_mm` sont toujours transmis ensemble.
- Aucune bibliothèque ajoutée.

### Choix soumis au PO (réponses plus bas, appliquées)
| Sujet | Choix fait |
|---|---|
| 4 libellés absents du §5.2 | « Minimum », « Maximum », « Largeur », « Longueur » (`perso.champ.*`) |
| Catégorie d'une pièce déjà dans un build | elle ne se change plus : le build perdrait sa pièce |
| Valeur démesurée (hors de 0,001 à 1 000 000) | refusée, avec le texte `perso.valeur.douteuse` ; la saisie reste |
| Taille d'un moteur mal écrite, nombre non entier, hélice à 1 pale | `perso.valeur.invalide`, peu précis |
| Donnée absente du catalogue puis complétée | « Catalogue : Donnée manquante » |
| Pièce modifiée et utilisée dans des builds | `perso.corriger.effet` s'affiche aussi |
| Base illisible | le catalogue reste visible, avec `perso.erreur` ; corriger ou modifier est impossible, pour ne pas écraser une correction |
| Prix à plus de deux décimales | arrondi au centime |

### Rendu
Vu dans un navigateur, en nuit et en terrain, à 412, 360 et 320, et avec police × 2 à 412 et 320. Captures remises à part, dont les deux fiches non dessinées, **à valider par le porteur**.

### Résultats
Après fusion de `develop` (BUG-009 et BUG-010 compris) : types, lint, expo-doctor (20/20), export Android + iOS verts ; 85 suites, 4 007 tests réussis. Version diffusée, essayée sur l'export web : les trois nouvelles adresses mènent à « Plus ».

Défaut trouvé sur les captures et corrigé : en police × 2 à 320, « Pièce retirée » cachait le haut du bouton « Ajouter une pièce ». La confirmation se pose maintenant au-dessus du bouton fixe, quelle que soit sa hauteur.

Deuxième passe, après les réponses du PO : textes appliqués, un test par message ; 85 suites, 4 027 tests réussis, types, lint, expo-doctor et export verts ; le compte de l'accueil est comparé à la liste par un test. Les captures `01-accueil` et `03-mes-pieces` utilisaient deux jeux d'exemples différents (2 et 4 pièces) : elles ont maintenant le même.

### Reste à vérifier
- **Non vérifié sur appareil** : clavier à virgule, champ et bouton visibles clavier ouvert, bouton retour d'Android, appli tuée en pleine saisie, moins d'une minute pour une carte tout-en-un. Non vérifié sur iPhone.
- iPhone : le glissement de retour est coupé sur le formulaire, pour ne pas perdre une saisie sans question.
- Lecteur d'écran : essayé seulement par les tests.

### Comment tester
« Plus » → « Catalogue » → « Mes pièces », ou chercher un nom absent. Tests : voir `docs/tests.md`, « Mes pièces ».

## Réponses du PO (2026-12-25) [P]
1. **Libellés** « Minimum », « Maximum », « Largeur », « Longueur » : acceptés.
2. **Catégorie bloquée** : acceptée, avec un texte sous « Catégorie », seulement si la pièce est dans au moins un build.
   - `perso.categorie.bloquee` : « Cette pièce est utilisée dans un build : sa catégorie ne peut plus changer. Pour une autre catégorie, ajoute une nouvelle pièce. »
   - Tant que le nombre de builds n'est pas connu : bloquée, sans ce texte.
3. **Valeur démesurée** : refus confirmé, texte à part, pour le poids, le prix et toutes les caractéristiques.
   - `perso.valeur.hors_limites` : « Cette valeur est trop petite ou trop grande pour être enregistrée. Vérifie l'unité et la virgule. »
   - `perso.valeur.douteuse` ne sert plus qu'à l'avertissement.
4. **Messages plus précis**, pour toute saisie refusée, lettres comprises ; une valeur démesurée garde le texte du point 3.

| Cas | Clé | Texte exact |
|---|---|---|
| Taille de moteur mal écrite | `perso.taille.invalide` | Entre la taille en 4 chiffres, par exemple 2207 ou 2306,5. |
| Nombre d'éléments (S) invalide | `perso.elements.invalide` | Entre un nombre entier d'éléments, 1 ou plus. |
| Nombre de pales invalide | `perso.pales.invalide` | Entre un nombre entier de pales, 2 ou plus. |
| Entraxe : un seul côté rempli | `perso.entraxe.incomplet` | Entre la largeur et la longueur. |

5. **Base illisible** : comportement accepté, texte changé quand le catalogue reste visible (`PilotePasLu` : accueil, catégorie, fiche). `perso.erreur` reste ailleurs.
   - `perso.erreur_catalogue` : « Impossible de lire tes pièces et tes corrections. Les valeurs affichées sont celles du catalogue. Réessaie. »
   - Pour le 015, à écrire dans sa fiche : si les pièces du pilote ne sont pas lues, un build n'affiche ni résultat ni « ok » calculé avec les valeurs du catalogue. Il montre l'erreur et « Réessayer ».
6. Acceptés aussi : « Catalogue : Donnée manquante », `perso.corriger.effet` pour une pièce modifiée, prix arrondi au centime.

## Revue + QA (2026-12-25)

**Verdict : vert**, pour 86bce5c et les réponses du PO (7fbd4f2), confirmé sur 316e87b, réuni avec le 045 (voir « Contre-vérification »). Aucun défaut bloquant. **Non vérifié sur appareil.**

### Première passe, sur 86bce5c
Types, lint, expo-doctor (20/20) et export Android + iOS verts ; 86 suites, 4 020 tests réussis, dont 13 ajoutés (`tests/ui/mes-pieces-limites.test.tsx`).

Aucun défaut bloquant. Chaque critère coché est couvert par un test ou une capture.

| N° | Classe | Défaut | Reproduction |
|---|---|---|---|
| 1 | mineur | `Formulaire.tsx` : `enCours` repasse à faux juste après `suite()`, avant que l'écran ait changé. Un appui dans cet intervalle ajoute une pièce en double. Intervalle très court : une fois le nouvel écran dessiné, le bouton n'existe plus. Remède : ne le remettre à faux qu'après un échec. | test `it.failing`, appuis répétés sans laisser l'écran se dessiner |
| 2 | mineur | `app/catalogue/piece/[id].tsx` : « Retirer de mes pièces » n'a pas de garde. Deux appuis pendant l'écriture font deux retours : on arrive au catalogue, plus à « Mes pièces ». Rien n'est perdu, « Annuler » marche. | test `it.failing` |
| 3 | important, rare | Le brouillon d'une correction garde toutes les valeurs. Si une mise à jour de l'appli change le catalogue avant la reprise, les anciennes valeurs non touchées sont enregistrées comme des corrections du pilote. Exemple : poids tapé à 33 g, KV du catalogue passé de 1755 à 1800 ; enregistrer fige 1755. Remède possible : garder dans le brouillon les valeurs de départ, et ne reprendre que celles qui en diffèrent. | test `it.failing` |
| 4 | mineur | Catalogue illisible : le formulaire d'ajout n'affiche que « Réessayer », sans « Annuler ». Le glissement de retour y est coupé : pas de sortie sur iPhone. | test `it.failing` |
| 5 | mineur | Police × 2 à 412 : « Annuler » de la confirmation « Pièce retirée » touche le bord droit du bandeau. | capture 26 |

Vérifié en plus : les pièces du catalogue livré se rouvrent et s'enregistrent toutes sans créer de correction ; deux bornes, une seule, prix 0 seul, tout corrigé : identique après réouverture ; borne vidée qui reste vide ; échec d'une correction ; « Annuler » un retrait avec une base en panne.

Captures regardées : les 28 vues à 360 (nuit et terrain), et en terrain à 320, 412 × 2 et 320 × 2. Pas de texte coupé hors remarque 5.

**045** : côté écran, c'est bien une ligne (`CHAMPS_ENTRAXE`) et l'exception du test à retirer. Elle ne compile qu'une fois le champ ajouté au schéma, au modèle, aux bornes et à `CHAMPS_LIES`, comme prévu dans sa fiche. Essayé avec ces ajouts, puis annulé : types et 543 tests verts.

Contre-épreuves (13, code restauré) : 12 font échouer un test. Champ vide lu 0, plage inversée, borne qui perd sa place, prix 0 oublié, garde du double appui, échec muet, retour Android, brouillon non effacé, arrière-plan, catégorie déverrouillée, base illisible, « Annuler » sans effet. La 13e, tableau de poussée non transmis à une correction, ne change rien : `correction.ts` ignore déjà ce champ.

### Deuxième passe, réponses du PO (7fbd4f2)
Types, lint, expo-doctor (20/20) et export verts ; 86 suites, 4 040 tests réussis. Quatre comptent comme réussis parce que leur défaut est toujours là (`it.failing`, remarques 1 à 4).

- Textes conformes mot pour mot aux réponses du PO ; chaque message arrive sur le bon champ. Catégorie bloquée : texte présent dans un build, absent sans build ou si leur nombre est inconnu.
- Contre-épreuves (4, code restauré), toutes détectées : texte de catégorie absent, texte affiché à tort, ancien texte de base illisible, message des éléments.
- Captures 01, 25 et 29 à 34 regardées à 360 (nuit et terrain), et en terrain à 320, 412 × 2 et 320 × 2. Conformes. En 412 × 2 terrain, 01, 25 et 34 étaient vides : prises avant la fin du chargement. Refaites, les pages s'affichent en entier, mais avec des couleurs faussées par le navigateur.

**Reste à contre-vérifier** : la réunion avec le 045, conflit dans `src/ui/catalogue/caracteristiques.ts`, résolu par le développeur.

### Non vérifié
Galaxy S25 et iPhone : clavier à virgule, champ visible clavier ouvert, bouton retour réel, appli tuée en pleine saisie, TalkBack et VoiceOver, moins d'une minute pour une carte tout-en-un. Le retour Android et le brouillon sont vérifiés par des tests seulement ; le glissement iPhone est coupé dans le code, non essayé.

## Corrections après la revue (2026-12-25)
| N° | Correction |
|---|---|
| 1 | `enCours` ne repasse à faux qu'après un échec ; « Annuler » est sans effet pendant l'enregistrement |
| 2 | « Retirer » a la même garde |
| 3 | Le brouillon garde aussi les valeurs de départ (`depart`). À la reprise, seul ce que le pilote avait changé est gardé (`reprendreSaisie`) ; une plage ou un groupe d'entraxes compte comme une seule valeur |
| 4 | Catalogue illisible : « Annuler » dans le formulaire d'ajout |
| 5 | « Annuler » du bandeau garde une marge à droite, même agrandi |

**Format du brouillon** : `depart` s'ajoute, la version reste 1. Un brouillon d'avant se lit toujours, repris tel quel : sans valeurs de départ, le défaut 3 reste possible pour lui.

Les quatre `it.failing` sont devenus des `it`. Réunion avec le 045 : plusieurs entraxes pour moteur, ESC, FC et VTX, groupe toujours transmis en entier ; essayé sur la Lucid 6S livrée.

## Contre-vérification (2026-12-25)
**Verdict : vert**, sur 316e87b. **Non vérifié sur appareil** : la liste « Non vérifié » de la revue reste entière.

Types, lint, expo-doctor (20/20) et export verts ; 88 suites, 4 112 tests réussis, dont 10 ajoutés ici. Un premier passage a eu un dépassement de délai (« Annuler » demande seulement s'il y a une saisie), poste chargé : réussi 3 fois sur 3 seul, puis dans la suite complète.

- **Les cinq corrections tiennent.** 11 contre-épreuves, code restauré, toutes détectées, dont une au moins par correction. La marge du bandeau (5) n'avait pas de test : ajouté.
- **Brouillon et catalogue changé** : prix seul, une borne, un entraxe, champ vidé, correction déjà faite. Seul ce qui a été touché est gardé, plage et groupe d'entraxes entiers. Ancien brouillon sans `depart` : repris tel quel.
- **Pas d'écran bloqué** : pendant un enregistrement lent, « Annuler » attend ; après l'échec, il marche de nouveau et la saisie est là. « Retirer » se refait après un échec.
- **Entraxes multiples** : aucune fausse correction sur les pièces livrées. Lucid 6S sur un châssis en 20 mm : « ok » grâce au second entraxe, rouge dès qu'il est retiré ou changé, « ok » une fois rétabli.
- **Captures** 26 (toutes tailles), 35, 36 et 37 (412 et 320), nuit et terrain : pas d'écart net avec ce qui est validé. 35 à 37 n'existent pas à 360 ni en police × 2.

| N° | Classe | Défaut restant | Reproduction |
|---|---|---|---|
| 6 | mineur, très rare | Valeur déjà corrigée, puis « Rétablir » sans enregistrer, puis mise à jour du catalogue sur cette même valeur : le brouillon garde l'ancienne valeur du catalogue, enregistrée comme correction. « Rétablir » l'enlève. | test `it.failing` |
