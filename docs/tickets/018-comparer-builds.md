# 018 — Comparer deux builds

> **En attente du porteur** : maquette, et choix R2 (sans gagnant, ou meilleure valeur mise en avant). Fiche écrite avec la recommandation : sans gagnant.

- Taille : S — Écran : oui — US : CAL-6 (parent P1)
- Dépend de : 016. De préférence après 017 ; avant lui, la bande « Compatibilité » est absente et s'ajoute au 017.
- Statut : à faire

## But
Choisir entre deux builds en les lisant côte à côte, sur un écran étroit.

Références : `docs/design/maquettes-016-018.md` §2, §5, §6 et §8 ; planche, partie « Comparaison ».

## Dans ce ticket
1. « Comparer avec un autre build », depuis les résultats et le menu « … » du build.
2. Choix de l'autre build ; en changer depuis les noms en tête.
3. Bandes : poussée/poids, temps de vol, poids, prix, compatibilité.

## Règles
- **Mêmes valeurs que l'écran des résultats** : mêmes calculs, mêmes arrondis, mêmes mots. La qualité de l'estimation est écrite sous chaque valeur : un temps lu dans un tableau et un temps très approximatif ne se valent pas.
- **Même style de vol des deux côtés**, celui du premier build au départ. Le changer ici ne modifie aucun build.
- **Sans gagnant** : ni couleur, ni flèche, ni écart calculé, ni ordre selon le résultat.
- **Temps affiché, même d'un seul côté** : `cal.temps_vol.securite` sous la bande, sans dépliage.
- **Compatibilité** : niveau le plus grave et son nombre, puis le nombre de contrôles non vérifiés s'il y en a, quelle qu'en soit la cause. Jamais les seuls « contrôles OK » quand il reste du non vérifié.
- **Rien n'est enregistré**, sauf « Dupliquer ce build », qui suit la règle du 015.

## Textes
Ceux du §6 de la maquette, mot pour mot.

## Critères d'acceptation

### Vérifiés par des tests
- [ ] Pour chaque build, les valeurs sont celles de son écran de résultats, au même style de vol.
- [ ] Changer de style change les deux colonnes ; les deux builds gardent leur style en base.
- [ ] Premier build sans style de vol : `cal.temps_vol.style_manquant`, puis le choix vaut pour les deux.
- [ ] Un temps d'un côté, « Non calculé » de l'autre : la phrase de sécurité est là. Aucun temps : elle est absente.
- [ ] Un build avec 1 alerte orange et 2 contrôles non vérifiés : « 1 à vérifier » et « 2 non vérifiés ». Un build sans alerte avec 2 non vérifiés : « 2 non vérifiés », en gris.
- [ ] Build incomplet : proposé dans la liste, « Donnée manquante » dans sa colonne, « Voir ce build » ouvre ses résultats.
- [ ] Un seul build : `build.comparer.vide` et « Dupliquer ce build ».
- [ ] Le build de départ n'est pas proposé dans la liste. Build supprimé entre-temps : retour à la liste.
- [ ] Aucun style ni texte ne distingue la meilleure valeur, y compris pour le lecteur d'écran.
- [ ] Lecture par bande, puis par colonne, avec le nom du build et la qualité.
- [ ] Pièces du pilote illisibles : erreur et « Réessayer », aucun chiffre.
- [ ] Aucun texte en dur ; zones tactiles ≥ 48 × 48 ; `npm run verifier` et l'export Android + iOS passent.

### Vérifiés sur le Galaxy S25 Ultra, avant la PR
- [ ] Dupliquer un build, changer la batterie, comparer les deux.
- [ ] À 360 et à 320 de large, police normale : aucune valeur coupée ni superposée (en navigateur si le téléphone ne permet pas ces largeurs).
- [ ] Police au maximum : une colonne, chaque valeur porte le nom de son build.
- [ ] Les noms restent visibles en défilant, police normale.
- [ ] Captures nuit et terrain jointes pour le porteur.

## Hors périmètre
Plus de deux builds, comparer un quad ou deux pièces, écarts chiffrés, note ou classement, partage, enregistrement d'une comparaison.
