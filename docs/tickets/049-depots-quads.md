# 049 — Quad : annuler, corriger, pièce illisible, peser (données)

- Taille : S — Écran : non — US : QUAD-2, QUAD-3 (parent P2)
- Dépend de : 009 ; **047** pour la pesée (colonne `quad.poids_pese_le`). Les règles 1 à 3 peuvent commencer avant, la fusion attend le 047.
- **À passer avant 021 et 022.**
- Statut : **terminé** (2026-12-26), revue + QA verte (049, BUG-013 et BUG-014 ensemble) — **Non vérifié sur appareil**
- Branche : `feature/049-depots-quads`, partie du 020a, avec le 047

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
- **Refusé, sans rien modifier**, si un autre changement de pièce a suivi, ou si le quad a été pesé depuis, sauf quand le changement porte sur la batterie prévue [P]. (Règle corrigée par le PO le 2026-12-25 : le quad se pèse sans sa batterie.)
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
- [x] Pièce illisible : son rôle est rendu ; la remplacer et la retirer fonctionnent, avec une ligne d'historique chacun. L'export puis l'import se font ensuite sans manque.
- [x] Ajouter, remplacer ou retirer, puis annuler : pièces (identifiant, référence, quantité, copie, ordre) et historique identiques à avant.
- [x] Deux changements, annuler le premier : refus, rien ne change. Annuler deux fois le même : refus au second appel.
- [x] Remplacer, peser, puis annuler : refus, rien ne change.
- [x] Peser, changer la batterie, peser à nouveau, annuler : l'ancienne batterie revient, la dernière pesée reste, sans avis « à vérifier ».
- [x] Échec à chaque écriture d'une annulation : tout reste comme avant.
- [x] Remplacer une pièce illisible : `annulation` vaut `null`.
- [x] Corriger le poids, puis le prix : seules ces valeurs changent, aucune ligne d'historique ; builds et autres quads intacts. `null` : valeur vidée.
- [x] Poids de 0, prix de -1, quantité de 0 : refus. Prix de 0 : accepté. Nom ou quantité sur une pièce qui n'est pas un divers : refus.
- [x] Peser, puis remplacer l'ESC : à vérifier, même après réouverture de la base. Peser à nouveau, même chiffre : plus d'avis.
- [x] Peser, puis retirer un divers : à vérifier. Changer la batterie, corriger un poids, renommer ou noter : pas d'avis.
- [x] Peser, remplacer, annuler : pas d'avis.
- [x] Poids sans date : pas d'avis sans changement ou après un changement de batterie ; avis après un changement d'ESC.
- [x] Heure reculée d'un jour entre la pesée et le changement, puis entre le changement et la pesée : mêmes résultats qu'à l'heure juste.
- [x] Retirer le poids pesé : poids et date vides, pas d'avis.
- [x] `npm run verifier` et l'export Android + iOS passent.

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

## Réalisation (2026-12-25)
- `src/donnees/tables.ts` : `role` sur `LigneIllisible`, pour les tables qui ont cette colonne.
- `src/donnees/depots/quads.ts` : `ajouterPiece`, `remplacerPiece` et `retirerPiece` rendent `{ piece, annulation }` ; `annulerChangement` et `corrigerPiece` sont nouvelles. Refus d'annuler : `ErreurAnnulationRefusee`, à distinguer d'une panne.
- L'ancienne pièce est gardée telle qu'en base et remise au caractère près, à son rang.
- « Dernier changement » suit l'ordre d'écriture, pas la date : l'heure du téléphone a pu reculer.
- Pesée : `peser`, `retirerPesee` et `listerPeseesAVerifier`, qui rend les identifiants des quads à vérifier en une requête. Pour une fiche : `.has(id)`.
- `poids_pese_g` et `poids_pese_le` ne s'écrivent plus par `creer` ni `modifier`.
- Valeur vidée : le champ est enlevé de la copie, comme pour une pièce copiée sans cette donnée.

### Suites du 020a, demandées par le chef de projet
La section « Technique » excluait `src/quads`. Ces deux points y touchent, avec `modele/build.ts` et `calcul/prix.ts` :
- **Prix d'un divers** corrigé sur la fiche : compté dans `prixTotal`, selon sa quantité. Sans prix, un divers reste non compté et ne rend pas le total incomplet. Rien ne change pour les builds.
- **Batterie illisible** : le poids sans batterie reste connu, puisque son rôle est rendu.

### Comment tester
`npx jest tests/donnees/quads tests/quads`

### Points d'attention
- Une copie lisible mais inutilisable (sans nom, ou d'une autre catégorie que son rôle) ne se corrige pas : il faut la remplacer. Ce changement-là peut s'annuler, car la base sait la réécrire.
- Pièce de « Mes pièces » effacée pour de bon avant « Annuler » : elle revient avec sa copie. C'était un refus ; la sauvegarde n'écarte plus sa ligne depuis BUG-014.
- Annuler après une pesée : permis pour la batterie, refusé pour le reste. Retirer la pesée rend l'annulation possible.
- Les dates sont lues en SQL et comparées en TypeScript : une date importée sans millisecondes se comparerait mal comme un texte.
- Date d'historique illisible : pesée à vérifier, par prudence.

## Revue + QA (2026-12-25)
**Verdict : vert**, sur 802ec17 réuni avec le 047 et `develop` (027a compris). Aucun défaut bloquant ni important. Pas d'écran, donc rien à voir sur l'appareil.

Types, lint, expo-doctor (20/20) et export Android + iOS verts ; 102 suites, 4 685 tests réussis. Ajouté : `tests/donnees/quads-revue.test.ts` (40 tests).

| Priorité | Vérifié en plus des tests du ticket |
|---|---|
| Annuler rend l'état d'avant, ou refuse | 30 suites de 60 gestes au hasard sur trois quads, comparées après chaque geste à un modèle écrit à part ; annulations anciennes ou déjà faites comprises |
| Aucune perte d'historique | lignes brutes comparées après chaque geste |
| D18 | mêmes suites : builds, « Mes pièces » et autres quads inchangés |
| Pesée à vérifier | mêmes suites, heure du téléphone avancée ou reculée au hasard, jusqu'à 400 jours : seul l'ordre des gestes compte |
| Batterie annulée après une pesée (correction du PO) | permis dans les suites au hasard ; refusé pour toute autre pièce |
| Panne au milieu | chaque écriture de ajouter, retirer, annuler un ajout ou un retrait, peser, retirer la pesée |
| Total jamais complet à tort | poids ou prix vidé, prix d'un divers abîmé en base |
| Prix des builds | relu : un build n'a jamais `prix_divers_centimes`, son calcul suit le même chemin qu'avant |

Pièce illisible, refus de correction, réouverture et sauvegarde : tests du ticket relus et rejoués, suffisants.

| N° | Classe | Remarque |
|---|---|---|
| 1 | mineur, pour le 022 | L'historique est trié par date. Heure reculée et quad jamais pesé : le dernier geste n'est pas en tête, alors que c'est lui qui s'annule. Tri déjà présent avant ce ticket. |
| 2 | mineur, pour le 022 | `corrigerPiece` accepte un nom vide (`''`) pour un divers : l'écran doit envoyer `null`. |
| 3 | mineur, fichier modifié à la main seulement | Pesée datée du 9999-12-31 à 23:59:59.999 : le changement suivant passe en l'an 10000, et l'export écarte le quad, en le disant. |

**Contre-épreuves** (18, code restauré) : toutes détectées. Un prix de divers abîmé puis ignoré n'est vu que par le test de revue.

**Réunion avec `develop`** : conflits dans `docs/decoupage.md` et la fiche du 020a, textes des deux côtés gardés, doublons du 047 et du 049 retirés.

**Non vérifié** : appareil (aucun écran n'appelle encore ces méthodes), CI.
