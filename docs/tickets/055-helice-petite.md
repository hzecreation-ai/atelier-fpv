# 055 — Remarque : hélice petite pour ce moteur

- Taille : S — Écran : oui (une remarque de plus dans un contrôle existant) — US : CAL-5.
- Dépend de : BUG-022, BUG-023 (faits).
- Statut : à faire. **Priorité basse, après la première version.** Demandé par le PO le 2026-12-26 (BUG-022, revue, remarque 2).

## But
Une hélice trop petite charge moins le moteur : pas de danger électrique, mais souvent une erreur de choix. L'avis « ok » du KV peut la cacher.

## Règle [P]
- Diamètre de l'hélice **< 0,6 × le plus petit** `DIAMETRE_MAX_PAR_TAILLE_PO` des tailles annoncées du moteur : une remarque au contrôle 6 (KV). Le niveau ne change jamais, rien n'est bloqué.
- Diamètre inconnu ou moteur sans taille : aucune remarque.
- Repères : moteur 5 pouces, sous 3,18 pouces ; 75 mm, sous 1,08 pouce (une hélice de 1,2 pouce ne déclenche rien).

## Texte
`cal.kv.helice_petite` : « Ton hélice paraît petite pour ce moteur. Vérifie ton choix : elle poussera sans doute moins, et sa fixation peut être différente. »

## Critères d'acceptation
- [ ] XING2 2207 1855KV avec une hélice de 1,57 pouce : remarque affichée, niveau du KV inchangé, enregistrement possible.
- [ ] Même moteur avec une hélice de 5 pouces, et moteur 75 mm avec une hélice de 1,2 pouce : pas de remarque.
- [ ] Aucune remarque sur un couple moteur et hélice essayé au catalogue ; sinon, revenir vers le PO avec la liste.
- [ ] Aucun niveau changé, sur tout le catalogue.
- [ ] `docs/besoins.md`, `docs/sources.md` et `docs/tests.md` à jour.

## Où regarder
`controlerKv` dans `src/domaine/compatibilite/electrique.ts`, `DIAMETRE_MAX_PAR_TAILLE_PO` dans `src/domaine/parametres.ts`.
