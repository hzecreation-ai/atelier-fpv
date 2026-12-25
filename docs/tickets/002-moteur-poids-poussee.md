# 002 — Moteur : poids, prix, poussée, rapport poussée/poids

- Taille : M — Écran : non
- US : CAL-2, CAL-3 (partie calcul). Dépend de : 001.
- Branche : `feature/002-moteur-poids-poussee`
- Statut : **en revue**
- Démarré en local sans dépôt distant, sur décision du porteur du 2026-12-25 ; CI non exécutée.

## But

Poser les types du domaine (pièces, build résolu, estimation) et les premières fonctions pures du moteur : poids total, prix total, poussée maximale, rapport poussée/poids avec son étiquette.

## Critères d'acceptation

1. Types par catégorie de pièce et build « résolu », avec les noms de champs de l'architecture §4 et §6 ; type `Estimation` de §5.
2. `poidsTotal` : moteurs × 4, hélices × 4, divers compris ; avec et sans batterie. Un poids manquant donne « manquante », sans chiffre, et la pièce est nommée.
3. `prixTotal` : somme des prix connus ; un prix manquant donne `incomplet`.
4. `pousseeMax` : exacte, approchée (même S ; diamètre, puis pas, puis pales), saisie prioritaire, manquante.
5. `rapportPousseePoids` avec étiquette et seuils A5 ; bornes exactes définies et testées.
6. Seuils dans `parametres.ts`, avec leur origine.
7. Tests en tableaux calculés à la main : nominal, donnée manquante, limite exacte ; couverture de `src/domaine` ≥ 95 % des lignes.
8. Lint : `src/domaine` refuse aussi `react-i18next` et `require('react-native')`, en erreur ; test complété.
9. Textes dans `fr.json`, sous le seul bloc `calcul` ; aucun texte en dur dans le moteur.

## Réalisation (2026-12-25)

### Fichiers
- `src/domaine/modele/` : `piece.ts`, `build.ts` (dont `pieceDuRole`), `estimation.ts`.
- `src/domaine/calcul/` : `poids.ts`, `prix.ts`, `poussee.ts` (`pousseeMax`, `pousseeMaxDuBuild`), `rapport.ts`, `nombres.ts`, et leurs tests.
- `src/domaine/parametres.ts` : `NOMBRE_MOTEURS`, `SEUILS_POUSSEE_POIDS`.
- `eslint.config.js`, `tests/outillage/regle-domaine-pur.test.ts` : règle resserrée. Tout `require()` et tout `import()` dynamique est refusé dans `src/domaine`, pas seulement ceux de React Native.
- `src/i18n/fr.json` : bloc `calcul`. `tests/i18n/textes-calcul.test.ts` : chaque clé rendue par le moteur existe et s'affiche sans trou.
- `tests/jeux/builds.ts` : build d'exemple partagé.
- `docs/sources.md` : ligne « étiquettes poussée/poids » mise à jour (elle datait d'avant A5).

### Choix faits
- **Bornes** : 2 → juste, 3 → tranquille, 5 → freestyle, 8 → freestyle (A5 dit « plus de 8 »). L'étiquette se calcule sur la valeur non arrondie : 1,96 affiché « 2,0 » serait « insuffisant ». L'écran (016) devra afficher assez de décimales ou en tenir compte.
- **Poids incomplet** : aucun chiffre s'il manque un poids, ou l'une des pièces indispensables (châssis, moteurs, hélices, ESC ou FC ; batterie pour le poids en vol). Les autres rôles vides (caméra, VTX, récepteur, FC ou ESC intégré) ne bloquent pas, mais sont listés dans `rolesNonComptes`, à montrer à l'écran.
- **Quantité** : toujours 4 moteurs et 4 hélices, quelle que soit la `quantite` de la ligne.
- **Prix** : aucun prix connu → pas de valeur (pas de « 0 € »). Les divers n'ont pas de prix dans le modèle de données : non comptés, leur nombre est dans `diversNonComptes`.
- **Poussée** : jamais d'un nombre d'éléments à un autre ; un tableau sans mesure à 100 % de gaz est ignoré ; à égalité de proximité, la poussée la plus faible ; pas ou pales inconnus → au mieux « approchée ».

### Questions pour le PO
1. `poussee_saisie_g` : poussée d'**un** moteur (retenu, car c'est ce que donne une fiche de fabricant) ou des quatre ? Une confusion fausse le résultat d'un facteur 4.
2. « La plus proche » n'a pas de limite d'écart dans l'architecture : un tableau en 5 pouces sert donc aussi pour une hélice de 3 pouces, avec un résultat très faux même marqué « approchée ». Proposition : fixer un écart de diamètre maximal, au-delà duquel la poussée est « manquante ».
3. Relire les textes du bloc `calcul` de `fr.json`, écrits par le développeur (sauf les étiquettes, reprises de CAL-3).

### Comment tester
`npx jest src/domaine tests/i18n tests/outillage`

### Résultats (2026-12-25, Windows)
- Types : 0 erreur. Lint : 0 erreur. Tests : **10 suites, 114 tests, tous verts**.
- Couverture de `src/domaine` : 100 % des lignes et des branches.
- `npx expo export` Android + iOS : OK, `dist-verif` supprimé.
- **`npm run verifier` échoue sur sa dernière étape, `expo-doctor` : 19/20.** Expo a publié des correctifs depuis le ticket 001 (expo 58.1.5, expo-linking, expo-router, expo-splash-screen, jest-expo). Ce ticket ne touche pas à `package.json`, identique à `develop`. À corriger à part par `npx expo install --fix`.
- CI non exécutée ; non vérifié sur appareil (aucun écran dans ce ticket).

### Points d'attention pour la revue
- Les champs de `caracteristiques` de l'architecture ne sont donnés que pour le moteur et l'hélice. Ceux du châssis, de l'ESC, du FC, de la batterie, de la caméra et du VTX sont nommés ici : à aligner avec le schéma du ticket 005, écrit en parallèle.
