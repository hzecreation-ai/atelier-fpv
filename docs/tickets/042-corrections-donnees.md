# 042 — Corrections et pièces du pilote, côté données

> **Validé par le porteur le 2026-12-25** : une correction vaut pour tous les builds, jamais pour les fiches quad (M2, D18).

- Taille : S — Écran : non — US : CAT-2, CAT-3
- Dépend de : 005, 009, 011. **À passer avant 014 et 015.**
- Branche : `feature/042-corrections-donnees`
- Statut : **terminé** (2026-12-25), revue + QA verte

## But
Donner aux écrans des pièces prêtes à l'emploi : catalogue, pièces ajoutées et corrections du pilote réunis au même endroit.

Référence : **ADR 0012**, qui fait foi pour le détail.

## Dans ce ticket
1. Fonction pure qui fusionne une pièce du catalogue et sa correction.
2. Dépôt : enregistrer et effacer une correction, dans une transaction.
3. Module `src/pieces` : listes, recherche, fiche, build résolu.
4. `format.ts` : pour une correction, `caracteristiques` est contrôlé sans les règles entre champs.

Restent au 014 : écrans, formulaire, brouillon (ADR 0013), bornes de plausibilité. Au 015 : liste des builds en une requête, duplication.

## Critères d'acceptation, vérifiés par des tests

### Fusion
- [x] XING2 2306 1755KV corrigé à 33,1 g : poids 33,1 g, toutes les autres valeurs du catalogue ; la valeur d'origine, 32,5 g, reste accessible.
- [x] Le catalogue change une valeur non corrigée : la pièce la reçoit. La valeur corrigée reste.
- [x] Champs liés (`s_min` et `s_max`, les deux tensions, les entraxes moteur d'un châssis) : si l'un est corrigé, tout le groupe vient de la correction.
- [x] `roles_integres` et `poussee` présents dans une correction : ignorés.
- [x] Résultat refusé par le schéma : caractéristiques du catalogue gardées, avec le poids et le prix du pilote.

### Enregistrement
- [x] Corriger deux fois la même pièce : une seule ligne en base.
- [x] Valeur égale à celle du catalogue : pas une correction. Champ vidé : rétabli. Plus aucune valeur ni prix : la ligne est effacée.
- [x] Un prix seul suffit à garder la correction, y compris un prix de 0.
- [x] Plusieurs lignes pour une même pièce (fichier modifié à la main) : la plus récente compte ; les autres sont effacées au prochain enregistrement.

### Listes et recherche
- [x] Une pièce corrigée sort une seule fois, avec sa mention d'origine.
- [x] Une pièce ajoutée sort quel que soit le filtre de taille, et la recherche la trouve sans accents ni casse.
- [x] Pièce ajoutée puis retirée : absente des listes et de la recherche, présente dans les builds qui l'utilisent.
- [x] Pièce abîmée en base : comptée à part, les autres sortent.
- [x] Correction d'une pièce inconnue de ce catalogue : gardée en base et dans la sauvegarde, sans être affichée.

### Builds et quads
- [x] Deux builds avec la même pièce corrigée : les deux suivent. Rétablir : les deux reprennent le catalogue.
- [x] Un build renvoie à l'identifiant du catalogue ; le dépôt refuse de poser une correction. Un renvoi vers une correction, dans un fichier modifié à la main, mène à la pièce d'origine corrigée.
- [x] L'instantané d'un quad ne change ni à la correction ni au rétablissement.
- [x] Pièce introuvable ou illisible : signalée pour son rôle, le reste du build est rendu. **Sa ligne est gardée, avec une pièce vide**, jamais retirée : sinon les contrôles liraient l'ESC de la carte et diraient « ok » à tort (B1 du 038). Test : ESC à part introuvable et carte avec ESC intégré → contrôles 3, 4 et 5 « non vérifié », poids « manquante ».

### Base et sauvegarde
- [x] Aucune migration, aucune nouvelle version de format, `reference-v1.json` inchangé.
- [x] Corriger le seul courant d'une AIO : la correction est identique après export puis import.
- [x] `npm run verifier` passe.

## Hors périmètre
Tout écran, tout texte affiché, correction d'une pièce déjà montée sur un quad (022).

## Réalisation (2026-12-25)

### Fichiers
- `src/pieces/correction.ts` : fusion et extraction d'une correction, pures.
- `src/pieces/index.ts` : point d'entrée des écrans (voir plus bas).
- `src/donnees/depots/piecesPerso.ts` : `lireToutes`, `enregistrerCorrection`, `effacerCorrection`. `contexte.ts` : une correction n'est plus une référence acceptée, pour un build comme pour un quad.
- `src/sauvegarde/format.ts` : pour une correction, chaque champ est contrôlé, sans les règles entre champs.
- `src/domaine/modele/build.ts` : le type d'une ligne admet une `piece` vide. Le calcul ne change pas ; trois tests existants adaptés pour le compilateur.
- `docs/architecture.md` (portée M2 validée), `docs/tests.md`.

### Interface pour le 014 et le 015
- `chargerPieces(depots)` lit la base une fois et rend, en mémoire : `rechercher(texte, { categorie, classe })`, `mesPieces()`, `lire(refType, refId)`, `resoudre(build, lignes)` et `illisibles` (nombre pour `perso.illisible`). **Recharger après chaque écriture et à l'ouverture d'un écran.**
- Chaque pièce : `piece` (à afficher et à calculer), `origine` (`catalogue`, `corrigee`, `perso`), `reference` (à poser dans un build), `catalogue` (valeurs d'origine, source, réserves), `champsCorriges`, `caracteristiquesRefusees`.
- `lireBuildPret(depots, id)` rend `build` (pour le moteur), `lignes` (pour l'écran) et `introuvables` (rôles).
- `corrigerPiece(depots, id, saisie)` : la saisie porte **toutes** les valeurs voulues, pas seulement la dernière changée ; ce qui n'y est pas est rétabli. `retablirPiece(depots, id)` efface tout.
- Liste des builds (015) : un seul `chargerPieces`, puis `resoudre` pour chaque build.

### Choix faits
- **Renvoi écrit à la main vers une ligne de correction** : avant d'effacer cette ligne, le dépôt ramène le build ou le quad à la pièce du catalogue. Sinon le build perdrait sa pièce et la sauvegarde écarterait la ligne du quad. L'instantané n'est pas touché.
- **Pièce vide** = `piece` à `undefined` : c'est la forme que le moteur traite déjà comme illisible (B1 du 038).
- **Pièce d'une autre catégorie que son rôle** (fichier modifié à la main) : traitée comme introuvable.
- **Pièce ajoutée abîmée** : JSON illisible, catégorie inconnue ou caractéristiques refusées par le schéma.
- **Correction aux caractéristiques illisibles ou refusées** : poids et prix du pilote gardés, `caracteristiquesRefusees` à vrai. Elle n'est pas comptée dans `illisibles`, puisque la pièce s'affiche.
- Poids de correction à 0 en base (fichier modifié à la main) : ignoré, celui du catalogue reste.
- `corrigerPiece` lève `ErreurCorrectionInvalide` pour une valeur impossible, sans rien écrire ; le formulaire du 014 contrôle avant.
- Pièce corrigée puis retirée du catalogue : hors des listes de choix, mais dans « Mes pièces », pour pouvoir la rétablir.

### Comment tester
`npx jest tests/pieces`, puis `npm run verifier`.

### Résultats (Windows)
- `npm run verifier` passe : types et lint 0 erreur, **72 suites, 3 310 tests verts**, `expo-doctor` 20/20. Export Android et iOS réussi, dossier supprimé.
- Couverture : 100 % des lignes de `src/pieces`, `piecesPerso.ts`, `contexte.ts` et `format.ts`.
- Contre-épreuves : 14 modifications du code, 14 détectées ; code restauré.
- Aucune migration, `VERSION_FORMAT` à 1, `reference-v1.json` inchangé.
- **Non vérifié sur appareil** (aucun écran) ; CI non exécutée.

### Points ouverts
1. **014** : `perso.corriger.effet` demande le nombre de builds qui utilisent la pièce. Aucune méthode du dépôt ne le donne encore ; hors de ce ticket, à ajouter au 014.
2. **014, PO** : aucun texte ne dit au pilote que `caracteristiquesRefusees` est vrai (correction en partie abîmée). Cas rare : fichier modifié à la main, ou carte dont le catalogue change les rôles intégrés.
3. Une branche en cours qui recopie `ligne.piece` dans un test peut demander un `!` après fusion, à cause du type de `build.ts`.

## Revue + QA (2026-12-25)

**Verdict : vert.** Chaque critère est vérifié, aucun faux « ok » atteignable par l'appli ou par un import. Quatre points mineurs. Commit relu : 4cdc0e2, passe faite sur `qa/042-corrections-donnees`. Code de production non modifié.

### Bloquant, important
Aucun.

### Mineur
- **m1 : clé `__proto__` dans une correction** (`correction.ts`). `{"__proto__":{"roles_integres":["esc"],"courant_continu_a":60}}` sur une carte sans ESC intégré : non refusée, et le contrôle 4 passe de « non vérifié » à « ok ». Constaté dans les tests seulement : Babel y remplace la copie `{...a, ...b}` par `Object.assign`, qui change le prototype. La transformation pour Android garde la copie native, que le schéma refuse (vérifié sous Node, pas sur Hermes). De plus, l'import refuse tout fichier qui contient cette clé : il faudrait modifier la base elle-même. Correction d'une ligne : refuser une correction qui a cette clé. Deux tests prêts en `it.failing`.
- **m2 : `corrigerPiece` avec des `caracteristiques` qui ne sont pas un objet** (`[1]`, un texte) : prises pour « rien », donc la correction d'avant est effacée sans erreur. Le type `unknown` ne protège pas l'appelant. Attendu : `ErreurCorrectionInvalide`, ou un type plus strict pour la saisie.
- **m3 : le catalogue rejoint la valeur du pilote.** Correction à 33 g, catalogue qui passe à 33 g : la pièce redevient « catalogue » et quitte « Mes pièces », mais la ligne reste en base. Si le catalogue passe ensuite à 35 g, la correction à 33 g réapparaît. Conforme à l'ADR (la valeur corrigée reste) ; à confirmer par le PO au 014.
- **m4 : `listerCorrections` ne sert plus qu'aux tests**, et son commentaire parle encore de « copies corrigées ». À retirer un jour.

### Vérifié
- **Critères** : relus un par un avec leur test, tous remplis.
- **Lecture de `piece`** : `pieceLisible` est le seul endroit de `src/domaine` qui lit ce champ ; poids, prix, poussée, temps de vol et contrôles passent par lui.
- **Pièce introuvable** : 4 formes (inconnue du catalogue, pièce ajoutée absente, autre catégorie, correction d'une pièce inconnue) dans les 9 rôles, avec des cartes qui intègrent les autres rôles. La ligne reste, aucun contrôle qui lit ce rôle n'est « ok », poids et temps de vol sans chiffre, prix incomplet.
- **Valeurs absurdes** : chaque champ de chaque catégorie, et des champs inconnus, avec 24 valeurs, sur 8 pièces réelles par catégorie. Le résultat passe toujours le schéma ; rôles intégrés et poussée intacts.
- **Formulaire enregistré sans rien changer** : aucune correction créée, pour toutes les pièces livrées.
- **Transactions** : panne provoquée à chaque écriture, une par une, pour corriger, vider et rétablir : base identique. Après succès, seule la référence du build et du quad change ; instantané et dates intacts.
- **Sauvegarde** : trois corrections de même date gardent leur ordre, second export identique. Schéma des corrections : mêmes champs, règles entre champs en moins, donc aucun ancien fichier refusé. `reference-v1.json`, `VERSION_FORMAT` et migrations inchangés.
- **Performance** (PC, 1 500 pièces, 200 corrections, 100 pièces ajoutées, 100 builds) : `chargerPieces` 7 ms, recherche et `resoudre` des 100 builds 1 ms au plus, liste complète 20 ms avec une requête par build. Rien n'est à optimiser avant l'essai sur appareil.
- **Contre-épreuves** : 13 modifications du code, 13 détectées. Code restauré.

### Pour le 014 et le 015
L'interface suffit. À savoir :
- 014 : préremplir avec `piece` et renvoyer **toutes** les valeurs. Une plage renvoyée avec une seule borne perd l'autre.
- 014 : si `caracteristiquesRefusees` est vrai, enregistrer efface les valeurs refusées. Le texte pour le dire manque (point ouvert 2).
- 015 : « Annuler » et « Dupliquer » reposent `prete.reference`, pas la ligne lue : le dépôt refuse un renvoi vers une correction. Pour une pièce introuvable, il n'y a pas de `prete` : garder la référence de la ligne.

### Résultats (Windows)
- Types et lint : 0 erreur. **73 suites, 3 362 tests verts**, dont 52 ajoutés (`tests/pieces/pieces-revue.test.ts`) et les 2 `it.failing` de m1. `expo-doctor` 20/20. Export Android et iOS réussi, dossier supprimé.
- Un test d'écran (« affiche les quatre onglets ») a dépassé 5 s pendant l'export, avec la couverture ; suite rejouée seule : tout est vert.

### Non vérifié
- Appareil : aucun écran, et temps mesurés sur PC seulement. CI non exécutée.

## Corrections après la revue (2026-12-25)
- **m1** : une correction qui a la clé `__proto__` est refusée avant toute copie, donc quel que soit le compilateur. Les deux `it.failing` sont des tests normaux.
- **m2** : `corrigerPiece` lève `ErreurCorrectionInvalide` si `caracteristiques` n'est pas un objet simple (liste, texte, `null`, date), et la correction précédente reste. Absent, il veut toujours dire « rien de corrigé ».
- **m4** : `listerCorrections` retirée ; ni l'export ni l'import ne s'en servaient. Ses tests passent par `lireToutes` et `effacerCorrection`.
- **m3** et le texte de `caracteristiquesRefusees` : chez le PO, rien de changé.
- `develop` (avec le 039) réuni à la branche. Types et lint 0 erreur, **74 suites, 3 418 tests verts**, `expo-doctor` 20/20, export Android et iOS réussi, dossier supprimé ; tout lancé en parallèle, sans dépassement de délai. Non vérifié sur appareil, CI non exécutée.

## m3, catalogue qui rejoint la valeur du pilote : réponse du PO (2026-12-25) [P]
**On garde, sans texte.** La valeur du pilote passe avant celle du catalogue (D18), même si les deux sont égales un moment. S'il enregistre à nouveau pendant qu'elles sont égales, ce n'est plus une correction : elle est effacée, comme prévu.
