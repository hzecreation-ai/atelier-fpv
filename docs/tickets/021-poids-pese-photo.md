# 021 — Poids pesé et photo du quad

> **Validé par le porteur le 2026-12-25** : maquette, poids toujours pesé sans batterie (D26).

- Taille : S — Écran : oui — US : QUAD-2, QUAD-1 pour la photo (parent P2)
- Dépend de : 020, **047** (colonne `quad.poids_pese_le`, migration 002 et format v2), **049** (pesée et avis « à vérifier »)
- Statut : à faire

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
- **Pesé avec la batterie ?** [P] Avertissement, sans bloquer, si la batterie prévue pèse au moins 50 g et si la saisie est strictement à moins d'une demi-batterie du calculé avec batterie.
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
- [ ] 512 saisi pour 494,2 calculé : « 17,8 g de plus que le calcul », avant validation. 494,2 : « Même poids que le calcul ».
- [ ] Même quad, 697,2 g avec sa batterie de 203 g : avertissement à 596, 715 et 798, pas à 595 ni à 799. L'enregistrement marche dans tous les cas.
- [ ] Batterie prévue de 49 g, ou absente : jamais d'avertissement.
- [ ] Vide, 0, négatif ou « abc » : `perso.poids.invalide`, rien d'enregistré.
- [ ] Changement de pièce après la pesée : « À vérifier », date de pesée, aucun écart, même après redémarrage ; la liste montre le calculé. Enregistrer le même chiffre efface l'avis.
- [ ] Changement annulé : l'avis part. Batterie prévue changée : pas d'avis.
- [ ] Poids sans date, sans changement : écart affiché, « Pesé » sans date. Avec un changement : « À vérifier ».
- [ ] Export puis import : poids et date de pesée retrouvés.
- [ ] Calculé manquant : pesé affiché, « Donnée manquante », pas d'écart.
- [ ] Appareil photo refusé, galerie refusée, choix annulé, photo illisible, téléphone plein : les textes prévus ; l'ancienne photo reste.
- [ ] Fichier photo absent : fiche et liste s'ouvrent, « Photo introuvable ».
- [ ] Copie d'une photo géolocalisée : aucune donnée de position dans le fichier.
- [ ] Photo retirée puis « Annuler » : elle revient. Délai passé, ou quad supprimé : plus de fichier.
- [ ] « Pesé » et « Calculé » lus avec leur valeur. Aucun texte en dur ; zones tactiles ≥ 48 × 48 ; `npm run verifier` et l'export Android + iOS passent.

### Vérifiés sur le Galaxy S25 Ultra, avant la PR
- [ ] Prendre une photo, en choisir une, refuser chaque autorisation deux fois.
- [ ] Effacer l'original de la galerie : la fiche garde sa photo.
- [ ] Saisie du poids : clavier numérique, écart et bouton visibles clavier ouvert.
- [ ] Captures nuit et terrain pour le porteur : pesé et calculé, pesée à vérifier, panneau photo.

## Technique
- `expo-image-picker`, `expo-image-manipulator` et `expo-file-system` par `npx expo install` ; présence dans Expo Go à confirmer.
- Taille de la copie : l'architecture dit environ 1 200 px et environ 100 Ko, un avis plus récent 800 px. L'architecte tranche avant le développement.
- La sauvegarde des photos est traitée par le 031.

## Hors périmètre
Plusieurs photos, recadrage à la main, peser avec la batterie, historique des pesées.
