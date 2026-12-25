# 041-11 — Règles 2 à 3 pouces

- Taille : S — Écran : une liste existante — US : CAT-1, CAL-4, CAL-5 (D21)
- Dépend de : 013, 040. **À passer avant 041-12 et 041-13.**
- Branche : `feature/041-11-regles-2-3-pouces`
- Statut : **terminé** (2026-12-25), revue + QA verte

## But
Préparer le moteur, le schéma et le filtre avant d'ajouter des pièces de 2, 2,5 et 3 pouces. Sans cela, l'appli proposerait des pièces qu'elle calcule mal. **Aucune pièce ajoutée ici.**

## Règles
Tout est [P], sauf les plages KV [F].

1. **Trois tailles** : `3po`, `2.5po`, `2po`. Textes : « 3 pouces », « 2,5 pouces », « 2 pouces ».
2. **Filtre** : une taille sans aucune pièce au catalogue, toutes catégories, n'est pas proposée. Le choix en cours reste toujours dans la liste.
3. **Repères KV, 4S seulement** (contrôle 6) :

| Hélice | Diamètres | Plage [F] | Orange au-dessus de | Rouge au-dessus de |
|---|---|---|---|---|
| 2 pouces | 1,9 à 2,2 | 5 000 – 6 000 | 6 000 | 7 500 |
| 2,5 pouces | 2,3 à 2,7 | 4 500 – 5 000 (cinewhoop) | 5 000 | 6 300 |

   Autre nombre de S : « non vérifié ». La plage commence à 1,9, car l'hélice de 1,8 pouce du catalogue est celle d'un whoop.
4. **Temps de vol, hélice de 2 pouces compris à 3,3 exclu** : valeur centrale et haut inchangés, bas plus bas, toujours « très approximative ».

| Cas | Avant | Maintenant |
|---|---|---|
| Sans tableau (300 W/kg) | − 50 / + 50 % | **− 60** / + 50 % |
| Avec tableau | − 25 / + 15 ou 30 % | **− 50** / + 15 ou 30 % |

   Le haut monte toujours jusqu'au repli s'il le dépasse (040).
5. **Autres tailles** : aucun résultat ne change.

### Pourquoi cette fourchette
- **300 W/kg n'est pas prouvé** : aucune source notée ne donne un vol de 2 à 3 pouces, avec ou sans conduit. Seul repère : T-Motor F1404, en 3 à 4 pouces, 240 à 530 W/kg au banc à 50 % de gaz [F]. 300 est donc plausible, sans plus.
- **− 60 %** revient à 750 W/kg : au-dessus de ces 530, avec de la place pour la vidéo, le FC et l'effet d'un conduit, que rien ne chiffre.
- **− 50 % avec un tableau** : dans les tailles voisines, les tableaux les plus optimistes donnent un temps 1,5 à 1,7 fois plus long que le repli (040). − 25 % ne couvrait pas cet écart.
- **Le haut ne monte pas** : un temps trop long pousse à vider la batterie.
- « Non calculable » écarté : le pilote perdrait un ordre de grandeur que la fourchette présente honnêtement.
- **Conduit** : aucune donnée ne le décrit dans le modèle. La règle vaut donc pour toutes les hélices de ces tailles. Les hélices de 3,5 pouces sous conduit gardent leur calcul (réponse 3).

### Bornes de plausibilité
Relues, inchangées : toutes contiennent les pièces attendues de 2 à 3 pouces. Un test le garde.

### Pièces existantes
**Aucune à reclasser.** Aucun châssis, hélice ou essai de moteur du catalogue ne se situe entre 1,8 et 3,5 pouces, et aucune note ne cite 3 pouces. La TAKER F405 20A (1,6 à 2,2 pouces) recevra `2po` au 041-12, comme décidé au 043. Pour les moteurs 1404 à 1507, les ESC et les FC de 20 mm, la taille annoncée se lit sur la page source : à faire aux 041-12 et 041-13.

## Critères d'acceptation
- [x] Trois tailles au schéma, avec leurs textes ; tableau §5.1 de la maquette à jour.
- [x] Filtre : pas de taille sans pièce ; ordre du plus grand au plus petit ; choix gardé.
- [x] Repères KV et limites de diamètre testés des deux côtés ; « non vérifié » hors 4S.
- [x] Temps de vol de 2 à 3 pouces : fourchette élargie vers le bas seulement, jamais « estimation » seule.
- [x] Autres tailles : mêmes résultats avant et après.
- [x] Seuils dans `parametres.ts` ; `besoins.md`, `sources.md` et `catalogue.md` à jour.
- [x] Types, lint, tests, expo-doctor et export passent.
- [x] Textes et valeurs [P] confirmés par le PO.

## Réalisation (2026-12-25)
- `src/domaine/parametres.ts`, `src/domaine/calcul/temps-vol.ts` : règles 3 et 4.
- `src/catalogue/schema.ts`, `src/i18n/fr.json`, `src/ui/catalogue/taille.ts`, `FiltreTaille.tsx` : règles 1 et 2. L'écran de catégorie n'est pas touché (014 et 015 le modifient).
- Aucune bibliothèque, aucun changement de base ni de sauvegarde.

### Preuve avant/après
- **Test gardé** : 270 résultats produits par le code d'avant, comparés à chaque lancement. Données écrites dans le test : une correction du catalogue ne le casse pas.
- **Une fois, sur tout le catalogue** : chaque moteur × chaque hélice × un choix de batteries × 2 poids × 3 styles pour le temps de vol, et les 8 contrôles : 289 884 résultats, identiques. Script non gardé.

### Test modifié
`tests/ui/catalogue.test.tsx` attendait « Whoop 65 mm » dans un catalogue d'essai qui n'en a pas : retiré, d'après la règle 2.

### À l'écran
**Rien ne change aujourd'hui** : aucune pièce n'a ces tailles. Elles apparaîtront dans « Quad : … » avec les premières pièces du 041-12.

À 320 de large : les choix sont des lignes empilées, et « Quad : 2,5 pouces » mesure 123 dans la police de l'appli (calcul sur le fichier de police), contre 146 pour « Quad : whoop 65 mm », déjà vu à 320 au 013. Rendu non vu dans un navigateur. **Non vérifié sur appareil.**

### Résultats
Types, lint, expo-doctor (20/20), export Android + iOS verts ; 85 suites, 3 953 tests réussis, aucun échec. Six contre-épreuves (limite de 3,3 pouces, marges d'avant, KV dès 1,8 pouce, qualité du tableau, pièce retirée comptée, choix actuel oublié), toutes détectées puis annulées.

### Pour la revue
- Le filtre lit `chargerCatalogue()`, et non la liste reçue par l'écran : au 014, une pièce ajoutée par le pilote n'a pas de taille et passe tous les filtres, elle ferait donc proposer toutes les tailles.
- Avec un tableau, le texte reste `cal.temps_vol.tableau` ; la note explique la fourchette large (réponse 4).

## Réponses du PO (2026-12-25) [P]
1. **Trois tailles séparées** : oui, textes acceptés.
2. **KV en 2,5 pouces** : plage appliquée avec ou sans conduit.
3. **Champ « sous conduit »** : non pour l'instant, faute de chiffre. Limite inscrite dans `docs/sources.md` : aucun vol publié ne vérifie les 3,5 pouces, avec ou sans conduit.
4. **Note à ajouter** après le texte existant, avec ou sans tableau, `tableau_incertain` compris ; rien si aucun temps n'est calculé. `cal.temps_vol.note_2_3_pouces` : « L'appli n'a pu comparer ce calcul à aucun vol réel avec des hélices de 2 à 3 pouces. La fourchette est donc volontairement large vers le bas. »
5. **− 50 et − 60 %** : confirmés, à revoir avec de vrais vols. Saut de fourchette à 3,3 pouces accepté.

### Complément
`tempsVol` rend `notes`, une liste de textes à afficher après l'explication, absente s'il n'y en a pas. **Le 016 devra les afficher**, `cal.temps_vol.securite` restant dessous. La note Li-ion du 041-14b s'ajoutera à la même liste.

Vérifications après ce complément : types, lint, expo-doctor (20/20), export verts ; 85 suites, 3 958 tests réussis.

## Revue + QA (2026-12-25)
**Verdict : vert.** Aucun point bloquant ni important. Note du PO (2652a53) comprise, `develop` fusionné avec les 014, 041-6, 041-7 et BUG-001.

### Quads actuels : aucun résultat ne change
Ma propre comparaison, code de `develop` contre code du lot, sur le catalogue fusionné (87 moteurs × 126 hélices, dont les 5,1 et 5,3 pouces, 174 batteries) :
- avant la note : 328 860 résultats (temps dans les 3 styles, 8 contrôles, poids, poussée/poids), 0 écart ;
- après la note : 87 696 résultats (temps et contrôles), 0 écart et aucune note.

### Bords et trous
Diamètres de 0,5 à 8 pouces au centième, 1S à 6S et 8S, avec et sans tableau :
- **Temps de vol** : change de 2,00 à 3,29 seulement. Valeur centrale et haut jamais plus élevés, bas jamais plus haut, toujours « très approximative ».
- **KV** : change en 4S seulement, de 1,9 à 2,2 et de 2,3 à 2,7, bornes comprises. « Non vérifié » à 1,8999, entre 2,2001 et 2,2999, entre 2,7001 et 2,7999, entre 3,2001 et 3,2999, et hors 4S en 2 et 2,5 pouces. Limites orange et rouge exactes.
- **Note** : 88 560 cas, données absentes ou abîmées comprises. Présente si et seulement si l'hélice va de 2 à moins de 3,3 pouces et qu'un temps est calculé. Texte identique à celui du PO.

### Filtre
- **Réunion avec le 014** : conflit d'imports résolu (`enDebutDeLigne` et `taillesProposees` gardés, `TAILLES` retiré). Trois tests du lot appelaient `ouvrir`, renommé au 014 : adaptés, sans changer ce qu'ils vérifient.
- Aucune taille vide proposée, choix en cours gardé et coché. Une pièce ajoutée par le pilote reste visible et ne fait proposer aucune taille de plus : test ajouté dans `mes-pieces.test.tsx`.
- **Rendu à 320 de large**, dans un navigateur, thèmes nuit et terrain, police normale et × 2, avec un catalogue d'essai : aucun texte coupé ni débordement dans le filtre, zones d'appui d'au moins 48.

### Contre-épreuves
11 modifications du code sur 11 détectées, puis annulées : bornes de la note, note perdue ou de trop, bornes KV, haut élargi, toutes les tailles proposées, choix en cours oublié.

### Mineur, rien à corriger ici
1. Une hélice de 1,9 à 1,99 pouce a le repère KV et la taille « 2 pouces », mais le temps de vol d'un whoop, sans note. Conforme aux règles écrites ; aucune hélice du catalogue n'est concernée. À garder en tête au 041-12.
2. `notes` n'est affichée par aucun écran : à faire au 016, comme écrit plus haut.

### Vérifications finales
Types et lint sans erreur ; 92 suites, 4 387 tests réussis, aucun échec ni dépassement ; expo-doctor 20/20 ; export Android et iPhone réussi.

### Non vérifié
**Non vérifié sur appareil.** Rien de visible ne change tant qu'aucune pièce n'a ces tailles.
