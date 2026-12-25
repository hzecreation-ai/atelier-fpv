# 014 — Mes pièces : ajouter et corriger

> **En attente du porteur** : la maquette et le choix M2 ne sont pas encore validés. Fiche écrite sur la proposition par défaut ; ce qui changerait sinon est isolé plus bas. **En attente de l'architecte** : trois points, en fin de fiche.

- Taille : M — Écran : oui — US : CAT-2, CAT-3
- Dépend de : 013.
- Statut : à faire

## But
Ajouter une pièce absente du catalogue en moins d'une minute, et faire passer ses propres valeurs (poids pesé, prix payé) avant celles du catalogue.

Références : `docs/design/maquettes-013-015.md` §1, §3 et §5.2 ; planche, partie « Mes pièces » ; ADR 0005 et 0011.

## Dans ce ticket
1. Liste « Mes pièces » : pièces ajoutées et pièces corrigées.
2. Ajouter, modifier, retirer une pièce à soi.
3. Corriger une pièce du catalogue, rétablir ses valeurs.
4. Dans le catalogue du 013 : pièces du pilote dans les listes, la recherche et les comptes ; actions « Ajouter cette pièce » et « Corriger cette pièce » ; textes d'écran vide complets.
5. Fiches d'une pièce ajoutée et d'une pièce corrigée : décrites au §2 de la maquette, non dessinées. Captures à valider par le porteur.

## Règles

### Saisie
- **Obligatoires** : catégorie, nom, poids. Rien d'autre ne bloque l'enregistrement.
- Virgule et point acceptés. Poids > 0. **Prix de 0 accepté** : une pile FC + ESC achetée en lot se note sur une carte, avec 0 sur l'autre (ADR 0011).
- Valeur illisible, négative ou plage inversée dans un champ facultatif : message sous le champ, enregistrement refusé tant qu'elle n'est ni corrigée ni vidée. L'appli ne jette jamais une saisie en silence.
- **Valeur peu plausible** [P] : hors des bornes de `src/catalogue/verification.ts`. Simple avertissement.
- Champ laissé vide : donnée **absente**, jamais 0.
- Changer de catégorie efface les seules valeurs propres à l'ancienne ; nom, poids, marque et prix restent.
- Décocher « ESC » ou « Caméra » enlève aussi le courant ou le format lié.

### Correction (CAT-3)
- Une seule correction par pièce du catalogue. La rouvrir reprend les valeurs déjà corrigées.
- **Seules les valeurs changées par le pilote l'emportent** [P]. Les autres suivent le catalogue, même après une mise à jour de l'appli.
- Nom, catégorie, rôles intégrés et tableau de poussée ne se corrigent pas. Pour une carte différente : ajouter une pièce.
- **M2, par défaut** : la correction vaut pour tous les builds qui utilisent la pièce, déjà faits ou à venir. **Jamais** pour une fiche quad, qui garde son instantané.
- Tout rétablir et vider le prix supprime la correction ; les builds reprennent les valeurs du catalogue.

### Retirer
- La pièce quitte les listes et la recherche. Les builds et les quads qui l'utilisent la gardent, avec ses valeurs.
- « Annuler » pendant 6 s la remet telle quelle.

## Textes
Ceux du §5.2 de la maquette et les libellés `cat.champ.*`, mot pour mot.

## Critères d'acceptation

### Vérifiés par des tests
- [ ] Une pièce s'enregistre avec les 3 champs obligatoires seuls, dans chacune des 9 catégories, puis s'affiche avec « Ma pièce ».
- [ ] Chaque champ obligatoire vide montre son message ; l'écran remonte au premier champ en erreur.
- [ ] Poids « 4,6 » et « 4.6 » : 4,6 g. Poids 0, -1 ou « abc » : `perso.poids.invalide`. Prix 0 : accepté ; prix -1 : `perso.prix.invalide`.
- [ ] De 6S à 4S : `perso.plage.inversee`. Moteur de 325 g : avertissement, enregistrement possible.
- [ ] Moteur et hélice : le libellé dit « un seul moteur » ou « une seule hélice », pour le poids et le prix.
- [ ] AIO avec ESC, VTX et récepteur cochés : le moteur de calcul la compte une fois et ces trois rôles sont assurés. ESC coché sans courant : contrôle 4 « non vérifié », jamais « ok ».
- [ ] Une pièce ajoutée s'affiche quel que soit le filtre de taille, et la recherche la trouve.
- [ ] XING2 2306 corrigé à 33,1 g : une seule ligne dans la liste, avec « Corrigée par toi » ; la fiche montre 33,1 g et « Catalogue : 32,5 g ».
- [ ] Deux builds utilisent ce moteur : leur poids suit la correction. Un quad déjà validé ne change pas.
- [ ] Le catalogue change une valeur non corrigée : la pièce corrigée la reçoit ; le poids corrigé reste.
- [ ] Rétablir la dernière valeur, sans prix : la correction disparaît et les builds restent intacts.
- [ ] Une valeur manquante complétée s'enregistre, avec « Rétablir » pour la vider.
- [ ] Pièce retirée mais utilisée : absente des listes, présente dans le build. « Annuler » la remet.
- [ ] « Annuler » avec des saisies demande confirmation ; sans saisie, il ferme.
- [ ] Appli arrêtée en pleine saisie : le formulaire retrouve la saisie, avec `perso.brouillon`. Après enregistrement ou abandon, plus de brouillon.
- [ ] Échec d'enregistrement : message, saisies toujours là.
- [ ] Une pièce abîmée en base n'empêche pas d'afficher les autres ; `perso.illisible` donne leur nombre.
- [ ] Sauvegarde puis restauration : pièces ajoutées et corrections identiques.
- [ ] Aucun texte en dur ; `npm run verifier` et l'export Android + iOS passent.

### Vérifiés sur le Galaxy S25 Ultra, avant la PR
- [ ] Ajouter une AIO avec ses 3 cases en moins d'une minute.
- [ ] Clavier numérique avec virgule ; le champ en cours et le bouton restent accessibles clavier ouvert.
- [ ] Tuer l'appli en pleine saisie, rouvrir : la saisie est là.
- [ ] Captures nuit et terrain jointes, dont les deux fiches non dessinées.

## Si le porteur choisit autrement
| Choix | Ce qui change |
|---|---|
| M2 : seulement les prochains builds | Un ancien build garde les valeurs du catalogue. `perso.corriger.effet` devient « Tes builds déjà faits et tes fiches quad ne changent pas. » ; critère des deux builds inversé ; la même pièce peut alors avoir deux poids selon le build, à montrer dans la fiche. Décision de l'architecte à revoir |

## Pour l'architecte, avant de commencer
1. **Où la correction s'applique** : à la lecture, ou en changeant la référence des builds. Avis du PO : à la lecture, plus simple à annuler.
2. **Ne garder que les valeurs changées** : `piece_perso` contient aujourd'hui une copie complète. À concilier avec la table, `listerCorrections` (qui permet plusieurs copies) et le format de sauvegarde.
3. **Brouillon** : où l'enregistrer, et avec quel coût. Il n'a pas à entrer dans la sauvegarde.

## Hors périmètre
Saisie d'un tableau de poussée, photo d'une pièce, stock de pièces de rechange (V2), correction d'une pièce déjà montée sur un quad (022).
