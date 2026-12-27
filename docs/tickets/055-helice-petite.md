# 055 — Remarque : hélice petite pour ce moteur

- Taille : S — Écran : oui (une remarque de plus dans un contrôle existant) — US : CAL-5.
- Dépend de : BUG-022, BUG-023 (faits).
- Statut : **en revue** (2026-12-27) — **Non vérifié sur appareil**. **Priorité basse, après la première version.** Demandé par le PO le 2026-12-26 (BUG-022, revue, remarque 2).

## But
Une hélice trop petite charge moins le moteur : pas de danger électrique, mais souvent une erreur de choix. L'avis « ok » du KV peut la cacher.

## Règle [P]
- Diamètre de l'hélice **< 0,6 × le plus petit** `DIAMETRE_MAX_PAR_TAILLE_PO` des tailles annoncées du moteur : une remarque au contrôle 6 (KV). Le niveau ne change jamais, rien n'est bloqué.
- Diamètre inconnu ou moteur sans taille : aucune remarque.
- Repères : moteur 5 pouces, sous 3,18 pouces ; 75 mm, sous 1,08 pouce (une hélice de 1,2 pouce ne déclenche rien).

## Texte
`cal.kv.helice_petite` : « Ton hélice paraît petite pour ce moteur. Vérifie ton choix : elle poussera sans doute moins, et sa fixation peut être différente. »

## Critères d'acceptation
- [x] XING2 2207 1855KV avec une hélice de 1,57 pouce : remarque affichée, niveau du KV inchangé, enregistrement possible.
- [x] Même moteur avec une hélice de 5 pouces, et moteur 75 mm avec une hélice de 1,2 pouce : pas de remarque.
- [x] Aucune remarque sur un couple moteur et hélice essayé au catalogue ; sinon, revenir vers le PO avec la liste.
- [x] Aucun niveau changé, sur tout le catalogue.
- [x] `docs/besoins.md`, `docs/sources.md` et `docs/tests.md` à jour.

## Où regarder
`controlerKv` dans `src/domaine/compatibilite/electrique.ts`, `DIAMETRE_MAX_PAR_TAILLE_PO` dans `src/domaine/parametres.ts`.

## Réalisation (2026-12-27)
- `src/domaine/parametres.ts` : `PART_HELICE_PETITE` (0,6).
- `src/domaine/compatibilite/electrique.ts` : `controlerKv` ajoute la remarque aux compléments, après la règle « plusieurs batteries » : elle ne dépend ni du KV ni de la batterie. `diametresPrevus` (`courant-prudent.ts`) est exportée pour être réutilisée.
- `src/i18n/fr.json` : `cal.kv.helice_petite`. `src/ui/builds/compatibilite.ts` : texte toujours visible en entier.
- Tests : `tests/domaine/helice-petite.test.ts`, `tests/ui/helice-petite.test.tsx` ; `compatibilite-regles.test.ts` et `textes-compatibilite.test.ts` complétés.
- Docs : `besoins.md` (§7 bis), `sources.md`, `tests.md`.

### Catalogue
- **Essais** : 151 tableaux de poussée, aucune remarque. L'hélice d'essai la plus proche du seuil est à 1,3 fois celui-ci (T-Motor M1002 18000KV, 1,4 pouce).
- **Ancien et nouveau contrôle 6 côte à côte**, tous les moteurs et toutes les hélices, de 1S à 6S : 270 678 cas, aucun niveau ni texte principal changé. La remarque s'ajoute dans 70 044 cas (16 504 « ok », 53 524 « non vérifié », 16 orange), soit 11 674 couples moteur et hélice, 180 moteurs.

### Points d'attention pour la revue
- **Batterie pas encore choisie** : la règle des écrans tait, sous la ligne grise, un complément sans valeur (`maquettes-016-018.md` §4, PO, 2026-12-26). Cette remarque n'a pas de valeur, mais parle de deux pièces choisies : exception ajoutée dans `parlePieceChoisie`, sinon elle disparaissait. **À confirmer par le PO** ; la maquette n'est pas modifiée.
- Hélice sans diamètre mais avec une taille annoncée : aucune remarque, comme le dit la règle.

### Vérifications
- Tests ciblés : 150 suites, 5 188 tests verts. Types et lint sans erreur. Suite complète, `expo-doctor` et construction non lancés.
- Contre-épreuves, annulées ensuite : limite incluse, plus grande taille du moteur, remarque tue sans batterie. Un test au moins échoue à chaque fois.
- **Non vérifié sur appareil** ; pas de captures : police agrandie, petit écran et thème terrain non regardés. Aucun style nouveau, la remarque s'affiche comme les autres.

Comment tester : moteur XING2 2207 1855KV et hélice Gemfan 1636-4. La remarque se lit dans les résultats, avec ou sans batterie. Avec une hélice de 5 pouces, elle disparaît.
