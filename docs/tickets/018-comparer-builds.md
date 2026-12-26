# 018 — Comparer deux builds

> **Validé par le porteur le 2026-12-25** : maquette, comparaison sans gagnant (D24).

- Taille : S — Écran : oui — US : CAL-6 (parent P1)
- Dépend de : 016. De préférence après 017 ; avant lui, la bande « Compatibilité » est absente et s'ajoute au 017.
- Statut : en revue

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
- `resultats.tsx` : le bouton, et « Pièces » mène toujours aux pièces de ce build. Avant, depuis une comparaison, « Pièces » et « Choisir les pièces » y seraient revenus.
- Tests : `src/ui/builds/comparaison.test.ts`, `tests/ui/comparer.test.tsx`, `tests/i18n/textes-resultats.test.ts`.

### Comment tester
`npm run verifier`, puis dans l'appli : dupliquer un build, changer la batterie de la copie, menu « … », « Comparer avec un autre build ». Changer le style, puis chaque nom.

Types, lint, expo-doctor (20/20) et export Android + iOS verts. Avec le 017 corrigé : 154 suites, 6 589 tests réussis. Captures web nuit et terrain à 412, 360 et 320, police × 2 à 412 et 320 : aucun débordement.

Contre-épreuve : huit défauts introduits un par un, chacun fait échouer au moins un test, puis code rétabli. Style propre à chaque build, style du second à droite, style écrit dans le build, contrôles en attente tus, non vérifiés tus à côté d'une alerte, OK dits avec des non vérifiés, une valeur en vert, phrase de sécurité seulement avec deux temps.

### Écarts avec la maquette et textes à valider par le PO
1. **Rôle vide non compté** : « Non comptés dans le poids… : récepteur » est écrit sous le poids, comme dans les résultats. Absent de la maquette. Proposition : garder, sinon un build sans récepteur paraît plus léger sans le dire.
2. **Police agrandie** : la planche ne montre pas les noms en tête. Ils y restent, l'un sous l'autre et sans être fixes : sans eux, on ne pourrait plus changer de build. Proposition : garder.
3. **`build.comparer.changer.a11y`** : « {nom}, changer de build », pour le lecteur d'écran. Texte absent, proposé.
4. **`cal.nav.retour`** : « Retour », lu sur la planche, absent du tableau des textes. Proposition : accepter.
5. **Rapport trop faible** : l'étiquette est orange dans les résultats, neutre ici, selon « ni couleur ». Proposition : garder, les mots sont les mêmes.
6. **Style de vol** : le choix disparaît si aucun des deux builds n'a de temps, comme dans les résultats. Proposition : garder.
7. **« Voir ce build » de l'autre build, puis « Pièces »** : le bouton du haut de ses pièces s'appelle « Builds » et ramène à la comparaison, comme un retour. Proposition : accepter.

### Points d'attention pour la revue
- `compterControles` : les contrôles en attente d'une pièce comptent parmi les non vérifiés.
- Le retour depuis la comparaison ne repasse pas par le choix (`dismissTo`).
- Le style choisi reste quand on change un nom ; sans choix, c'est celui du build de gauche.
