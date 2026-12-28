# Découpage du MVP en tickets — Atelier FPV

État : **proposition de l'architecte (2026-12-18)**. L'ordre est à confirmer par le product-owner, puis à présenter au porteur.
Base : `docs/besoins.md` (validé le 2026-12-18), `docs/architecture.md`.

---

## Ce que tu pourras faire après chaque étape

| Étape | Après cette étape, tu pourras… | Écran visible ? |
|---|---|---|
| 1 | Ouvrir sur ton téléphone (avec l'appli Expo Go) une première page « Atelier FPV ». | Oui (page provisoire) |
| 2 | **Choisir l'identité visuelle** (couleurs, style des boutons, logo provisoire) et relire la liste des pièces du catalogue avec leurs sources. Pendant ce temps, l'équipe construit les calculs et le rangement des données. | Planches de design |
| 3 | Parcourir le catalogue, chercher une pièce par son nom, ajouter tes propres pièces et corriger un poids ou un prix. | Oui |
| 4 | Composer un build et voir tout de suite poids, prix, poussée/poids, temps de vol estimé et alertes de compatibilité ; comparer deux builds. | Oui |
| 5 | Transformer un build en fiche quad, voir tes quads, noter le poids pesé, ajouter une photo, remplacer une pièce. | Oui |
| 6 | Enregistrer tes batteries (une ou une série) et imprimer la planche A4 de QR codes à coller dessus. | Oui |
| 7 | Au terrain : scanner une batterie et noter « +1 cycle » en quelques secondes. | Oui |
| 8 | Recevoir le rappel « batteries chargées depuis 2 jours », noter la résistance interne, voir quelles batteries vont avec quel quad. | Oui |
| 9 | Sauvegarder toutes tes données dans un fichier et les récupérer sur un autre téléphone. | Oui |
| 10 | Utiliser l'appli complète du MVP, relue et essayée de bout en bout sur ton téléphone. | Oui |

Rappel de méthode : **identité visuelle validée avant le premier écran codé** (ticket 012), puis **une maquette par écran** validée avant son ticket. Les tickets marqués « Écran : oui » en ont besoin.

---

## Fiches parents (fonctions découpées)

| Parent | Sous-tickets | Dernier sous-ticket |
|---|---|---|
| P1 — Calculateur de build | 015, 047, 046, 016, 017, 018 | 019 « rendre visible le calculateur » |
| P2 — Atelier (fiches quad) | 020a, 020, 049, 021, 022 | 023 « rendre visible l'atelier » |
| P3 — Batteries | 024a, 024b, 025, 026, 027a, 027b, 027c, 028, 029, 056 | 030 « rendre visible les batteries » |
| 031 — Sauvegarde | 031a, 031b, 031c, 031d, 032 | 060 « rendre visible la sauvegarde » |
| 041 — Élargir le catalogue | 041-1 à 041-16 | aucun : données seulement, visibles dès que le 013 existe |

Une fonction en cours est **visible dans Expo Go** (pour tes essais) mais **cachée dans une version diffusée** jusqu'à son ticket « rendre visible » (ADR 0010).

---

## Tickets

Taille : S = petit, M = moyen. US = user stories de `docs/besoins.md`.

### Étape 1 — Fondations

**001 — Squelette du projet + CI** (M) — Écran : oui (page provisoire, sans design)
- But : projet Expo SDK 58 / TypeScript strict, structure des dossiers de l'architecture, lint (dont la règle « `src/domaine` sans React Native »), Jest + un test exemple, `npm run verifier`, fichier de workflow GitHub Actions prêt (non poussé), `src/fonctions.ts`, i18n initialisé avec `fr.json`, page « Atelier FPV ». Vérifier la disponibilité d'Expo Go SDK 58 (sinon SDK 57).
- US : aucune (socle). Dépend de : rien.

### Étape 2 — En coulisse (sans écran) + identité visuelle

**D1 — Identité visuelle** (design, validation porteur) — Dépend de : rien. En parallèle de tout.

**002 — Moteur : poids, prix, poussée, rapport poussée/poids** (M) — Écran : non
- But : types du domaine, `parametres.ts`, fonctions `poidsTotal`, `prixTotal`, `pousseeMax` (exacte/approchée/saisie), `rapportPousseePoids` + étiquette ; tests en tableaux.
- US : CAL-2, CAL-3. Dépend de : 001.

**003 — Moteur : temps de vol** (M) — Écran : non
- But : `courantStationnaire` (interpolation), `tempsVol` en fourchette, 3 styles, repli « très approximatif », `facteurCorrection`.
- US : CAL-4. Dépend de : 002.

**004 — Moteur : les 8 contrôles de compatibilité** (M) — Écran : non
- But : `controlerCompatibilite`, statuts ok / alerte rouge-orange / non vérifié, clés de message.
- US : CAL-5. Dépend de : 002, 034. **Parallèle avec 003.**

**005 — Format du catalogue + validation + 10 pièces d'exemple** (S) — Écran : non
- But : schéma zod par catégorie, chargeur, index de recherche (sans accents), test de validation du catalogue entier.
- US : CAT-1 (partie données). Dépend de : 001. **Parallèle avec 002.**

**006 — Données catalogue : 5 pouces freestyle** (M) — **007 — 3,5 pouces** (M) — **008 — Whoops 65/75 mm** (M) — Écran : non
- But : 15 à 25 pièces par catégorie et par classe, source fabricant et date pour chacune ; relecture par le porteur (étape 2).
- US : CAT-1, D10, D16. Dépendent de : 005 ; **008 dépend aussi de 034** (cartes tout-en-un). **Parallèles entre eux et avec 002–004.**

**009 — Base de données locale** (M) — Écran : non
- But : migration 001 avec **toutes** les tables du MVP, interface `BaseSql`, adaptateurs expo-sqlite et sql.js, dépôts, tests.
- US : socle de CAT-2, CAL-1, QUAD-*, BAT-*. Dépend de : 001. **Parallèle avec 002–008.**

**010 — Règles batteries (pures)** (S) — Écran : non
- But : contenu QR (`AFPV:B:<code>`), génération du code court, comptage des cycles (avec annulation), états, échéances de rappel groupées par jour.
- US : BAT-2, BAT-3, BAT-4, BAT-5 (partie logique). Dépend de : 001. **Parallèle avec 002–009.**

**011 — Format de sauvegarde (pur)** (M) — Écran : non
- But : construction du fichier, validation complète, migration de format, tests aller-retour avec sql.js.
- US : SAV-1, SAV-2 (partie logique). Dépend de : 009.

**034 — Cartes tout-en-un : modèle, schéma, poids** (S) — Écran : non
- But : rôles intégrés à une pièce (AIO, caméra + VTX, pile à poids unique), poids et prix comptés une seule fois (ADR 0011).
- US : CAT-1, CAL-1, CAL-2, CAL-5. Dépend de : 002, 005. **À passer avant 004 et 008. Parallèle avec 003 et 009.**

**035 — Raccord de la marque « chargée » entre règles batteries et dépôts** (S) — Écran : non
- But : « +1 cycle » et « -1 » mettent à jour la marque « chargée » en base selon la règle du PO ; un état de batterie inconnu n'entre jamais dans un rappel.
- US : BAT-3, BAT-5. Dépend de : 009, 010. **À passer avant 026 et 027.** Fiche : `docs/tickets/035-raccord-chargee-depots.md`.

**040 — Temps de vol par le tableau : whoops et essais défavorables** (S) — Écran : non
- But : comparer le calcul par le tableau à des vols publiés (whoops, puis 5 pouces, dont certains moteurs Axisflying) ; garder, élargir la fourchette ou passer au repli.
- US : CAL-4. Dépend de : 003, 038, 008 fusionné. **À passer avant 016.** Fiche : `docs/tickets/040-temps-vol-whoops.md`.

**042 — Corrections et pièces du pilote, côté données** (S) — Écran : non
- But : réunir catalogue, pièces ajoutées et corrections dans `src/pieces` (ADR 0012).
- US : CAT-2, CAT-3. Dépend de : 005, 009, 011. **À passer avant 014 et 015.** Fiche : `docs/tickets/042-corrections-donnees.md`.

**043 — Réserves du catalogue** (S) — Écran : non
- But : codes et textes fixes pour les chiffres moins sûrs, posés sur les pièces (ADR 0005).
- US : CAT-1. Dépend de : 005, 007 et 008 fusionnés. **À passer avant 013 et 041.** Fiche : `docs/tickets/043-reserves-catalogue.md`.

**045 — Plusieurs entraxes pour une carte ou un moteur** (S) — Écran : non
- But : plus de rouge à tort pour une carte qui accepte aussi un autre entraxe.
- US : CAL-5. Dépend de : 004, 043, 041-1 à 041-4. **À passer avant 017, de préférence avant 014.** Fiche : `docs/tickets/045-autres-entraxes.md`.

### En continu — Élargir le catalogue (D17)

**041 — Élargir le catalogue** (parent, lots M au plus) — Écran : non — **ne bloque aucun écran**
- But : passer d'environ 450 à 950 pièces dans les tailles actuelles, puis ajouter les 2 à 3 pouces et le 7 pouces. Détail et règles : `docs/tickets/041-elargir-catalogue.md`.
- US : CAT-1. Dépend de : 007, 008, 043.
- 041-18 (M) : tableaux de poussée des moteurs de 2 à 3 pouces. Fiche : `docs/tickets/041-18-poussee-2-3-pouces.md`. **Revue + QA verte** (2026-12-27), fusionné avec le BUG-039.
- BUG-039 (S) : plus de « ok » avec une hélice trop grande pour un moteur qui a un essai. Dépend de : BUG-007, BUG-023. **Revue + QA verte** (2026-12-27), fusionné avec le 041-18. Fiche : `docs/tickets/BUG-039-helice-trop-grande-avec-essai.md`.
- Sites à lire et ordre conseillé (041-18, 041-12, 041-15, 041-16) : `docs/sites-a-lire.md`. Le porteur autorise la lecture de tout site depuis le 2026-12-27.

| Lot | Contenu | Attend |
|---|---|---|
| 041-1 | ESC et FC de pile | 043 |
| 041-2 | Récepteurs, caméras | 043 |
| 041-3 | Châssis 5 et 3,5 pouces | 043 |
| 041-4 | VTX et unités vidéo | 043 |
| 041-5 | FC et cartes tout-en-un : 46 cartes ; **fusionné** (2026-12-28) | 041-1, 066 et BUG-011, terminés |
| 041-6 | Hélices 5 et 3,5 pouces | 043 |
| 041-7 | Batteries 4S et 6S | 043 |
| 041-8 | Moteurs 5 pouces | 043 ; pas en même temps que 039 |
| 041-9 | Moteurs 3,5 pouces et whoops | 041-8 |
| 041-10 | Whoops : châssis, hélices, batteries | 041-3, 041-6, 041-7 |
| 041-11 | Règles 2 à 3 pouces | 040, 013 (filtre) |
| 041-12, 041-13 | Données 2 à 3 pouces | 041-11, 041-9, 041-10 |
| 041-14 | Règles 7 pouces, dont Li-ion | 040, 013 (filtre), avis de l'architecte |
| 041-15 | Données 7 pouces : 21 châssis, 17 hélices, 30 moteurs ; **fusionné** (2026-12-27) | 041-14, 041-12, 041-13, 041-16 |
| 041-16 | Batteries longue distance : 28 ajoutées, dont 12 Li-ion, et taille « 7 pouces » du filtre ; **fusionné** (2026-12-27) | 041-14 |
| 050 | Hélices des essais et moteurs à fil court | 041-6, 041-8, 041-9, 041-13 |

### Étape 3 — Catalogue

**012 — Coquille de l'appli** (M) — Écran : **oui (premier écran avec design)**
- But : thèmes nuit et terrain, 4 onglets avec leur état vide, composants de base, page « Plus » avec le réglage du thème, icône. Fiche : `docs/tickets/012-coquille.md`.
- US : socle. Dépend de : 001, **D1 validée**.
- Composants reportés au ticket qui s'en sert : graduation et rappel d'alerte (016), alerte dépliable (017), bloc « Gonflée » (024), « Scanner », « +1 cycle » et confirmation (026).

**013 — Catalogue : liste, recherche, fiche pièce** (M) — Écran : oui
- US : CAT-1. Dépend de : 005, 012, 043. Fiche : `docs/tickets/013-catalogue.md`.

**014 — Mes pièces : ajouter et corriger** (M) — Écran : oui
- US : CAT-2, CAT-3. Dépend de : 013, 042. Fiche : `docs/tickets/014-mes-pieces.md`.

### Étape 4 — Calculateur (parent P1)

**015 — Composer un build** (M) — Écran : oui
- But : liste des builds, création, choix des pièces par rôle, divers, enregistrement immédiat (build incomplet possible).
- US : CAL-1. Dépend de : 009, 012, 013, 042 ; de préférence après 014 (« Ajouter ma pièce » pendant le choix). Fiche : `docs/tickets/015-composer-build.md`.

**046 — Poussée saisie : savoir quand elle est à vérifier** (S) — Écran : non
- But : retenir pour quel moteur, quelle hélice et quel S la poussée a été saisie (migration et format v2 : 047).
- US : CAL-3. Dépend de : 015, 047. **À passer avant 016. Parallèle avec 020.** Fiche : `docs/tickets/046-poussee-saisie-a-verifier.md`.

**047 — Migration 002 et format de sauvegarde v2** (S) — Écran : non
- But : colonnes `build.poussee_saisie_pour`, `quad.poids_pese_le` et `batterie.chimie`, données seules, en une fois pour les tickets qui en ont besoin.
- US : CAL-3, QUAD-1, BAT-1, SAV-1, SAV-2. Dépend de : 009, 011. **À passer avant 046 et 024.** Fiche : `docs/tickets/047-migration-002.md`.

**016 — Résultats du build** (M) — Écran : oui
- But : poids, prix, poussée/poids, temps de vol en fourchette, style de vol, « d'où vient ce chiffre ? », saisie d'une poussée si absente.
- US : CAL-2, CAL-3, CAL-4. Dépend de : 015, 046, 002, 003, 038, 040. Fiche : `docs/tickets/016-resultats-build.md`.
- Temps de vol : `cal.temps_vol.securite` affiché **en permanence** sous le résultat. Tester `alerte` avant `qualite`. Quand `manquants` est vide sans valeur (`ne_vole_pas`, `au_dela_tableau`, `non_calculable`, plusieurs batteries, style), afficher le texte seul, sans « donnée manquante » ni « Il manque : ». `courant_inconnu`, lui, cite le courant du moteur.

**017 — Alertes de compatibilité dans le build** (M) — Écran : oui
- US : CAL-5. Dépend de : 016, 004, 045 (les alertes vivent dans l'écran du 016). Fiche : `docs/tickets/017-alertes-build.md`.
- Une remarque (`complements`) sur un contrôle ok reste visible **sans déplier** la ligne des contrôles OK. Titres `cal.sujet.*` manquants au design : fiche 004, réponses du PO.

**018 — Comparer deux builds** (S) — Écran : oui
- US : CAL-6. Dépend de : 016 ; de préférence après 017 (bande « Compatibilité »). Fiche : `docs/tickets/018-comparer-builds.md`.

**019 — Rendre visible le calculateur** (S) — Écran : oui
- But : essai complet sur téléphone, interrupteur activé. Dépend de : 016, 017, 018. Fiche : `docs/tickets/019-calculateur-visible.md`.

### Étape 5 — Atelier (parent P2)

**020a — Passer un build en quad, côté données** (S) — Écran : non
- But : copie des pièces, ou liste de celles à régler ; relecture d'un quad pour son poids et son prix.
- US : CAL-7, QUAD-1. Dépend de : 009, 034, 042. **À passer avant 020.** Fiche : `docs/tickets/020a-build-vers-quad.md`.

**020 — Valider un build en quad ; liste et fiche quad** (M) — Écran : oui
- But : copie avec instantanés des pièces, liste, fiche (pièces, poids, prix, date, notes).
- US : CAL-7, QUAD-1. Dépend de : 020a, 015 ; 017 pour « Voir les alertes ». **Parallèle avec 016–018.** Fiche : `docs/tickets/020-valider-build-en-quad.md`.
- Ni poussée/poids ni temps de vol sur la fiche quad (PO, 2026-12-25) : QUAD-1 ne les demande pas, et ces estimations servent avant de construire. Le build d'origine les garde. À revoir en V2 avec les vols réels (VOL-3).

**021 — Poids pesé et photo du quad** (S) — Écran : oui
- US : QUAD-2, QUAD-1 (photo). Dépend de : 020, 047, 049. Fiche : `docs/tickets/021-poids-pese-photo.md`.

**049 — Quad : annuler, corriger, pièce illisible, côté données** (S) — Écran : non
- But : annuler un changement avec sa ligne d’historique, corriger une pièce montée, traiter une pièce illisible, dire si une pesée est dépassée.
- US : QUAD-2, QUAD-3. Dépend de : 009, 020a, 047 (pesée). **À passer avant 021 et 022.** Fiche : `docs/tickets/049-depots-quads.md`.

**022 — Remplacer une pièce + historique** (M) — Écran : oui
- US : QUAD-3. Dépend de : 020, 049. **Parallèle avec 021.** Fiche : `docs/tickets/022-remplacer-piece-historique.md`.

**051 — Un double appui n'annule plus ce qui vient d'être fait** (S) — Écran : non
- Délai d'une seconde sur « Annuler » dans toute l'appli. Dépend de : 026. **Avant le 022.** Fiche : `docs/tickets/051-delai-annuler.md`.

**052 — Un ancien rappel ne parle plus d'une batterie écartée** (M) — Écran : non
- US : BAT-5. Dépend de : 027b. **À terminer avant de donner l'appli à qui que ce soit d'autre que le porteur, même par Expo Go** (PO, 2026-12-26). Fiche : `docs/tickets/052-rappels-perimes.md`.

**053 — Nommer les photos perdues avant un import** (S) — Écran : oui (une ligne) — **Priorité basse** — prêt (2026-12-27)
- US : sauvegarde. Dépend de : 021, 031d. Fiche : `docs/tickets/053-photos-perdues-import.md`.

**023 — Rendre visible l'atelier** (S) — Dépend de : 021, 022. Fiche : `docs/tickets/023-atelier-visible.md`.
- Pas avant le 022 (PO, 2026-12-26) : la fiche promet de pouvoir compléter ses pièces.

### Étapes 6 à 8 — Batteries (parent P3)

Ordre : 024a, 024b, puis 025, 026, 027b et 028 en parallèle, puis 027c. Le 027a, sans écran, avance à part.

**024 — Mes batteries : enregistrer, série, états, tri** (plus de M, en deux sous-tickets) — Écran : oui
- **024a** (M) : liste, tri, ajout d'une batterie ou d'une série, type de batterie facultatif.
- **024b** (M) : fiche, choix de l'état, modifier, supprimer. Dépend de 024a.
- Aide au choix de l'état : `glossaire.batterie_gonflee` (besoins §6.6).
- US : BAT-1, BAT-4, BAT-7. Dépend de : 012, 009, 010, 035, 037, 047 (type de batterie). **Parallèle avec toute l'étape 4 et 5.** Fiche : `docs/tickets/024-mes-batteries.md`.

**025 — Planche A4 de QR codes (PDF)** (M) — Écran : oui (écran + mise en page du PDF)
- But : choix des batteries, planche 15 mm avec numéros, partage/impression ; essai d'impression réel par le porteur.
- Livre la liste à cocher, réutilisée par le 027c.
- US : BAT-2. Dépend de : 024. Fiche : `docs/tickets/025-planche-qr.md`.

**026 — Scanner et « +1 cycle »** (M) — Écran : oui
- But : bouton Scanner dans l'onglet Batteries, caméra, fiche ouverte, +1 / -1, saisie facultative (quad, durée, tension) ; objectif < 5 s.
- Le bouton de charge de la fiche arrive au 027b.
- US : BAT-3. Dépend de : 024, 035, 037. **Parallèle avec 025.** Fiche : `docs/tickets/026-scanner-cycle.md`.

**027 — Chargée / stockage et rappel de stockage** (trois sous-tickets) — Écran : oui
- **027a** (S, sans écran) : planification des rappels. Dépend de 010, 035, 037.
- **027b** (M) : bouton de charge dans la fiche, autorisation, réglage du délai. Dépend de 024 et 027a.
- **027c** (S) : écran ouvert par la notification et marquage de plusieurs batteries d'un coup. Dépend de 025 et 027b.
- But : marquage au scan ou à la main, notifications locales replanifiées, réglage du nombre de jours (de 1 à 7, 2 par défaut).
- Aide du réglage : `glossaire.tension_stockage` (besoins §6.6).
- US : BAT-5. **027b en parallèle avec 025 et 026.** Fiche : `docs/tickets/027-stockage-rappel.md`.
- Limite relevée au 037 : si l'heure du téléphone est corrigée sans rouvrir l'appli, les notifications restent planifiées à la mauvaise date jusqu'à la prochaine ouverture. À écrire dans la fiche, et à replanifier à chaque ouverture. Afficher aussi les batteries à l'état illisible, qui n'ont plus de rappel.

**028 — Résistance interne** (S) — Écran : oui
- US : BAT-6. Dépend de : 024. **Parallèle avec 025–027.** Fiche : `docs/tickets/028-resistance-interne.md`.

**029 — Batteries d'un quad** (S) — Écran : oui
- US : QUAD-4. Dépend de : 024, 020, 004 ; de préférence après 022. Fiche : `docs/tickets/029-batteries-quad.md`.

**056 — Enlever d'un quad une batterie gonflée, retirée ou à l'état illisible** (S) — Écran : oui
- US : QUAD-4. Dépend de : 029. Fiche : `docs/tickets/056-retirer-batterie-quad.md`.

**BUG-030 — Saisie perdue quand une relecture échoue au retour dans l'appli** (S) — Écran : oui (un avis)
- Dépend de : 029. Fiche : `docs/tickets/BUG-030-saisie-perdue-relecture.md`.

**030 — Rendre visible les batteries** (S) — Dépend de : 025 à 029. Fiche : `docs/tickets/030-batteries-visibles.md`.

### Étape 9 — Sauvegarde

**031 — Exporter et importer mes données** (L, fiche parent) — Écran : oui
- But : écran Sauvegarde (onglet Plus), partage du fichier, choix du fichier, confirmation qui nomme ce qui sera perdu, bilan, messages d'erreur clairs.
- Sous-tickets : **031a** écrire et lire le fichier (S, sans écran) ; **031b** comparer le téléphone et le fichier, garder l'état de batterie le plus prudent (S, sans écran, en parallèle de 031a) ; **031c** écran Sauvegarde et export (S, après 031a) ; **031d** import (M, après 031b et 031c). Le format passe en version 2 avec le 047 : le fusionner avant 031d.
- Après un import réussi, effacer tous les brouillons de pièce : leurs pièces peuvent ne plus exister. Les préférences du téléphone restent (ADR 0013). À écrire dans la fiche.
- Pièce d'un build écartée à l'import (PO, 2026-12-25) : le build ne le dira plus ensuite, et ses contrôles peuvent lire l'ESC de la carte. Remplacer `sauvegarde.manque.pieces_build` par « Build {nom} : une partie des pièces. Ses résultats et ses alertes peuvent être faux. Ouvre-le et vérifie chaque pièce. », et montrer la liste des manques **aussi après** l'import.
- Consignes et textes exacts : fiche 011, section « Pour le ticket 031 ».
- Partie sans écran faite à part : 031a (`docs/tickets/031a-fichiers-sauvegarde.md`), avec ses consignes pour l'écran.
- US : SAV-1, SAV-2. Dépend de : 011, 012, BUG-004, 031a. **Parallèle avec les étapes 4 à 8.**

**032 — Rappel de sauvegarde mensuel** (S) — Écran : oui (réglage)
- But : réglage dans l'écran Sauvegarde, notification locale, repère « À faire » ou « À refaire » dans l'onglet Plus.
- US : SAV-3. Dépend de : 031, 027.

**060 — Rendre visible la sauvegarde** (S) — Dépend de : 019, 023, 030, 031, 032. **Avant le premier APK.** Fiche : `docs/tickets/060-sauvegarde-visible.md`.

### Étape 10 — Finitions

**033 — Finitions du MVP** (M) — Écran : oui
- But : écran « À propos » (sources du catalogue, mention « estimations », avertissement batteries), relecture de tous les textes, contraste plein soleil et taille des boutons, essai complet sur le téléphone du porteur (Android et/ou iPhone).
- Dépend de : 019, 023, 030, 031, 032, 060, BUG-001 (contrôle sur le premier build).

**057 — Corrections de textes avant la première version** (S) — Écran : oui — **avant la première version**
- US : 033, point 2 (relecture du PO). Dépend de : 019, 023, 030. Fiche : `docs/tickets/057-textes-premiere-version.md`.

**058 — Glossaire** (S) — Écran : oui — **obligatoire avant la première version**
- But : une page qui explique les sigles, ouverte depuis Plus et depuis la liste des pièces d'un build.
- Dépend de : 015, 016, 033a. Fiche : `docs/tickets/058-glossaire.md`.

**061 — Expliquer les QR codes et le scanner** (S) — Écran : oui — **avant de donner l'appli à d'autres pilotes**
- But : dire que l'appli crée le QR code, sur la liste vide et après l'ajout d'une batterie ; bouton « Scanner un QR code » (retour du porteur, 2026-12-26).
- US : BAT-2, BAT-3. Dépend de : 024a, 025, 026, 057, maquette. Fiche : `docs/tickets/061-expliquer-qr.md`.

**055 — Remarque : hélice petite pour ce moteur** (S) — Écran : oui (une remarque) — **Priorité basse, après la première version**
- US : CAL-5. Dépend de : BUG-022, BUG-023. Fiche : `docs/tickets/055-helice-petite.md`.

**054 — Afficher les licences des bibliothèques** (M) — Écran : oui — **avant toute distribution, même à quelques pilotes**
- **054a** : script, vérification en CI, écran « Licences ». Dépend de : 033a, maquette.
- **054b** : parties natives Android. Dépend de : 054a, premier build Android.
- Fiche : `docs/tickets/054-licences.md`.

**064 — Taux de décharge sans « continu », batteries déjà au catalogue** (S) — Écran : non — **fusionné** (2026-12-27)
- But : même règle pour les anciennes batteries que pour celles du 041-16. Fiche : `docs/tickets/064-taux-continu-batteries.md`.

**065 — Garder le taux maximal publié d'une batterie** (M) — Écran : oui (une remarque, une réserve) — **fusionné** (2026-12-27)
- But : alerte orange en décharge quand même le taux le plus haut annoncé ne suffit pas ; jamais « ok » grâce à lui.
- US : CAL-5, CAT-1. Dépend de : 064, 062, 043, textes validés par le PO. Fiche : `docs/tickets/065-taux-maximum-batteries.md`.

**066 — Garder le courant annoncé d'un ESC** (S) — Écran : oui (deux textes d'alerte) — **fusionné** (2026-12-27)
- But : alerte rouge ou orange quand même le courant annoncé, pris au plus favorable, ne suffit pas ; jamais « ok » grâce à lui.
- US : CAL-5, CAT-1. Dépend de : BUG-011 (deux premières parties), fusionnées avec lui. Fiche : `docs/tickets/066-courant-esc-annonce.md`.

**BUG-040 — Le rappel d'une gonflée encore « chargée » s'arrête trop tôt** (S) — Écran : non — **fusionné**, revue + QA verte (2026-12-28), non vérifié sur appareil
- But : un rappel par jour à 18 h, dès le premier soir et sans fin, jusqu'à « Retirée ».
- US : BAT-5. Dépend de : 010, 027, 052. Fiche : `docs/tickets/BUG-040-rappel-gonflee.md`.

**BUG-041 — À l'import, une gonflée devient « Retirée » sans annonce** (S) — Écran : non (textes inchangés) — **fusionné** (2026-12-28), non vérifié sur appareil
- But : Gonflée l'emporte sur Retirée, dans les deux sens, et l'import le dit.
- US : SAV-2. Dépend de : 031b, BUG-040. Fiche : `docs/tickets/BUG-041-import-gonflee-retiree.md`.

**067 — Relecture par le porteur, pilote : premier lot de 12 points** (S) — Écran : non (niveau et plage du contrôle KV en 7 pouces) — **fusionné** (2026-12-28)
- But : noter ce que le porteur a relu, et rien de plus ; repère KV des 7 pouces en 6S à 1 500 / 1 800 (D38).
- US : CAL-5. Dépend de : 041-14, 041-15. Fiche : `docs/tickets/067-relecture-pilote-lot-1.md`. Second lot : 068.

**068 — Relecture par le porteur, pilote : second lot de 14 points, et tri** (S) — Écran : non — **fusionné** (2026-12-28), écarts acceptés sauf celui du BUG-040
- But : noter ce que le porteur a relu, et rien de plus ; trier les autres règles : avis de pilote nécessaire, sans objet pour un pilote, source à ouvrir.
- US : CAL-3 à CAL-5, BAT-4 à BAT-6. Dépend de : 067. Fiche : `docs/tickets/068-relecture-pilote-lot-2.md`. Suite : 069.

**069 — Relecture par le porteur, pilote : lots 3 et 4, et textes du §6.6** (S) — Écran : non — **fusionné** (2026-12-28), dernière liste au 070
- But : noter ce que le porteur a relu, et rien de plus : 25 points et 43 textes ; lister ce qui reste à relire.
- US : CAL-2 à CAL-5, BAT-1 à BAT-6. Dépend de : 067, 068. Fiche : `docs/tickets/069-relecture-pilote-lots-3-et-4.md`. Suite : 070.

**070 — Dernière relecture par le porteur, pilote : 14 règles et 23 textes** (S) — Écran : non — **revue + QA verte** (2026-12-28), 3 points et 53 textes acceptés ensuite, 107 textes pas relus
- But : noter ce que le porteur a accepté, et rien de plus ; dire ce qui reste avant la diffusion.
- US : CAL-3 à CAL-5, BAT-1, BAT-4 à BAT-6, SAV-2. Dépend de : 069. Fiche : `docs/tickets/070-derniere-relecture-pilote.md`. Suite : 071.

**071 — Whoop sans essai : plus de OK au-dessus de la plus petite taille annoncée** (S) — Écran : non (textes existants) — **fusionné** (2026-12-28), non vérifié sur appareil
- But : ne plus dire OK quand la fiche du moteur vaut peut-être pour une hélice plus petite ; inscrire la réponse du porteur sur S1 à S3 et 53 textes.
- US : CAL-5. Dépend de : 070, BUG-023, BUG-039. Fiche : `docs/tickets/071-whoop-helice-plus-grande.md`.

**072 — Relire les courants continus entrés avant la règle « up to »** (S) — Écran : non — **fusionné** (2026-12-28), aucune donnée changée, 26 ESC à relire plus tard
- But : pas de OK sur un ESC dont la page dit seulement « jusqu'à ».
- US : CAT-1, CAL-5. Dépend de : 041-5. Fiche : `docs/tickets/072-courants-up-to.md`.

**BUG-042 — Un import peut arrêter le rappel d'une gonflée encore chargée** (S) — Écran : non (textes inchangés) — **fusionné** (2026-12-28), non vérifié sur appareil
- But : une batterie « Gonflée » après un import et chargée ici garde sa marque « chargée », donc son rappel.
- US : SAV-2, BAT-5. Dépend de : 031, BUG-040, BUG-041. Fiche : `docs/tickets/BUG-042-import-charge-gonflee.md`.

**063 — Produire l'arbre Gradle en même temps que l'APK** (S) — Écran : non — **avant le premier APK donné à quelqu'un d'autre**
- But : le relevé des licences refuse un arbre qui ne vient pas du même build que l'APK.
- Dépend de : 054b. Fiche : `docs/tickets/063-arbre-gradle-avec-apk.md`.

**059 — Dire ce que ML Kit envoie** — Écran : oui (« À propos ») — **avant toute distribution, même à quelques pilotes**
- **059a** (S) : textes de « Tes données », Android seulement. Dépend de : 033a, maquette. Touche « À propos » comme le 054a : à faire l'un après l'autre.
- **059b** (M) : essai sans autorisation Internet, contrôle de Firebase, formulaire du Play Store, politique de confidentialité. Dépend de : 059a, premier build Android.
- Fiche : `docs/tickets/059-ml-kit.md`. Politique, en brouillon : `docs/politique-confidentialite.md`.

**044 — Compatibilité des systèmes vidéo** (parent : 044a champ, 044b données, 044c contrôle ; S chacun) — Écran : oui — **après la première version**
- US : CAL-5. Dépend de : avis de l'architecte (schéma, sauvegarde, saisie). Fiche : `docs/tickets/044-systeme-video.md`.

Hors MVP mais à prévoir : **montée de version du SDK Expo** à chaque nouvelle version (ADR 0002) ; **version installable** (APK Android, TestFlight iPhone) quand le porteur aura choisi ses comptes.

---

## Ce qui peut avancer en parallèle

| Vague | Tickets lançables ensemble | Condition |
|---|---|---|
| A | D1 (design), 001 | dès la validation de l'architecture |
| B | 002, 005, 009, 010 | 001 fusionné |
| C | 003, 006, 007, 011, 034, 035 | 002 (pour 003, 034), 005 (pour 006, 007, 034), 009 (pour 011, 035), 010 (pour 035) |
| C bis | 004, 008 | 034 |
| D | 012, 042, 043 | D1 validée (pour 012) ; 007 et 008 fusionnés (pour 043) |
| En continu | lots du 041 | 043 ; à côté de toutes les vagues suivantes, sans les bloquer |
| E | 013, 024a, 031a, 031b, puis 031c et 031d | 012 + leurs dépendances ; 043 (pour 013) ; 047 (pour 024a) |
| F | 014, 015, 040, 024b, puis 025, 026, 027b et 028, puis 027c | 013 et 042 (pour 014, 015), 024b (pour 025 à 028), 035 (pour 026, 027), 008 et 038 (pour 040, lançable plus tôt) |
| G | 046, 020 | 015, 047 ; 049 et BUG-013 (pour 020) |
| G bis | 016 | 046, 040 |
| H | 017, 018, 021, 022, 029, 032 | selon dépendances ; 016 (pour 017 et 018), 045 (pour 017) ; 018 de préférence après 017 |
| I | 019, 023, 030, 060 puis 033 | fin de chaque parent |
| J | 054a puis 059a | maquettes |
| K | 054b, 059b, puis 063 | premier build Android ; à finir avant toute distribution |
| L | 044a, puis 044b, puis 044c | première version livrée, avis de l'architecte |
