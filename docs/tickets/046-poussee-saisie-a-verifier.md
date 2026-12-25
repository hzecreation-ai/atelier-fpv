# 046 — Poussée saisie : savoir quand elle est à vérifier

- Taille : S — Écran : non — US : CAL-3 (parent P1)
- Dépend de : **015** (même dépôt, `builds.ts`). **À passer avant 016.**
- Statut : à faire ; question au PO tranchée le 2026-12-25 (dernière section)

## But
Le pilote saisit la poussée de ses moteurs, puis change de moteur, d'hélice ou de batterie : son chiffre ne vaut peut-être plus. Le build n'enregistre que `poussee_saisie_g`, sans dire pour quelles pièces. Ce ticket retient cette information ; le 016 affiche « À vérifier », « La garder » et « La changer ».

Références : `docs/design/maquettes-016-018.md` §3, « Saisir une poussée » ; ADR 0003, 0006 et 0013.

## Dans ce ticket
1. Migration 002 : colonne `build.poussee_saisie_pour`.
2. Empreinte des pièces et avis « à vérifier », rendu avec le build résolu.
3. Écritures : saisir, garder, retirer.
4. Copie avec le build.
5. Format de sauvegarde v2 et conversion des fichiers v1.

## Règles
- L'avis apparaît si le moteur, l'hélice ou le S de la batterie n'est plus celui de la saisie, ou de la dernière confirmation.
- Autre batterie de même S : pas d'avis.
- Remettre l'ancienne pièce, ou « Annuler » un remplacement : l'avis disparaît seul.
- S de la batterie corrigé par le pilote (CAT-3) : avis.
- Moteur, hélice ou batterie non choisi, introuvable, ou batterie sans S connu : pas d'avis, la donnée manquante est déjà signalée. Il vient quand une valeur différente est connue.
- Poussée enregistrée sans empreinte : avis. L'appli ne devine pas.
- L'avis ne change aucun calcul et n'empêche rien : la poussée saisie reste utilisée.

## Technique (architecte, 2026-12-25)
1. **Colonne** `build.poussee_saisie_pour`, texte, `NULL` permis. Contenu : `<réf. moteur>|<réf. hélice>|<S>`, par exemple `catalogue:<id>|perso:<id>|6` ; `-` pour une valeur absente. Une seule fonction pure la fabrique ; on la compare, on ne la décode jamais.
2. **Références** : celles enregistrées dans le build (`ref_type`, `ref_id`). Une pièce corrigée garde celle du catalogue. Le S est lu sur la pièce résolue, correction comprise.
3. **Avis** : calculé dans `src/pieces`, rendu avec `BuildPret`. `src/domaine` ne change pas.
4. **Écritures** : saisir écrit la valeur et l'empreinte ensemble ; garder écrit l'empreinte seule ; retirer met les deux à `NULL`. L'empreinte est calculée au moment de l'écriture.
5. **Dupliquer** (015) copie aussi cette colonne : la copie a le même avis.
6. **Migration 002** : `ALTER TABLE build ADD COLUMN`. Ne pas modifier la 001.
7. **Sauvegarde v2** : `VERSION_FORMAT` passe à 2. Le schéma est strict : sans conversion, chaque build d'un ancien fichier serait noté incomplet. L'étape 1 → 2 de `MIGRATIONS_FORMAT` ajoute `poussee_saisie_pour: null` à chaque build et laisse passer une ligne abîmée, que `tri.ts` traite ensuite.
8. **Anciennes versions de l'appli** : elles refusent un fichier v2 avec `sauvegarde.refus.version_recente`. Sans effet aujourd'hui, aucune appli n'est diffusée.
9. **Documents à compléter** : `docs/architecture.md` §4 (table `build`) et ADR 0006 (version 2). L'empreinte du **contenu** du fichier, écartée par l'ADR 0006, reste hors de ce ticket.

Écartés : stockage clé-valeur (hors sauvegarde, perdu au changement de téléphone) ; table `reglage` (à copier et à nettoyer à la main avec chaque build) ; effacer la saisie au changement (un simple essai de pièce ferait perdre la valeur du pilote).

## Critères d'acceptation (tests)
- [ ] Juste après une saisie : pas d'avis. Changer le moteur, l'hélice, ou prendre une batterie d'un autre S : avis, dans chacun des trois cas.
- [ ] Autre batterie de même S, autre châssis ou autre ESC : pas d'avis.
- [ ] Remettre l'ancienne pièce : l'avis disparaît, sans écriture dans la colonne.
- [ ] Corriger le S de la batterie : avis. Corriger le poids du moteur : pas d'avis.
- [ ] Retirer l'hélice : pas d'avis. En choisir une autre : avis. Reprendre la même : pas d'avis.
- [ ] Saisie faite sans hélice, puis hélice choisie : avis.
- [ ] Poussée sans empreinte, moteur, hélice et batterie choisis : avis. Aucune poussée saisie : jamais d'avis.
- [ ] « Garder », puis base rouverte : pas d'avis, valeur inchangée. Nouveau changement : avis.
- [ ] « Retirer » : les deux colonnes sont vides.
- [ ] Build copié avec un avis : la copie l'a aussi. Le lever sur la copie ne change pas l'original.
- [ ] Les résultats du moteur de calcul sont identiques avec et sans avis.
- [ ] Base en version 1 avec builds et pièces, passée en version 2 : rien de perdu, nouvelle colonne vide.
- [ ] `reference-v1.json`, **inchangé**, s'importe sans aucun manque ; ses builds ont `poussee_saisie_pour` vide.
- [ ] Fichier v1 avec un build abîmé : même tri et mêmes manques qu'avant ce ticket.
- [ ] Nouveau `reference-v2.json` : export, import, second export identique, empreinte comprise.
- [ ] Fichier de version 3 : refusé avec `sauvegarde.refus.version_recente`.
- [ ] `npm run verifier` et l'export Android + iOS passent.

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
