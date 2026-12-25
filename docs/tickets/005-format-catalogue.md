# 005 — Format du catalogue + validation + 10 pièces d'exemple

- Taille : S — Écran : non
- US : CAT-1 (partie données) ; D10, D16. Dépend de : 001. Débloque : 006, 007, 008.
- Branche : `feature/005-format-catalogue`
- Statut : **en revue**
- Démarré en local sans dépôt distant, sur décision du porteur du 2026-12-25 ; CI non exécutée.

## But
Fixer le format du catalogue embarqué (architecture §6, ADR 0005), le charger, le rechercher et le valider automatiquement, avec 10 pièces réelles pour l'éprouver.

## Critères d'acceptation
1. Un schéma zod par catégorie (châssis, moteur, hélice, ESC, FC, batterie, caméra, VTX, récepteur), avec les champs de l'architecture §6 et les données utiles aux 8 contrôles CAL-5.
2. Une pièce sans aucune caractéristique est acceptée ; sans nom, catégorie, poids ou source, elle est refusée.
3. Une pièce valide est assignable au type `Piece` du ticket 002.
4. La recherche retrouve une pièce par un morceau de nom ou de marque, sans accents ni casse, sans réseau.
5. 10 pièces réelles, au moins une par catégorie, chacune avec l'URL du fabricant et la date de vérification ; donnée non publiée = absente.
6. Un test valide tout le catalogue (schéma, identifiants uniques, source, unités plausibles) ; des tests prouvent le refus des pièces mal formées.
7. Notice `docs/catalogue.md` pour les tickets 006 à 008.
8. Seule dépendance ajoutée : `zod`.

## Réalisation (2026-12-25)

### Fichiers
- `src/catalogue/schema.ts` : schémas stricts et types inférés (`PieceCatalogue`, `PieceCatalogueDe<C>`, `CategoriePiece`…). `schemasCaracteristiques` est exporté par catégorie, réutilisable pour `piece_perso` (CAT-2).
- `src/catalogue/verification.ts` : `verifierCatalogue`, contrôles d'ensemble et bornes de plausibilité. Séparé du schéma pour ne pas bloquer un jour une pièce saisie par le pilote.
- `src/catalogue/chargeur.ts` : `chargerCatalogue()` (lu une fois), `rechercher(texte, { categorie, classe })`, `pieceParId`.
- `src/catalogue/donnees/*.json` : 10 pièces, version `2026.12.1`.
- `src/catalogue/*.test.ts`, `src/catalogue/pieces-de-test.ts` (pièces fictives, tests seulement).
- `docs/catalogue.md`, `docs/tests.md`, `package.json`, `package-lock.json` (`zod`, via `npx expo install`).

### Pièces et données non publiées
Pages lues le 2026-12-25.

| Pièce | Données absentes ou à savoir |
|---|---|
| Châssis TBS Source One V6 5" | – |
| Moteur iFlight XING2 2207 1855KV | `s_min` (la fiche donne 24 V pour ce KV, d'où `s_max` 6) ; un des deux tableaux de poussée (voir ci-dessous) |
| Hélice Gemfan Hurricane 51433-3 | – (diamètre publié : 129,7 mm, soit 5,1 po) |
| Hélice HQProp Ultralight Whoop 31 mm | – |
| ESC SpeedyBee BLS 55A 30x30 | – |
| FC SpeedyBee F405 V4 | – |
| Batterie Tattu R-Line V6 6S 1300 160C | – (poids net annoncé à ± 20 g) |
| Caméra Foxeer Micro Razer | plage en S : seulement 4,5–25 V |
| VTX SpeedyBee TX Ultra | `s_min` : la fiche dit « 7-28V (6S) » |
| Récepteur GEPRC ELRS Nano | – (poids sans antenne) |

Tableaux de poussée du XING2 (rapport d'essai iFlight, une image) :
- « 5140 » : saisi. Pas (3,5) et pales (3) viennent de la page iFlight dont l'adresse contient `nazgul-5140` ; la page elle-même la nomme « Nazgul F5 ». **Rapprochement à confirmer en relecture.**
- « GF51466 » : **non saisi**, Gemfan ne publie pas le pas. C'est l'essai qui donne le courant maximal de la fiche (35,08 A, 1 685 g à 100 %).

### Écarts avec l'architecture et le ticket 002
- Noms du 002 repris tels quels ; assignabilité à `Piece` vérifiée par `tsc` avec une copie temporaire de son `piece.ts` (commit b982797).
- Champs optionnels ajoutés, inconnus du 002 : `chassis.autres_entraxes_moteur_mm` (la Source One accepte 16 × 16 **et** 19 × 19), `tension_min_v` / `tension_max_v` (caméra, VTX), `vtx.entraxe_mm`, `source.urls_complementaires`, et `retiree` (architecture §6).

### Comment tester
`npm ci`, puis `npx jest src/catalogue`, puis `npm run verifier`.

### Résultats (Windows, 2026-12-25)
- `npm run verifier` : types et lint sans erreur ; **8 suites, 112 tests verts** (dont 82 pour le catalogue).
- expo-doctor : **19/20**, donc la commande finit en erreur. Seul écart : versions correctives d'Expo, problème connu de `develop`, traité à part.

### Conditions de vérification
Aucun écran : thème, police et petit écran sans objet. Hors ligne : JSON embarqués, aucun accès réseau. **Non vérifié sur appareil** (rien de visible).

### Réponses du PO (2026-12-25)

Règles et textes exacts dans `docs/besoins.md`, CAL-5 (version du ticket 002) ; sources et valeurs [F]/[P] dans `docs/sources.md`.

**1. Hélice maximale d'un châssis (point d'attention 2).** Ajouter au schéma un champ facultatif `helice_conseillee_po`, à côté de `helice_max_po`.
- Fiche avec un maximum (« max 5.1" », « up to 5.1" ») ou une plage (« 5-5.1" ») : `helice_max_po`, borne haute.
- Fiche avec une seule taille sans le mot maximum (« 5" », « suitable propeller size: 5" ») : `helice_conseillee_po`.
- Ne jamais transformer soi-même 5 en 5,1. Si les deux sont publiés, remplir les deux : le contrôle utilise le maximum.

Exemples à reprendre en tests (ticket 004), limites comprises :

| Donnée du châssis | Hélice | Écart | Résultat |
|---|---|---|---|
| max 5,1 | 5,1 | 0 % | OK |
| max 5,1 | 5,2 | 2,0 % | orange |
| max 5,0 | 5,1 | 2,0 % | orange |
| max 5,1 | 5,5 | 7,8 % | rouge |
| max 1,22 (31 mm) | 1,26 (32 mm) | 3,3 % | rouge |
| conseillée 5,0 | 5,0 | 0 % | OK |
| conseillée 5,0 | 5,1 | 2,0 % | non vérifié |
| conseillée 5,0 | 5,15 | 3,0 % (limite) | non vérifié |
| conseillée 5,0 | 5,5 | 10,0 % (limite) | orange |
| conseillée 5,0 | 6,0 | 20,0 % | rouge |
| conseillée 3,5 | 3,6 | 2,9 % | non vérifié |
| conseillée 3,5 | 4,0 | 14,3 % | rouge |
| max 5,1 et conseillée 5,0 | 5,1 | 0 % (sur le maximum) | OK |
| aucune | 5,1 | – | non vérifié |

**2. Formats de caméra (point d'attention 4).** Oui, ajouter **deux** valeurs : `mini` et `20mm`. Le 20 mm est à part, car c'est la largeur de la DJI O4 Pro et des châssis l'annoncent (« 19/20 mm »). Liste complète, classée par largeur entre trous de fixation :

| Valeur | Largeur nominale | Largeurs publiées à y ranger |
|---|---|---|
| `nano` | 14 mm | 13 à 15 mm |
| `micro` | 19 mm | 19 mm |
| `20mm` | 20 mm | 20 mm |
| `mini` | 21 mm | 21 et 22 mm |
| `standard` | 28 mm | 26 à 28 mm |

Autre largeur : ne pas remplir `format`, le contrôle sera « non vérifié ». Châssis « 19-20 mm » → `["micro", "20mm"]` ; n'inscrire que les formats annoncés par le fabricant.

Une micro dans un châssis mini : oui, en général avec un adaptateur ou des cales, donc **orange « à vérifier »**, ni OK ni rouge.

| Châssis accepte | Caméra | Résultat |
|---|---|---|
| micro | micro | OK |
| mini | micro | orange (adaptateur) |
| micro | nano | orange (adaptateur) |
| micro | 20mm | orange (serrée, + 1 mm) |
| micro, 20mm | mini | orange (serrée, + 1 mm) |
| micro | mini | rouge (+ 2 mm) |
| micro | standard | rouge |
| nano | micro | rouge |
| nano, standard | micro | orange (adaptateur) |
| inconnu | micro | non vérifié |

**À appliquer par le développeur** : schéma et tests ; `docs/catalogue.md` (tableau des champs, pièges « Hélice maximale » et « Format de caméra », dont la phrase « Un châssis 19-20 mm accepte `micro` ») ; relire la fiche de la Source One V6 pour ajouter `20mm` si le fabricant l'annonce. Le type `FormatCamera` et le châssis de `src/domaine/modele/piece.ts` (ticket 002) sont à aligner.

### Application des réponses du PO (2026-12-25)
- Schéma : `helice_conseillee_po` ajouté au châssis ; formats de caméra `nano`, `micro`, `20mm`, `mini`, `standard`.
- Vérification : bornes de plausibilité du nouveau champ, et taille conseillée jamais au-dessus du maximum.
- Source One V6 : la fiche annonce « Max Prop Size 5.1 in », donc `helice_max_po` reste et le nouveau champ est absent ; « Camera Mounting 19, 20 mm » → `["micro", "20mm"]`.
- `docs/catalogue.md` mis à jour. Les tableaux d'exemples du PO sont à reprendre par le ticket 004 (contrôles 1 et 7).
- **À aligner côté 002** : `FormatCamera` (sans `20mm` ni `mini`, il refuse désormais le type du catalogue) et `helice_conseillee_po` dans `CaracteristiquesChassis`.
- `npm run verifier` : types et lint sans erreur, **8 suites, 124 tests verts** (94 pour le catalogue) ; expo-doctor 19/20 (écart connu).

### Points d'attention
1. **Ticket 004, contrôle 2** : lire aussi `autres_entraxes_moteur_mm`, sinon fausse alerte rouge avec un moteur 19 × 19 sur ce châssis.
2. **Ticket 004, contrôle 1** : beaucoup de châssis n'annoncent qu'une taille conseillée (« 5" »), pas un maximum ; le contrôle sera donc souvent « non vérifié ». **Réglé** : réponse 1 du PO.
3. **Cartes AIO** (FC + ESC sur une carte, courantes en whoop) : pas représentables avec un seul poids sans fausser le total. À trancher avant le ticket 008 (architecte).
4. **Caméras « mini »** (≈ 21-22 mm) : absentes des trois formats de CAL-5. **Réglé** : réponse 2 du PO.
5. Sites BETAFPV, RadioMaster, Caddx, RunCam et Rush : ils ont refusé la lecture automatique (page de vérification anti-robot, non contournée). À lire à la main pour 006 à 008, surtout les whoops.
