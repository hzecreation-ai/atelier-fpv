# 021 — Poids pesé et photo du quad

> **Validé par le porteur le 2026-12-25** : maquette, poids toujours pesé sans batterie (D26).

- Taille : S — Écran : oui — US : QUAD-2, QUAD-1 pour la photo (parent P2)
- Dépend de : 020, **047** (colonne `quad.poids_pese_le`, migration 002 et format v2), **049** (pesée et avis « à vérifier »)
- Statut : **terminé** (2026-12-26), revue + QA verte, fusionné dans `develop` en local — **Non vérifié sur appareil** : critères du Galaxy encore ouverts

## But
Noter ce que dit la balance, comprendre l'écart avec le calcul, et reconnaître son quad d'un coup d'œil.

Références : `docs/design/maquettes-020-022-029.md` §2, §4, §7 et §9.

## Dans ce ticket
1. Saisir, modifier, retirer le poids pesé ; écart avec le calcul.
2. Avis « À vérifier » quand une pièce a changé depuis la pesée.
3. Prendre, choisir, retirer une photo ; vignette dans la liste.

## Règles

### Poids
- **Toujours sans batterie**, comparé au calculé sans batterie. Chaque poids porte son mot, « Pesé » ou « Calculé ».
- **Écart** = pesé − calculé, au dixième, sans couleur ni jugement. Absent si le calculé manque ou si la pesée est dépassée.
- **Date de pesée** : écrite à chaque enregistrement, même du même chiffre ; vidée quand le poids est retiré.
- **Pesée dépassée** : l'historique contient un changement plus récent que cette date (pièce ou divers posé, remplacé ou retiré). Le poids reste, avec sa date et « À vérifier ».
  - Ne comptent pas : la batterie prévue et « Corriger ici » (022).
  - Changement annulé : l'avis part.
  - Poids sans date : dépassé si un tel changement existe, valable sinon.
- **Pesé avec la batterie ?** [P] Avertissement, sans bloquer, si la batterie prévue pèse au moins 50 g et si la saisie est strictement à moins d'une demi-batterie du calculé avec batterie. Tant que l'avertissement est affiché, la saisie ne montre ni écart ni « Non compté : … ». Une fois le poids enregistré, la fiche montre l'écart (PO, 2026-12-26).
- **Liste** : pesé s'il est valable, sinon calculé avec « estimation ».

### Photo
- Une par quad. L'autorisation est demandée à l'appui, pas avant ; un refus laisse toujours l'autre chemin.
- L'appli garde une copie réduite, **sans aucune donnée de position**. L'original n'est ni modifié ni effacé.
- Retirer la photo : « Annuler » pendant 6 s, puis le fichier est effacé. Supprimer le quad efface aussi le fichier.
- La nouvelle photo ne remplace l'ancienne qu'une fois enregistrée.

## Textes
Ceux du §7 de la maquette, mot pour mot.

## Critères d'acceptation

### Vérifiés par des tests
- [x] 512 saisi pour 494,2 calculé : « 17,8 g de plus que le calcul », avant validation. 494,2 : « Même poids que le calcul ».
- [x] Même quad, 697,2 g avec sa batterie de 203 g : avertissement à 596, 715 et 798, pas à 595 ni à 799. L'enregistrement marche dans tous les cas.
- [x] Batterie prévue de 49 g, ou absente : jamais d'avertissement.
- [x] Vide, 0, négatif ou « abc » : `perso.poids.invalide`, rien d'enregistré.
- [x] Changement de pièce après la pesée : « À vérifier », date de pesée, aucun écart, même après redémarrage ; la liste montre le calculé. Enregistrer le même chiffre efface l'avis.
- [x] Changement annulé : l'avis part. Batterie prévue changée : pas d'avis.
- [x] Poids sans date, sans changement : écart affiché, « Pesé » sans date. Avec un changement : « À vérifier ».
- [x] Export puis import : poids et date de pesée retrouvés.
- [x] Calculé manquant : pesé affiché, « Donnée manquante », pas d'écart.
- [x] Appareil photo refusé, galerie refusée, choix annulé, photo illisible, téléphone plein : les textes prévus ; l'ancienne photo reste.
- [x] Fichier photo absent : fiche et liste s'ouvrent, « Photo introuvable ».
- [x] Copie d'une photo géolocalisée : aucune donnée de position dans le fichier.
- [x] Photo retirée puis « Annuler » : elle revient. Délai passé, ou quad supprimé : plus de fichier.
- [x] « Pesé » et « Calculé » lus avec leur valeur. Aucun texte en dur ; zones tactiles ≥ 48 × 48 ; `npm run verifier` et l'export Android + iOS passent.
- [x] Saisie à 715 : avertissement, ni écart ni « Non compté ». À 595 et 799 : écart, pas d'avertissement. 715 enregistré : la fiche montre « 220,8 g de plus que le calcul ».
- [x] Avertissement annoncé par le lecteur d'écran, sans l'écart (propriété vérifiée par test ; voix à écouter sur l'appareil).
- [x] Les cinq textes du PO, mot pour mot (l'autorisation photos de `app.json` est relue à la main).
- [x] Photo remplacée depuis la sauvegarde, puis import de celle-ci : la comparaison trouve une perte, donc « Rien : tout ce qui est sur ce téléphone… » ne s'affiche pas.

### Vérifiés sur le Galaxy S25 Ultra, avant la PR
- [ ] Prendre une photo, en choisir une, refuser chaque autorisation deux fois.
- [ ] Effacer l'original de la galerie : la fiche garde sa photo.
- [ ] Saisie du poids : clavier numérique, écart et bouton visibles clavier ouvert.
- [ ] « Enregistrer le poids » visible clavier ouvert, police au maximum comprise.
- [ ] Photo prise avec la localisation activée, sauvegarde partagée : aucune position dans la photo du fichier.
- [ ] Photo prise en portrait : dans le bon sens sur la fiche.
- [ ] Poids réel d'une copie noté dans cette fiche.
- [ ] Export puis import avec plusieurs photos : elles reviennent, l'appli ne se ferme pas.
- [ ] Photo prise depuis l'appli : est-elle aussi dans la galerie ? Si **non**, `quad.photo.aide` devient : « L'appli garde sa propre copie, sur ton téléphone. Elle est ajoutée au fichier quand tu fais une sauvegarde. Une photo prise ici n'est pas dans ta galerie. » Pas changé avant cet essai.
- [ ] Captures nuit et terrain pour le porteur : pesé et calculé, pesée à vérifier, saisie à 512 et 715, panneau photo, appareil et galerie refusés, liste, Sauvegarde.

## Technique
- `expo-image-picker`, `expo-image-manipulator` et `expo-file-system` par `npx expo install` ; présence dans Expo Go à confirmer.
- Taille de la copie, tranchée le 2026-12-26 : **1 200 px au plus sur le grand côté, JPEG qualité 0,6**.
- La sauvegarde des photos est traitée par le 031.

## Hors périmètre
Plusieurs photos, recadrage à la main, peser avec la batterie, historique des pesées.

## Réalisation (2026-12-26)

**Bibliothèques** : `expo-image-picker` et `expo-image-manipulator` ajoutées par `npx expo install`, `expo-file-system` déjà là. Toutes trois « Included in Expo Go » dans la documentation du SDK 58.

| Quoi | Où |
|---|---|
| Écart, « pesé avec la batterie ? » | `src/domaine/calcul/pesee.ts`, seuils dans `parametres.ts` et `docs/sources.md` |
| Écran de saisie | `app/quad/[id]/pesee.tsx`, `src/ui/quads/pesee.ts` |
| Pesé et calculé sur la fiche | `src/ui/quads/PoidsQuad.tsx` |
| Photo en tête de fiche, panneau | `src/ui/quads/PhotoQuad.tsx`, `PanneauPhoto.tsx` |
| Fichiers des photos | `src/photos/index.ts` (copie, retrait, nettoyage), `jpeg.ts` (métadonnées), `choisir.ts` (autorisation, appareil, galerie) |
| Liste | `src/ui/quads/LigneQuad.tsx` |
| Commun | `Confirmation.tsx` : option `onDisparue` ; `Dialogue.tsx` : `Fenetre bas` |

**Photo, règles tenues**
- La copie est relue octet par octet et toutes ses métadonnées sont retirées : la documentation d'Expo ne dit pas ce que devient la position. Testé sur un vrai JPEG géolocalisé fabriqué pour le test, avec un faux traitement d'image qui garde tout.
- La base fait foi : une photo est écrite, puis notée, puis l'ancienne est effacée. Un fichier noté nulle part est effacé après chaque opération et à l'ouverture de l'appli, donc aussi après une fermeture pendant le délai. Base illisible : rien n'est effacé.
- Le fichier part quand la confirmation disparaît, pas après 6 s comptées à part : avec un lecteur d'écran, elle reste plus longtemps.
- Les copies de travail des bibliothèques, dont une garde la position, sont vidées du cache après chaque photo et à l'ouverture.

**Sauvegarde : modifiée, à relire de près.** Cette fiche renvoie au 031, mais les 031a, 031c et 031d renvoient au 021, et rien n'était branché : export sans photos, import qui les perdait. Le texte validé `quad.photo.aide` aurait été faux. `useExport` et `useImport` lisent et rangent donc les photos ; le format ne change pas. Anciennes photos effacées après la réussite de l'import seulement ; après un échec, elles restent.

**Réponses du PO (2026-12-26)**, appliquées

| # | Sujet | Décision |
|---|---|---|
| 1 | Autorisation caméra, iPhone | Acceptée telle quelle. |
| 2 | Autorisation photos, iPhone | Changée : « L'accès à tes photos sert à choisir celle de ton quad. L'appli garde une copie de cette photo seulement, sur ton téléphone. » |
| 3 | « Annuler » après un refus | Accepté : sans lui, pas de sortie visible sur iPhone. |
| 4 | Galerie refusée, « Prendre une photo » en principal | Accepté ; le texte annonce maintenant ce choix. |
| 5 | Écart au-dessus de l'avertissement | Changé : ni écart ni « Non compté » tant qu'il est affiché. |
| 6 | Écart entre les deux poids arrondis | Accepté [P]. Effet : 0,1 g au plus. |
| 7 | « Enregistrer le poids » fixe en bas | Accepté, à vérifier clavier ouvert. |

- **Textes de la sauvegarde changés** : `export.aide`, `manque.quad` et `perte.quads` disent que les photos partent dans le fichier. Reportés dans les maquettes et la fiche 011.
- **Écarts acceptés** : « Il manque : » sans « Poids total non calculé. » ; « Retirer la photo » proposé avec « Photo introuvable ».
- **Ne pas promettre « sans position » à l'écran** avant l'essai avec une vraie photo.
- **Suite** : nommer les photos perdues avant un import, fiche 053.

**Réunion avec le 022 (2026-12-26)**
- Remplacer, choisir, ajouter ou retirer une pièce fait passer la pesée « À vérifier » ; « Annuler » la remet comme avant. La batterie prévue et « Corriger ici » n'y touchent pas.
- `lireFiche` (022) rend aussi l'avis de pesée. Fiche : photo, poids, pièces, notes, puis historique.
- Suppression, sauvegarde et import gardent ou effacent ensemble photo, pesée et historique.
- Tests : `tests/ui/quads-pesee-remplacement`, 6 contre-épreuves détectées. Tests ciblés : 58 suites, 1 869 tests verts, types et lint verts. **Suite complète à relancer** par la QA sur la version réunie.
- Tests du 022 adaptés : le poids calculé se lit « Calculé, 494,2 g, estimation ».

**Tests** : `tests/domaine/pesee`, `tests/photos/*`, `tests/ui/quads-pesee`, `tests/ui/quads-photo`, plus export et import dans `tests/ui/sauvegarde` et `import-sauvegarde`. Suite complète, avant les réponses du PO : 193 suites, 7 841 tests verts. Après : tests ciblés (26 suites, 1 023 tests), types et lint verts, 8 contre-épreuves de plus détectées ; suite complète à relancer. Types, lint, expo-doctor (20/20) et export Android + iOS verts. 31 contre-épreuves, toutes détectées. Tests existants adaptés : `quads.test` et `quads-revue.test` (le poids se lit « Calculé, 494,2 g, estimation »), `import-sauvegarde` (la photo est maintenant gardée).

**Non vérifié sur appareil** : appareil photo, galerie, refus d'autorisation, orientation d'une vraie photo, poids réel d'une copie (environ 200 Ko, estimation), clavier ouvert. iPhone : jamais essayé.

**À savoir pour l'essai**
- Android 13 et plus : la galerie du système s'ouvre sans demander d'autorisation. « Galerie refusée » n'y est donc pas reproductible ; elle l'est sous Android 12 et sur iPhone.
- Limite acceptée : si Android ferme l'appli pendant que l'appareil photo est ouvert, la photo est à reprendre.

### Suites de la revue (2026-12-26)
1. **« Annuler » après « Photo retirée », écriture en échec** : corrigé. Le fichier est gardé, l'erreur est dite et « Annuler » est proposé de nouveau, autant de fois qu'il faut. Le fichier est effacé quand la confirmation disparaît sans appui. Appli fermée entre-temps : effacé à l'ouverture suivante, par le nettoyage existant.
2. **Miniature dans le segment JFIF** : retirée, l'en-tête est gardé. Le test de la revue passe, sans changement de ce qu'il vérifie.
3. **Téléphone plein à l'import** : accepté tel quel. C'est dit à l'écran, et le fichier permet de recommencer.

Suite complète à relancer par la QA.

## Revue + QA (2026-12-26)

**Verdict : vert**, sur 02c20e9 (réponses du PO, réunie avec le 022). Aucun défaut bloquant ni important, trois remarques mineures. Code de l'appli non modifié par la revue.

**Résultats** : suite complète en cinq parts, 204 suites, 8 142 tests réussis. Types, lint sans cache, expo-doctor (20/20) et export Android + iOS verts.

### Sauvegarde
- Panne à chaque écriture en base pendant l'import : données et photos d'avant intactes, aucun fichier en trop.
- Appli tuée pendant l'import, avant et après le remplacement : tout l'ancien, ou tout le nouveau.
- Téléphone plein à la première, deuxième ou troisième photo : les données et les autres photos arrivent, aucun morceau de fichier.
- Anciennes sauvegardes (formats 1 et 2) sans photo : importées.
- Photo coupée, PNG, vide ou absente : dite, le reste arrive. Faux JPEG au bon début : importé sans erreur ; un fichier que le téléphone n'affiche pas donne « Photo introuvable ».
- Chemins `../`, absolus ou `file://`, identifiant de quad hostile : rien d'écrit hors du dossier des photos.
- 20 photos de 200 Ko, et une de 20 Mo : aller-retour à l'octet près. La mémoire d'un vrai téléphone n'est pas mesurée.

### Photo et poids
- Position, miniature EXIF, XMP, IPTC, commentaires, vidéo jointe : retirés, sur des fichiers fabriqués.
- Orientation : d'après le code des bibliothèques, appliquée à l'image avant le retrait des métadonnées. À confirmer sur le téléphone.
- Écart et avertissement recalculés à part, 5 000 cas chacun. « À vérifier » comparé à un modèle sur 60 quads.
- Pièces, pesée, photo et « Annuler » mêlés au hasard (6 quads, 40 gestes chacun), puis sauvegarde et import en panne à chaque écriture : conforme au modèle.

### Réunion avec le 022
- Quatre conflits relus en rejouant la fusion : rien de perdu d'un côté ni de l'autre. `lireFiche` rend bien l'avis de pesée.
- Tests du 022 : seule la lecture du poids a changé, aucune vérification affaiblie.
- Réponses du PO : textes identiques au mot près, `app.json` compris ; à 715 g, l'avertissement seul.

### Remarques mineures
1. « Annuler » après « Photo retirée », si l'écriture échoue : l'erreur est dite, mais le fichier est effacé aussitôt et la photo est perdue. Gênant si elle n'est pas dans la galerie. Proposé : garder le fichier et reproposer « Annuler ».
2. `jpeg.ts` garde une miniature rangée dans le segment JFIF lui-même, et son commentaire dit le contraire. Les encodeurs des téléphones n'en écrivent normalement pas. Test `it.failing` dans `tests/photos/photos-revue.test.ts`.
3. Téléphone plein à l'import : les anciennes photos partent, et celles du fichier manquent. C'est dit, et le fichier permet de recommencer. À trancher par le PO si besoin.

### Contre-épreuves
11 sur 11 font échouer un test : métadonnées, photo non écrite, « Annuler » en attente, chemin de l'autre téléphone, fichier partiel, une opération à la fois, borne de l'avertissement, arrondi, batterie prévue, avis de pesée dans la fiche, écart caché. Code remis en l'état.

### Captures
Avant les réponses du PO : 360, 412, et police × 2 à 412 et 320, un seul thème le plus souvent. Après : 412 en nuit. Rien de coupé, hors les onglets et les noms longs, déjà ainsi. Le panneau défile à 320 en police × 2.

**Non vérifié sur appareil** : tous les critères du Galaxy S25 Ultra ci-dessus, TalkBack, iPhone.

## Revue + QA, dernier contrôle avant fusion (2026-12-26)

**Verdict : vert**, sur 415b31a (remarques 1 et 2 corrigées, réunie avec le 027b). Aucun défaut nouveau dans ce ticket. Code de l'appli non modifié par la revue.

**Résultats** : suite complète en six parts, 209 suites, 8 346 tests. Un test du 027b a d'abord échoué, comme sur develop : corrigé (voir plus bas), et sa part rejouée en entier, verte. Types, lint sans cache, expo-doctor (20/20) et export Android + iOS verts.

- **« Annuler » en échec** : quatre échecs de suite, puis réussi ; fichier et bouton restent à chaque fois, et le délai repart. Délai passé ou appli fermée : fichier effacé. Autre photo choisie ou quad supprimé : refusé, seul le bon fichier reste.
- **Import pendant le bandeau**, après un échec : avec une photo dans le fichier, celle-ci reste ; sans photo, « Annuler » remet l'ancienne. Sans réponse, aucun orphelin après le délai.
- **Segment JFIF réécrit** : ouvert avec le décodeur de Windows, avec et sans miniature. Mêmes dimensions, même densité, aucun pixel différent.
- **Conflit de `import-sauvegarde.test.tsx`** : aucun test perdu. Le seul nom disparu est celui que ce ticket avait déjà remplacé par deux tests de photo.
- **Photos et rappels après un import** : la photo du fichier est là, le rappel de la batterie chargée est planifié et l'ancien est parti. Import raté : photo et rappels d'avant.
- **Contre-épreuves** : 4 sur 4 détectées (« Annuler » reproposé, fichier gardé, longueur du segment, rappels refaits).

**Test du 027b corrigé, commit séparé** : « gestes au hasard » de `tests/ui/charge-rappels-revue.test.tsx` échouait selon l'heure de lancement. L'appli est juste : les rappels couvrent 7 jours, et une batterie chargée bien après la première n'y est comptée qu'à la mise à jour suivante. Le test l'exigeait trop tôt. Vérifié pour 24 heures de départ.

**Non vérifié sur appareil** : tous les critères du Galaxy S25 Ultra, TalkBack, iPhone.
