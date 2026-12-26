# 029 — Batteries d'un quad

> **Validé par le porteur le 2026-12-25** : maquette. Cases à cocher de la même couleur que dans « Mes batteries » (bleues), la planche les montre blanches.

- Taille : S — Écran : oui — US : QUAD-4 (parent P3)
- Dépend de : 020, 024, 004. De préférence après 022 (l'alerte suit un moteur remplacé).
- Statut : **terminé** (2026-12-26), revue + QA verte, fusionné dans `develop` en local — **Non vérifié sur appareil** : critères du Galaxy encore ouverts

## But
Savoir quelles batteries vont avec ce quad, sans cacher un danger ni promettre qu'elles conviennent.

Références : `docs/design/maquettes-020-022-029.md` §2, §6, §7 et §9 ; `docs/besoins.md` §6.6.

## Dans ce ticket
1. Section « Mes batteries pour ce quad » dans la fiche, et page complète au-delà de 6.
2. « Choisir les batteries » : cases à cocher.
3. Contrôle du nombre d'éléments pour chaque batterie associée.

## Règles
- **Associer n'est jamais bloqué**, sauf une batterie gonflée, retirée ou à l'état illisible : elle n'est pas proposée (BAT-4).
- **Déjà associée, puis gonflée ou retirée** : elle reste visible, avec son badge. Les gonflées sont en tête.
- **Contrôle 5 seulement** : ESC, FC, VTX et moteurs montés, avec cette batterie, seule. Niveaux et textes `cal.elements.*` du moteur de calcul, visibles sans dépliage. `quad.batteries.controle` dit que rien d'autre n'est contrôlé.
- **Jamais de vert ni de « compatible »** pour ce contrôle, même sans alerte. Le vert ne dit que l'état de la batterie. Donnée absente : « Non vérifié », en gris.
- **Autre S que la batterie prévue, mais accepté** : `quad.batteries.autre_s`, sans couleur.
- **Remarque LiHV** : comme dans un build (041-14b), si le type est LiHV ou inconnu. Son texte commence par « Si ta batterie est une LiHV » : rien n'est affirmé. Jamais pour une lipo ou une Li-ion.
- **Les alertes suivent la fiche** : elles sont recalculées à chaque affichage, jamais enregistrées.
- Une batterie peut aller avec plusieurs quads. La dissocier ne touche ni la batterie ni ses cycles.

## Textes
Ceux du §7 de la maquette, mot pour mot. États et badges : composant du 024, sans variante.

## Critères d'acceptation

### Vérifiés par des tests
- [x] Batterie 6S et moteurs limités à 4S : « Bloquant probable » et la raison, sans appui. L'association est enregistrée.
- [x] Batterie sous le minimum de l'ESC : même niveau et même texte que dans un build.
- [x] Tout convient : aucune alerte, aucun vert ni mot « compatible » ou « OK » pour le contrôle ; `quad.batteries.controle` présent.
- [x] Plage de l'ESC inconnue, ou aucun ESC sur la fiche : « Non vérifié ».
- [x] Batterie 4S acceptée, batterie prévue 6S : `quad.batteries.autre_s`.
- [x] Batterie associée devenue gonflée : visible, en tête, absente du choix, `bat.liste.masquees.info` affiché.
- [x] État illisible : `quad.batteries.etat_inconnu`, non proposée.
- [x] 40 batteries : 5 affichées et « Toutes les batteries (40) » ; une gonflée ou un mauvais S n'est jamais caché derrière ce lien.
- [x] Moteurs remplacés (022) : l'alerte change sans rouvrir l'appli.
- [x] Aucune batterie enregistrée : « Aller aux batteries ». Sans batterie prévue : une seule liste.
- [x] Même batterie sur deux quads : la retirer de l'un ne change pas l'autre.
- [x] Cases lues « cochée » ou « non cochée ». Aucun texte en dur ; zones tactiles ≥ 48 × 48.
- [x] `npm run verifier` et l'export Android + iOS passent : étapes lancées une par une par la QA.

### Vérifiés sur le Galaxy S25 Ultra, avant la PR
- [ ] Associer trois batteries, en marquer une gonflée, revenir à la fiche.
- [ ] Alerte lisible en plein soleil, en mode terrain, et police au maximum.
- [ ] Captures nuit et terrain pour le porteur : liste avec une alerte, liste sans alerte, choix.

## Hors périmètre
Contrôles du KV et de la décharge pour une vraie batterie, temps de vol par batterie, batteries en série ou en parallèle, choix du quad depuis la fiche batterie.

## Réalisation (2026-12-26)

| Quoi | Où |
|---|---|
| Contrôle, ordre, batteries toujours montrées | `src/domaine/batteries/quad.ts`, seuils 6 et 5 dans `parametres.ts` |
| Refus d'une batterie non proposable | `associer` de `src/donnees/depots/batteriesQuads.ts` |
| Lecture | `src/ui/quads/quads.ts` (même transaction que la fiche), `useLecture.ts` |
| Section de la fiche | `src/ui/quads/SectionBatteries.tsx`, `LigneBatterieQuad.tsx` |
| Page complète, choix | `app/quad/[id]/batteries/index.tsx`, `choisir.tsx` |
| Case bleue | `src/ui/composants/Ligne.tsx`, `docs/design/identite.md` |

- **Aucun calcul nouveau** : `controlerElements` est appelé avec les pièces montées et la batterie à la place de la batterie prévue.
- **État changé pendant le choix** : l'état est relu dans la base au moment d'écrire. Gonflée, retirée, illisible ou supprimée : rien n'est associé, et la relecture l'enlève de la liste.
- **Rien d'enregistré pour les alertes** : elles suivent un remplacement et son « Annuler ». Tous les écrans d'un quad se relisent aussi quand l'appli repasse au premier plan.
- Aucune migration, aucune bibliothèque, format de sauvegarde inchangé.

**Choix du développeur (2026-12-26)**, points que la maquette ne tranche pas

| # | Sujet | Choix |
|---|---|---|
| 1 | Place des états illisibles | Juste après les gonflées, toujours montrés. |
| 2 | Retirées | À la fin ; montrées dans la fiche si leur nombre d'éléments pose problème. |
| 3 | Contrôle d'une gonflée ou d'une retirée | Fait aussi : le badge ne cache pas l'alerte. |
| 4 | `autre_s` quand le contrôle est « Non vérifié » | Affiché : la phrase reste vraie. |
| 5 | Dissocier une gonflée ou une retirée | Impossible depuis le choix, puisqu'elle n'y est pas. À voir avec le PO si c'est gênant. |
| 6 | Case cochée | `accent` dans le composant commun : change aussi la planche de QR codes et les formulaires de pièces. |
| 7 | Case à gauche, état sous les caractéristiques | Comme la planche de QR codes, plus l'état. |

**Tests** : `src/domaine/batteries/quad.test.ts` (10) et `tests/ui/batteries-quad.test.tsx` (21). 13 contre-épreuves détectées ; deux passaient d'abord inaperçues (gonflée ou état illisible cachés au-delà de 5), le test a été renforcé. Tests ciblés, types et lint verts. **Suite complète non lancée.**

**Captures** (version web, 412 nuit et terrain, 320 police × 2) : aucun débordement, aucune zone tactile sous 48.

**Non vérifié sur appareil.**

**À relire de près**
- Une batterie de 8S sur un quad 6S affiche une phrase par pièce dépassée, donc jusqu'à quatre : c'est le texte du build, sans dépliage comme demandé.
- `ListeACocher`, `useBatteries`, `tri` et `navigation` des batteries ne sont pas modifiés. Après la fusion du 027c, vérifier si la fiche du quad doit écouter `prevenirBatteries`.

## Revue + QA (2026-12-26)
**Verdict : vert.** Tous les critères vérifiables par des tests sont tenus. Un point mineur à corriger, sans bloquer.

**Vérifié**
- Suite complète : 220 suites, 8 655 tests verts, dont 24 ajoutés (`tests/domaine/batteries-quad-revue.test.ts`, `tests/ui/batteries-quad-revue.test.tsx`) ; l'un d'eux marque le point 1. Types, lint, expo-doctor (20/20) et export Android + iOS verts, lancés un par un au lieu de `npm run verifier`.
- **Contrôle du nombre d'éléments** : 8 000 quads tirés du catalogue, de 1S à 12S, quatre types de batterie. Même niveau et mêmes remarques LiHV qu'une règle réécrite à part, même réponse qu'un build. La batterie prévue n'y change rien.
- **Ordre** : 600 listes au hasard. Les gonflées sont toujours en tête ; une gonflée, un état illisible ou un mauvais S n'est jamais caché.
- **État changé écran ouvert** : gonflée, retirée ou illisible, la batterie quitte le choix au retour dans l'appli, sans appui, et son lien reste. Notée gonflée depuis sa fiche, elle passe en tête, même si elle était cachée au-delà de 6.
- **Alerte** : ESC retiré, « Non vérifié » ; « Annuler » l'enlève. Le poids corrigé sur la fiche ou une correction du catalogue ne la change pas : le quad garde sa copie (D18).
- **Associations** : une batterie sur deux quads, une gonflée et une retirée passent par la sauvegarde et l'import. Supprimer une batterie ou un quad n'enlève que ses liens.
- **Case bleue** : bons fond, contour et coche en nuit et en terrain, avec ou sans détail (formulaires de pièces, planche de QR codes). Ces couleurs ont déjà leur contraste vérifié (`contrastes.test.ts`).
- **Retour dans l'appli pendant une saisie** : note, poids pesé, divers et correction sont gardés, même si la relecture échoue. Nom d'un quad à valider et recherche d'une pièce : gardés quand la relecture réussit.
- Captures du développeur regardées : alertes et choix à 412 en nuit et terrain, choix à 320 en police × 2.

| N° | Classe | Remarque |
|---|---|---|
| 1 | Mineur, au développeur | Fiche du quad, nom en cours de saisie : si la relecture échoue au retour dans l'appli, l'erreur remplace la fiche et le champ disparaît. Le nom tapé est perdu si la base ne répond pas non plus à l'enregistrement. Rare : il faut une panne de la base à ce moment. Nouveau avec ce ticket, car la fiche ne se relisait pas au retour. Test `it.failing` prêt. |
| 2 | Mineur | `docs/tests.md` ne citait pas les tests du ticket. Ajoutés pendant la revue. |

Dissocier une gonflée ou une retirée est impossible : conforme à la fiche, traité à part.

**Contre-épreuves** (code remis ensuite), un test au moins échoue à chaque fois : batterie prévue gardée dans le contrôle, type de batterie perdu, gonflée pas en tête, gonflée, mauvais S ou état illisible caché, pas de relecture au retour, saisie remplacée par la relecture, case blanche, coche de la mauvaise couleur, gonflée proposée. La gonflée cachée passait d'abord inaperçue : le test a été renforcé.

**Non vérifié** : essai sur appareil (les trois critères du Galaxy S25 Ultra restent ouverts), lecture en plein soleil.
