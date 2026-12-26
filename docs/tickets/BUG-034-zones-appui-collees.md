# BUG-034 — Des zones d'appui se touchent, dont « Choisir » et « Retirer du build »

- Trouvé le 2026-12-26, revue accessibilité du 033.
- Gravité : **moyenne** pour les deux premières lignes (actions opposées), mineure pour les autres.
- Statut : **terminé** (2026-12-26), revue + QA verte, fusionné dans `develop` en local — **Non vérifié sur appareil** : critères du Galaxy encore ouverts

## Constat
`identite.md` §3.2 demande 8 au moins entre deux zones. Mesuré dans un navigateur, chaque zone faisant bien 48 de haut :

| Écran | Zones | Écart | Quand |
|---|---|---|---|
| Valider en quad, pièce introuvable | « Choisir » au-dessus de « Retirer du build » | 0 | 320, police × 2 |
| Valider en quad | « Date de construction » et « Effacer la date » | 0 | toujours |
| Batteries | « Tri », « Ajouter » et la première batterie | 0 (4 à 320 pour « Tri ») | toujours |
| Marquer chargées, marquer en stockage, QR codes à imprimer | « Tout choisir » et la première batterie | 0 | toujours |
| Choisir une pièce | « Quad : toutes tailles », « Ajouter ma pièce », première pièce | 4 | toujours |

Une erreur se rattrape : « Retirer du build » propose « Annuler », la date se choisit de nouveau.

Les lignes d'une même liste ou d'un même groupe se touchent aussi : c'est voulu, un filet les sépare.

## Correction proposée
- `app/build/[id]/valider.tsx`, style `liens` : `rowGap: ESPACES.esp2`. Sans effet tant que les deux liens tiennent côte à côte.
- Les autres : `ESPACES.esp2` entre les deux zones.

## Critères
- [x] Chaque paire du tableau a 8 au moins, à 320 police × 2 et à 412.
- [x] Test `BUG-034` de `tests/ui/accessibilite.test.tsx` passé de `it.failing` à `it`.

## Décision du designer (2026-12-26)

**8 partout, d'accord.** La mise en page tient : le contenu descend de 4 à 8 par endroit, rien ne change de ligne.

| Fichier, style | Changement |
|---|---|
| `app/build/[id]/valider.tsx`, `liens` | ajouter `rowGap: ESPACES.esp2` |
| `src/ui/composants/ChampDate.tsx`, « Effacer la date » | l'entourer d'une vue avec `marginVertical: ESPACES.esp2` : 8 avec la date au-dessus, 8 avec la ligne suivante |
| `src/ui/batteries/OutilsListe.tsx`, `outils` | ajouter `rowGap: ESPACES.esp2`, pour le cas où « Ajouter » passe sous « Tri » |
| `app/(onglets)/batteries.tsx`, `tete` | ajouter `paddingBottom: ESPACES.esp2`, avant la première batterie |
| `src/ui/batteries/ListeACocher.tsx`, « Tout choisir » | l'entourer d'une vue avec `marginBottom: ESPACES.esp2` |
| `src/ui/catalogue/FiltreTaille.tsx`, `outils` | `rowGap` de `esp1` à `esp2` |
| `src/ui/builds/ListeChoix.tsx`, `entete` | `paddingBottom` de `esp1` à `esp2` |
| `app/catalogue/[categorie].tsx`, `entete` | `paddingBottom` de `esp1` à `esp2` : même en-tête que « Choisir une pièce », les deux restent identiques |

`ChampDate` sert à plusieurs formulaires : l'écart y change partout, c'est voulu.

### Barre « Tri » et « Ajouter » de Batteries
Mesures prises sur les captures :
- **412, police normale** : les deux mots sont aux deux bords, loin l'un de l'autre. Seule la liste descend de 8.
- **320, police × 2** : « Tri : état » (147 environ) + 12 + « Ajouter » (115 environ) = 274 sur 280 disponibles. Ils tiennent sur une ligne, de peu. L'écart horizontal reste à `esp3`.
- « Tri : cycles » et « Tri : date d'achat » sont plus longs : à 320 et police × 2, « Ajouter » peut passer dessous, à gauche. C'est accepté, et le `rowGap` donne alors les 8 demandés.
- Tri ouvert : le groupe reste à 12 sous la barre, puis 8 de plus avant la première batterie.

### Critères ajoutés
- [x] Batteries à 320, police × 2, avec chacun des trois tris : 8 au moins entre « Tri » et « Ajouter », et aucun mot coupé.
- [x] Batteries à 412 et 320, sous les actions du haut : 8 au moins entre la dernière zone de la barre du haut et « Tri ».
- [x] Lignes d'une même liste : toujours collées, séparées par leur filet.

## Réalisation (2026-12-26)
**Fait** : les huit changements du tableau, rien d'autre.

**Mesuré dans un navigateur**, à 412 en police normale et à 320 en police × 2, en nuit et en terrain

| Zones | Avant | Après |
|---|---|---|
| « Choisir » et « Retirer du build », l'un sous l'autre | 0 | 8 |
| Date de construction et « Effacer la date » | 0 | 8 |
| « Tri » ou « Ajouter » et la première batterie, pour les trois tris | 0 à 4 | 8 au moins |
| « Tri » et « Ajouter », l'un sous l'autre (« cycles » et « date d'achat », à 320) | 0 | 8 |
| « Tout choisir » et la première batterie, trois écrans | 0 | 8 |
| « Quad : toutes tailles » et « Ajouter ma pièce » | 4 | 8 |

Barre du haut et « Tri » : 12. Les lignes d'une liste restent collées.

**Test** : `BUG-034` de `tests/ui/accessibilite.test.tsx` passé en `it`. Il échoue si l'écart est retiré. Les autres écarts ne sont vérifiés que par capture : Jest ne calcule pas la mise en page.

**À essayer sur le téléphone** : dans Batteries, toucher « Ajouter », puis la première batterie.

## Revue + QA (2026-12-26)

**Verdict : vert.** Non vérifié sur appareil.

Mesures refaites sur captures, à 412 police normale et à 320 police × 2, nuit et terrain : plus aucun écart inférieur à 8 entre deux zones différentes sur les écrans de cette fiche, pour les trois tris. Les lignes d'une liste restent collées. À 412, seuls les espaces changent.

**Bloquant, important, mineur** : aucun. Limite connue : un seul des huit écarts a un test, Jest ne calcule pas la mise en page.
