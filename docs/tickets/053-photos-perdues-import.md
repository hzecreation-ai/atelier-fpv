# 053 — Nommer les photos perdues avant un import

- Taille : S — Écran : oui (une ligne de plus dans une liste existante) — US : SAV-2.
- Dépend de : 021, 031d.
- Statut : **en revue** (2026-12-27). **Non vérifié sur appareil.** Fiche prête le 2026-12-27 (textes et règles fixés par le PO). **Priorité basse.** Demandé par le PO le 2026-12-26 (021, « Suite »).

## But
Avant un import, dire de quels quads la photo sera perdue. Aujourd'hui, une photo ajoutée ou remplacée depuis la sauvegarde est annoncée par « D'autres changements faits sur ce téléphone » : vrai, mais vague. « Sauvegarder d'abord ce téléphone » protège déjà.

## Textes exacts (PO, 2026-12-27)

| Clé | Texte |
|---|---|
| `sauvegarde.perte.photos_one` | La photo actuelle du quad {{noms}} |
| `sauvegarde.perte.photos_other` | Les photos actuelles des quads {{noms}} |

- `count` = nombre de quads. Sans point final, comme les lignes voisines.
- « Actuelle » : si la photo a été remplacée, le fichier en contient une autre, plus ancienne. Le mot reste juste si elle a été ajoutée.
- Noms triés, joints et repliés au-delà de dix comme pour les autres pertes (`Noms` de `BlocPertes.tsx`). Quad sans nom : comme aujourd'hui.

**Place** : juste après la ligne des quads, avant les builds. Ordre complet : batteries à risque, batteries, quads, **photos**, builds, pièces, cycles, saisies en cours, « D'autres changements… ».

## Règles
1. Photo nommée : le quad est dans le fichier, sa photo se lit sur ce téléphone, et le fichier n'en a pas ou en a une autre (contenu différent).
2. Quad absent du fichier : seule la ligne du quad s'affiche, elle parle déjà de sa photo.
3. « D'autres changements… » ne s'affiche plus pour ces photos seules. Attention : changer une photo change aussi `modifie_le` du quad. Pour un quad dont la photo est nommée, un écart sur `modifie_le` seul ne compte pas. Tout autre champ différent (nom, notes, poids pesé…) affiche toujours « D'autres changements… », **en plus** de la photo.
4. Photo retirée sur ce téléphone, mais présente dans le fichier : pas nommée, elle va revenir. Comportement actuel gardé.
5. Photo notée, mais fichier absent ou illisible sur ce téléphone : pas nommée, elle est déjà perdue. Comportement actuel gardé.
6. Lecture des photos du téléphone impossible : comportement actuel gardé. L'import n'est jamais bloqué.

## Critères d'acceptation
- [x] Photo ajoutée depuis la sauvegarde : son quad est nommé, sans « D'autres changements… ».
- [x] Photo remplacée depuis la sauvegarde : même résultat.
- [x] Photo remplacée et notes modifiées : la photo est nommée **et** « D'autres changements… » s'affiche.
- [x] Quad absent du fichier, avec photo : une seule ligne, celle du quad.
- [x] Plusieurs quads : une seule ligne, texte au pluriel, noms triés ; plus de dix : « Tout voir ».
- [x] Même photo des deux côtés, aussi après un export puis un import : rien.
- [x] Une photo est la seule perte : le bloc est en avertissement, jamais « Rien : tout ce qui est… ».
- [x] Règles 4 à 6 couvertes par un test chacune.
- [x] Police × 2 et lecteur d'écran : ligne lue en entier (par les tests seulement).
- [x] Tableau du §4.3 et textes de `docs/design/maquettes-031-033.md` complétés.
- [ ] Essai sur l'appareil et capture pour le porteur : **Non vérifié sur appareil**.

## Hors périmètre
Import sur un téléphone plein : les anciennes photos partent et celles du fichier peuvent manquer. Accepté tel quel le 2026-12-26 (revue du 021, remarque 3) : c'est dit à l'écran, et le fichier permet de recommencer.

## Où regarder
- `src/sauvegarde/comparaison.ts` : `Pertes`, `estIdentique`. Il ne regarde aujourd'hui que la **présence** de la photo dans le fichier, et ne reçoit pas celles du téléphone.
- `src/photos/index.ts` : `lirePhotos` rend les photos du téléphone en base64, comme dans le fichier.
- `src/ui/sauvegarde/useChoixFichier.ts` (appel) et `BlocPertes.tsx` (`SORTES`).
- `tests/sauvegarde/comparaison.test.ts` : le cas « photo présente ici et absente du fichier » attend aujourd'hui « autres » ; à changer.

## Réalisation (2026-12-27)
| Quoi | Où |
|---|---|
| Photo d'ici comparée à celle du fichier, par son contenu | `src/sauvegarde/comparaison.ts` : `Pertes.photos`, troisième paramètre `photosIci` |
| Lecture des photos du téléphone ; en cas d'échec, aucune n'est nommée | `src/ui/sauvegarde/useChoixFichier.ts` |
| Ligne après les quads, avant les builds | `src/ui/sauvegarde/BlocPertes.tsx` |
| Deux textes | `src/i18n/fr.json`, `docs/design/maquettes-031-033.md` (§4.3 et §7.3) |

**Tests** : `tests/sauvegarde/comparaison`, `tests/photos/photos`, `tests/ui/import-sauvegarde`, chaque groupe marqué « 053 ». Sauvegarde, photos, textes, écran d'import et écrans voisins : 39 suites, 1 640 tests verts ; types et lint verts. Six contre-épreuves, toutes vues. Suite complète non lancée. Tests existants adaptés : « photo présente ici et absente du fichier » attend maintenant la photo nommée ; `etats-prudents` attend `photos: []`.

**Points d'attention pour la revue**
- `photosIci` est facultatif : sans lui, `comparerSauvegarde` se comporte comme avant. Seul l'écran le donne.
- Les photos sont lues avant la base : la lecture attend la fin d'un enregistrement ou d'un import en cours. Le choix du fichier garde en mémoire les photos du téléphone et celles du fichier le temps de la comparaison ; durée non mesurée avec beaucoup de photos.
- Même image choisie de nouveau : contenu identique, donc photo pas nommée, mais « D'autres changements… » s'affiche à cause de `modifie_le`. La règle 3 ne vise que les photos nommées.

**À essayer sur l'appareil** : changer une photo après une sauvegarde, puis choisir ce fichier ; police agrandie et TalkBack ; durée de lecture avec plusieurs photos.
