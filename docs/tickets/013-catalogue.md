# 013 — Catalogue : liste, recherche, fiche pièce

> **En attente du porteur** : la maquette et les choix M1 et M4 ne sont pas encore validés. Fiche écrite sur les propositions par défaut ; ce qui changerait sinon est isolé plus bas. Ne pas commencer les écrans avant.

- Taille : M — Écran : oui — US : CAT-1
- Dépend de : 005, 009, 012. Les données des 007 et 008 peuvent arriver après.
- Statut : à faire

## But
Retrouver une pièce parmi environ 200, voir ses caractéristiques, ce qui manque et d'où vient le chiffre, sans réseau.

Références : `docs/design/maquettes-013-015.md` §1, §2, §5.1 et §8 ; planche `maquettes-013-015.html`, partie « Catalogue » ; `docs/design/identite.md`.

## Dans ce ticket
1. Entrée « Catalogue » dans l'onglet « Plus ». Dans une version diffusée, elle suit l'interrupteur `calculateur` : ses textes parlent des builds.
2. Accueil, catégorie, fiche d'une pièce du catalogue.
3. Réserves : champ séparé dans les données, textes `cat.reserve.*`, codes posés sur les pièces déjà livrées.

**Arrivent avec le 014** : « Mes pièces », « Ajouter cette pièce », « Corriger cette pièce », les mentions d'origine. Pas de bouton sans effet : d'ici là, l'écran sans résultat montre seulement `cat.vide.titre` et, si un filtre est actif, `cat.vide.toutes_tailles`.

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
- [ ] Chaque code de réserve a son texte ; un code inconnu dans les données fait échouer le test du catalogue.
- [ ] Les remarques existantes sont toutes passées en revue ; celles qui sont utiles au pilote mais sans code sont listées ici pour le PO. Aucune valeur technique ne change.
- [ ] `docs/catalogue.md` explique les réserves aux tickets de données.
- [ ] Erreur de lecture : `cat.erreur` et « Réessayer ».
- [ ] Aucun texte en dur ; zones tactiles ≥ 48 × 48 ; une ligne se lit d'un bloc au lecteur d'écran.
- [ ] `npm run verifier` et l'export Android + iOS passent.

### Vérifiés sur le Galaxy S25 Ultra, avant la PR
- [ ] Mode avion : liste, recherche et fiche complètes ; le lien laisse la fiche ouverte.
- [ ] La recherche suit la frappe sans attente visible.
- [ ] Police du téléphone au maximum : rien de coupé ni superposé.
- [ ] Captures nuit et terrain jointes pour le porteur.

## Si le porteur choisit autrement
| Choix | Ce qui change |
|---|---|
| M1 : toutes les pièces d'emblée | L'accueil devient une seule liste avec une rangée de filtres de catégorie ; nouvelle maquette. Fiche, réserves et règles inchangées |
| M4 : pas de lien | `cat.fiche.source_ouvrir` devient un simple nom de site ; le critère du lien disparaît |

## Pour l'architecte
- Nom et forme du champ des réserves (`source.reserves` proposé), et compatibilité avec les tickets 007, 008 et 039, qui touchent les mêmes fichiers. Poser les codes **après** la fusion du 007 et du 008.
- Si l'ensemble dépasse la taille M : sortir les réserves dans un ticket S sans écran, à passer juste avant.

## Hors périmètre
Ajout et correction (014), choix pour un build (015), saisie d'une poussée (016), mise à jour en ligne.
