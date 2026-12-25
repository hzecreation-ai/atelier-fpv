# 015 — Composer un build

> **Validé par le porteur le 2026-12-25** : la maquette, le build créé tout de suite avec un nom provisoire (M3, D19) et la portée d'une correction (M2, D18).

- Taille : M — Écran : oui — US : CAL-1 (parent P1)
- Dépend de : 009, 012, 013 et 042 (données des corrections). « Ajouter ma pièce » demande le **014** : à passer après lui de préférence ; sinon ce lien n'est pas affiché et arrive avec le 014.
- Statut : à faire

## But
Composer un quad pièce par pièce, dans n'importe quel ordre, s'arrêter et reprendre sans rien perdre.

Références : `docs/design/maquettes-013-015.md` §1, §4 et §5.3 ; planche, partie « Builds » ; ADR 0011.

## Dans ce ticket
1. Liste des builds, à la place de l'état vide du 012 ; `commun.pas_encore_disponible` disparaît de cet onglet.
2. Créer, renommer, dupliquer, supprimer un build.
3. Choisir, remplacer, retirer la pièce de chaque rôle ; divers.
4. Affichage des rôles intégrés et des doublons.
5. Confirmation avec « Annuler » pendant 6 s (composant de `identite.md` §3.5), si aucun autre ticket ne l'a déjà faite.

**Arrivent avec le 016** : « Voir les résultats » et tout chiffre calculé. Seuls les poids des pièces s'affichent ici, sans total.

## Règles
- **Enregistrement immédiat** : chaque choix est écrit aussitôt. Aucun bouton « Enregistrer » pour le build.
- **Un build = une pièce par rôle**, sauf les divers. Moteurs et hélices : × 4 d'office. **Une seule batterie** : pas de quantité à saisir, les batteries de rechange n'en font pas partie.
- **Rôle à choisir** : ni pièce posée, ni rôle intégré à une autre pièce. Les divers ne sont jamais « à choisir ».
- **Nom provisoire** (M3, par défaut) : date du téléphone ; « (2) », « (3) »… si le nom existe déjà. Quitter le build sans pièce, sans divers et sans nom changé l'efface. Un nom vidé reprend l'ancien.
- **Dupliquer** : copie les pièces, les divers, le style de vol et la poussée saisie, sous le nom « … (copie) », puis l'ouvre.
- **Supprimer** : après confirmation. Les quads issus du build et les pièces du pilote restent.
- **Annuler** une pose, un remplacement ou un retrait remet exactement l'état d'avant.
- **Choix d'une pièce** : même liste et même filtre que le catalogue. L'appli ne masque pas une pièce peu compatible : les alertes viennent au 017 et n'empêchent rien.
- **Rôles intégrés** : règles de l'ADR 0011, avec les fonctions du 034. L'appli ne retire jamais une pièce d'elle-même.
- **Valeurs affichées** : celles du pilote s'il a corrigé la pièce (M2).
- **Pièces du pilote non lues** (base illisible ; PO, 2026-12-25) : le build n'affiche ni résultat ni « ok » calculé avec les valeurs du catalogue. Il montre l'erreur et « Réessayer ».

## Textes
Ceux du §5.3 de la maquette, mot pour mot, plus `cal.liste.titre` et `cal.liste.vide` (012).

## Critères d'acceptation

### Vérifiés par des tests
- [ ] Aucun build : `cal.liste.vide` et « Nouveau build ».
- [ ] « Nouveau build » deux fois le même jour, avec une pièce dans chacun : « Build du 25 déc. », puis « Build du 25 déc. (2) ».
- [ ] Ouvert puis quitté sans rien toucher : aucun build en plus. Avec un seul divers : il reste.
- [ ] Un build vide renommé, ou incomplet, s'enregistre et se rouvre à l'identique.
- [ ] Base rouverte juste après un choix : la pièce est là.
- [ ] Liste triée par date de modification ; « aujourd'hui », « hier » et la date changent à minuit, heure du téléphone.
- [ ] De 1 à 4 rôles vides : ils sont nommés. À partir de 5 : leur nombre. Aucun : `build.pieces_choisies`.
- [ ] Moteur posé : « 4 × 31,6 g ». Aucun total affiché.
- [ ] AIO avec ESC, VTX et récepteur : trois lignes « Intégré à… », sans poids ; restent à choisir châssis, moteurs, hélices, batterie et caméra.
- [ ] Récepteur posé en plus : note `build.doublon.recepteur`, les deux poids visibles ; « Retirer… » enlève le récepteur seul, et la ligne redevient « Intégré à… ».
- [ ] AIO retirée : les rôles couverts repassent à « Choisir » ; un récepteur posé à part reste.
- [ ] Unité caméra + VTX : la caméra est intégrée.
- [ ] Les rappels « cartes tout-en-un » s'affichent pour l'ESC, le VTX, le récepteur et la caméra, pas pour les autres rôles.
- [ ] Remplacer puis « Annuler » remet l'ancienne pièce ; de même après un retrait. Chaque message est bien accordé, pour les 9 rôles.
- [ ] Divers : ajouter, modifier, retirer ; nom vide ou poids à 0 refusés avec leur message.
- [ ] Dupliquer puis modifier la copie ne change pas l'original. Supprimer un build ne touche ni un quad ni une pièce du pilote.
- [ ] Pièce introuvable : `build.piece.introuvable` sur sa ligne, le reste intact. De même pour un ESC introuvable quand la carte en intègre un ; si le pilote le retire, la ligne devient « Intégré à… ». Pièce retirée du catalogue : gardée.
- [ ] Échec d'enregistrement : message, l'ancienne pièce reste affichée.
- [ ] Pièces du pilote non lues : erreur et « Réessayer », aucun résultat ni « ok ».
- [ ] Version diffusée simulée : l'onglet Builds reste caché (jusqu'au 019).
- [ ] Aucun texte en dur ; zones tactiles ≥ 48 × 48, dont le « i » et la ligne à côté ; `npm run verifier` et l'export Android + iOS passent.

### Vérifiés sur le Galaxy S25 Ultra, avant la PR
- [ ] Composer un 5 pouces complet, puis un whoop avec une AIO.
- [ ] Tuer l'appli juste après un choix, rouvrir : rien n'est perdu.
- [ ] Le « i » s'ouvre sans choisir la pièce par erreur.
- [ ] Police au maximum, noms longs : rien de coupé ni superposé.
- [ ] Captures nuit et terrain jointes pour le porteur.

## Technique (architecte, 2026-12-25)
- **Pièces** : listes, recherche et build résolu viennent de `src/pieces` (ADR 0012). Aucun écran n'applique une correction lui-même.
- **Garder `Pieces` en mémoire** dès ce ticket, le 016 recalculera à chaque choix :
  - `chargerPieces` une fois à l'ouverture. Ne pas appeler `lireBuildPret` à chaque choix : il relit les pièces du pilote, puis refait et retrie tout le catalogue.
  - Après un choix : relire seulement le build et ses lignes, puis `resoudre`.
  - Recharger les pièces après un ajout, une correction ou un retrait de pièce, et au retour sur l'écran.
  - Build résolu gardé par `useMemo`, pour que le résumé et les résultats du 016 s'en servent tous les deux. Ni délai, ni résultat enregistré en base. `lireLignes` n'est pas à optimiser (BUG-010).
- **Référence posée** : identifiant du catalogue pour une pièce du catalogue, corrigée ou non ; `perso` seulement pour une pièce ajoutée.
- **Pièce introuvable ou illisible** : le build résolu (042) la signale par rôle au lieu d'échouer, et **garde sa ligne** avec une pièce vide. L'écran ne la retire pas et n'affiche pas « Intégré à… » à sa place, même si une carte couvre ce rôle : sinon le faux « ok » B1 du 038 revient.
- **Liste des builds** : lire les pièces de tous les builds en une requête (méthode à ajouter au dépôt), pas une par build ; « à choisir » utilise `rolesCouverts` du 034.
- **Dupliquer** : méthode du dépôt, dans une seule transaction. Copier la ligne entière, sauf identifiant, nom et dates : le 046 y ajoute une colonne.
- **Annuler** : reposer l'ancienne référence, ou les mêmes nom, poids et quantité pour un divers. Pas de suppression différée : chaque geste est déjà écrit.
- **Build laissé vide** : effacé en quittant l'écran s'il a été créé pendant cette visite, sans pièce ni nom changé. Après un arrêt brutal, la liste efface à son ouverture ceux qui n'ont aucune ligne et dont `modifie_le` égale `cree_le`, donc jamais touchés.

## Hors périmètre
Résultats (016), alertes (017), comparaison (018), « Valider en quad » (020), notes du build, partage.
