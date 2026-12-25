# 013 — Catalogue : liste, recherche, fiche pièce

> **M1 confirmé** par D17 (2026-12-25) : entrée par catégories. **En attente du porteur** : la maquette et le choix M4. Fiche écrite sur les propositions par défaut ; ce qui changerait sinon est isolé plus bas. Ne pas commencer les écrans avant.

- Taille : M — Écran : oui — US : CAT-1
- Dépend de : 005, 012 et 043 (réserves), donc du 007 et du 008.
- Statut : à faire

## But
Retrouver une pièce parmi environ 450 au départ et jusqu'à 1 500 (D17, ticket 041), voir ses caractéristiques, ce qui manque et d'où vient le chiffre, sans réseau.

Références : `docs/design/maquettes-013-015.md` §1, §2, §5.1 et §8 ; planche `maquettes-013-015.html`, partie « Catalogue » ; `docs/design/identite.md`.

## Dans ce ticket
1. Entrée « Catalogue » dans l'onglet « Plus ». Dans une version diffusée, elle suit l'interrupteur `calculateur` : ses textes parlent des builds.
2. Accueil, catégorie, fiche d'une pièce du catalogue.
3. Affichage des réserves dans la fiche. Champ, textes et codes viennent du 043.

**Arrivent avec le 014** : « Mes pièces », « Ajouter cette pièce », `cat.liste.ajouter`, « Corriger cette pièce », les mentions d'origine. Pas de bouton sans effet : d'ici là, l'écran sans résultat montre seulement `cat.vide.titre` et, si un filtre est actif, `cat.vide.toutes_tailles`.

## Règles
- **Compte d'une catégorie** : ce que la liste montrerait sans filtre ni recherche. Une pièce retirée du catalogue n'est pas comptée.
- **Filtre de taille** : « toutes tailles » au premier lancement, puis dernier choix gardé, y compris après fermeture. C'est une préférence du téléphone, comme le thème : pas dans la sauvegarde. La recherche de l'accueil ignore ce filtre.
- **Données montrées dans la fiche** : toutes celles de la catégorie dans `docs/catalogue.md`. Absente : « Donnée manquante » avec son icône. Deux exceptions, où la ligne est omise :
  - `helice_max_po` et `helice_conseillee_po` : une seule suffit ; « Donnée manquante » si les deux sont absentes ;
  - S et volts d'un VTX : une seule plage suffit. Pour une caméra, la plage est omise si elle manque, car aucun contrôle ne s'en sert.
- **Tableau de poussée** : `cat.fiche.poussee_connue` ou « Donnée manquante » avec `cat.fiche.poussee_manquante`. Le détail des mesures n'est pas affiché.
- **Récepteur** : poids et source seulement.
- **Source** : type, date et lien. Le lien ouvre l'adresse de `source.url`, telle quelle, sans rien y ajouter.
- **Réserves** : `source.remarque` n'est jamais affichée (§8 de la maquette).

## Textes
Ceux du §5.1 et du §8 de la maquette, mot pour mot.

## Critères d'acceptation

### Vérifiés par des tests
- [ ] Les 9 catégories s'affichent dans l'ordre de la maquette, avec leur compte.
- [ ] Accueil : « xing 2306 » donne les 3 moteurs iFlight 2306, sous le titre « Moteurs ». Effacer la recherche ramène les catégories.
- [ ] Catégorie : recherche sans accents ni casse, sur le nom et la marque ; liste triée par nom ; compte juste au singulier et au pluriel.
- [ ] Filtre : une pièce à deux classes apparaît dans les deux ; le choix est repris après relance ; il n'est pas dans le fichier de sauvegarde.
- [ ] Aucun résultat avec un filtre actif : « Chercher dans toutes les tailles » passe le filtre à « toutes tailles » et garde le texte cherché. Sans filtre, l'action n'est pas là.
- [ ] Fiche du XING2 2306 1755KV : 32,5 g, « Poids d'un seul moteur », tableau de poussée manquant avec son explication, réserve `s_max_deduit`, source et date.
- [ ] Pour **chaque** pièce du catalogue, la fiche s'affiche sans erreur ; aucune donnée absente n'apparaît comme 0, vide ou « OK » ; aucun nom de champ (`s_max`, `tension_v`…) n'est visible.
- [ ] Une pièce `retiree` est absente des listes, mais sa fiche s'ouvre par son identifiant avec `cat.fiche.retiree`.
- [ ] Carte tout-en-un : « Intègre aussi : … » dans la liste et dans la fiche.
- [ ] Pièce à plusieurs réserves : une ligne chacune, sous la source ; `source.remarque` n'apparaît dans aucune fiche.
- [ ] Avec 1 500 pièces générées pour l'essai, dont 300 dans une catégorie : comptes, tri, filtre et recherche justes ; seules les lignes proches de l'écran sont dessinées. Ces pièces ne sont jamais livrées dans l'appli.
- [ ] Erreur de lecture : `cat.erreur` et « Réessayer ».
- [ ] Aucun texte en dur ; zones tactiles ≥ 48 × 48 ; une ligne se lit d'un bloc au lecteur d'écran.
- [ ] `npm run verifier` et l'export Android + iOS passent.

### Vérifiés sur le Galaxy S25 Ultra, avant la PR
- [ ] Mode avion : liste, recherche et fiche complètes ; le lien laisse la fiche ouverte.
- [ ] Avec les 1 500 pièces d'essai [P] : première ouverture du catalogue en moins de 300 ms, résultats moins de 100 ms après la frappe, défilement rapide sans saccade ni zone vide qui dure. Mesures notées ici.
- [ ] Police du téléphone au maximum : rien de coupé ni superposé.
- [ ] Captures nuit et terrain jointes pour le porteur.

## Si le porteur choisit autrement
| Choix | Ce qui change |
|---|---|
| M4 : pas de lien | `cat.fiche.source_ouvrir` devient un simple nom de site ; le critère du lien disparaît |

## Technique (architecte, 2026-12-25)
- **Réserves sorties du 013** : ticket 043, après la fusion du 007 et du 008, avant le 013. Il porte `source.reserves` (ADR 0005), son contrôle, les textes `cat.reserve.*`, les codes sur les pièces et `docs/catalogue.md`. Le 013 ne fait que les afficher. Le 039, s'il passe après, pose lui-même son code `helice_rapprochee`.
- **Données** : `chargerCatalogue()` et `rechercher()` existants. Une erreur de lecture n'est pas gardée en mémoire : « Réessayer » rappelle `chargerCatalogue()`. Le tri par nom est à faire ici, `rechercher` garde l'ordre des fichiers.
- **Filtre** : clé `catalogue.taille` du stockage clé-valeur, comme l'apparence du 012 (ADR 0013). Valeur inconnue : toutes tailles.
- **Fiche** : route par identifiant, avec `pieceParId`, qui rend aussi une pièce retirée. Les lignes viennent d'une description par catégorie (champ, libellé, unité, exceptions), réutilisée par le 014 ; pas un écran par catégorie.
- **Lien** : ouvert par le navigateur du téléphone. L'appli ne fait elle-même aucune requête.
- **Listes** : composants virtualisés, jusqu'à 1 500 pièces (PO, D17). `chargerCatalogue()` contrôle tout au premier appel : si la mesure dépasse 300 ms, demander à l'architecte avant de changer ce contrôle.

## Hors périmètre
Ajout et correction (014), choix pour un build (015), saisie d'une poussée (016), mise à jour en ligne.
