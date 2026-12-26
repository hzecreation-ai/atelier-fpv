# 056 — Enlever d'un quad une batterie gonflée, retirée ou à l'état illisible

- Taille : S — Écran : oui — US : QUAD-4
- Dépend de : 029.
- Statut : en revue

## But
Depuis le 029, une gonflée, une retirée ou un état illisible n'est plus dans « Choisir les batteries » : on ne peut donc plus l'enlever d'un quad.

Références : `docs/design/maquettes-020-022-029.md` §6 et §7 ; fiche 029.

## Règles (chef de projet, 2026-12-26)
- Celles qui sont déjà sur ce quad forment un premier groupe, « Déjà sur ce quad », cochées, avec leur badge d'état. Sous le titre : « Tu peux seulement les enlever. » Groupe absent s'il est vide.
- Décochée, elle peut être recochée tant que l'écran est ouvert. Ensuite, elle n'est plus proposée.
- Celle qui n'est pas sur ce quad reste absente et ne peut jamais être ajoutée, même si son état change écran ouvert ou si elle est associée ailleurs.
- Si rien n'est touché, le lien reste. La batterie, ses cycles et ses autres quads ne changent pas.

## Critères
- [x] Gonflée, retirée, illisible déjà sur ce quad : premier groupe, cochées, dans cet ordre : gonflées, illisibles, retirées.
- [x] Décocher, recocher, décocher : la base suit à chaque appui. Écran rouvert : absente.
- [x] Pas sur ce quad, même associée ailleurs : absente, et les notes sous la liste le disent.
- [x] Une batterie décochée quand elle était encore bonne, puis notée gonflée : absente, non recochable.
- [x] Cycles et autres quads inchangés ; panne : c'est dit, la case reste cochée.
- [ ] Suite complète et `npm run verifier` : à faire par la QA.
- [ ] Sur le Galaxy S25 Ultra : enlever une gonflée, la recocher, l'enlever, rouvrir l'écran.

## Réalisation (2026-12-26)
| Quoi | Où |
|---|---|
| Ordre du groupe | `batteriesAEnlever`, `src/domaine/batteries/quad.ts` |
| Enlever, remettre | `dissocier` et `remettre`, `src/donnees/depots/batteriesQuads.ts` |
| Écran | `app/quad/[id]/batteries/choisir.tsx` |
| Textes | `quad.batteries.deja`, `.deja_aide` |

- **`associer` ne change pas** : l'état est toujours relu dans la transaction, et une gonflée est refusée.
- **`remettre` ne regarde pas l'état** : il rétablit un lien, il n'en ajoute pas. L'écran ne l'appelle que pour une batterie du groupe, dont `dissocier` a confirmé qu'elle était sur ce quad.

**Choix du développeur (2026-12-26)**
- **Pas de bouton « Enregistrer »** : la consigne parlait de recocher « tant que l'écran n'est pas enregistré », mais la maquette validée par le porteur enregistre chaque appui. L'écran reste ainsi ; quitter l'écran remplace l'enregistrement. L'appli fermée juste après un appui, la batterie est déjà enlevée.
- **Sans batterie prévue**, la liste unique prend le titre « Autres » si le groupe est présent : sinon, elle semblerait à enlever seulement.
- **État illisible** : « À vérifier » et `quad.batteries.etat_inconnu`, comme dans la fiche du quad.

**Tests** : `tests/ui/batteries-quad.test.tsx`, `src/domaine/batteries/quad.test.ts`, `tests/donnees/depots.test.ts`. Un test de revue du 029 attendait la batterie absente du choix : adapté, elle est maintenant dans le groupe.

**Non vérifié sur appareil.**
