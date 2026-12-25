# 049 — Quad : annuler, corriger, pièce illisible, peser (données)

- Taille : S — Écran : non — US : QUAD-2, QUAD-3 (parent P2)
- Dépend de : 009 ; **047** pour la pesée (colonne `quad.poids_pese_le`). Les règles 1 à 3 peuvent commencer avant, la fusion attend le 047.
- **À passer avant 021 et 022.**
- Statut : à faire

## But
Donner aux écrans 021 et 022 ce que le dépôt des quads ne sait pas encore faire, sans jamais laisser une fiche à moitié changée.

Références : `docs/design/maquettes-020-022-029.md` §4, §5 et §9.

## Règles

### 1. Pièce illisible
Une pièce dont les données sont abîmées peut être remplacée ou retirée. Aujourd'hui, les deux gestes échouent.
- La liste des pièces rend aussi son **rôle** : `role` facultatif sur `LigneIllisible`.
- L'ancienne ligne est lue sans exiger un instantané lisible.
- Dans l'historique, la pièce retirée est alors écrite `{}`, affichée « pièce illisible ».

### 2. Annuler un changement
- `ajouterPiece`, `remplacerPiece` et `retirerPiece` rendent `{ piece, annulation }` ; `piece` vaut `null` pour un retrait.
- `annulation` garde l'ancienne ligne entière et les identifiants de la nouvelle pièce et de la ligne d'historique. L'écran la garde en mémoire pendant 6 s ; rien de plus en base.
- `annulerChangement(annulation)`, en une transaction : enlève la nouvelle pièce, remet l'ancienne avec son identifiant et sa place, supprime la ligne d'historique.
- **Refusé, sans rien modifier**, si un autre changement de pièce a suivi, ou si le quad a été pesé depuis [P] : la pesée vaut pour la nouvelle pièce.
- Ancienne pièce illisible : `annulation` vaut `null`, car la base ne peut pas la réécrire.

### 3. Corriger une pièce montée
- `corrigerPiece(pieceId, { poids_g, prix_centimes })` change la copie de cette fiche. Champ absent : inchangé. `null` : la valeur devient « donnée manquante ».
- Pour un divers seulement : aussi `nom` et `quantite`.
- Refus si poids ≤ 0, prix négatif ou non entier, quantité nulle ou non entière, ou pièce illisible (il faut la remplacer).
- **Aucune ligne d'historique.** Ni le catalogue, ni les builds, ni les autres quads, ni les anciennes lignes d'historique ne changent (D18).

### 4. Pesée [P]
- **Enregistrer** écrit le poids et sa date, même pour un chiffre identique. **Retirer** vide les deux. Aucune autre méthode n'écrit l'un sans l'autre.
- **Pesée à vérifier** : l'historique contient un changement **plus récent** que la pesée.

| Geste après la pesée | À vérifier ? |
|---|---|
| Pièce ou divers posé, remplacé ou retiré | oui |
| Batterie prévue posée, remplacée ou retirée | non : le quad se pèse sans elle |
| « Corriger ici » | non : le vrai quad n'a pas changé |
| Nom, notes, photo ou date de construction | non |
| Changement annulé | non : sa ligne est supprimée |

- **Poids sans date** (sauvegarde v1, date abîmée) : à vérifier dès qu'un changement hors batterie existe, valable sinon.
- Quad jamais pesé : rien à vérifier.
- La date du changement est lue en SQL : une ligne d'historique abîmée compte aussi.
- **Heure du téléphone reculée** : une pesée est datée au plus tôt du dernier changement, un changement au moins 1 ms après la pesée. Même principe que `daterAction` pour les batteries.
- L'avis doit pouvoir se lire pour **tous les quads de la liste en une seule requête**.

## Critères d'acceptation (tests)
- [ ] Pièce illisible : son rôle est rendu ; la remplacer et la retirer fonctionnent, avec une ligne d'historique chacun. L'export puis l'import se font ensuite sans manque.
- [ ] Ajouter, remplacer ou retirer, puis annuler : pièces (identifiant, référence, quantité, copie, ordre) et historique identiques à avant.
- [ ] Deux changements, annuler le premier : refus, rien ne change. Annuler deux fois le même : refus au second appel.
- [ ] Remplacer, peser, puis annuler : refus, rien ne change.
- [ ] Échec à chaque écriture d'une annulation : tout reste comme avant.
- [ ] Remplacer une pièce illisible : `annulation` vaut `null`.
- [ ] Corriger le poids, puis le prix : seules ces valeurs changent, aucune ligne d'historique ; builds et autres quads intacts. `null` : valeur vidée.
- [ ] Poids de 0, prix de -1, quantité de 0 : refus. Prix de 0 : accepté. Nom ou quantité sur une pièce qui n'est pas un divers : refus.
- [ ] Peser, puis remplacer l'ESC : à vérifier, même après réouverture de la base. Peser à nouveau, même chiffre : plus d'avis.
- [ ] Peser, puis retirer un divers : à vérifier. Changer la batterie, corriger un poids, renommer ou noter : pas d'avis.
- [ ] Peser, remplacer, annuler : pas d'avis.
- [ ] Poids sans date : pas d'avis sans changement ou après un changement de batterie ; avis après un changement d'ESC.
- [ ] Heure reculée d'un jour entre la pesée et le changement, puis entre le changement et la pesée : mêmes résultats qu'à l'heure juste.
- [ ] Retirer le poids pesé : poids et date vides, pas d'avis.
- [ ] `npm run verifier` et l'export Android + iOS passent.

## Technique
- Fichiers : `src/donnees/depots/quads.ts`, `src/donnees/tables.ts` (`LigneIllisible` seulement), tests. Ni `src/ui`, ni `builds.ts`, ni `src/quads` (020a).
- Retirer `poids_pese_g` et `poids_pese_le` de `ChangementsQuad`, pour qu'ils ne s'écrivent que par la pesée.
- Les noms de méthodes sont une proposition ; les règles, non.
- La copie d'un divers utilise `nom` et `poids_g`, comme les autres pièces : à accorder avec le 020a.

## Hors périmètre
Écrans et textes (021, 022), suppression définitive d'un quad (020, choix A4 en attente du porteur), migration et format de sauvegarde (047).

## Réponses du PO (2026-12-25)
1. Un changement de batterie ne rend pas la pesée « à vérifier » : **oui**.
2. « Corriger ici » permet de vider un poids ou un prix : **oui**. Mieux vaut « donnée manquante » qu'un chiffre que le pilote sait faux.
