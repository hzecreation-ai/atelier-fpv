# 056 — Enlever d'un quad une batterie gonflée, retirée ou à l'état illisible

- Taille : S — Écran : oui — US : QUAD-4
- Dépend de : 029.
- Statut : **terminé** (2026-12-26), revue + QA verte, fusionné dans `develop` en local — **Non vérifié sur appareil** : critères du Galaxy encore ouverts

## But
Depuis le 029, une gonflée, une retirée ou un état illisible n'est plus dans « Choisir les batteries » : on ne peut donc plus l'enlever d'un quad.

Références : `docs/design/maquettes-020-022-029.md` §6 et §7 ; fiche 029.

## Règles (chef de projet, 2026-12-26)
- Celles qui sont déjà sur ce quad forment un premier groupe, « Déjà sur ce quad », cochées, avec leur badge d'état. Sous le titre : « Gonflées, retirées ou à l'état inconnu : tu peux seulement les enlever de ce quad. » Groupe absent s'il est vide.
- Décochée, elle peut être recochée tant que l'écran est ouvert. Ensuite, elle n'est plus proposée.
- Celle qui n'est pas sur ce quad reste absente et ne peut jamais être ajoutée, même si son état change écran ouvert ou si elle est associée ailleurs.
- Si rien n'est touché, le lien reste. La batterie, ses cycles et ses autres quads ne changent pas.

## Critères
- [x] Gonflée, retirée, illisible déjà sur ce quad : premier groupe, cochées, dans cet ordre : gonflées, illisibles, retirées.
- [x] Décocher, recocher, décocher : la base suit à chaque appui. Écran rouvert : absente.
- [x] Pas sur ce quad, même associée ailleurs : absente, et les notes sous la liste le disent.
- [x] Une batterie décochée quand elle était encore bonne, puis notée gonflée : absente, non recochable.
- [x] Cycles et autres quads inchangés ; panne : c'est dit, la case reste cochée.
- [x] Suite complète, types, lint, expo-doctor, export (QA, 2026-12-26).
- [ ] Sur le Galaxy S25 Ultra : enlever une gonflée, la recocher, l'enlever, rouvrir l'écran.

## Réalisation (2026-12-26)
| Quoi | Où |
|---|---|
| Ordre du groupe | `batteriesAEnlever`, `src/domaine/batteries/quad.ts` |
| Enlever, remettre | `dissocier` et `remettre`, `src/donnees/depots/batteriesQuads.ts` |
| Écran | `app/quad/[id]/batteries/choisir.tsx` |
| Textes | `quad.batteries.deja`, `.deja_aide` |

- **`associer` ne change pas** : l'état est toujours relu dans la transaction, et une gonflée est refusée.
- **`remettre` défait un retrait, rien d'autre** : `dissocier` rend la batterie, le quad et l'état lu en base au moment du retrait. `remettre` relit l'état dans sa transaction et refuse une gonflée, une retirée ou une illisible dont l'état n'est pas celui du retrait.

**Choix du développeur (2026-12-26)**
- **Pas de bouton « Enregistrer »** : la consigne parlait de recocher « tant que l'écran n'est pas enregistré », mais la maquette validée par le porteur enregistre chaque appui. L'écran reste ainsi ; quitter l'écran remplace l'enregistrement. L'appli fermée juste après un appui, la batterie est déjà enlevée.
- **Sans batterie prévue**, la liste unique prend le titre « Autres » si le groupe est présent : sinon, elle semblerait à enlever seulement.
- **État illisible** : « À vérifier » et `quad.batteries.etat_inconnu`, comme dans la fiche du quad.

**Tests** : `tests/ui/batteries-quad.test.tsx`, `src/domaine/batteries/quad.test.ts`, `tests/donnees/depots.test.ts`. Un test de revue du 029 attendait la batterie absente du choix : adapté, elle est maintenant dans le groupe.

**Non vérifié sur appareil.**

## Corrections après la revue (2026-12-26)
- **Remarques 1 et 2** : l'écran gardait une liste d'identifiants. Il garde maintenant le **dernier retrait** de chaque batterie, avec son quad et son état, et l'oublie quand elle est recochée. Une batterie n'est montrée décochée dans « Déjà sur ce quad » que si ce retrait vient de ce quad et de l'état actuel.
- **Garde en base** : même si l'écran se trompe, une batterie enlevée quand elle était bonne ne peut pas être remise une fois gonflée.
- **Effet voulu** : une gonflée enlevée, puis notée retirée écran ouvert, n'est plus proposée. Avant, elle restait recochable.
- Les deux `it.failing` sont repassés en `it` ; trois tests ajoutés (`batteries-enlever-revue`, `depots`). Suite complète à relancer par la QA.

## Revue + QA (2026-12-26)
**Rouge : un point important à corriger (remarque 1), quelques lignes dans `choisir.tsx`.** Le reste est vert.

Accepté par le chef de projet (2026-12-26) : l'enregistrement à chaque appui, comme la maquette.

**Vérifié**
- Enlever puis remettre une gonflée, une retirée, une illisible : toute la base est identique, sauf le lien. Autre quad et cycles intacts. Aucun appel aux rappels dans ce code (lecture).
- 240 gestes au hasard (appuis, états changés avec ou sans relecture, écran rouvert) : une batterie à écarter n'arrive sur le quad que si elle y a été depuis l'ouverture de l'écran.
- Cinq appuis de suite sans attendre, puis écran rouvert : enlevée, plus proposée.
- Affichée « Bonne » alors qu'elle est gonflée en base : l'appui ne l'ajoute pas.
- Lien ouvert vers le choix d'un autre quad (`navigate`, `push`, `replace`) : elle n'y est pas proposée.
- Captures à 412 et à 320 police × 2, vues dans un seul thème chacune : rien de coupé.
- Suite complète, 226 fichiers et 8 786 tests réussis, dont 2 `it.failing` (remarques 1 et 2 du 056) ; types, lint sans cache, expo-doctor (20/20), export Android et iOS.

| N° | Classe | Remarque |
|---|---|---|
| 1 | Important | Enlevée gonflée, redevenue bonne, cochée puis décochée, de nouveau gonflée, sans quitter l'écran : elle revient dans « Déjà sur ce quad », décochée, et peut être recochée. Contraire au 4e critère. `enlevees` ne la perd jamais. À faire : l'en retirer quand elle est enlevée ou associée comme une batterie proposable. Rare : l'état doit changer pendant que le choix reste ouvert dessous. Test `it.failing` prêt. |
| 2 | Mineur | `enlevees` ne dépend pas du quad : si l'adresse de l'écran changeait sur place, une gonflée enlevée du premier quad serait proposée au second, et ajoutée. Aucun geste de l'appli ne le fait aujourd'hui (`setParams` n'est pas utilisé). À corriger avec la 1, en liant `enlevees` à l'`id` du quad. Test `it.failing` prêt. |

**Contre-épreuves** (code cassé, test en échec, code restauré) : remise sans condition ; `associer` sans contrôle de l'état ; groupe non limité à ce quad ; lien enlevé de tous les quads.

**Tests** : `tests/ui/batteries-enlever-revue.test.tsx`. Une fois corrigé, passer les deux `it.failing` en `it`.

**Non vérifié** : essai sur le Galaxy S25 Ultra.

### Contrôle après correction (2026-12-26)
**Vert.** Remarques 1 et 2 corrigées, aucune nouvelle remarque.

Accepté par le chef de projet (2026-12-26) : une gonflée enlevée, puis notée retirée, n'est plus recochable.

**Vérifié**
- Écritures du lien dans le code : `associer` et `remettre`, plus l'import d'une sauvegarde, qui reprend les liens du fichier. `remettre` n'est appelé que par cet écran, avec un retrait du même quad.
- `remettre`, 25 cas (cinq états au retrait, cinq au moment de remettre) : une batterie à écarter n'est remise que dans l'état où elle a été enlevée.
- 240 gestes au hasard, comparés à un modèle exact, avec états et liens changés par un autre chemin écran ouvert : une batterie à écarter est montrée si elle est sur ce quad ou remettable, jamais sinon.
- Suite complète, 226 fichiers et 8 795 tests réussis, sans `it.failing` pour ce ticket ; types, lint sans cache, export Android et iOS.

**À savoir** : enlevée gonflée, redevenue bonne puis de nouveau gonflée sans avoir été recochée, elle reste recochable tant que l'écran est ouvert. C'est la règle : même état qu'au retrait.

**Contre-épreuves** (code cassé, test en échec, code restauré) : ancien retrait gardé à la place du nouveau (test ajouté) ; retrait non oublié une fois recochée ; état ou quad du retrait ignoré à l'écran ; `remettre` sans contrôle de l'état ; état illisible accepté.

**Non vérifié** : essai sur le Galaxy S25 Ultra.
