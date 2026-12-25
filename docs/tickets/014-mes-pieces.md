# 014 — Mes pièces : ajouter et corriger

> **Validé par le porteur le 2026-12-25** : la maquette et la portée d'une correction, tous les builds et jamais les fiches quad (M2, D18). Points de l'architecte réglés le même jour (section « Technique »).

- Taille : M — Écran : oui — US : CAT-2, CAT-3
- Dépend de : 013 et 042 (données des corrections).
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

### Pièce introuvable : ajout immédiat (D17)
- « Aucune pièce trouvée » : « Ajouter cette pièce » ouvre le formulaire en **un appui**, nom repris tel que tapé. Depuis une catégorie ou le choix d'une pièce de build, la catégorie est remplie aussi et le curseur est dans le poids. Depuis l'accueil, la catégorie reste à choisir.
- Des résultats, mais pas la bonne pièce : `cat.liste.ajouter`, en fin de liste, fait la même chose dès qu'un texte est cherché.
- Après l'enregistrement : la fiche de la nouvelle pièce s'ouvre ; depuis un build, la pièce est choisie aussitôt.
- Un brouillon d'ajout existe déjà : il s'ouvre d'abord, avec `perso.brouillon`. S'il est abandonné, le formulaire repart avec le nom cherché.
- La même pièce entre plus tard au catalogue : les deux restent, l'appli ne fusionne rien.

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

### Correction ignorée : réponse du PO (2026-12-25) [P]
Quand `caracteristiquesRefusees` est vrai (042), l'appli reprend les caractéristiques du catalogue et garde le poids et le prix du pilote. Il doit le savoir : s'il avait corrigé le courant d'un ESC, les contrôles utilisent celui du catalogue.
- `perso.mention.a_verifier` remplace « Corrigée par toi » dans les listes, « Mes pièces », les lignes d'un build et la fiche.
- `perso.correction_ignoree` : dans la fiche, sous la mention, avant les caractéristiques. `perso.correction_ignoree.aide` : en haut du formulaire, sous `perso.corriger.aide`.
- Pas de confirmation de plus à l'enregistrement. Quitter sans enregistrer n'efface rien. La mention disparaît après un enregistrement ou un rétablissement.

## Textes
Ceux du §5.2 de la maquette et les libellés `cat.champ.*`, mot pour mot.

## Critères d'acceptation

### Vérifiés par des tests
- [ ] Une pièce s'enregistre avec les 3 champs obligatoires seuls, dans chacune des 9 catégories, puis s'affiche avec « Ma pièce ».
- [ ] Recherche sans résultat dans Moteurs : un appui ouvre le formulaire avec le texte tapé comme nom et la catégorie Moteurs ; entrer le poids suffit pour enregistrer. Depuis l'accueil : seul le nom est repris.
- [ ] Recherche avec résultats : `cat.liste.ajouter` est en fin de liste et reprend le texte tapé.
- [ ] Chaque champ obligatoire vide montre son message ; l'écran remonte au premier champ en erreur.
- [ ] Poids « 4,6 » et « 4.6 » : 4,6 g. Poids 0, -1 ou « abc » : `perso.poids.invalide`. Prix 0 : accepté ; prix -1 : `perso.prix.invalide`.
- [ ] De 6S à 4S : `perso.plage.inversee`. Moteur de 325 g : avertissement, enregistrement possible.
- [ ] Moteur et hélice : le libellé dit « un seul moteur » ou « une seule hélice », pour le poids et le prix.
- [ ] AIO avec ESC, VTX et récepteur cochés : le moteur de calcul la compte une fois et ces trois rôles sont assurés. ESC coché sans courant : contrôle 4 « non vérifié », jamais « ok ».
- [ ] Une pièce ajoutée s'affiche quel que soit le filtre de taille, et la recherche la trouve.
- [ ] XING2 2306 corrigé à 33,1 g : une seule ligne dans la liste, avec « Corrigée par toi » ; la fiche montre 33,1 g et « Catalogue : 32,5 g ».
- [ ] Deux builds utilisent ce moteur : leur poids suit la correction. Un quad déjà validé ne change pas.
- [ ] Le catalogue change une valeur non corrigée : la pièce corrigée la reçoit ; le poids corrigé reste.
- [ ] Correction aux caractéristiques refusées : mention « Correction à vérifier », textes dans la fiche et le formulaire ; une pièce dont **seules** les caractéristiques étaient corrigées reste dans « Mes pièces ».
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

## Technique (architecte, 2026-12-25)
1. **Où la correction s'applique** : à la lecture (ADR 0012), selon l'avis du PO et le choix M2 du porteur. Les builds gardent l'identifiant du catalogue ; les quads gardent leur instantané.
2. **Valeurs changées seulement** : même table, une donnée absente veut dire « non corrigée ». **Ni migration, ni nouvelle version de sauvegarde** ; `reference-v1.json` ne change pas.
3. **Ticket 042, sans écran, avant celui-ci** : fusion pure, enregistrement et effacement d'une correction, module `src/pieces` (listes, recherche, fiche, build résolu), assouplissement de `format.ts`. Le 015 s'en sert aussi. Ce ticket-ci garde les écrans, le formulaire et le brouillon.
4. **Brouillon** : stockage clé-valeur, une clé par formulaire (ADR 0013). Taille S, compris dans ce ticket.
5. **Plages et entraxes** : `s_min` et `s_max` se corrigent et se rétablissent ensemble, comme les deux tensions et comme les entraxes moteur d'un châssis. Une seule ligne à l'écran, un seul « Rétablir ».
6. **Champ vidé dans une correction** : il est rétabli, une valeur du catalogue ne peut pas être effacée. Exception : une seule borne d'une plage peut être laissée vide.
7. **Valeur peu plausible** : exposer les bornes de `verification.ts` par une fonction (catégorie, champ, valeur), sans les recopier.
8. **Pièce ajoutée** : ligne complète, contrôlée par `schemasCaracteristiques`. « Retirer » archive toujours, pour que « Annuler » la remette telle quelle.

## Hors périmètre
Saisie d'un tableau de poussée, photo d'une pièce, stock de pièces de rechange (V2), correction d'une pièce déjà montée sur un quad (022).
