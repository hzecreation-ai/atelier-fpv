# 022 — Remplacer une pièce et historique

> **Validé par le porteur le 2026-12-25** : maquette, remplacement en un appui avec « Annuler » pendant 6 s (D27).

- Taille : M — Écran : oui — US : QUAD-3 (parent P2)
- Dépend de : 020, **049**. Parallèle avec 021. Le **051** passe avant ; sinon, demander ici le délai d'une seconde sur « Annuler ».
- Statut : à faire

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
- [ ] Moteurs 4 × 31,6 g remplacés par 4 × 32,5 g : 494,2 devient 497,8 g, une ligne d'historique.
- [ ] Double appui sur la nouvelle pièce ou sur « Retirer de ce quad » : le changement et sa ligne d'historique restent (051, délai par défaut).
- [ ] « Annuler » : pièce, poids, prix et historique exactement comme avant.
- [ ] Double appui sur la nouvelle pièce ou sur « Retirer de ce quad » : le changement et sa ligne d'historique restent (PO, 2026-12-26).
- [ ] Même pièce choisie : acceptée, avec sa ligne.
- [ ] Rôle vide rempli : « posé », « Après » seul. Pièce retirée : « retiré », « Avant » seul.
- [ ] Poids corrigé ici : seule cette fiche change ; aucune ligne d'historique.
- [ ] Pièce corrigée dans le catalogue, puis posée : la fiche prend la valeur corrigée. La corriger ensuite dans le catalogue ne change rien ici.
- [ ] FC simple remplacé par un FC avec ESC : les deux ESC comptent, la note le dit. Sens inverse : « Choisir » sur l'ESC.
- [ ] Pièce illisible : remplacée ou retirée sans erreur ; « Avant : pièce illisible ».
- [ ] Panne à chaque écriture : tout est fait, ou rien.
- [ ] Les 9 rôles et les divers ont des phrases bien accordées.
- [ ] 200 changements : la fiche n'en lit que ce qu'elle affiche ; la page est rangée par année.
- [ ] Une, puis deux pièces illisibles : l'avis finit par « Remplace-la… », « Remplace-les pour les retrouver. »
- [ ] Ligne d'historique illisible : comptée en fin de liste, les autres s'affichent.
- [ ] Lecture : date, changement, avant, après. Aucun texte en dur ; zones tactiles ≥ 48 × 48 ; `npm run verifier` et l'export Android + iOS passent.

### Vérifiés sur le Galaxy S25 Ultra, avant la PR
- [ ] Remplacer un moteur, annuler, recommencer, fermer l'appli de force : fiche et historique justes.
- [ ] Mode terrain, police au maximum : pièce montée et historique lisibles.
- [ ] Captures nuit et terrain pour le porteur : pièce montée, remplacement, historique.

## Hors périmètre
Raison ou coût d'un remplacement, journal des crashs et pièces de rechange (V2), contrôle de compatibilité, modifier ou effacer une ligne d'historique, changer un seul moteur sur quatre.
