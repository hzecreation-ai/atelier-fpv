# 046 — Poussée saisie : savoir quand elle est à vérifier

- Taille : S — Écran : non — US : CAL-3 (parent P1)
- Dépend de : **015** (même dépôt, `builds.ts`) et **047** (colonne et format de sauvegarde). **À passer avant 016.**
- Statut : **terminé** (2026-12-26), revue + QA verte, réponses du PO reportées — **Non vérifié sur appareil**

## But
Le pilote saisit la poussée de ses moteurs, puis change de moteur, d'hélice ou de batterie : son chiffre ne vaut peut-être plus. Le build n'enregistre que `poussee_saisie_g`, sans dire pour quelles pièces. Ce ticket retient cette information ; le 016 affiche « À vérifier », « La garder » et « La changer ».

Références : `docs/design/maquettes-016-018.md` §3, « Saisir une poussée » ; ADR 0003, 0006 et 0013.

## Dans ce ticket
1. Empreinte des pièces et avis « à vérifier », rendu avec le build résolu.
2. Écritures : saisir, garder, retirer.
3. Copie avec le build.

La colonne `build.poussee_saisie_pour`, la migration 002 et le format de sauvegarde v2 sont livrés par le **047** (2026-12-25).

## Règles
- L'avis apparaît si le moteur, l'hélice ou le S de la batterie n'est plus celui de la saisie, ou de la dernière confirmation.
- Autre batterie de même S : pas d'avis.
- Remettre l'ancienne pièce, ou « Annuler » un remplacement : l'avis disparaît seul.
- S de la batterie corrigé par le pilote (CAT-3) : avis.
- Moteur, hélice ou batterie non choisi, introuvable, ou batterie sans S connu : **cet élément-là** ne donne pas d'avis, la donnée manquante est déjà signalée. Les autres sont comparés normalement : hélice retirée et moteur changé, l'avis s'affiche.
- Moteur ou hélice corrigé (CAT-3), ou pièce ajoutée modifiée : pas d'avis, c'est toujours la même pièce. Seul un S de batterie corrigé en donne un.
- Poussée enregistrée sans empreinte : avis. L'appli ne devine pas.
- L'avis ne change aucun calcul et n'empêche rien : la poussée saisie reste utilisée.

## Technique (architecte, 2026-12-25)
1. **Colonne** `build.poussee_saisie_pour` (créée par le 047), texte, `NULL` permis. Contenu : `<réf. moteur>|<réf. hélice>|<S>`, par exemple `catalogue:<id>|perso:<id>|6` ; `-` pour une valeur absente. Une seule fonction pure la fabrique ; on la compare, on ne la décode jamais.
2. **Références** : celles enregistrées dans le build (`ref_type`, `ref_id`). Une pièce corrigée garde celle du catalogue. Le S est lu sur la pièce résolue, correction comprise.
3. **Avis** : calculé dans `src/pieces`, rendu avec `BuildPret`. `src/domaine` ne change pas.
4. **Écritures** : saisir écrit la valeur et l'empreinte ensemble ; garder écrit l'empreinte seule ; retirer met les deux à `NULL`. L'empreinte est calculée au moment de l'écriture.
5. **Dupliquer** (015) copie aussi cette colonne : la copie a le même avis.

Points 6 à 9 (migration, sauvegarde v2, anciennes versions, documents) : repris par le 047.

Écartés : stockage clé-valeur (hors sauvegarde, perdu au changement de téléphone) ; table `reglage` (à copier et à nettoyer à la main avec chaque build) ; effacer la saisie au changement (un simple essai de pièce ferait perdre la valeur du pilote).

## Critères d'acceptation (tests)
- [x] Juste après une saisie : pas d'avis. Changer le moteur, l'hélice, ou prendre une batterie d'un autre S : avis, dans chacun des trois cas.
- [x] Autre batterie de même S, autre châssis ou autre ESC : pas d'avis.
- [x] Remettre l'ancienne pièce : l'avis disparaît, sans écriture dans la colonne.
- [x] Corriger le S de la batterie : avis. Corriger le poids du moteur : pas d'avis.
- [x] Retirer l'hélice : pas d'avis. En choisir une autre : avis. Reprendre la même : pas d'avis.
- [x] Saisie faite sans hélice, puis hélice choisie : avis.
- [x] Poussée sans empreinte, moteur, hélice et batterie choisis : avis. Aucune poussée saisie : jamais d'avis.
- [x] « Garder », puis base rouverte : pas d'avis, valeur inchangée. Nouveau changement : avis.
- [x] « Retirer » : les deux colonnes sont vides.
- [x] Build copié avec un avis : la copie l'a aussi. Le lever sur la copie ne change pas l'original.
- [x] Les résultats du moteur de calcul sont identiques avec et sans avis.
- [x] Build avec une empreinte exporté puis importé : même avis avant et après.
- [x] `npm run verifier` et l'export Android + iOS passent.

## Question au PO
**La fiche d'un quad (020) doit-elle afficher la poussée/poids ou le temps de vol ?** La table `quad` n'a pas de poussée saisie : à la validation, la valeur reste dans le build d'origine.
- **Si oui** : ajouter ici `quad.poussee_saisie_g`, dans la même migration 002 et le même format v2 (`null` pour les anciens quads). Le 020 dépend alors du 046.
- **Si non** (recommandé) : rien à ajouter. QUAD-1 parle de retrouver un quad et ses pièces.

**Réponse du PO (2026-12-25) [P] : non.** Aucune colonne sur `quad`.
- QUAD-1 demande nom, photo, pièces, poids, prix, date et notes, rien d'autre.
- Ces deux estimations aident à choisir les pièces. Une fois le quad construit, le pilote connaît ses vols : un temps calculé à côté serait moins juste, et risquerait de passer pour une consigne.
- Rien n'est perdu à la validation : le build d'origine reste disponible avec sa poussée saisie (CAL-7).
- À revoir en V2 avec les temps de vol réels (VOL-3), par une migration à ce moment-là. Si le build a été supprimé, le pilote ressaisira un seul chiffre.

## Hors périmètre
Affichage, textes et boutons (016) ; avertissement sur une poussée peu plausible (question 4 de la maquette) ; calculs pour un quad.

## Réalisation (2026-12-25)
Rien ne change à l'écran. **Non vérifié sur appareil.**

### Ce qui est fait
- `src/pieces/poussee.ts` : empreinte (moteur, hélice, S) et règle de l'avis, deux fonctions pures.
- `src/pieces/index.ts` : `BuildPret.pousseeAVerifier`, et les écritures `saisirPoussee`, `garderPoussee`, `retirerPoussee`. Les pièces sont relues dans la transaction de l'écriture ; si celles du pilote sont illisibles, rien n'est écrit.
- `builds.modifier` n'accepte plus une poussée sans ses pièces (contrôle de TypeScript) : l'ancienne empreinte ferait croire la nouvelle valeur vérifiée.
- « Dupliquer » copiait déjà la colonne ; le test du 015 la remplit maintenant.
- Ni migration, ni format, ni fichier de référence, ni bibliothèque ajoutés ou modifiés.

### Précisions sur la règle
| Cas | Comportement |
|---|---|
| Empreinte illisible | avis, comme une empreinte absente, même s'il manque des pièces dans le build |
| Hélice retirée **et** moteur changé | avis : chaque élément connu est comparé séparément, sans être interprété |
| « La garder » pendant que l'hélice manque | l'hélice est notée absente : en choisir une, même l'ancienne, redonne l'avis |
| Référence de la pièce | celle de `PiecePrete.reference`. Identique à celle du build, sauf si un fichier modifié à la main renvoie à la correction : la pièce du catalogue est alors reconnue |
| Barre verticale ou `%` dans un identifiant (fichier modifié à la main) | encodé, pour ne pas être pris pour un séparateur |
| Poussée nulle, négative ou non finie | refusée (`ErreurPousseeInvalide`), l'ancienne reste |

### Comment tester
`npm test -- tests/pieces/poussee tests/donnees/builds-composer`. Suite complète : **101 suites, 4 660 tests verts**, types et lint sans erreur, `expo-doctor` 20/20, export Android et iOS réussi.
Contre-épreuves : 13 modifications du code, 12 détectées. La treizième (retirer le test `=== null`) ne change pas le résultat : le contrôle de forme refuse aussi `null`.

### Pour le 016
- Affichage, textes et boutons « À vérifier », « La garder », « La changer », « Retirer ma valeur » : lire `etat.pret.pousseeAVerifier`, puis appeler les trois fonctions et `relire()`.
- Un build neuf sans pièce ni nom changé est effacé quand on le quitte (015), même si une poussée y a été saisie. À décider si le 016 permet de la saisir dans un build vide.

## Revue + QA (2026-12-25)

**Verdict : vert**, pour 7a9c55e (046, QA du 015, 047 et develop). Aucun défaut. Rien à voir à l'écran ; **non vérifié sur appareil.**

Types, lint, expo-doctor (20/20) et export Android + iOS verts. Suite complète en trois parts : 108 suites, 4 754 tests, un seul échec, par dépassement de délai : `tests/ui/catalogue-limites.test.tsx`, « chaque adresse de source ». Rejoué seul trois fois : vert. Même famille que le BUG-010, sans rapport avec ce ticket. 14 tests ajoutés (`tests/pieces/poussee-revue.test.ts`), dont le contrôle de TypeScript : aucun test ne prouvait que `builds.modifier` refuse une poussée seule.

**Vérifié**
- Moteur, hélice ou S changé, empreinte absente ou illisible, sauvegarde v1 importée : toujours l'avis. Chaque moteur, hélice et batterie livrés est reconnu juste après la saisie, sans confusion entre deux moteurs ou deux hélices.
- Appels simultanés (saisir, garder, retirer, pose d'une pièce, S corrigé) : le résultat suit l'ordre des gestes. « Garder » après « Retirer » ne fait rien revenir.
- Pièces illisibles ou écriture refusée : rien n'est écrit, l'ancienne valeur garde ses pièces.
- Moteur retiré du choix par le catalogue, ou pièce du pilote retirée : toujours reconnu, pas d'avis. Disparu du catalogue : signalé introuvable, sans avis. S changé par une mise à jour du catalogue : avis.
- « Annuler » et « Dupliquer » : conformes à la fiche.
- Aucun fichier de calcul modifié ; `reference-v1.json` intact.

**Question au PO, avant le 016** (la fiche est respectée, ce n'est pas un défaut) : corriger le **KV** d'un moteur, ou le **diamètre** et le **pas** d'une hélice, ne donne pas d'avis, car seule la référence de la pièce est comparée. De même en modifiant une pièce ajoutée. Seul le S corrigé en donne un. Proposition : garder ainsi, une correction répare en général une fiche fausse et la pièce réelle n'a pas changé.

**Contre-épreuves** (11, code restauré) : 9 détectées. Les deux autres ne rendent jamais une poussée sûre à tort :
- pièces lues dans une transaction à part, juste avant l'écriture : le changement glissé entre les deux donne quand même l'avis ;
- colonne non ajoutée à la conversion d'un fichier v1 : elle est lue comme absente, donc avis. Les tests du 047 couvrent la conversion elle-même.

Le cas « hélice retirée et moteur changé », en cours de confirmation par le PO, n'a pas été jugé.
