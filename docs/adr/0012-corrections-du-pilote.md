# ADR 0012 — Corrections du pilote : seules les valeurs changées, appliquées à la lecture

Date : 2026-12-25 — État : accepté ; portée validée par le porteur le 2026-12-25 (M2, D18)

## Contexte
CAT-3 : le pilote corrige une pièce du catalogue, la valeur d'origine reste visible. Règles du PO : une seule correction par pièce, seules les valeurs changées l'emportent, jamais d'effet sur une fiche quad. La correction vaut pour tous les builds. `piece_perso` était prévue pour une copie complète.

## Décision

### Ce qui est enregistré
Une ligne de `piece_perso` avec `id_catalogue_origine`, où **une donnée absente veut dire « non corrigée »** :

| Colonne | Contenu |
|---|---|
| `poids_g`, `prix_centimes` | valeur du pilote, ou `NULL` |
| `caracteristiques` | seulement les champs corrigés, `{}` s'il n'y en a pas |
| `categorie`, `nom` | copiés du catalogue car obligatoires ; `nom` ne sert qu'à nommer la ligne si elle manque à une sauvegarde |
| `marque`, `source_texte`, `archive` | `NULL`, `NULL`, 0 |

- **Champs liés, corrigés ensemble** : `s_min` et `s_max` ; `tension_min_v` et `tension_max_v` ; `entraxe_moteur_mm` et `autres_entraxes_moteur_mm` ; `entraxe_mm` et `autres_entraxes_mm` (ticket 045). Si l'un est dans la correction, tout le groupe vient d'elle. Sinon, une mise à jour du catalogue pourrait donner une plage inversée.
- Une valeur saisie égale à celle du catalogue n'est pas une correction. Vider un champ le rétablit. Plus aucune valeur ni prix : la ligne est effacée.
- `roles_integres` et `poussee` ne se corrigent pas ; présents dans une correction, ils sont ignorés.
- **2026-12-27 (ticket 065)** : `c_max`, taux maximal d'une batterie, ne se corrige pas non plus. Le pilote corrige `c`, qui passe avant ; le vider rétablit le contrôle avec `c_max`. Aucune règle entre les deux champs dans le schéma, sinon cette correction serait refusée.
- **2026-12-27 (ticket 066)** : même règle pour `courant_annonce_a`, courant annoncé d'un ESC. Le pilote corrige `courant_continu_a`, qui passe avant ; le vider rétablit le contrôle avec le courant annoncé. Aucune règle entre les deux champs dans le schéma.
- **Une seule par pièce** : le dépôt cherche la ligne existante et la modifie, dans une transaction. S'il y en a plusieurs (fichier modifié à la main), la plus récente compte et les autres sont effacées au prochain enregistrement.

### Où elle s'applique
- **À la lecture.** Un build renvoie toujours à l'identifiant du catalogue (`ref_type` « catalogue »), jamais à la ligne de correction. Le dépôt refuse de poser une correction ; à la lecture, un renvoi vers une correction (fichier modifié à la main) mène à sa pièce d'origine, corrigée.
- Une fonction pure fusionne pièce du catalogue et correction. Un seul module, `src/pieces`, rend les pièces prêtes à l'emploi : listes, recherche, fiche, build résolu. Aucun écran ne fusionne lui-même.
- Le résultat est contrôlé par le schéma de la catégorie. S'il n'est pas valable, les caractéristiques du catalogue sont gardées, avec le poids et le prix du pilote.
- **Fiche quad** : l'instantané contient la pièce déjà corrigée au moment de la pose. Il ne change plus.
- Pièce inconnue du catalogue de cette version : la correction est gardée en base et dans la sauvegarde, sans être affichée.

### Base et sauvegarde
- **Aucune migration de base** : la table accepte déjà un poids `NULL` quand il y a une origine.
- **Pas de nouvelle version de format.** Un seul assouplissement dans `format.ts` : pour une correction, `caracteristiques` est contrôlé sans les règles entre champs. Sans cela, corriger le seul courant d'une AIO (`courant_continu_a` sans `roles_integres`) serait vu comme une donnée abîmée et vidé à l'export. Aucun ancien fichier n'est refusé et `reference-v1.json` reste tel quel.
- **Pas d'index unique** sur `id_catalogue_origine` : un doublon ferait échouer tout l'import, pour un cas que la lecture règle déjà.

## Portée écartée : « seulement les prochains builds »
Possible aussi sans migration ni nouvelle version de format, mais plus coûteux :
- chaque correction devient une version figée, et les nouveaux builds renvoient à cette version (`ref_type` « perso ») ;
- « une seule correction par pièce » n'est plus vrai : il faut garder les versions encore utilisées et ne proposer que la dernière ;
- une même pièce a deux poids selon le build : à montrer dans la fiche, le build et la comparaison (018), avec sans doute une action « mettre à jour ce build » ;
- un pilote qui pèse son moteur doit le choisir à nouveau dans chaque build.

Coût : le ticket de données passe de S à M, plus des ajouts dans 014, 015 et 018, et une maquette à compléter. Passer plus tard du choix par défaut à celui-ci reste possible ; l'inverse obligerait à fusionner des versions.

## Options écartées
- **Copie complète** : fige toutes les valeurs, le pilote ne reçoit plus les mises à jour du catalogue.
- **Changer la référence des builds à chaque correction** : écrit dans tous les builds et les défait au rétablissement, pour le même résultat.
- **Nouvelle table `correction`** : migration et version 2 du format, sans gain.

## Conséquences
- Corriger ou rétablir ne touche qu'une ligne ; tous les builds suivent aussitôt.
- Le poids d'un ancien build peut changer sans que le build soit modifié : `perso.corriger.effet` le dit avant l'enregistrement.
- Une mise à jour du catalogue atteint les valeurs non corrigées.
