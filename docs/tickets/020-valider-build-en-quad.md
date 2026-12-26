# 020 — Valider un build en quad ; liste et fiche

> **Validé par le porteur le 2026-12-25** : maquette, écran de validation prérempli (D25), suppression définitive après confirmation (D28).

- Taille : M — Écran : oui — US : CAL-7, QUAD-1 (parent P2)
- Dépend de : **020a** (build vers quad, sans écran, en développement), 015. « Voir les alertes » demande le 017.
- Statut : **terminé** (2026-12-26), revue + QA verte, fusion acceptée par le porteur — **Résultat de l'essai sur Galaxy S25 non précisé** : critères d'appareil encore ouverts ; « Annuler » en bleu dans la suppression : réponse du porteur attendue (gardé par défaut)

## But
Passer du projet au vrai quad sans ressaisir, puis retrouver ses pièces, son poids et son prix.

Références : `docs/design/maquettes-020-022-029.md` §2, §3, §7 et §9 ; planche, parties « Valider », « Liste » et « Fiche ».

## Dans ce ticket
1. Écran « Valider en quad », depuis le menu « … » du build et, si le 016 est livré, depuis les résultats.
2. Onglet Atelier : liste des quads.
3. Fiche : poids, prix, pièces, notes ; renommer, changer la date, supprimer.

**Vient du 020a** : copie des pièces du build, liste des pièces à régler, calcul du poids et du prix d'un quad. L'écran n'en refait rien.

**Arrivent plus tard** : poids pesé et photo (021), toucher une pièce, « Choisir » un rôle vide et historique (022), batteries (029). Leurs liens sont absents d'ici là.

## Règles
- **Une fiche est indépendante** : elle garde la copie de chaque pièce, corrections du pilote comprises (D18). Ni une correction, ni une mise à jour du catalogue, ni la suppression du build ne la change.
- **Une alerte ne bloque jamais** la création. Un build incomplet ou vide se valide aussi. Les contrôles en attente d'une pièce comptent parmi les non vérifiés.
- **Pièce introuvable ou illisible** : rien n'est créé tant qu'elle n'est pas réglée, ici même. « Choisir » et « Retirer du build » modifient le build, comme dans le 015, avec « Annuler » pendant 6 s. Toutes les pièces à régler sont nommées d'un coup. En attendant (PO, 2026-12-25) :
  - **Poids sans batterie** : « Donnée manquante », même si une carte intègre le rôle. Seule exception, la batterie : ce poids ne dépend pas d'elle, il reste affiché.
  - **Prix**, si l'écran le montre : « Donnée manquante », sans total partiel ni `quad.prix.manquant`, qui dirait à tort qu'aucun prix n'est connu.
  - **Contrôles** : tous comptés comme d'habitude. Ceux qui dépendent de la pièce sont « non vérifiés » ; une alerte rouge ou orange entre les autres pièces reste visible. `cal.resume.ok` n'est jamais affiché.
- **Pièce retirée** du catalogue ou de « Mes pièces » : elle existe encore, elle est copiée normalement.
- **Tout ou rien** : une fiche n'est jamais créée à moitié. Un double appui n'en crée qu'une.
- **Ni poussée/poids, ni temps de vol, ni alertes** sur la fiche.
- **Poids** : règle actuelle du moteur. « Donnée manquante » s'il manque une pièce indispensable ou un poids ; un rôle facultatif absent est cité « Non compté ».
- **Prix** : somme des pièces montées ; incomplet s'il en manque.
- **Suppression réelle** : fiche, pièces, historique, notes et liens avec les batteries effacés d'un seul coup. Les cycles restent, sans quad. La photo suit au 021.

## Textes
Ceux du §7 de la maquette, mot pour mot. Dans ce ticket, `quad.prix.manquant` s'arrête à « Aucun prix connu pour ce quad. » ; le 022 ajoute la seconde phrase, avec l'action.

## Critères d'acceptation

### Vérifiés par des tests
- [x] Build avec des alertes rouges, build incomplet, build vide : la fiche se crée en un appui.
- [x] Le nombre de contrôles rouges, orange et non vérifiés est visible avant la création, sans dépliage. `cal.resume.ok` seulement si les 8 sont OK.
- [x] Une alerte : `quad.valider.alertes`. Aucune alerte mais du non vérifié : `quad.valider.non_verifie`. 8 OK : aucun des deux.
- [x] Deux pièces introuvables : les deux sont nommées, « Créer la fiche quad » ne crée rien. Une choisie, l'autre retirée : la fiche se crée sans tout recommencer.
- [x] ESC introuvable et FC avec ESC intégré : aucune fiche tant que l'ESC n'est pas réglé ; poids « Donnée manquante », aucun contrôle OK grâce à l'ESC de la carte.
- [x] Caméra introuvable et moteurs trop limités pour la batterie : l'alerte rouge reste comptée. Caméra introuvable et 8 contrôles OK : pas de `cal.resume.ok`. Batterie introuvable : le poids sans batterie reste affiché.
- [x] Panne pendant la création : aucun quad, aucune pièce, `commun.erreur_enregistrement`. Double appui : une seule fiche.
- [x] Corriger le poids d'un moteur dans le catalogue, puis supprimer le build : poids et prix de la fiche inchangés.
- [x] Exemple de la planche : 494,2 g sans batterie, 697,2 g avec ; moteurs et hélices comptent × 4.
- [x] Nom déjà pris : « (2) » proposé. Nom vide : `quad.nom_manquant`. Date future : refusée. Date effacée : « Date non renseignée ».
- [x] Poids d'une pièce inconnu : « Donnée manquante » et la pièce citée. Récepteur absent : cité « Non compté ».
- [x] Pièce illisible sur une fiche : la fiche et les autres pièces s'affichent, sans total de poids ni de prix.
- [x] Notes retrouvées après fermeture de l'appli.
- [x] Supprimer un quad lié à une batterie et à deux cycles : quad, pièces, historique et lien absents de la base et d'une nouvelle sauvegarde ; la batterie garde ses deux cycles, sans quad. Panne au milieu : rien n'est effacé.
- [x] Aucun rapport poussée/poids ni temps de vol dans l'onglet Atelier.
- [x] Erreur de lecture : `quad.erreur` et « Réessayer ». Aucun quad : `atelier.liste.vide` et « Voir mes builds ».
- [x] Une ligne de pièce est lue d'un bloc par le lecteur d'écran. Aucun texte en dur ; zones tactiles ≥ 48 × 48 ; `npm run verifier` et l'export Android + iOS passent.

### Vérifiés sur le Galaxy S25 Ultra, avant la PR
- [ ] Composer un build, le valider, retrouver la fiche dans l'atelier après redémarrage.
- [ ] Nom long, police au maximum : rien de coupé dans la fiche.
- [ ] Notes : le champ reste visible, clavier ouvert.
- [ ] Captures nuit et terrain pour le porteur : validation avec alertes, pièce à régler, liste, fiche.

## Technique
- `depots.quads.supprimer` archive aujourd'hui un quad lié à un cycle ou à une batterie : à remplacer par l'effacement, avec `cycle.quad_id` vidé dans la même transaction. Mettre à jour les tests du 009 et la phrase de l'architecture sur les quads archivés.
- Lire les pièces de tous les quads en une requête pour la liste.
- Composant de saisie de la date : compatible Expo Go, à noter ici.

## Hors périmètre
Créer un quad sans build, dupliquer un quad, archiver, rouvrir un quad en build, garder les alertes du jour, partage.

## Réalisation (2026-12-26)

**Non vérifié sur appareil.** Essai sur le Galaxy S25 Ultra à faire avant la PR.

### Ce qui est fait
- « Valider en quad » dans le menu « … » du build et en bas des résultats. L'écran relit le build et crée la fiche dans une seule transaction (`validerBuild`) : une fiche entière, ou rien.
- Pièces introuvables ou illisibles : nommées en haut, avec « Choisir » et « Retirer du build » (avec « Annuler »). Le nom et la date déjà saisis restent.
- Liste des quads et fiche : poids, prix, pièces, notes, renommer, modifier la date, supprimer. Une pièce illisible enlève tous les totaux.
- Suppression définitive (D28) : `depots.quads.supprimer` n'archive plus. Les cycles restent, sans quad. Architecture et tests du 009 mis à jour.
- Ni schéma, ni format de sauvegarde, ni bibliothèque changés. Saisie de la date : `ChampDate`, déjà utilisé pour les batteries (`@react-native-community/datetimepicker`, compatible Expo Go).

### Fichiers
- Écrans : `app/build/[id]/valider.tsx`, `app/(onglets)/atelier.tsx`, `app/quad/[id]/index.tsx` et `notes.tsx`.
- Logique : `src/quads/validation.ts`, `src/donnees/depots/quads.ts`, `src/ui/quads/`.
- Partagés, touchés au minimum : `app/_layout.tsx`, `fr.json`, `EtatVide` (mention « pas encore disponible » retirée), `Groupe` (`SuiteGroupe`, venu des résultats), `useFermer` (revient à la validation si le choix en vient), `MenuBuild`, `resultats.tsx`. `Bouton` et `BoutonNavigation` inchangés.

### Comment tester
Composer un build, « Valider en quad », créer la fiche ; revenir à la liste. Puis : changer une pièce du build et relire la fiche ; écrire une note et quitter aussitôt ; supprimer la fiche.

### Vérifications
169 suites, 7 095 tests verts ; types, lint, expo-doctor, export Android + iOS verts. Contre-épreuve : 10 défauts introduits un par un, chacun fait échouer un test. Captures nuit et terrain à 412, 360, 320, et police × 2 à 412 et 320 : aucune coupure sur ces écrans.

### Points d'attention pour la revue
- Le style de vol du build est copié dans le quad ; il n'est montré nulle part.
- L'onglet Atelier reste caché en version diffusée, jusqu'au 023.
- Une batterie illisible enlève aussi le poids sans batterie : l'avis dit que le poids ne peut pas être calculé.
- « Voir les alertes » ouvre les résultats à « Compatibilité » ; leur retour ramène à la validation.
- À vérifier sur appareil : clavier et champ des notes, calendrier, défilement vers « Compatibilité », TalkBack.

### Réponses du PO (2026-12-26)
- **Corrigé** : `quad.supprimer.echec` quand la suppression échoue ; « Remplace-la… » retiré jusqu'au 022 (noté dans sa fiche) ; « Voir les contrôles » quand il n'y a que des non vérifiés ; « Annuler » d'une pièce retirée se lit « Annuler le retrait ».
- **Pièce retirée, puis « Annuler » du haut** : la confirmation reste ses 6 s sur le build, et remet la pièce.
- **Gardé** : clés existantes pour « Effacer la date » et « Renommer », date en ligne, notes sur un écran à part, « Valider en quad » en second plan dans un build incomplet.
- **À valider par le porteur** : question de suppression avec « Annuler » en bleu et en premier, comme ailleurs ; la planche montrait deux boutons gris. Par défaut : gardé.
- À lui montrer aussi : date en ligne, écran des notes, « Voir les contrôles ».
- L'onglet Atelier ne s'ouvre pas au public avant le 022 (noté dans le 022 et le découpage).

### Textes et écarts proposés au PO (réponses ci-dessus)
1. Suppression échouée : `commun.erreur_enregistrement` en attendant, qui parle de saisies. Proposition : `quad.supprimer.echec` « La fiche de « {nom} » n'a pas pu être supprimée. Rien n'a été effacé : réessaie. »
2. L'avis d'une pièce illisible dit « Remplace-la », impossible avant le 022. Proposition : garder, l'atelier est caché d'ici là.
3. « Effacer la date » reprend `bat.ajout.achat_effacer` et « Renommer » `build.menu.renommer`. Proposition : garder.
4. Date : une ligne qui ouvre le calendrier, comme pour les batteries, et non un champ encadré. Proposition : garder.
5. Notes sur un écran à part, pour que le champ reste visible au-dessus du clavier. Proposition : garder.
6. Question de suppression : « Annuler » reste le bouton principal, comme ailleurs dans l'appli ; la planche montre deux boutons neutres. Proposition : garder.
7. Résultats : « Valider en quad » passe en second plan quand « Choisir les pièces » ou la saisie de la poussée est déjà le bouton principal. Proposition : garder.
8. Contrôles non vérifiés seuls : pas de lien vers eux. Proposition : « Voir les contrôles ».
9. Après « Retirer du build », deux boutons « Annuler » à l'écran : la croix et la confirmation. Proposition : lecture « Annuler le retrait » pour la confirmation.

## Revue + QA, première passe (2026-12-26, sur eb3c109)
**Verdict : rouge**, quatre petits défauts. Les points déjà tranchés par le PO ne sont pas repris. Suite complète et export : gardés pour la version corrigée.

### Important
1. **Supprimer pendant un renommage affiche « échec »** alors que la fiche est bien effacée. Renommer, taper, puis « … » et « Supprimer » : le « … » est hors de la zone qui défile, l'appuyer ne ferme pas forcément le champ. En quittant, `useGarderNom` (`app/quad/[id]/index.tsx`) enregistre le nom d'un quad qui n'existe plus. À faire : ne rien garder après une suppression réussie.
2. **« Créer la fiche quad » sans effet ni message** si une pièce du pilote devient illisible sous l'écran. Rien n'est créé, ce qui est juste, mais `relire()` ne relit que le build : la pièce n'est pas nommée. À faire : `toutRelire()` dans `valider.tsx`.

### Mineur
3. **Date illisible en base (« hier »)** : « Modifier la date » fait planter l'écran (`formaterDate`), alors que la fiche et la liste disent « Date non renseignée ». L'import refuse ces dates ; seule une base abîmée en contient.
4. **Date avec heure (« 2026-10-03T12:00:00.000Z »)**, acceptée par l'import : le calendrier reçoit une date invalide. L'appli n'en écrit pas. À faire pour 3 et 4 : ne passer à `MenuQuad` qu'un jour lisible, au format AAAA-MM-JJ.

### Vérifié sans défaut
- Création entière ou nulle : panne à chacune des écritures, rien ne reste. Un build supprimé pendant la validation ne mélange pas deux états.
- Six builds au hasard : poids, prix et quantités égaux à un calcul séparé (moteurs et hélices × 4, divers × 3).
- Fiche figée quand le catalogue entier, une pièce du pilote, le build ou la poussée saisie change. Export puis import : même fiche.
- Retour rapide, double appui, build modifié ou supprimé entre-temps ; noms vides, de 300 signes, emoji ; dates de changement d'heure, 29 février, demain refusé ; 60 quads.
- Planches de terrain à 412, et à 320 police × 2 : aucun débordement vu. Elles datent d'avant le dernier format de date (« 3 oct. / 2026 » coupé) : à refaire sur la version corrigée.

### Contre-épreuves, toutes annulées
Transaction retirée de `quads.creer`, de `validerBuild`, puis des deux ; fiche ouverte malgré le retour ; double appui non bloqué ; moteurs comptés une fois : un test échoue à chaque fois.

Tests : `tests/ui/quads-revue.test.tsx` (25, dont 4 échouent sur les défauts ci-dessus) et `tests/quads/valider-revue.test.ts` (2).

## Corrections après la première passe (2026-12-26)
**Non vérifié sur appareil.** Seconde passe à faire.

1. **Supprimer pendant un renommage** : le nom en cours n'est plus enregistré si la fiche est effacée, même si l'on part pendant la suppression. Si elle échoue, il est gardé. Date et notes : rien à changer, la date s'enregistre dès le choix, et la suppression n'est pas accessible depuis l'écran des notes.
2. **Pièce du pilote devenue illisible** : les pièces sont relues avec le build (`toutRelire`). Le bloc « À régler » apparaît, l'écran et le lecteur d'écran y vont, la saisie reste.
3. et 4. **Date en base** : `lireDateEnBase` donne le même jour à la fiche, à la liste et au calendrier. Une date avec une heure ouvre son jour ; une date illisible, « Ajouter ». Ouvrir puis fermer n'écrit rien.
5. **Trouvé en regardant les captures** : à 320, police × 2, la confirmation d'une pièce retirée cachait la moitié de « Créer la fiche quad ». Elle se pose maintenant au-dessus.

**Vérifications** : 171 suites, 7 131 tests verts, dont les 4 qui échouaient ; types, lint, export Android + iOS verts. Contre-épreuves : 7 pour les réponses du PO, 7 pour ces corrections, un test échoue à chaque fois. Planches de terrain refaites à 412, 360, 320, et police × 2 à 412 et 320, avec mesure : seuls les noms des onglets (« Batteries », et « Atelier » à 320) dépassent à police × 2, comme avant ce ticket.

## Revue + QA, seconde passe (2026-12-26, sur dc71dc2)
**Verdict : vert.** Aucun défaut bloquant ou important. **Non vérifié sur appareil.**

### Les quatre défauts sont corrigés
Suppression pendant un renommage, pièce devenue illisible sous l'écran, date « hier », date avec une heure : les quatre tests qui échouaient passent, sans avoir été modifiés. Les réponses du PO sont appliquées, textes au mot près.

### Réunion avec le 026
- « Cycle noté » : « Annuler » ne répond qu'après une seconde. Ailleurs, il répond tout de suite.
- Pièce retirée : lu « Annuler le retrait », visible 6 s même après « Annuler » du haut, et la pièce revient.
- Quad créé à l'écran, choisi comme « Quad utilisé », puis supprimé : le cycle reste compté, sans quad. Supprimé pendant que la fiche batterie est ouverte : le choix échoue et le dit, le cycle reste.
- Quad, pièces, batterie et cycle exportés puis importés dans une base vide : mêmes données, mêmes liens.

### Mineur
- **BUG-025** : au retour de « Choisir », la confirmation peut couvrir le haut de « Créer la fiche quad » s'il tient sur deux lignes. Le mécanisme est commun à l'appli : fiche à part, ne bloque pas le 020.

### Vérifications
- 185 suites, 7 690 tests verts, dont deux `it.failing` (défauts connus, BUG-025 compris) ; types, lint, expo-doctor 20/20, export Android + iOS verts.
- Contre-épreuves, toutes annulées : délai ignoré, délai mis partout, lecture perdue, confirmation fermée en quittant, nom gardé après effacement, pièces non relues, « Voir les contrôles » malgré une alerte. Un test échoue à chaque fois.
- Planches regardées : terrain à 412 et à 320 police × 2 (écrans), retrait en terrain à 320 police × 2 et en nuit à 412. Rien de coupé, sauf un nom long dans son champ de saisie, qui défile. Les autres planches n'ont pas été rouvertes.

### Reste à faire
- Galaxy S25 Ultra : les quatre critères ci-dessus, plus TalkBack, clavier et calendrier réels.
- Porteur : « Annuler » en bleu dans la question de suppression, date en ligne, écran des notes, « Voir les contrôles ».

Tests ajoutés : `tests/ui/quads-cycles-revue.test.tsx` (6, dont celui de BUG-025).
