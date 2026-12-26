# 020 — Valider un build en quad ; liste et fiche

> **Validé par le porteur le 2026-12-25** : maquette, écran de validation prérempli (D25), suppression définitive après confirmation (D28).

- Taille : M — Écran : oui — US : CAL-7, QUAD-1 (parent P2)
- Dépend de : **020a** (build vers quad, sans écran, en développement), 015. « Voir les alertes » demande le 017.
- Statut : à faire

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
- [ ] Build avec des alertes rouges, build incomplet, build vide : la fiche se crée en un appui.
- [ ] Le nombre de contrôles rouges, orange et non vérifiés est visible avant la création, sans dépliage. `cal.resume.ok` seulement si les 8 sont OK.
- [ ] Une alerte : `quad.valider.alertes`. Aucune alerte mais du non vérifié : `quad.valider.non_verifie`. 8 OK : aucun des deux.
- [ ] Deux pièces introuvables : les deux sont nommées, « Créer la fiche quad » ne crée rien. Une choisie, l'autre retirée : la fiche se crée sans tout recommencer.
- [ ] ESC introuvable et FC avec ESC intégré : aucune fiche tant que l'ESC n'est pas réglé ; poids « Donnée manquante », aucun contrôle OK grâce à l'ESC de la carte.
- [ ] Caméra introuvable et moteurs trop limités pour la batterie : l'alerte rouge reste comptée. Caméra introuvable et 8 contrôles OK : pas de `cal.resume.ok`. Batterie introuvable : le poids sans batterie reste affiché.
- [ ] Panne pendant la création : aucun quad, aucune pièce, `commun.erreur_enregistrement`. Double appui : une seule fiche.
- [ ] Corriger le poids d'un moteur dans le catalogue, puis supprimer le build : poids et prix de la fiche inchangés.
- [ ] Exemple de la planche : 494,2 g sans batterie, 697,2 g avec ; moteurs et hélices comptent × 4.
- [ ] Nom déjà pris : « (2) » proposé. Nom vide : `quad.nom_manquant`. Date future : refusée. Date effacée : « Date non renseignée ».
- [ ] Poids d'une pièce inconnu : « Donnée manquante » et la pièce citée. Récepteur absent : cité « Non compté ».
- [ ] Pièce illisible sur une fiche : la fiche et les autres pièces s'affichent, sans total de poids ni de prix.
- [ ] Notes retrouvées après fermeture de l'appli.
- [ ] Supprimer un quad lié à une batterie et à deux cycles : quad, pièces, historique et lien absents de la base et d'une nouvelle sauvegarde ; la batterie garde ses deux cycles, sans quad. Panne au milieu : rien n'est effacé.
- [ ] Aucun rapport poussée/poids ni temps de vol dans l'onglet Atelier.
- [ ] Erreur de lecture : `quad.erreur` et « Réessayer ». Aucun quad : `atelier.liste.vide` et « Voir mes builds ».
- [ ] Une ligne de pièce est lue d'un bloc par le lecteur d'écran. Aucun texte en dur ; zones tactiles ≥ 48 × 48 ; `npm run verifier` et l'export Android + iOS passent.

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
