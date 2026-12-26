# 022 — Remplacer une pièce et historique

> **Validé par le porteur le 2026-12-25** : maquette, remplacement en un appui avec « Annuler » pendant 6 s (D27).

- Taille : M — Écran : oui — US : QUAD-3 (parent P2)
- Dépend de : 020, **049**. Parallèle avec 021. Le **051** passe avant ; sinon, demander ici le délai d'une seconde sur « Annuler ».
- Statut : **terminé** (2026-12-26), revue + QA verte, fusion acceptée par le porteur sur captures — **Non vérifié sur appareil** : critères du Galaxy encore ouverts

## But
Après une casse, garder une fiche vraie en deux appuis, et savoir ce qui a été changé.

Références : `docs/design/maquettes-020-022-029.md` §2, §5, §7 et §9.

**Vient du 049** (`docs/tickets/049-depots-quads.md`) : annuler un changement, corriger une pièce montée, remplacer ou retirer une pièce illisible. Sans annulation possible (ancienne pièce illisible), l'écran n'affiche pas « Annuler ».

## Dans ce ticket (écran)
1. Pièce montée : valeurs, « Remplacer », « Corriger le poids ou le prix ici », « Retirer de ce quad ».
2. « Choisir » pour un rôle vide ; divers ajoutés, corrigés, retirés.
3. Historique dans la fiche, puis page complète.

## Règles
- **Remplacer** : même liste et même recherche que pour un build. La copie posée comprend les corrections du pilote (D18). Date du jour. « Annuler » pendant 6 s.
- **Compatibilité non contrôlée, et dite** : `quad.remplacer.sans_controle` est visible sans dépliage.
- **Corriger ici** : poids et prix de cette fiche seulement ; ni catalogue, ni builds, ni autre quad, ni ligne d'historique. Les anciennes lignes gardent leurs valeurs. Ne rend pas une pesée dépassée (021).
- **Rien n'est retiré tout seul** : une carte qui intègre un rôle déjà occupé laisse les deux pièces, avec `build.doublon.*` et « Retirer… ».
- **Historique** : une ligne par geste, jamais modifiable. Le plus récent d'abord ; 3 lignes dans la fiche.
- **Tout ou rien** : pièce et ligne d'historique sont écrites ensemble.

## Textes
Ceux du §7 de la maquette, mot pour mot. Batterie : « Batterie prévue choisie / remplacée / retirée », pour ne pas la confondre avec l'état « Retirée » d'une vraie batterie. `quad.prix.manquant` reprend ici sa seconde phrase.

**Vient du 020** (réponse du PO, 2026-12-26) : `quad.pieces.illisibles.aide` retrouve ici sa dernière phrase, avec l'action qu'elle demande : « Remplace-la pour les retrouver. » (`_one`), « Remplace-les pour les retrouver. » (`_other`).

**Ordre voulu** : l'onglet Atelier ne s'ouvre pas au public (023) avant ce ticket. « Tu pourras compléter la fiche plus tard. » n'est vrai qu'avec lui.

## Critères d'acceptation

### Vérifiés par des tests
- [x] Moteurs 4 × 31,6 g remplacés par 4 × 32,5 g : 494,2 devient 497,8 g, une ligne d'historique.
- [x] Double appui sur la nouvelle pièce ou sur « Retirer de ce quad » : le changement et sa ligne d'historique restent (051, délai par défaut).
- [x] « Annuler » : pièce, poids, prix et historique exactement comme avant.
- [x] Deux appuis sur « Annuler » reçus avant que l'écran se redessine : une seule annulation (reporté du 051). En base, annuler deux fois est sans effet.
- [x] Même pièce choisie : acceptée, avec sa ligne.
- [x] Rôle vide rempli : « posé », « Après » seul. Pièce retirée : « retiré », « Avant » seul.
- [x] Poids corrigé ici : seule cette fiche change ; aucune ligne d'historique.
- [x] Pièce corrigée dans le catalogue, puis posée : la fiche prend la valeur corrigée. La corriger ensuite dans le catalogue ne change rien ici.
- [x] FC simple remplacé par un FC avec ESC : les deux ESC comptent, la note le dit. Sens inverse : « Choisir » sur l'ESC.
- [x] Pièce illisible : remplacée ou retirée sans erreur ; « Avant : pièce illisible ».
- [x] Panne à chaque écriture : tout est fait, ou rien.
- [x] Les 9 rôles et les divers ont des phrases bien accordées.
- [x] 200 changements : la fiche n'en lit que ce qu'elle affiche ; la page est rangée par année.
- [x] Une, puis deux pièces illisibles : l'avis finit par « Remplace-la… », « Remplace-les pour les retrouver. »
- [x] Ligne d'historique illisible : comptée en fin de liste, les autres s'affichent.
- [x] Lecture : date, changement, avant, après. Aucun texte en dur ; zones tactiles ≥ 48 × 48 ; `npm run verifier` et l'export Android + iOS passent.
- [x] Batterie prévue absente : la liste s'intitule « Choisir la batterie prévue » ; la fiche d'une batterie proposée a le même texte sur son bouton. Dans un build : toujours « Choisir la batterie ».
- [x] Batterie prévue présente : « Remplacer la batterie prévue » aux deux endroits.
- [x] Divers : poids vide refusé à l'ajout et au remplacement ; accepté en correction, le poids total devient « Donnée manquante ».
- [x] « Corriger ici », valeur changée puis croix ou retour Android : question posée ; « Abandonner » ne change rien.
- [x] Suite complète relancée après la correction (la dernière complète avait 2 échecs, corrigés depuis).

### Vérifiés sur le Galaxy S25 Ultra, avant la PR
- [ ] Remplacer un moteur, annuler, recommencer, fermer l'appli de force : fiche et historique justes.
- [ ] Mode terrain, police au maximum : pièce montée et historique lisibles.
- [ ] Captures nuit et terrain pour le porteur : pièce montée, remplacement, historique.

## Hors périmètre
Raison ou coût d'un remplacement, journal des crashs et pièces de rechange (V2), contrôle de compatibilité, modifier ou effacer une ligne d'historique, changer un seul moteur sur quatre.

## Réalisation (2026-12-26)
**Non vérifié sur appareil.**

- **Écrans** (`app/quad/[id]/`) : pièce montée, choix, fiche d'une pièce proposée, ajout d'une pièce, divers, correction, historique complet. Fiche quad : pièces touchables, note de doublon, 3 derniers changements.
- **Règles** : `src/quads/changements.ts`. La copie est faite dans la transaction, d'après la base. Un rôle n'a qu'une pièce : celle en place est remplacée. Un divers sans nom s'enregistre sans nom, jamais « » vide.
- **Historique** : par date, puis par ordre d'écriture le même jour. Date illisible : en fin de liste, « Date non renseignée ».
- **`Confirmation.tsx`** : une seule annulation par message.
- **Partagé avec le build**, sans changement pour lui : `src/ui/builds/ListeChoix.tsx`, `src/ui/pieces/AjoutPendantChoix.tsx`.
- Ni pesée ni photo (021). Aucune nouvelle bibliothèque.

### Comment tester
Atelier, un quad, « Moteurs », « Remplacer les moteurs », choisir : retour à la fiche, « Moteurs remplacés », ligne d'historique. « Annuler » après une seconde : tout revient. Tests : `npx jest tests/ui/remplacer-piece tests/quads/changements`.

### Réponses du PO (2026-12-26)
| Sujet | Décision |
|---|---|
| Ligne d'une pièce illisible | « Remplacer » (`quad.remplacer.court`). L'appui ouvre la page de la pièce, où « Retirer de ce quad » est aussi proposé : voulu |
| Rôle vide | « Choisir » et `build.choix.titre.*`, **sauf la batterie** : « Choisir la batterie prévue » (`quad.choisir.batterie`), titre de la liste et bouton de la fiche. Le build garde « Choisir la batterie » |
| Fiche d'une pièce proposée | « Remplacer… » ou « Choisir… » selon le rôle |
| Corriger un divers | « Modifier ce divers » (`build.divers.modifier`) |
| Poids d'un divers vide | « Entre un poids en grammes, plus grand que 0. », à l'ajout et au remplacement. En correction, vider reste permis : « Donnée manquante » |
| Divers sans nom, historique | « Divers ». Une copie vide reste « pièce illisible » |
| « Corriger ici » sans « Annuler » | Confirmé. L'ancienne valeur n'est pas gardée |
| Rôle illisible | Confirmé, sans code à ajouter. « Remplacée ou retirée sans erreur » vaut pour toute pièce dont le rôle est connu |

Écarts avec la planche : acceptés, `maquettes-020-022-029.md` §9.

### Points d'attention pour la revue
- Divers à la copie vidée (`{}`) : se corrige. Copie abîmée : se remplace ou se retire seulement.
- Rôle illisible : la base le refuse, le cas n'est pas atteignable. La ligne n'a pas d'action.
- Si le téléphone recule d'heure, un changement récent peut se ranger plus bas (accepté au 049).
- Une ligne illisible parmi les 3 dernières compte dans les 3.
- Contre-épreuve : 18 règles cassées une à une, un test échoue à chaque fois. « Fiche relue après l'écriture » passait d'abord : test renforcé.
- Captures regardées à 320, 360, 412 et 320 avec police × 2, nuit et terrain, dans un navigateur. Restent à valider par le porteur.

### Vérifications
Suite complète passée une fois : 190 suites, 7 823 tests verts sur 7 825. Les 2 échecs : unités « g » et « € » écrites en dur dans deux écrans (`regles-interface`). Corrigés, puis outillage, textes, quads et écrans du 022 rejoués : 23 suites, 955 tests verts. La suite complète n'a pas été relancée après cette correction. Types, lint, expo-doctor 20/20 et export Android + iOS verts.

Après les réponses du PO : écrans du 022, textes, outillage et builds rejoués, 855 tests verts ; types et lint verts. Contre-épreuve de « Choisir la batterie prévue » : 5 cassures, un test échoue à chaque fois.

## Revue + QA (2026-12-26, 398851e et 7c348be)
**Verdict : vert.** Rien de bloquant ni d'important. **Non vérifié sur appareil** (ni TalkBack, ni clavier réel) : les 3 critères du Galaxy restent ouverts.

- **Critères** : tous ceux « vérifiés par des tests » sont confirmés.
- **Totaux** : 400 gestes au hasard, poids et prix recalculés à part après chacun. « Annuler », tiré au sort après ces gestes, rend pièces, rang et historique à l'identique ; l'autre quad et le catalogue ne bougent pas.
- **Tout ou rien** : panne à chacune des écritures de chaque geste, annulation comprise.
- **Gestes croisés** : nouvelle pièce corrigée puis annulée ; deux gestes de suite, seul le dernier s'annule ; quad supprimé ou pièce changée pendant le choix : refusé, dit, rien d'écrit.
- **Doublons** : ESC, VTX, caméra et récepteur ajoutés à une carte qui les intègre : les deux restent, la note le dit.
- **Historique** : même ordre après export puis import, même à la même milliseconde ; jour et année du téléphone au changement d'heure et au nouvel an.
- **Zones tactiles** : au moins 48 sur les huit écrans, à 320 de large, police × 1 et × 2. Captures regardées, police × 2 en terrain comprise : rien de coupé, sauf l'indication du champ de recherche (ci-dessous).
- **Build** : liste et ajout partagés, tous ses tests passent.
- **Réponses du PO** : appliquées aux deux endroits ; le build garde « Choisir la batterie ».

### Mineur
- Quad supprimé, pièce changée ou annulation refusée : le message est « Enregistrement impossible… », sans la vraie raison. Rare, rien n'est perdu.
- « Nom ou marque » coupé dans le champ de recherche à 320, police × 2. Déjà vrai dans le catalogue et le build.

### Vérifications
- Suite complète sur la version réunie, en quatre parts : 192 suites, 7 847 tests verts. Types, lint, expo-doctor 20/20, export Android + iOS verts.
- Contre-épreuves, toutes annulées : dernier changement non contrôlé, ancienne pièce non remise, rang non remis, deux pièces par rôle, ajout hors transaction, double appui sans garde, ordre du même jour inversé, année en heure UTC. Un test échoue à chaque fois. Les deux dernières passaient d'abord : tests de revue renforcés.
