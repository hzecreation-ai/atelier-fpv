# BUG-012 — Un signe ou une unité peut passer seul à la ligne

- Trouvé le 2026-12-25 sur les écrans existants.
- Gravité : faible (aucun chiffre faux), mais visible en police agrandie et sur petit écran.
- Statut : en revue
- Branche : `fix/BUG-012-espaces-insecables`

## Constat
`fr.json` écrit des espaces simples devant « ? », « ! », « : », « ; », dans les guillemets « » et entre un nombre et son unité. La ligne peut donc se couper à cet endroit : « Chargée depuis 3 / jours ».

## Attendu
- [x] Aucun de ces signes, ni une unité, ne commence une ligne.
- [x] Une seule correction, dans `src/i18n` ; `fr.json` inchangé.
- [x] Inchangés : données du pilote, adresses web, heures (18:30), valeurs insérées, sauvegarde.
- [x] Pas d'espace en double avec les nombres formatés par `number`.
- [x] Aucun nouveau débordement à 320 en police × 2.
- [ ] Essai sur appareil, avec le lecteur d'écran.

## Réalisation (2026-12-26)
`src/i18n/insecables.ts` prépare les textes une fois, au démarrage, **avant** l'insertion des valeurs. Au moment du rendu, un nom comme « Lipo : 5 g » aurait été modifié aussi : i18next ne donne alors que le texte déjà rempli.

- **Espace** : U+00A0, exactement la largeur d'une espace dans Figtree (mesuré). L'espace fine n'est pas certaine dans la police (`identite.md`).
- **Règle** : devant « ? ! ; : » % € », après « « », et entre un nombre ou une valeur insérée et une unité de la liste.
- **Pas liés** : « × » et les mots comptés (« 3 batteries »). « 12 × 1 650,5 g : » d'un seul bloc débordait d'un bouton à 320 en police × 2.
- **Sauvegarde** : elle ne contient aucun texte traduit.
- **Notifications** : leurs textes passent par la même règle.

**Hors de `src/i18n`, une ligne** : `SaisieLigne.tsx` tirait « pouces » de « 5 pouces » en coupant sur une espace simple. L'unité aurait disparu du formulaire ; un test le vérifie maintenant.

### Vérifications
| Mesure, bouton de 320 en police × 2 | Avant | Après |
|---|---|---|
| Signes ou unités seuls en début de ligne, sur les 394 textes | 36 au plus | 0 |
| Textes qui débordent | 2, de 1 px | les 2 mêmes |
| Textes qui prennent une ligne de plus | | 8 |

Valeurs d'essai insérées. Le comptage automatique donne 1 après, « repère KV » : KV y est un mot de la phrase, pas une unité.

- 15 écrans capturés avant et après à 320 en police × 2, et 4 à 320 et 412 en police normale : aucun débordement nouveau.
- 4 contre-épreuves (règle débranchée, options de format modifiées, apostrophe oubliée, ancienne coupe de « pouces ») : toutes détectées.

- Suite complète (`--maxWorkers=2`) : 5 078 tests sur 5 078, `develop` acf69fd compris. Types, lint et export Android et iPhone verts.
- L'expression régulière est acceptée par le compilateur Hermes du projet (elle est construite à l'exécution, l'export ne la contrôle pas).

### Pour la revue et les autres branches
- **Tests** : un test qui compare `i18n.t(…)` ou un `accessibilityLabel` à un texte exact doit passer par `enEspacesSimples` (`tests/jeux/textes.ts`). 28 tests étaient dans ce cas. `getByText`, `getByRole` et `getByLabelText` acceptent les deux espaces. Les branches ouvertes auront sans doute quelques tests à adapter à leur mise à jour.
- **Code** : ne jamais couper ni chercher une espace simple dans un texte traduit.
- **Vu en passant, déjà présent, non corrigé** : à 320 en police × 2, « Batteries acceptées » se coupe au milieu du mot dans le formulaire (vu sur le web).
- **Écrans des builds** (arrivés de `develop` après les captures) : leurs textes suivent la règle et leurs tests passent, mais ni captures ni mesure de largeur n'ont été faites.
- **Non vérifié sur appareil** : captures faites sur la version web. Lecteur d'écran non essayé.
